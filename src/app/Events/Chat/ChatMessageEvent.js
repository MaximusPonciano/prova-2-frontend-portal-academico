import { createEvent } from '../../../utils/event.js'
import EnrollmentService from '../../Services/EnrollmentService.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

const SAVE_MESSAGE_QUEUE = 'save-message'

export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = typeof payload?.text === 'string' ? payload.text.trim() : ''

        if (!Number.isInteger(roomId) || roomId <= 0 || !text) {
            return
        }

        const isEnrolled = await EnrollmentService.isEnrolled(socket.data.userId, roomId)
        if (!isEnrolled) {
            socket.emit('chat:error', {
                message: 'Você não possui permissão para enviar mensagens nesta sala.'
            })
            return
        }

        const messagePayload = {
            roomId,
            userId: socket.data.userId,
            userName: socket.data.userName,
            text,
            createdAt: new Date().toISOString()
        }

        // Distribui imediatamente pelo exchange fanout e delega gravacao no Postgres ao worker
        await notify('chat:message', messagePayload)
        await SaveMessageJob.dispatch(SAVE_MESSAGE_QUEUE, messagePayload)
    }
})
