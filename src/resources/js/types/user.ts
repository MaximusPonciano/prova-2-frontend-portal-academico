import type { Address } from './address'
import type { Course } from './course'

export type User = {
    id: number
    name: string
    email: string
    picture: string | null
    created_at?: string
    updated_at?: string
}

export type UserProfile = User & {
    addresses: Address[]
    courses: Course[]
}

export type UserCreate = Omit<User, 'id' | 'picture' | 'created_at' | 'updated_at'> & {
    password: string
}

export type UserUpdate = Partial<Pick<User, 'name' | 'email'>>

export type LoginPayload = {
    email: string
    password: string
}

export type LoginResponse = {
    token: string
    user: User
}
