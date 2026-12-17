# Evidence Log Tracker

A full-stack web app to track forensic evidence from collection to return, with a chain-of-custody history for every item.

**Live demo:** https://tiffany-tiffy.github.io/Evidence-log-tracker/
(The demo runs in Demo mode: type any username and your data stays in your browser. The full version uses the Express + MongoDB backend.)

## Features
- Register and login (JWT authentication, bcrypt password hashing)
- Add evidence; IDs are generated automatically per user (EV-001, EV-002...)
- Move evidence through: Collected, In Lab, Analysed, Returned
- Chain-of-custody log with a timestamp for every status change
- Search, filter by status, summary counts, status badges
- Export the evidence log to CSV
- Delete confirmation, session-expiry handling, clear error messages
- Responsive Bootstrap layout (phone and laptop)
- Each user can only see and change their own evidence

## Tech Stack
- **Frontend:** React, Redux Toolkit, JavaScript (ES6, async/await, fetch), HTML5, CSS3, Bootstrap, Vite
- **Backend:** Node.js, Express, REST API, MVC structure, JWT, bcrypt, Helmet, rate limiting, CORS
- **Database:** MongoDB with Mongoose
- **Testing:** Vitest (frontend), Node test runner + Supertest (API, 13 tests)
- **DevOps:** Git, GitHub Actions (tests and deploy), GitHub Pages, Render

## Project Structure
```
src/              React app (components, Redux slices, api.js, utils)
server/
  models/         Mongoose schemas (User, Evidence)
  controllers/    request logic and validation
  routes/         API endpoints
  middleware/     JWT authorization
  tests/          API tests
render.yaml       Render deploy config for the API
.github/workflows CI tests + GitHub Pages deploy
```

## API Endpoints
| Method | Route | Description |
| --- | --- | --- |
| GET | /api/health | Health check |
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login, returns token |
| GET | /api/evidence | List my evidence |
| POST | /api/evidence | Add evidence |
| PATCH | /api/evidence/:id/status | Change status |
| DELETE | /api/evidence/:id | Delete evidence |

## Run locally (full-stack)
You need Node.js and MongoDB (local or a free MongoDB Atlas cluster).

```
# Terminal 1 - backend
cd server
npm install
cp .env.example .env     # fill in MONGODB_URI and JWT_SECRET
npm run dev

# Terminal 2 - frontend
npm install
cp .env.example .env     # set VITE_API_URL=http://localhost:5000
npm run dev
```
Leave `VITE_API_URL` empty to run the frontend in Demo mode without a backend.

## Run tests
```
npm test                 # frontend (Vitest)
cd server && npm test    # API tests (needs MongoDB running)
```

## Deploy
1. **Database:** create a free cluster on MongoDB Atlas and copy the connection string.
2. **Backend:** on Render, create a Blueprint from this repo (it reads `render.yaml`). Set `MONGODB_URI` to your Atlas string.
3. **Frontend:** in GitHub, Settings > Secrets and variables > Actions > Variables, add `VITE_API_URL` = your Render URL. Push to `main`; GitHub Actions builds and deploys to GitHub Pages (Settings > Pages > Source: GitHub Actions).
