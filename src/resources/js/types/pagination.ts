export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

export type CacheStatus = 'HIT' | 'MISS' | null

export type CachedResponse<T> = {
    payload: T
    cacheStatus: CacheStatus
}
