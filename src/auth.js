const API = 'http://localhost:3000'

async function get(path) {
    const res = await fetch(API + path, {
        method: 'GET',
        credentials: 'include'
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || 'Request failed')

    return data
}

async function post(path, body) {
    const res = await fetch(API + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || 'Request failed')

    return data
}

async function del(path) {
    const res = await fetch(API + path, {
        method: 'DELETE',
        credentials: 'include'
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || 'Request failed')

    return data
}

const signup = (email, password) => post('/auth/signup', { email, password })

const login = (email, password) => post('/auth/login', { email, password })

const authenticated = async () => {
    try {
        const res = await fetch(API + '/auth/authenticate', { credentials: 'include' })
        return (await res.json()).authenticated
    } catch {
        return false
    }
}

const logout = async () => await fetch(API + '/auth/logout', { credentials: 'include' })

const getPosts = () => get('/posts')

const deleteAllPosts = () => del('/posts')

const createPost = (body) => post('/posts', { body })

export default {
    signup,
    login,
    authenticated,
    logout,
    getPosts,
    deleteAllPosts,
    createPost
}