import { z } from 'zod'
import UserService from '../../Services/UserService.js'
import { sendErrorResponse } from '../../../utils/httpError.js'

const updateMeSchema = z
    .object({
        name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(150).optional(),
        email: z.string().email('E-mail inválido').max(180).optional()
    })
    .refine(
        (data) => data.name !== undefined || data.email !== undefined,
        { message: 'Informe ao menos nome ou e-mail para atualizar' }
    )

export default async function UpdateMeController(request, response) {
    const parsed = updateMeSchema.safeParse(request.body)

    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados inválidos para atualização'
        return response.status(400).json({ error: message })
    }

    try {
        const updatedUser = await UserService.updateMe(request.userId, parsed.data)
        return response.status(200).json(updatedUser)
    } catch (error) {
        return sendErrorResponse(response, error, 'UpdateMeController')
    }
}
