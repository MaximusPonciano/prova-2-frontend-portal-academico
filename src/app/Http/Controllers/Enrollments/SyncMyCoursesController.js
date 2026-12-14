import { z } from 'zod'
import EnrollmentService from '../../../Services/EnrollmentService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const syncCoursesSchema = z.object({
    courseIds: z.array(z.number().int().positive('ID de curso inválido'))
})

export default async function SyncMyCoursesController(request, response) {
    const parsed = syncCoursesSchema.safeParse(request.body)

    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Lista de courseIds inválida'
        return response.status(400).json({ error: message })
    }

    try {
        const courses = await EnrollmentService.syncMyCourses(request.userId, parsed.data.courseIds)
        return response.status(200).json({ courses })
    } catch (error) {
        return sendErrorResponse(response, error, 'SyncMyCoursesController')
    }
}
