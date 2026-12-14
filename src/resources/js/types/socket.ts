export type ChatMessage = {
    id?: number
    roomId: number
    userId: number
    userName?: string
    text: string
    createdAt: string
}

export type OnlineUser = {
    userId: number
    userName: string
}

export interface ClientToServerEvents {
    'chat:join': (payload: { roomId: number }) => void
    'chat:message': (payload: { roomId: number; text: string }) => void
    'chat:typing': (payload: { roomId: number }) => void
}

export interface ServerToClientEvents {
    'chat:message': (payload: ChatMessage) => void
    'chat:typing': (payload: { roomId: number; userId: number; userName?: string }) => void
    'presence:list': (payload: { roomId: number; users: OnlineUser[] }) => void
    'chat:error': (payload: { message: string }) => void
}
