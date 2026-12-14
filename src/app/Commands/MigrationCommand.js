import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import CONSTANTS from '../../bootstrap/config.js'
import { ensureMigrationsTable, getExecutedMigrations } from '../../utils/migrationUtils.js'

const getNextBatch = async () => {
    const result = await postgres.query('SELECT MAX(batch) AS max_batch FROM migrations')
    const maxBatch = result.rows[0]?.max_batch
    return maxBatch === null || maxBatch === undefined ? 1 : Number(maxBatch) + 1
}

export default {
    name: 'migrate',
    description: 'Executa as migrations pendentes no Postgres',

    async handle() {
        try {
            await ensureMigrationsTable(postgres)

            const migrationsPath = path.resolve(CONSTANTS.DIR, 'database', 'migrations')
            await fs.mkdir(migrationsPath, { recursive: true })

            const files = await fs.readdir(migrationsPath)
            const migrationFiles = files.filter((file) => file.endsWith('.js')).sort()
            const executedMigrations = await getExecutedMigrations(postgres)
            const pendingMigrations = migrationFiles.filter(
                (file) => !executedMigrations.includes(file)
            )

            if (pendingMigrations.length === 0) {
                console.log('Nenhuma migration pendente.')
                return
            }

            const nextBatch = await getNextBatch()

            for (const file of pendingMigrations) {
                const filePath = path.resolve(migrationsPath, file)
                const migration = await import(pathToFileURL(filePath).href)

                if (typeof migration.up !== 'function') {
                    throw new Error(`Migration ${file} nao possui funcao up()`)
                }

                console.log(`Executando migration: ${file}`)
                await postgres.withTransaction(async (client) => {
                    await migration.up(client)
                    await client.query(
                        'INSERT INTO migrations (name, batch) VALUES ($1, $2)',
                        [file, nextBatch]
                    )
                })
                console.log(`Migration concluida: ${file}`)
            }

            console.log('Migrations finalizadas com sucesso.')
        } finally {
            await postgres.close()
        }
    }
}
