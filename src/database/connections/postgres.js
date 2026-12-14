import { configDotenv } from 'dotenv'
import pg from 'pg'

const { Pool } = pg

configDotenv({ quiet: true })

const state = {
    pool: null
}

const getPool = () => {
    if (state.pool) {
        return state.pool
    }

    state.pool = new Pool({
        host: process.env.POSTGRES_HOST,
        database: process.env.POSTGRES_DB,
        port: Number(process.env.POSTGRES_PORT || 5432),
        user: process.env.POSTGRES_USER,
        password: process.env.POSTGRES_PASSWORD || undefined
    })

    return state.pool
}

const postgres = {
    query: (sql, params = []) => getPool().query(sql, params),
    withTransaction: async (callback) => {
        const client = await getPool().connect()
        try {
            await client.query('BEGIN')
            const result = await callback(client)
            await client.query('COMMIT')
            return result
        } catch (error) {
            await client.query('ROLLBACK')
            throw error
        } finally {
            client.release()
        }
    },
    close: async () => {
        if (!state.pool) {
            return
        }
        await state.pool.end()
        state.pool = null
    }
}

export default postgres
