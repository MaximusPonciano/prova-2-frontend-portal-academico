import fs from 'node:fs/promises'
import path from 'node:path'
import bcrypt from 'bcrypt'
import { Op } from 'sequelize'
import CONSTANTS from '../../bootstrap/config.js'
import UserModel from '../Models/UserModel.js'
import AddressModel from '../Models/AddressModel.js'
import CourseModel from '../Models/CourseModel.js'
import { createHttpError } from '../../utils/httpError.js'
import { buildPaginatedResponse } from '../../utils/pagination.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import CacheService from './CacheService.js'

const SYNC_ELASTIC_QUEUE = 'sync-elastic'

const dispatchUserSync = async (safeUser) => {
    try {
        await SyncElasticJob.dispatch(SYNC_ELASTIC_QUEUE, {
            action: 'index',
            user: {
                id: safeUser.id,
                name: safeUser.name,
                email: safeUser.email
            }
        })
    } catch (error) {
        console.error('Falha ao despachar SyncElasticJob:', error)
    }
}

const BCRYPT_SALT_ROUNDS = 10
const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp']
const MIME_BY_EXTENSION = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp'
}

export function sanitizeUser(userInstance) {
    const plain =
        typeof userInstance?.toJSON === 'function' ? userInstance.toJSON() : { ...userInstance }
    const { password: _removed, ...safeUser } = plain
    return safeUser
}

const extractExtension = (fileName) => {
    const ext = path
        .extname(fileName || '')
        .replace('.', '')
        .toLowerCase()
    return ext
}

const removeFileIfExists = async (filePath) => {
    try {
        await fs.unlink(filePath)
    } catch (error) {
        if (error?.code !== 'ENOENT') {
            console.error('Erro ao remover arquivo anterior:', error)
        }
    }
}

const UserService = {
    async listPaginated({ page, limit, offset }) {
        const { count, rows } = await UserModel.findAndCountAll({
            attributes: { exclude: ['password'] },
            order: [['id', 'ASC']],
            limit,
            offset
        })

        return buildPaginatedResponse({
            page,
            limit,
            total: count,
            data: rows.map((row) => sanitizeUser(row))
        })
    },

    async register({ name, email, password }) {
        const normalizedEmail = email.trim().toLowerCase()
        const existingUser = await UserModel.findOne({ where: { email: normalizedEmail } })

        if (existingUser) {
            throw createHttpError(409, 'Já existe um usuário cadastrado com este e-mail')
        }

        const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)
        const createdUser = await UserModel.create({
            name: name.trim(),
            email: normalizedEmail,
            password: passwordHash
        })

        const safeUser = sanitizeUser(createdUser)
        await CacheService.invalidatePrefix('users')
        await dispatchUserSync(safeUser)
        return safeUser
    },

    async findMe(userId) {
        const user = await UserModel.findByPk(userId, {
            attributes: { exclude: ['password'] },
            include: [
                { model: AddressModel, as: 'addresses' },
                {
                    model: CourseModel,
                    as: 'courses',
                    through: { attributes: [] }
                }
            ]
        })

        if (!user) {
            throw createHttpError(404, 'Usuário não encontrado')
        }

        return sanitizeUser(user)
    },

    async updateMe(userId, { name, email }) {
        const user = await UserModel.findByPk(userId)

        if (!user) {
            throw createHttpError(404, 'Usuário não encontrado')
        }

        const updates = {}

        if (name !== undefined) {
            updates.name = name.trim()
        }

        if (email !== undefined) {
            const normalizedEmail = email.trim().toLowerCase()
            const conflict = await UserModel.findOne({
                where: {
                    email: normalizedEmail,
                    id: { [Op.ne]: userId }
                }
            })

            if (conflict) {
                throw createHttpError(409, 'Este e-mail já está em uso por outro usuário')
            }

            updates.email = normalizedEmail
        }

        await user.update(updates)
        const safeUser = sanitizeUser(user)
        await CacheService.invalidatePrefix('users')
        await dispatchUserSync(safeUser)
        return safeUser
    },

    async updateMyPicture(userId, uploadedFile) {
        if (!uploadedFile) {
            throw createHttpError(400, 'Nenhum arquivo de imagem foi enviado')
        }

        const extension = extractExtension(uploadedFile.name)
        const isAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.includes(extension)

        if (!isAllowedExtension) {
            throw createHttpError(
                400,
                `Extensão inválida. Permitidas: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`
            )
        }

        const user = await UserModel.findByPk(userId)
        if (!user) {
            throw createHttpError(404, 'Usuário não encontrado')
        }

        await fs.mkdir(CONSTANTS.STORAGE_USERS_DIR, { recursive: true })

        const previousPicture = user.picture
        const fileName = `user-${userId}-${Date.now()}.${extension}`
        const destinationPath = path.join(CONSTANTS.STORAGE_USERS_DIR, fileName)

        await uploadedFile.mv(destinationPath)
        await user.update({ picture: fileName })

        if (previousPicture) {
            const previousPath = path.join(
                CONSTANTS.STORAGE_USERS_DIR,
                path.basename(previousPicture)
            )
            await removeFileIfExists(previousPath)
        }

        await CacheService.invalidatePrefix('users')
        return sanitizeUser(user)
    },

    async getMyPicture(userId) {
        const user = await UserModel.findByPk(userId, {
            attributes: ['id', 'picture']
        })

        if (!user || !user.picture) {
            throw createHttpError(404, 'Usuário ainda não possui foto cadastrada')
        }

        const safeFileName = path.basename(user.picture)
        const filePath = path.join(CONSTANTS.STORAGE_USERS_DIR, safeFileName)

        try {
            await fs.access(filePath)
        } catch (_error) {
            throw createHttpError(404, 'Arquivo de foto não encontrado no armazenamento')
        }

        const extension = extractExtension(safeFileName)
        const contentType = MIME_BY_EXTENSION[extension] ?? 'application/octet-stream'

        return { filePath, contentType }
    }
}

export default UserService
