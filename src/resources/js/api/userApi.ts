import { clientApi, parseCacheHeader } from './_clientApi'
import type { CachedResponse, Paginated } from '../types/pagination'
import type { User, UserProfile, UserUpdate } from '../types/user'

export const listUsers = async (
    page = 1,
    limit = 10,
    signal?: AbortSignal
): Promise<CachedResponse<Paginated<User>>> => {
    const response = await clientApi.get<Paginated<User>>('/users', {
        params: { page, limit },
        signal
    })

    return {
        payload: response.data,
        cacheStatus: parseCacheHeader(response.headers['x-cache'])
    }
}

export const getMe = async (signal?: AbortSignal): Promise<UserProfile> => {
    const { data } = await clientApi.get<UserProfile>('/me', { signal })
    return data
}

export const updateMe = async (payload: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>('/me', payload)
    return data
}

export const uploadMyPicture = async (file: File): Promise<User> => {
    const formData = new FormData()
    formData.append('picture', file)
    const { data } = await clientApi.post<User>('/me/picture', formData)
    return data
}

export const fetchMyPictureBlob = async (signal?: AbortSignal): Promise<Blob> => {
    const { data } = await clientApi.get<Blob>('/me/picture', {
        responseType: 'blob',
        signal
    })
    return data
}
