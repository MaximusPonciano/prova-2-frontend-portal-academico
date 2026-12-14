import EnrollmentService from '../../../Services/EnrollmentService.js'
import MessageService from '../../../Services/MessageService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function ListCourseMessagesController(request, response) {
    const courseId = Number(request.params.id)
    if (!Number.isInteger(courseId) || courseId <= 0) {
        return response.status(400).json({ error: 'ID de curso inválido' })
    }

    try {
        const isEnrolled = await EnrollmentService.isEnrolled(request.userId, courseId)
        if (!isEnrolled) {
            return response
                .status(403)
                .json({ error: 'Você precisa estar matriculado neste curso para acessar a sala' })
        }

        const messages = await MessageService.listRecentByCourse(courseId, request.query.limit)
        return response.status(200).json(messages)
    } catch (error) {
        return sendErrorResponse(response, error, 'ListCourseMessagesController')
    }
}
