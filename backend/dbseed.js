const bcrypt = require('bcrypt')
const { pool, ready } = require('./database')

const seedData = {
    password: 'Demo_1234',
    emails: ['alice@example.com', 'bob@example.com'],
    posts: [
    {post: 'First commit says "Hello, World!"', date: '2026-09-01T20:00:00.000Z'},
    {post: 'Finally figured out flexbox. Only took three days.', date: '2026-09-01T20:00:00.000Z'},
    {post: 'Weekend plan: sleep, code, repeat. 😴', date: '2026-09-01T20:00:00.000Z'},
    {post: 'Group project meeting at 8am. Who even schedules that?', date: '2026-09-01T20:00:00.000Z'},
    {post: 'Autumn in Tartu is unreal, the leaves are all gold now.', date: '2026-09-01T20:00:00.000Z'},
    {post: 'First midterm done. Coffee count: too many ☕', date: '2026-09-01T20:00:00.000Z'},
    {post: "myGrades > uniAverage ? 'I'm happy!' : 'I need to push myself more'", date: '2026-09-01T20:00:00.000Z'},
    {post: 'Lets gooooooooooooo... 📣', date: '2026-09-01T20:00:00.000Z'},
    {post: "Can't wait to start Uni in September!!", date: '2026-09-01T20:00:00.000Z'}
    ],
    likes: []
}

async function seedUsers() {
    const hash = await bcrypt.hash(seedData.password, 10)

    for (const email of seedData.emails) {
        await pool.query(
            'INSERT INTO auth.users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
            [email, hash]
        )
    }
}

async function seedPosts(userIds) {
    const existingPosts = await pool.query('SELECT 1 FROM content.posts LIMIT 1')
    const postIds = []

    if (existingPosts.rowCount === 0) {
        for (const [i, body] of seedData.posts.entries()) {
            const res = await pool.query(
                'INSERT INTO content.posts (author_id, body, created_at) VALUES ($1, $2, $3) RETURNING id',
                [userIds[i % userIds.length], body.post, body.date]
            )
            postIds.push(res.rows[0].id)
        }
    }

    return postIds
}

async function seedLikes(userIds, postIds) {
    for (const postId of postIds) {
        for (const userId of userIds) {
            if (Math.random() > 0.25) { // adds randomness so not all posts have all users likes
                await pool.query(
                    'INSERT INTO content.post_likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                    [userId, postId]
                )
            }
        }
    }
}

async function seed() {
    await ready

    await seedUsers()

    const users = await pool.query(
        'SELECT id FROM auth.users WHERE email = ANY($1)',
        [seedData.emails]
    )
    const userIds = users.rows.map((row) => row.id)

    const postsIds = await seedPosts(userIds)

    await seedLikes(userIds, postsIds)
}

async function main() {
    try {
        await seed()
        console.log('Seed completed')
    } catch (err) {
        console.error('Seed failed: ' + err.message)
        process.exitCode = 1
    } finally {
        pool.end()
    }
}

main()