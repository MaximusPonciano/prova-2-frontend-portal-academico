import { Op } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'
import CourseModel from '../Models/CourseModel.js'
import UserCourseModel from '../Models/UserCourseModel.js'
import UserModel from '../Models/UserModel.js'
import { createHttpError } from '../../utils/httpError.js'

const EnrollmentService = {
    async isEnrolled(userId, courseId) {
        const record = await UserCourseModel.findOne({
            where: { user_id: userId, course_id: courseId }
        })
        return Boolean(record)
    },

    async listMyCourses(userId) {
        const user = await UserModel.findByPk(userId, {
            attributes: ['id'],
            include: [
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

        return user.courses ?? []
    },

    async syncMyCourses(userId, rawCourseIds) {
        const uniqueCourseIds = [...new Set(rawCourseIds)]

        if (uniqueCourseIds.length > 0) {
            const validCoursesCount = await CourseModel.count({
                where: { id: { [Op.in]: uniqueCourseIds } }
            })

            if (validCoursesCount !== uniqueCourseIds.length) {
                throw createHttpError(400, 'Um ou mais cursos informados não existem')
            }
        }

        await sequelize.transaction(async (transaction) => {
            await UserCourseModel.destroy({
                where: { user_id: userId },
                transaction
            })

            if (uniqueCourseIds.length === 0) {
                return
            }

            const rows = uniqueCourseIds.map((courseId) => ({
                user_id: userId,
                course_id: courseId
            }))

            await UserCourseModel.bulkCreate(rows, { transaction })
        })

        return EnrollmentService.listMyCourses(userId)
    },

    async unenroll(userId, courseId) {
        const deletedCount = await UserCourseModel.destroy({
            where: { user_id: userId, course_id: courseId }
        })

        if (deletedCount === 0) {
            throw createHttpError(404, 'Matrícula não encontrada para este curso')
        }
    }
}

export default EnrollmentService
