import { createJob } from '../../utils/job.js'
import MessageService from '../Services/MessageService.js'

const SaveMessageJob = createJob({
    name: 'SaveMessageJob',
    handle: async (payload) => {
        const courseId = Number(payload?.roomId ?? payload?.courseId)
        const userId = Number(payload?.userId)
        const text = typeof payload?.text === 'string' ? payload.text.trim() : ''

        if (!courseId || !userId || !text) {
            throw new Error('SaveMessageJob requer roomId, userId e text válidos.')
        }

        await MessageService.create({ courseId, userId, text })
    }
})

export default SaveMessageJob
