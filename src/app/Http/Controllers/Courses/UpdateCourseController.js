import { z } from 'zod'
import CourseService from '../../../Services/CourseService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const updateCourseSchema = z
    .object({
        name: z.string().trim().min(2, 'Nome do curso inválido').max(150).optional(),
        professor: z.string().trim().min(2, 'Professor inválido').max(150).optional(),
        description: z.string().trim().max(1000).nullable().optional()
    })
    .refine(
        (data) =>
            data.name !== undefined ||
            data.professor !== undefined ||
            data.description !== undefined,
        { message: 'Informe ao menos um campo para atualizar o curso' }
    )

export default async function UpdateCourseController(request, response) {
    const courseId = Number(request.params.id)
    if (!Number.isInteger(courseId) || courseId <= 0) {
        return response.status(400).json({ error: 'ID de curso inválido' })
    }

    const parsed = updateCourseSchema.safeParse(request.body)
    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados de curso inválidos'
        return response.status(400).json({ error: message })
    }

    try {
        const updated = await CourseService.update(courseId, parsed.data)
        return response.status(200).json(updated)
    } catch (error) {
        return sendErrorResponse(response, error, 'UpdateCourseController')
    }
}
