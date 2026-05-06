# ⚡ TaskFlow – Team Task Manager

A full-stack collaborative task management app built with React, Node.js/Express, and MongoDB.

## Features
- JWT Authentication (Signup / Login)
- Project creation with Admin/Member roles
- Kanban-style task board (To Do / In Progress / Done)
- Task creation with priority, due date, assignment
- Dashboard with stats (total, by status, per user, overdue)
- Role-based access (Admin full control, Member updates own tasks)

## Tech Stack
- **Frontend**: React 18, Vite, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT + bcryptjs

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm run dev        # runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
# For local dev, vite proxies /api to localhost:5000 — no .env needed
npm run dev        # runs on http://localhost:5173
```

---

## Deployment on Railway

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "initial commit"
gh repo create taskflow --public --push
```

### 2. Deploy Backend
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo → choose the `backend` folder (set **Root Directory** to `backend`)
3. Add environment variables:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = any random secret string
   - `FRONTEND_URL` = your frontend Railway URL (set after deploying frontend)
4. Deploy — copy the generated URL (e.g. `https://taskflow-backend.up.railway.app`)

### 3. Deploy Frontend
1. New Service → same repo → Root Directory: `frontend`
2. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.up.railway.app/api`
3. Deploy

### 4. Update CORS
Go back to backend service → update `FRONTEND_URL` to your frontend Railway URL → redeploy.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | No | Register |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/projects | Yes | My projects |
| POST | /api/projects | Yes | Create project |
| GET | /api/projects/:id | Yes | Project details |
| POST | /api/projects/:id/members | Yes (Admin) | Add member |
| DELETE | /api/projects/:id/members/:uid | Yes (Admin) | Remove member |
| DELETE | /api/projects/:id | Yes (Admin) | Delete project |
| GET | /api/tasks/project/:id | Yes | Project tasks |
| POST | /api/tasks | Yes (Admin) | Create task |
| PUT | /api/tasks/:id | Yes | Update task |
| DELETE | /api/tasks/:id | Yes (Admin) | Delete task |
| GET | /api/dashboard/:projectId | Yes | Dashboard stats |
