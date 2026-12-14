import { z } from 'zod'
import UserService from '../../../Services/UserService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const registerSchema = z.object({
    name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(150),
    email: z.string().email('E-mail inválido').max(180),
    password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').max(128)
})

export default async function RegisterUserController(request, response) {
    const parsed = registerSchema.safeParse(request.body)

    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados de cadastro inválidos'
        return response.status(400).json({ error: message })
    }

    try {
        const createdUser = await UserService.register(parsed.data)
        return response.status(201).json(createdUser)
    } catch (error) {
        return sendErrorResponse(response, error, 'RegisterUserController')
    }
}
