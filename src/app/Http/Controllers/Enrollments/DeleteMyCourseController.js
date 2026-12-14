import EnrollmentService from '../../../Services/EnrollmentService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function DeleteMyCourseController(request, response) {
    const courseId = Number(request.params.courseId)
    if (!Number.isInteger(courseId) || courseId <= 0) {
        return response.status(400).json({ error: 'ID de curso inválido' })
    }

    try {
        await EnrollmentService.unenroll(request.userId, courseId)
        return response.status(204).send()
    } catch (error) {
        return sendErrorResponse(response, error, 'DeleteMyCourseController')
    }
}
