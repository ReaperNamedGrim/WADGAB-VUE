# hw3gab

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Lints and fixes files
```
npm run lint
```

## Backend and authentication

### First-time setup
1. Create a PostgreSQL database (default name `wad_auth`).
2. `cp backend/.env.example backend/.env` and fill in `DB_PASSWORD` and `JWT_SECRET`.
3. `cd backend` -> `npm install`
4. `npm run backend` (API on http://localhost:3000, creates the tables on start)
5. `npm run seed` (optional: demo users `alice@example.com` and `bob@example.com`, password `Demo_1234`, plus sample posts with random amount of likes)
6. `npm run serve` (frontend on http://localhost:8080)

### How auth works
- `POST /auth/signup`, `POST /auth/login`: set a `jwt` cookie (1 h, httpOnly).
- `GET /auth/authenticate`: returns `{ authenticated: true|false }`, used by the frontend.
- `GET /auth/logout`: clears the cookie.
- `backend/requireAuth.js`: middleware that protects any API route (401 without a valid cookie).
- Frontend: `src/auth.js` wraps the API calls. Route guards in `src/router/index.js` redirect guests to `/login` and logged-in users away from `/login` and `/signup`.
- For the backend cookies to work as expected, in backend .env ```NODE_ENV=production``` needs to be added (needed for backend/routes/auth)

### Database
Schemas `auth` (users) and `content` (posts, post_likes).
