import { z } from 'zod'
import CourseService from '../../../Services/CourseService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const createCourseSchema = z.object({
    name: z.string().trim().min(2, 'Nome do curso obrigatório').max(150),
    professor: z.string().trim().min(2, 'Professor obrigatório').max(150),
    description: z.string().trim().max(1000).optional()
})

export default async function CreateCourseController(request, response) {
    const parsed = createCourseSchema.safeParse(request.body)

    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados de curso inválidos'
        return response.status(400).json({ error: message })
    }

    try {
        const created = await CourseService.create(parsed.data)
        return response.status(201).json(created)
    } catch (error) {
        return sendErrorResponse(response, error, 'CreateCourseController')
    }
}
