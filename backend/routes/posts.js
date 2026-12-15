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
                COUNT(l.user_id)::int AS likes,
                COALESCE(BOOL_OR(l.user_id = $1), false) AS liked
            FROM content.posts p
            JOIN auth.users u ON u.id = p.author_id
            LEFT JOIN content.post_likes l ON l.post_id = p.id
            GROUP BY p.id, u.email
            ORDER BY p.created_at DESC, p.id DESC
        `, [req.userId])

        res.json(result.rows)
  } catch (err) {
        console.error('Failed to fetch posts:', err)
        res.status(500).json({ error: 'Server error' })
  }
})

router.get('/:id', requireAuth, async (req, res) => {
  try {
    await ready;

    const result = await pool.query(
      `SELECT
                p.id,
                p.author_id,
                u.email AS author,
                p.body,
                p.created_at,
                COUNT(l.user_id)::int AS likes,
                COALESCE(BOOL_OR(l.user_id = $1), false) AS liked,
                (p.author_id = $1) AS is_owner
            FROM content.posts p
            JOIN auth.users u ON u.id = p.author_id
            LEFT JOIN content.post_likes l ON l.post_id = p.id
            WHERE p.id = $2
            GROUP BY p.id, u.email`,
      [req.userId, req.params.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Failed to fetch post:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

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

    res.status(201).json(created);
  } catch (err) {
    console.error('Failed to create post:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';

  if (!body) {
    return res.status(400).json({ error: 'Post body is required' });
  }

  try {
    await ready;

    const updated = await pool.query(
      `UPDATE content.posts
             SET body = $1
             WHERE id = $2 AND author_id = $3
             RETURNING id, author_id, body, created_at`,
      [body, req.params.id, req.userId],
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json(updated.rows[0]);
  } catch (err) {
    console.error('Failed to update post:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await ready;

    const deleted = await pool.query(
      'DELETE FROM content.posts WHERE id = $1 AND author_id = $2 RETURNING id',
      [req.params.id, req.userId],
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({
      deletedId: deleted.rows[0].id,
      message: 'Post deleted',
    });
  } catch (err) {
    console.error('Failed to delete post:', err);
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/:id/like', requireAuth, async (req, res) => {
  try {
    await ready

    const removed = await pool.query(
      'DELETE FROM content.post_likes WHERE user_id = $1 AND post_id = $2',
      [req.userId, req.params.id],
    )

    if (removed.rowCount === 0) {
      await pool.query(
        'INSERT INTO content.post_likes (user_id, post_id) VALUES ($1, $2)',
        [req.userId, req.params.id],
      )
    }

    const count = await pool.query(
      'SELECT COUNT(*)::int AS likes FROM content.post_likes WHERE post_id = $1',
      [req.params.id],
    )

    res.json({
      id: Number(req.params.id),
      likes: count.rows[0].likes,
      liked: removed.rowCount === 0,
    })
  } catch (err) {
    if (err.code === '23503') return res.status(404).json({ error: 'Post not found' })
    console.error('Failed to toggle like:', err)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router