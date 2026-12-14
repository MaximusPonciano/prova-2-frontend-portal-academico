import { clientApi } from './_clientApi'
import type { Address, AddressCreate, AddressUpdate } from '../types/address'

export const listMyAddresses = async (signal?: AbortSignal): Promise<Address[]> => {
    const { data } = await clientApi.get<Address[]>('/me/addresses', { signal })
    return data
}

export const createMyAddress = async (payload: AddressCreate): Promise<Address> => {
    const { data } = await clientApi.post<Address>('/me/addresses', payload)
    return data
}

export const updateMyAddress = async (id: number, payload: AddressUpdate): Promise<Address> => {
    const { data } = await clientApi.put<Address>(`/me/addresses/${id}`, payload)
    return data
}

export const deleteMyAddress = async (id: number): Promise<void> => {
    await clientApi.delete(`/me/addresses/${id}`)
}
