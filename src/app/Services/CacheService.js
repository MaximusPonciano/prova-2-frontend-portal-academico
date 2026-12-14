import redis from '../../database/connections/redis.js'
import { cacheHitsTotal, cacheMissesTotal } from '../../utils/metrics.js'

const DEFAULT_TTL_SECONDS = 60

const buildListKey = (prefix, page, limit) => `cache:${prefix}:page:${page}:limit:${limit}`

const CacheService = {
    buildListKey,

    async getJson(key) {
        try {
            const client = await redis.getClient()
            const raw = await client.get(key)
            if (!raw) {
                return null
            }
            return JSON.parse(raw)
        } catch (error) {
            console.error(`Falha ao ler cache (${key}):`, error.message)
            return null
        }
    },

    async setJson(key, value, ttlSeconds = DEFAULT_TTL_SECONDS) {
        try {
            const client = await redis.getClient()
            await client.set(key, JSON.stringify(value), { EX: ttlSeconds })
        } catch (error) {
            console.error(`Falha ao gravar cache (${key}):`, error.message)
        }
    },

    async invalidatePrefix(prefix) {
        try {
            const client = await redis.getClient()
            const keysToDelete = []

            for await (const key of client.scanIterator({ MATCH: `cache:${prefix}:*` })) {
                if (Array.isArray(key)) {
                    keysToDelete.push(...key)
                    continue
                }
                keysToDelete.push(key)
            }

            if (keysToDelete.length === 0) {
                return
            }

            await client.del(keysToDelete)
        } catch (error) {
            console.error(`Falha ao invalidar cache (${prefix}):`, error.message)
        }
    },

    async getOrSetList({ prefix, page, limit, ttlSeconds = DEFAULT_TTL_SECONDS, fetcher }) {
        const key = buildListKey(prefix, page, limit)
        const cached = await CacheService.getJson(key)

        if (cached !== null) {
            cacheHitsTotal.inc()
            return {
                data: cached,
                cacheStatus: 'HIT'
            }
        }

        cacheMissesTotal.inc()
        const freshData = await fetcher()
        await CacheService.setJson(key, freshData, ttlSeconds)

        return {
            data: freshData,
            cacheStatus: 'MISS'
        }
    }
}

export default CacheService
