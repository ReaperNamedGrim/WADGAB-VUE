const express = require('express')
const requireAuth = require('../requireAuth')
const { pool, ready } = require('../database')

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
    try {
        await ready

        const result = await pool.query(`
            SELECT
                p.id,
                p.author_id,
                u.email AS author,
                p.body,
                p.created_at,
                COUNT(l.user_id)::int AS likes
            FROM content.posts p
            JOIN auth.users u ON u.id = p.author_id
            LEFT JOIN content.post_likes l ON l.post_id = p.id
            GROUP BY p.id, u.email
            ORDER BY p.created_at DESC, p.id DESC
        `)

        res.json(result.rows)
    } catch (err) {
        console.error('Failed to fetch posts:', err)
        res.status(500).json({ error: 'Server error' })
    }
})

router.delete('/', requireAuth, async (req, res) => {
    try {
        await ready

        const result = await pool.query('DELETE FROM content.posts')

        res.json({
            deletedCount: result.rowCount,
            message: 'All posts deleted'
        })
    } catch (err) {
        console.error('Failed to delete all posts:', err)
        res.status(500).json({ error: 'Server error' })
    }
})

router.post('/', requireAuth, async (req, res) => {
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : ''

    if (!body) {
        return res.status(400).json({ error: 'Post body is required' })
    }

    try {
        await ready

        const inserted = await pool.query(
            `INSERT INTO content.posts (author_id, body)
             VALUES ($1, $2)
             RETURNING id, author_id, body, created_at`,
            [req.userId, body]
        )

        const userRes = await pool.query(
            'SELECT email AS author FROM auth.users WHERE id = $1',
            [req.userId]
        )

        const created = {
            ...inserted.rows[0],
            author: userRes.rows[0]?.author || `User ${req.userId}`,
            likes: 0
        }

        res.status(201).json(created)
    } catch (err) {
        console.error('Failed to create post:', err)
        res.status(500).json({ error: 'Server error' })
    }
})

module.exports = router