import UserModel from '../app/Models/UserModel.js'
import AddressModel from '../app/Models/AddressModel.js'
import CourseModel from '../app/Models/CourseModel.js'
import UserCourseModel from '../app/Models/UserCourseModel.js'
import MessageModel from '../app/Models/MessageModel.js'

const state = {
    isInitialized: false
}

export default function initRelations() {
    if (state.isInitialized) {
        return
    }

    UserModel.hasMany(AddressModel, {
        foreignKey: 'user_id',
        as: 'addresses'
    })
    AddressModel.belongsTo(UserModel, {
        foreignKey: 'user_id',
        as: 'user'
    })

    UserModel.belongsToMany(CourseModel, {
        through: UserCourseModel,
        foreignKey: 'user_id',
        otherKey: 'course_id',
        as: 'courses'
    })
    CourseModel.belongsToMany(UserModel, {
        through: UserCourseModel,
        foreignKey: 'course_id',
        otherKey: 'user_id',
        as: 'users'
    })

    CourseModel.hasMany(MessageModel, {
        foreignKey: 'course_id',
        as: 'messages'
    })
    MessageModel.belongsTo(CourseModel, {
        foreignKey: 'course_id',
        as: 'course'
    })

    UserModel.hasMany(MessageModel, {
        foreignKey: 'user_id',
        as: 'messages'
    })
    MessageModel.belongsTo(UserModel, {
        foreignKey: 'user_id',
        as: 'user'
    })

    state.isInitialized = true
}
