import { createEvent } from '../../../utils/event.js'

export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        if (!Number.isInteger(roomId) || roomId <= 0) {
            return
        }

        if (socket.data.roomId !== roomId) {
            return
        }

        await notify('chat:typing', {
            roomId,
            userId: socket.data.userId,
            userName: socket.data.userName
        })
    }
})
