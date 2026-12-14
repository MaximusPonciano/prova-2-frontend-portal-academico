import jwt from 'jsonwebtoken'

export default function AuthMiddleware(request, response, next) {
    const token = request.cookies?.auth_token

    if (!token) {
        return response.status(401).json({ error: 'Token ausente' })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        request.userId = Number(decoded.id)
        return next()
    } catch (error) {
        const message =
            error?.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
        return response.status(401).json({ error: message })
    }
}
