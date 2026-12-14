export type Address = {
    id: number
    user_id: number
    name: string
    district: string
    city: string
    created_at?: string
    updated_at?: string
}

export type AddressCreate = Omit<Address, 'id' | 'user_id' | 'created_at' | 'updated_at'>

export type AddressUpdate = Partial<AddressCreate>
