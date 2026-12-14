import { createEvent } from '../../../utils/event.js'
import EnrollmentService from '../../Services/EnrollmentService.js'

export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, presence }) => {
        const roomId = Number(payload?.roomId)
        if (!Number.isInteger(roomId) || roomId <= 0) {
            socket.emit('chat:error', { message: 'Sala inválida.' })
            return
        }

        const isEnrolled = await EnrollmentService.isEnrolled(socket.data.userId, roomId)
        if (!isEnrolled) {
            socket.emit('chat:error', {
                message: 'Acesso negado: você não possui matrícula neste curso.'
            })
            return
        }

        const previousRoomId = socket.data.roomId
        if (previousRoomId && previousRoomId !== roomId) {
            await socket.leave(`room:${previousRoomId}`)
        }

        await socket.join(`room:${roomId}`)
        socket.data.roomId = roomId

        await presence.publish(roomId)
        if (previousRoomId && previousRoomId !== roomId) {
            await presence.publish(previousRoomId)
        }
    }
})
