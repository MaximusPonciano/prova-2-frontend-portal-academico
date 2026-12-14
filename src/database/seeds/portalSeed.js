import bcrypt from 'bcrypt'

const BCRYPT_SALT_ROUNDS = 10
const DEFAULT_PASSWORD_PLAIN = '123456'

const SEED_USERS = [
    { name: 'Maximus Ponciano', email: 'teste@exemplo.com' },
    { name: 'Ana Clara Silva', email: 'ana.silva@exemplo.com' },
    { name: 'Bruno Henrique Souza', email: 'bruno.souza@exemplo.com' },
    { name: 'Camila Ferreira', email: 'camila.ferreira@exemplo.com' },
    { name: 'Daniel Oliveira', email: 'daniel.oliveira@exemplo.com' },
    { name: 'Eduarda Costa', email: 'eduarda.costa@exemplo.com' },
    { name: 'Felipe Martins', email: 'felipe.martins@exemplo.com' },
    { name: 'Gabriela Santos', email: 'gabriela.santos@exemplo.com' },
    { name: 'Henrique Almeida', email: 'henrique.almeida@exemplo.com' },
    { name: 'Isabela Rocha', email: 'isabela.rocha@exemplo.com' },
    { name: 'Joao Pedro Lima', email: 'joao.lima@exemplo.com' },
    { name: 'Larissa Mendes', email: 'larissa.mendes@exemplo.com' }
]

const SEED_COURSES = [
    {
        name: 'Arquitetura de Frontend',
        professor: 'Prof. Luan Lourenco',
        description: 'Vite, React, TypeScript strict, cache, observabilidade, WebSockets e MCP.'
    },
    {
        name: 'Desenvolvimento Web',
        professor: 'Prof. Luan Lourenco',
        description: 'APIs REST com Node.js, Express, Sequelize, Postgres, JWT e filas.'
    },
    {
        name: 'Banco de Dados Avancado',
        professor: 'Prof. Carla Nogueira',
        description: 'Modelagem relacional, indices, transacoes e busca distribuida.'
    },
    {
        name: 'Engenharia de Software',
        professor: 'Prof. Ricardo Tavares',
        description: 'Codigo limpo, testes automatizados, arquitetura e entrega continua.'
    }
]

const seedUsers = async (client, passwordHash) => {
    for (const user of SEED_USERS) {
        await client.query(
            `INSERT INTO users (name, email, password)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING`,
            [user.name, user.email, passwordHash]
        )
    }

    const result = await client.query('SELECT id, email FROM users ORDER BY id ASC')
    return new Map(result.rows.map((row) => [row.email, row.id]))
}

const seedCourses = async (client) => {
    for (const course of SEED_COURSES) {
        await client.query(
            `INSERT INTO courses (name, professor, description)
             VALUES ($1, $2, $3)
             ON CONFLICT (name) DO NOTHING`,
            [course.name, course.professor, course.description]
        )
    }

    const result = await client.query('SELECT id, name FROM courses ORDER BY id ASC')
    return new Map(result.rows.map((row) => [row.name, row.id]))
}

const seedAddresses = async (client, userIdByEmail) => {
    const testUserId = userIdByEmail.get('teste@exemplo.com')
    const anaUserId = userIdByEmail.get('ana.silva@exemplo.com')

    if (!testUserId || !anaUserId) {
        return
    }

    const existing = await client.query('SELECT COUNT(*)::int AS total FROM addresses')
    if (existing.rows[0].total > 0) {
        return
    }

    const addresses = [
        { userId: testUserId, name: 'Av. Brasil, 1200', district: 'Centro', city: 'Atibaia' },
        {
            userId: testUserId,
            name: 'Rua das Flores, 45',
            district: 'Alvinopolis',
            city: 'Atibaia'
        },
        {
            userId: anaUserId,
            name: 'Rua Paulista, 890',
            district: 'Jardim Paulista',
            city: 'Braganca Paulista'
        }
    ]

    for (const address of addresses) {
        await client.query(
            `INSERT INTO addresses (user_id, name, district, city)
             VALUES ($1, $2, $3, $4)`,
            [address.userId, address.name, address.district, address.city]
        )
    }
}

const seedEnrollments = async (client, userIdByEmail, courseIdByName) => {
    const pairs = [
        ['teste@exemplo.com', 'Arquitetura de Frontend'],
        ['teste@exemplo.com', 'Desenvolvimento Web'],
        ['ana.silva@exemplo.com', 'Arquitetura de Frontend'],
        ['bruno.souza@exemplo.com', 'Arquitetura de Frontend'],
        ['camila.ferreira@exemplo.com', 'Banco de Dados Avancado']
    ]

    for (const [email, courseName] of pairs) {
        const userId = userIdByEmail.get(email)
        const courseId = courseIdByName.get(courseName)

        if (!userId || !courseId) {
            continue
        }

        await client.query(
            `INSERT INTO user_courses (user_id, course_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, course_id) DO NOTHING`,
            [userId, courseId]
        )
    }
}

const seedMessages = async (client, userIdByEmail, courseIdByName) => {
    const existing = await client.query('SELECT COUNT(*)::int AS total FROM messages')
    if (existing.rows[0].total > 0) {
        return
    }

    const frontendCourseId = courseIdByName.get('Arquitetura de Frontend')
    const testUserId = userIdByEmail.get('teste@exemplo.com')
    const anaUserId = userIdByEmail.get('ana.silva@exemplo.com')

    if (!frontendCourseId || !testUserId || !anaUserId) {
        return
    }

    const messages = [
        { userId: anaUserId, text: 'Bem-vindos a sala de Arquitetura de Frontend.' },
        { userId: testUserId, text: 'Ambiente Docker e banco inicializados com sucesso.' }
    ]

    for (const message of messages) {
        await client.query(
            `INSERT INTO messages (course_id, user_id, text)
             VALUES ($1, $2, $3)`,
            [frontendCourseId, message.userId, message.text]
        )
    }
}

export default async function runPortalSeed(client) {
    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD_PLAIN, BCRYPT_SALT_ROUNDS)
    const userIdByEmail = await seedUsers(client, passwordHash)
    const courseIdByName = await seedCourses(client)
    await seedAddresses(client, userIdByEmail)
    await seedEnrollments(client, userIdByEmail, courseIdByName)
    await seedMessages(client, userIdByEmail, courseIdByName)
}
