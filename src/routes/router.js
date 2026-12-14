import { Router } from 'express'
import postgres from '../database/connections/postgres.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import RegisterUserController from '../app/Http/Controllers/Auth/RegisterUserController.js'
import GetMeController from '../app/Http/Controllers/Me/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/Me/UpdateMeController.js'
import UploadMyPictureController from '../app/Http/Controllers/Me/UploadMyPictureController.js'
import GetMyPictureController from '../app/Http/Controllers/Me/GetMyPictureController.js'
import ListUsersController from '../app/Http/Controllers/Users/ListUsersController.js'
import ListMyAddressesController from '../app/Http/Controllers/Addresses/ListMyAddressesController.js'
import CreateMyAddressController from '../app/Http/Controllers/Addresses/CreateMyAddressController.js'
import UpdateMyAddressController from '../app/Http/Controllers/Addresses/UpdateMyAddressController.js'
import DeleteMyAddressController from '../app/Http/Controllers/Addresses/DeleteMyAddressController.js'
import ListCoursesController from '../app/Http/Controllers/Courses/ListCoursesController.js'
import CreateCourseController from '../app/Http/Controllers/Courses/CreateCourseController.js'
import UpdateCourseController from '../app/Http/Controllers/Courses/UpdateCourseController.js'
import DeleteCourseController from '../app/Http/Controllers/Courses/DeleteCourseController.js'
import SyncMyCoursesController from '../app/Http/Controllers/Enrollments/SyncMyCoursesController.js'
import DeleteMyCourseController from '../app/Http/Controllers/Enrollments/DeleteMyCourseController.js'
import SearchUsersController from '../app/Http/Controllers/Search/SearchUsersController.js'
import ListCourseMessagesController from '../app/Http/Controllers/Messages/ListCourseMessagesController.js'
import GetMetricsController from '../app/Http/Controllers/Metrics/GetMetricsController.js'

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
router.get('/metrics', GetMetricsController)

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

// Enderecos 1xN do usuario autenticado
router.get('/me/addresses', ListMyAddressesController)
router.post('/me/addresses', CreateMyAddressController)
router.put('/me/addresses/:id', UpdateMyAddressController)
router.delete('/me/addresses/:id', DeleteMyAddressController)

// Matricula NxN do usuario autenticado
router.post('/me/courses', SyncMyCoursesController)
router.delete('/me/courses/:courseId', DeleteMyCourseController)

// Diretorio paginado de usuarios
router.get('/users', ListUsersController)

// CRUD paginado de cursos e historico do chat da sala
router.get('/courses', ListCoursesController)
router.get('/courses/:id/messages', ListCourseMessagesController)
router.post('/courses', CreateCourseController)
router.put('/courses/:id', UpdateCourseController)
router.delete('/courses/:id', DeleteCourseController)

// Busca no Elasticsearch
router.get('/search/users', SearchUsersController)

export default router
