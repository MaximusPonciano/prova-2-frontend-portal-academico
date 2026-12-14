import { clientApi } from './_clientApi'
import type { LoginPayload, LoginResponse, User, UserCreate } from '../types/user'

export const login = async ({ email, password }: LoginPayload): Promise<LoginResponse> => {
    const body = new URLSearchParams({ email, password })
    const { data } = await clientApi.post<LoginResponse>('/login', body)
    return data
}

export const register = async (payload: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>('/users', payload)
    return data
}
