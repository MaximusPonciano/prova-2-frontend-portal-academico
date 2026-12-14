import { configDotenv } from 'dotenv'
import { Sequelize } from 'sequelize'

configDotenv({ quiet: true })

const sequelize = new Sequelize(
    process.env.POSTGRES_DB,
    process.env.POSTGRES_USER,
    process.env.POSTGRES_PASSWORD || undefined,
    {
        host: process.env.POSTGRES_HOST,
        port: Number(process.env.POSTGRES_PORT || 5432),
        dialect: 'postgres',
        logging: false
    }
)

export default sequelize
