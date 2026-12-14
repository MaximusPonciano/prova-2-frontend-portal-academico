import { clientApi, parseCacheHeader } from './_clientApi'
import type { CachedResponse, Paginated } from '../types/pagination'

export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(
    resource: string
) => ({
    list: async (
        page = 1,
        limit = 10,
        signal?: AbortSignal
    ): Promise<CachedResponse<Paginated<T>>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, {
            params: { page, limit },
            signal
        })

        return {
            payload: response.data,
            cacheStatus: parseCacheHeader(response.headers['x-cache'])
        }
    },

    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },

    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },

    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
