import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const AddressModel = sequelize.define(
    'Address',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        name: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        district: {
            type: DataTypes.STRING(120),
            allowNull: false
        },
        city: {
            type: DataTypes.STRING(120),
            allowNull: false
        }
    },
    {
        tableName: 'addresses',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
)

export default AddressModel
