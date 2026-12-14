import dotenv from 'dotenv'
import initRelations from '../database/relations.js'

export default function initApp() {
    dotenv.config({ quiet: true })
    initRelations()
}
