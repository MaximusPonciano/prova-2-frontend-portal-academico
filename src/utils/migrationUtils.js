export async function ensureMigrationsTable(db) {
    await db.query(`
        CREATE TABLE IF NOT EXISTS migrations (
            id SERIAL PRIMARY KEY,
            name TEXT UNIQUE NOT NULL,
            batch INT NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function getExecutedMigrations(db) {
    const result = await db.query(`
        SELECT name, batch
        FROM migrations
        ORDER BY id ASC
    `)

    return result.rows.map((row) => row.name)
}
