import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import UserModel from '../Models/UserModel.js'
import { createHttpError } from '../../utils/httpError.js'
import { sanitizeUser } from './UserService.js'

const DEFAULT_JWT_EXPIRES_IN = 86400

const AuthService = {
    async login({ email, password }) {
        const normalizedEmail = email.trim().toLowerCase()
        const user = await UserModel.findOne({ where: { email: normalizedEmail } })

        if (!user) {
            throw createHttpError(401, 'E-mail ou senha inválidos')
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            throw createHttpError(401, 'E-mail ou senha inválidos')
        }

        const expiresIn = Number(process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN)
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn }
        )

        return {
            token,
            expiresIn,
            user: sanitizeUser(user)
        }
    }
}

export default AuthService
