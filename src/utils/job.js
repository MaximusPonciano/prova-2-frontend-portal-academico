import rabbit from '../database/connections/rabbit.js'
import { jobsDispatchedTotal } from './metrics.js'

export function createJob({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error('Job precisa receber um handle(payload) válido.')
    }

    const dispatch = async (queue, payload = {}, options = { persistent: true }) => {
        if (!queue || typeof queue !== 'string') {
            throw new Error('dispatch requer o parâmetro queue.')
        }

        const wasConnected = rabbit.isConnected()
        await rabbit.connect()

        try {
            const published = await rabbit.publish(queue, { job: name, payload }, options)
            jobsDispatchedTotal.inc({ job: name })
            return published
        } finally {
            if (!wasConnected) {
                await rabbit.close()
            }
        }
    }

    return {
        name,
        handle,
        dispatch
    }
}
