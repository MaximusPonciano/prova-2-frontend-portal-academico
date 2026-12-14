import crypto from 'node:crypto'

export function createRoomPresence({ io, notify }) {
    const instanceId = crypto.randomUUID()
    const roomsByInstance = new Map()

    const collectLocalRooms = () => {
        const rooms = {}

        for (const socket of io.sockets.sockets.values()) {
            const roomId = socket.data?.roomId
            const userId = socket.data?.userId
            const userName = socket.data?.userName

            if (!roomId || !userId) {
                continue
            }

            const key = String(roomId)
            if (!rooms[key]) {
                rooms[key] = []
            }

            const isAlreadyListed = rooms[key].some((u) => u.userId === userId)
            if (!isAlreadyListed) {
                rooms[key].push({ userId, userName: userName ?? `Usuário #${userId}` })
            }
        }

        return rooms
    }

    const listRoomUsers = (roomId) => {
        const key = String(roomId)
        const merged = new Map()

        for (const instanceRooms of roomsByInstance.values()) {
            const users = instanceRooms[key] ?? []
            for (const user of users) {
                merged.set(user.userId, user)
            }
        }

        return [...merged.values()]
    }

    const publish = async (targetRoomId) => {
        const rooms = collectLocalRooms()
        roomsByInstance.set(instanceId, rooms)
        await notify('presence:instance', {
            instanceId,
            rooms,
            targetRoomId: targetRoomId ? Number(targetRoomId) : null
        })
    }

    const receive = (payload) => {
        if (!payload?.instanceId) {
            return
        }

        roomsByInstance.set(payload.instanceId, payload.rooms ?? {})

        const roomIdsToBroadcast = new Set()
        if (payload.targetRoomId) {
            roomIdsToBroadcast.add(Number(payload.targetRoomId))
        }

        for (const key of Object.keys(payload.rooms ?? {})) {
            roomIdsToBroadcast.add(Number(key))
        }

        for (const roomId of roomIdsToBroadcast) {
            if (!roomId) {
                continue
            }
            io.to(`room:${roomId}`).emit('presence:list', {
                roomId,
                users: listRoomUsers(roomId)
            })
        }
    }

    return {
        listRoomUsers,
        publish,
        receive
    }
}
