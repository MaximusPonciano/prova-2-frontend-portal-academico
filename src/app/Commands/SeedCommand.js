import postgres from '../../database/connections/postgres.js'
import runPortalSeed from '../../database/seeds/portalSeed.js'

export default {
    name: 'seed',
    description: 'Popula o Postgres com dados iniciais do Portal Academico',

    async handle() {
        try {
            console.log('Executando seed do Portal Academico...')
            await postgres.withTransaction(async (client) => {
                await runPortalSeed(client)
            })
            console.log('Seed concluida com sucesso.')
        } finally {
            await postgres.close()
        }
    }
}
