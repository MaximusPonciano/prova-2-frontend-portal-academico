import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'

const DEFAULT_HISTORY_LIMIT = 50
const MAX_HISTORY_LIMIT = 100

const MessageService = {
    async create({ courseId, userId, text }) {
        const created = await MessageModel.create({
            course_id: Number(courseId),
            user_id: Number(userId),
            text: text.trim()
        })

        return {
            id: created.id,
            roomId: created.course_id,
            userId: created.user_id,
            text: created.text,
            createdAt: created.created_at
        }
    },

    async listRecentByCourse(courseId, rawLimit = DEFAULT_HISTORY_LIMIT) {
        const parsedLimit = Number(rawLimit)
        const limit =
            Number.isInteger(parsedLimit) && parsedLimit >= 1
                ? Math.min(parsedLimit, MAX_HISTORY_LIMIT)
                : DEFAULT_HISTORY_LIMIT

        const rows = await MessageModel.findAll({
            where: { course_id: Number(courseId) },
            include: [
                {
                    model: UserModel,
                    as: 'user',
                    attributes: ['id', 'name']
                }
            ],
            order: [['id', 'DESC']],
            limit
        })

        return rows.reverse().map((row) => ({
            id: row.id,
            roomId: row.course_id,
            userId: row.user_id,
            userName: row.user?.name ?? `Usuário #${row.user_id}`,
            text: row.text,
            createdAt: row.created_at
        }))
    }
}

export default MessageService
