import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const CONSTANTS = {
    DIR: path.resolve(__dirname, '..'),
    STORAGE_USERS_DIR: path.resolve(__dirname, '..', 'storage', 'users')
}

export default CONSTANTS
