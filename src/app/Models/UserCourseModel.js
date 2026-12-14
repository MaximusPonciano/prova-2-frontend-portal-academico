import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const UserCourseModel = sequelize.define(
    'UserCourse',
    {
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false
        },
        course_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false
        }
    },
    {
        tableName: 'user_courses',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    }
)

export default UserCourseModel
