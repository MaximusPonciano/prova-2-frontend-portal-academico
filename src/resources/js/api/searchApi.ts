import { clientApi } from './_clientApi'
import type { Paginated } from '../types/pagination'
import type { User } from '../types/user'

export const searchUsers = async (
    q: string,
    page = 1,
    limit = 10,
    signal?: AbortSignal
): Promise<Paginated<User>> => {
    const { data } = await clientApi.get<Paginated<User>>('/search/users', {
        params: { q, page, limit },
        signal
    })
    return data
}
