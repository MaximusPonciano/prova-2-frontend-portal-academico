import { configDotenv } from 'dotenv'
import { connect as amqpConnect } from 'amqplib'
import { sleep } from '../../utils/sleep.js'

configDotenv({ quiet: true })

const MAX_CONNECT_ATTEMPTS = 15
const RETRY_DELAY_MS = 3000

const state = {
    connection: null,
    channel: null
}

const getRabbitOptions = () => {
    const isDocker = process.env.IS_DOCKER === 'true'
    const hostname = process.env.RABBITMQ_HOST || (isDocker ? 'rabbitmq_host' : 'localhost')
    const port = Number(process.env.RABBITMQ_PORT || 5672)

    return {
        protocol: 'amqp',
        hostname,
        port,
        username: process.env.RABBITMQ_USER || 'guest',
        password: process.env.RABBITMQ_PASSWORD || 'guest'
    }
}

const connect = async () => {
    if (state.connection) {
        return state.connection
    }

    const options = getRabbitOptions()

    for (let attempt = 1; attempt <= MAX_CONNECT_ATTEMPTS; attempt += 1) {
        try {
            state.connection = await amqpConnect(options)
            state.connection.on('close', () => {
                state.connection = null
                state.channel = null
            })
            return state.connection
        } catch (error) {
            if (attempt === MAX_CONNECT_ATTEMPTS) {
                console.error(
                    `RabbitMQ falhou apos ${MAX_CONNECT_ATTEMPTS} tentativas (${options.hostname}:${options.port}).`
                )
                throw error
            }
            console.warn(
                `RabbitMQ indisponivel (tentativa ${attempt}/${MAX_CONNECT_ATTEMPTS}), tentando novamente...`
            )
            await sleep(RETRY_DELAY_MS)
        }
    }

    return null
}

const createChannel = async () => {
    if (state.channel) {
        return state.channel
    }
    const conn = await connect()
    state.channel = await conn.createChannel()
    return state.channel
}

const assertQueue = async (queue, options = { durable: true }) => {
    const ch = await createChannel()
    await ch.assertQueue(queue, options)
    return ch
}

const assertExchange = async (exchange, type = 'fanout', options = { durable: false }) => {
    const ch = await createChannel()
    await ch.assertExchange(exchange, type, options)
    return ch
}

const rabbit = {
    connect,
    isConnected: () => state.connection !== null,
    assertQueue,
    assertExchange,

    notify: async (exchange, event, payload) => {
        const ch = await assertExchange(exchange)
        const message = Buffer.from(JSON.stringify({ event, payload }))
        return ch.publish(exchange, '', message)
    },

    subscribe: async (exchange, onNotification) => {
        const ch = await assertExchange(exchange)
        const { queue } = await ch.assertQueue('', { exclusive: true })
        await ch.bindQueue(queue, exchange, '')

        return ch.consume(
            queue,
            (msg) => {
                if (!msg) {
                    return
                }
                const { event, payload } = JSON.parse(msg.content.toString())
                onNotification(event, payload)
            },
            { noAck: true }
        )
    },

    publish: async (queue, message, options = { persistent: true }) => {
        const ch = await assertQueue(queue)
        const serialized = typeof message === 'string' ? message : JSON.stringify(message)
        return ch.sendToQueue(queue, Buffer.from(serialized), options)
    },

    consume: async (queue, onMessage, options = { noAck: false }) => {
        const ch = await assertQueue(queue)
        return ch.consume(
            queue,
            async (msg) => {
                if (!msg) {
                    return
                }
                await onMessage(msg, ch)
                if (!options.noAck) {
                    ch.ack(msg)
                }
            },
            options
        )
    },

    close: async () => {
        if (state.channel) {
            await state.channel.close()
            state.channel = null
        }
        if (state.connection) {
            await state.connection.close()
            state.connection = null
        }
    }
}

export default rabbit
