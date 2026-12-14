import express from 'express'
import chalk from 'chalk'
import initApp from './bootstrap/app.js'
import postgres from './database/connections/postgres.js'

initApp()

const DEFAULT_PORT = 3000
const port = Number(process.env.NODE_WEB_PORT || DEFAULT_PORT)

const web = express()
web.use(express.json())
web.use(express.urlencoded({ extended: true }))

web.get('/health', async (_request, response) => {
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
web.get('/metrics', (_request, response) => {
    return response.status(200).type('text/plain').send('# metrics placeholder\n')
})

web.listen(port, () => {
    console.log(chalk.green(`Servidor nodeweb rodando na porta ${port}`))
})
