import axios from 'axios'
import { clearAuthCookie } from './cookie'
import type { CacheStatus } from '../types/pagination'

export const clientApi = axios.create({
    baseURL: '/api',
    withCredentials: true
})

clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const isLoginPage = window.location.pathname.endsWith('/login.html')
            if (!isLoginPage) {
                clearAuthCookie()
                window.location.href = '/login.html'
            }
        }
        return Promise.reject(error)
    }
)

export const parseCacheHeader = (rawHeader: unknown): CacheStatus => {
    if (rawHeader === 'HIT' || rawHeader === 'MISS') {
        return rawHeader
    }
    return null
}

export const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<{ error?: string }>(error)) {
        const apiError = error.response?.data?.error
        if (apiError) {
            return apiError
        }
        return error.message || 'Erro de comunicação com o servidor'
    }

    if (error instanceof Error) {
        return error.message
    }

    return 'Ocorreu um erro inesperado'
}
