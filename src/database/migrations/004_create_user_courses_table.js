export async function up(client) {
    await client.query(`
        CREATE TABLE IF NOT EXISTS user_courses (
            user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, course_id)
        )
    `)
}

export async function down(client) {
    await client.query('DROP TABLE IF EXISTS user_courses CASCADE')
}
