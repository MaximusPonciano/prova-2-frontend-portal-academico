import express from 'express'
import fileUpload from 'express-fileupload'
import chalk from 'chalk'
import initApp from './bootstrap/app.js'
import ParseCookiesMiddleware from './app/Http/Middlewares/ParseCookiesMiddleware.js'
import MetricsMiddleware from './app/Http/Middlewares/MetricsMiddleware.js'
import router from './routes/router.js'

initApp()

const DEFAULT_PORT = 3000
const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024
const port = Number(process.env.NODE_WEB_PORT || DEFAULT_PORT)

const web = express()
web.use(express.json())
web.use(express.urlencoded({ extended: true }))
web.use(ParseCookiesMiddleware)
web.use(MetricsMiddleware)
web.use(
    fileUpload({
        limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
        abortOnLimit: true
    })
)

web.use('/', router)

web.listen(port, () => {
    console.log(chalk.green(`Servidor nodeweb rodando na porta ${port}`))
})
