const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { pool } = require('../database')

const router = express.Router()

const isProd = process.env.NODE_ENV === 'production'
const COOKIE_OPTIONS = {
    httpOnly: true, // blocks js from reading the JWT
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 60 * 60 * 1000 }
const generateJWT = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' })

router.post('/signup', async (req, res) => {
    const { email, password } = req.body
    if (!email || !email.includes('@')) {
        return res.status(400).json({ error: 'A valid email is required' })
    }
    if (!password || password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' })
    }

    try {
        const hash = await bcrypt.hash(password, 10)
        const result = await pool.query(
                'INSERT INTO auth.users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
                [email, hash]);

        const user = result.rows[0]

        res.cookie('jwt', generateJWT(user.id), COOKIE_OPTIONS)
        res.status(201).json(user)
    } catch (err) {
        if (err.code === '23505') return res.status(409).json({ error: 'Email already registered'})

        console.log(err)
        res.status(500).json({ error: 'Server error'})
    }
})

router.post('/login', async (req, res) => {
    const {email, password} = req.body

    if (!email || !password) return res.status(400).json({ error: 'Email and password are required'})

    try {
        const result = await pool.query(
            'SELECT id, email, password_hash FROM auth.users WHERE email = $1',
            [email]
        )

        const user = result.rows[0]
        const ok = user && (await bcrypt.compare(password, user.password_hash))

        if (!ok) return res.status(401).json({ error: 'Invalid email or password'})

        res.cookie('jwt', generateJWT(user.id), COOKIE_OPTIONS)
        res.json({ id: user.id, email: user.email})
    } catch (err) {
        console.log(err)
        res.status(500).json({ error: 'Server error'})
    }
})

router.get('/authenticate', (req, res) => {
    const token = req.cookies.jwt
    if (!token) return res.json({ authenticated: false })

    try {
        jwt.verify(token, process.env.JWT_SECRET)
        res.json({ authenticated: true })
    } catch {
        res.json({ authenticated: false})
    }
})

router.get('/logout', (_, res) => {
    res.clearCookie('jwt', COOKIE_OPTIONS)
    res.json({ message: "Logged out" })
})

module.exports = router