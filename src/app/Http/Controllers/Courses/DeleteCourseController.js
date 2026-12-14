import CourseService from '../../../Services/CourseService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

export default async function DeleteCourseController(request, response) {
    const courseId = Number(request.params.id)
    if (!Number.isInteger(courseId) || courseId <= 0) {
        return response.status(400).json({ error: 'ID de curso inválido' })
    }

    try {
        await CourseService.remove(courseId)
        return response.status(204).send()
    } catch (error) {
        return sendErrorResponse(response, error, 'DeleteCourseController')
    }
}
