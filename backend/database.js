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
        post_id INTEGER NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, post_id)
    );
`;

pool.query(initSql)
    .then(() => console.log('Database is ready.'))
    .catch((err) => console.error('DB initialization failed: ' + err.message));

module.exports = { pool };