require('dotenv').config()

const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')

const authRoutes = require('./routes/auth')
const postsRoutes = require('./routes/posts')

const app = express()
const port = process.env.PORT || 3000

app.use(cors({ origin: 'http://localhost:8080', credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.use('/auth', authRoutes)
app.use('/posts', postsRoutes)

app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})