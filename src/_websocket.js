import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import jwt from 'jsonwebtoken'
import { Server } from 'socket.io'
import initApp from './bootstrap/app.js'
import loadEvents from './utils/loadEvents.js'
import { createRoomPresence } from './utils/presence.js'
import rabbit from './database/connections/rabbit.js'
import UserModel from './app/Models/UserModel.js'

initApp()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const program = new Command()

program
    .name('websocket')
    .description('Servidor WebSocket do Portal Academico (Socket.IO + RabbitMQ fanout)')
    .option('--exchange <exchange>', 'Exchange fanout assinado por este servidor')
    .option('--port <port>', 'Porta interna do servidor WebSocket')
    .parse(process.argv)

const options = program.opts()
const exchange = options.exchange || 'notifications'
const port = Number(options.port || 3001)

const extractAuthCookie = (cookieHeader) => {
    if (!cookieHeader || typeof cookieHeader !== 'string') {
        return null
    }
    const entries = cookieHeader.split(';').map((item) => item.trim())
    const match = entries.find((item) => item.startsWith('auth_token='))
    if (!match) {
        return null
    }
    return decodeURIComponent(match.slice('auth_token='.length))
}

const events = await loadEvents(path.join(__dirname, 'app', 'Events'))

if (Object.keys(events).length === 0) {
    console.warn('Atenção: nenhum Event registrado em app/Events')
}

const httpServer = createServer()
const io = new Server(httpServer, { serveClient: false })

// Autenticacao obrigatoria no handshake via cookie auth_token
io.use(async (socket, next) => {
    const token = extractAuthCookie(socket.handshake.headers.cookie)
    if (!token) {
        return next(new Error('Token ausente'))
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const userId = Number(decoded.id)
        const user = await UserModel.findByPk(userId, { attributes: ['id', 'name'] })

        if (!user) {
            return next(new Error('Usuário não encontrado'))
        }

        socket.data.userId = user.id
        socket.data.userName = user.name
        return next()
    } catch (_error) {
        return next(new Error('Token inválido ou expirado'))
    }
})

await rabbit.connect()

const notify = (event, payload) => rabbit.notify(exchange, event, payload)
const presence = createRoomPresence({ io, notify })

io.on('connection', (socket) => {
    console.log(`Socket conectado: ${socket.id} (userId=${socket.data.userId})`)

    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify, presence }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
                socket.emit('chat:error', { message: 'Erro ao processar evento do chat.' })
            })
        })
    }

    socket.on('disconnect', () => {
        const previousRoomId = socket.data.roomId
        socket.data.roomId = null
        console.log(`Socket desconectado: ${socket.id} (userId=${socket.data.userId})`)
        if (previousRoomId) {
            presence
                .publish(previousRoomId)
                .catch((error) => console.error('Erro ao atualizar presença:', error))
        }
    })
})

// Fila dinamica exclusiva deste processo ligada ao exchange fanout
await rabbit.subscribe(exchange, (event, payload) => {
    if (event === 'presence:instance') {
        presence.receive(payload)
        return
    }

    if (payload?.roomId) {
        io.to(`room:${payload.roomId}`).emit(event, payload)
        return
    }

    io.emit(event, payload)
})

const shutdown = async () => {
    console.log('\nEncerrando websocket...')
    io.close()
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', () => void shutdown())
process.on('SIGTERM', () => void shutdown())

httpServer.listen(port, () => {
    console.log(`Websocket iniciado na porta ${port}. Exchange: ${exchange}`)
})
