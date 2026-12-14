import { Router } from 'express'
import postgres from '../database/connections/postgres.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import LoginController from '../app/Http/Controllers/LoginController.js'
import RegisterUserController from '../app/Http/Controllers/RegisterUserController.js'
import GetMeController from '../app/Http/Controllers/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/UpdateMeController.js'
import UploadMyPictureController from '../app/Http/Controllers/UploadMyPictureController.js'
import GetMyPictureController from '../app/Http/Controllers/GetMyPictureController.js'

const router = Router()

router.get('/health', async (_request, response) => {
    try {
        await postgres.query('SELECT 1')
        return response.status(200).json({
            status: 'ok',
            database: 'connected'
        })
    } catch (error) {
        console.error('Erro no healthcheck do Postgres:', error)
        return response.status(503).json({
            status: 'error',
            database: 'disconnected'
        })
    }
})

// Endpoint interno para o Prometheus (bloqueado externamente no Nginx com 404)
router.get('/metrics', (_request, response) => {
    return response.status(200).type('text/plain').send('# metrics placeholder\n')
})

// Rotas publicas
router.post('/login', LoginController)
router.post('/users', RegisterUserController)

// Unico AuthMiddleware protege toda a API privada abaixo
router.use(AuthMiddleware)

// API Contextual (/me)
router.get('/me', GetMeController)
router.put('/me', UpdateMeController)
router.post('/me/picture', UploadMyPictureController)
router.get('/me/picture', GetMyPictureController)

export default router
