import { Op } from 'sequelize'
import CourseModel from '../Models/CourseModel.js'
import { createHttpError } from '../../utils/httpError.js'
import { buildPaginatedResponse } from '../../utils/pagination.js'
import CacheService from './CacheService.js'

const CourseService = {
    async listPaginated({ page, limit, offset }) {
        const { count, rows } = await CourseModel.findAndCountAll({
            order: [['id', 'ASC']],
            limit,
            offset
        })

        return buildPaginatedResponse({
            page,
            limit,
            total: count,
            data: rows
        })
    },

    async create({ name, professor, description }) {
        const normalizedName = name.trim()
        const existing = await CourseModel.findOne({ where: { name: normalizedName } })

        if (existing) {
            throw createHttpError(409, 'Já existe um curso cadastrado com este nome')
        }

        const created = await CourseModel.create({
            name: normalizedName,
            professor: professor.trim(),
            description: description?.trim() ?? null
        })

        await CacheService.invalidatePrefix('courses')
        return created
    },

    async update(courseId, { name, professor, description }) {
        const course = await CourseModel.findByPk(courseId)

        if (!course) {
            throw createHttpError(404, 'Curso não encontrado')
        }

        const updates = {}

        if (name !== undefined) {
            const normalizedName = name.trim()
            const conflict = await CourseModel.findOne({
                where: {
                    name: normalizedName,
                    id: { [Op.ne]: courseId }
                }
            })

            if (conflict) {
                throw createHttpError(409, 'Já existe outro curso com este nome')
            }

            updates.name = normalizedName
        }

        if (professor !== undefined) {
            updates.professor = professor.trim()
        }

        if (description !== undefined) {
            updates.description = description === null ? null : description.trim()
        }

        await course.update(updates)
        await CacheService.invalidatePrefix('courses')
        return course
    },

    async remove(courseId) {
        const deletedCount = await CourseModel.destroy({ where: { id: courseId } })

        if (deletedCount === 0) {
            throw createHttpError(404, 'Curso não encontrado')
        }

        await CacheService.invalidatePrefix('courses')
    }
}

export default CourseService
