const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
    const token = req.cookies.jwt

    if (!token) return res.status(401).json({ error: 'Not authenticated' })

    try {
        req.userId = jwt.verify(token, process.env.JWT_SECRET).id
        next()
    } catch {
        res.status(401).json({ error: 'Not authenticated' })
    }
}