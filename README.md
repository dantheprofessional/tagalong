# TagAlong 🤝

> Find people to go to restaurants, parks, movies, and more — so you never have to go alone.

## Setup

**Prerequisites:** [Node.js 18+](https://nodejs.org)

```bash
# 1. Install all dependencies
npm run install:all

# 2. Start both the server and the React app
npm run dev
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:3001

## Features

- **Browse outings** — see upcoming outings filtered by category (Restaurant, Cafe, Park, etc.) or search by keyword
- **User accounts** — register, log in, edit your profile
- **Create outings** — plan an outing with a title, location, date, category, and optional max headcount
- **RSVP / Join** — join outings with one click; leave if your plans change
- **Profile page** — see outings you're hosting and ones you've joined

## Project structure

```
├── server/
│   └── index.js        # Express API + JSON file database
├── client/
│   ├── src/
│   │   ├── pages/      # Home, Login, Register, CreateOuting, OutingDetail, Profile
│   │   ├── components/ # NavBar, OutingCard
│   │   └── context/    # AuthContext (JWT + localStorage)
│   └── vite.config.js
└── package.json        # Root scripts to run both together
```

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/users/me` | ✓ | Get profile |
| PUT | `/api/users/me` | ✓ | Update profile |
| GET | `/api/outings` | — | List outings (filterable) |
| POST | `/api/outings` | ✓ | Create outing |
| GET | `/api/outings/:id` | — | Get outing detail |
| POST | `/api/outings/:id/rsvp` | ✓ | Join outing |
| DELETE | `/api/outings/:id/rsvp` | ✓ | Leave outing |
| GET | `/api/outings/user/hosting` | ✓ | My hosted outings |
| GET | `/api/outings/user/joined` | ✓ | Outings I joined |
