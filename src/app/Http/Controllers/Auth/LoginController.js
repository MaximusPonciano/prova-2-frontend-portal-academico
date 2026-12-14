import { z } from 'zod'
import AuthService from '../../../Services/AuthService.js'
import { sendErrorResponse } from '../../../../utils/httpError.js'

const loginSchema = z.object({
    email: z.string().email('E-mail inválido'),
    password: z.string().min(1, 'Senha obrigatória')
})

export default async function LoginController(request, response) {
    const parsed = loginSchema.safeParse(request.body)

    if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? 'Dados de login inválidos'
        return response.status(400).json({ error: message })
    }

    try {
        const { token, expiresIn, user } = await AuthService.login(parsed.data)

        response.cookie('auth_token', token, {
            path: '/',
            maxAge: expiresIn * 1000,
            sameSite: 'strict'
        })

        return response.status(200).json({ token, user })
    } catch (error) {
        return sendErrorResponse(response, error, 'LoginController')
    }
}
