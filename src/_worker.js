import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import initApp from './bootstrap/app.js'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

initApp()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const program = new Command()

program
    .name('worker')
    .description('Worker RabbitMQ do Portal Academico')
    .option('--queue <queue>', 'Nome da fila RabbitMQ')
    .parse(process.argv)

const options = program.opts()
const queue = options.queue || 'default'

const jobsPath = path.join(__dirname, 'app', 'Jobs')
const jobs = await loadJobs(jobsPath)

if (Object.keys(jobs).length === 0) {
    console.warn('Atenção: nenhum Job registrado em app/Jobs')
}

const shutdown = async () => {
    console.log('\nEncerrando worker...')
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', () => void shutdown())
process.on('SIGTERM', () => void shutdown())

await rabbit.connect()
console.log(`Worker iniciado. Aguardando mensagens na fila: ${queue}`)

const parseMessage = (msg) => {
    try {
        const data = JSON.parse(msg.content.toString())
        return { jobName: data.job ?? null, payload: data.payload ?? {} }
    } catch (error) {
        console.error('Falha ao interpretar mensagem da fila:', error)
        return { jobName: null, payload: null }
    }
}

await rabbit.consume(queue, async (msg) => {
    const { jobName, payload } = parseMessage(msg)

    if (!jobName || !jobs[jobName]) {
        console.error(`Job não encontrado na fila ${queue}: ${jobName}`)
        return
    }

    try {
        await jobs[jobName](payload)
        console.log(`Job executado [${queue}]: ${jobName}`)
    } catch (error) {
        console.error(`Erro ao executar job ${jobName}:`, error)
    }
})
