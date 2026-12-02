require('dotenv').config()
const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const authRoutes = require('./routes/auth')

const app = express()
const port = process.env.PORT || 3000

app.use(cors({ origin: 'http://localhost:8080', credentials: true })) // Allows cookies to be passed from another port
app.use(express.json())
app.use(cookieParser())

app.use('/auth', authRoutes)

/* Other mounts go here as app.use(..) for routes defined in other files or get defined directly here */
/* Use requireAuth for routes that require authorization as a function/method that recieves cookies in req param */

app.listen(port, () => console.log(`Server running on port ${port}`))