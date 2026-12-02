require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: 'localhost',
    port: 5432
})

const initSql = `
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE SCHEMA IF NOT EXISTS content;

    CREATE TABLE IF NOT EXISTS auth.users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(200) UNIQUE NOT NULL,
        password_hash VARCHAR(200) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS content.posts (
        id SERIAL PRIMARY KEY,
        author_id INTEGER NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        body TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS content.post_likes (
        user_id INTEGER NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        post_id INTEGER NOT NULL REFERENCES content.posts(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, post_id)
    );
`;

async function initDatabase() {
    const client = await pool.connect()
    try {
        await client.query(initSql)
        console.log('Tables are ready')
    } catch (err) {
        console.error('DB init failed: ' + err.message)
        throw err
    } finally {
        client.release()
    }
}

const ready = initDatabase()

module.exports = { pool, ready };