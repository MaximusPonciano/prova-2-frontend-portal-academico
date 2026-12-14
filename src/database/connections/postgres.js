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
    close: async () => {
        if (!state.pool) {
            return
        }
        await state.pool.end()
        state.pool = null
    }
}

export default postgres
