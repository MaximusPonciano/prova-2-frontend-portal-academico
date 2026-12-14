import { configDotenv } from 'dotenv'
import { createClient } from 'redis'

configDotenv({ quiet: true })

const host = process.env.REDIS_HOST || 'redis_host'
const port = Number(process.env.REDIS_PORT || 6379)

const state = {
    client: null
}

const getClient = async () => {
    if (state.client?.isOpen) {
        return state.client
    }

    const client = createClient({
        url: `redis://${host}:${port}`
    })

    client.on('error', (error) => {
        console.error('Erro na conexão Redis:', error.message)
    })

    await client.connect()
    state.client = client
    return state.client
}

const redis = {
    getClient,
    close: async () => {
        if (!state.client?.isOpen) {
            return
        }
        await state.client.quit()
        state.client = null
    }
}

export default redis
