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
