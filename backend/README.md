# StudyCircle – Collaborative Learning Platform (Backend API)

Production-ready REST API backend built with **Node.js**, **Express.js (ES Modules)**, **MongoDB + Mongoose**, **JWT authentication**, **bcryptjs**, and **Multer** file uploads, designed to match the existing **StudyCircle** React + TypeScript frontend data models.

---

## Folder Structure

```text
backend/
├── config/
│   ├── db.js                  # Mongoose connection helper
│   └── env.js                 # Environment variable loader & defaults
├── controllers/
│   ├── authController.js      # Register, login, getMe, logout
│   ├── userController.js      # Student profile & avatar upload
│   ├── groupController.js     # Study groups CRUD, search, join/leave
│   ├── messageController.js   # Group discussions, delete, upvotes
│   ├── resourceController.js  # Academic resource upload, download, favourites
│   ├── sessionController.js   # Study session scheduling & RSVP
│   └── progressController.js  # Learning goals, study logs & weekly analytics
├── docs/
│   ├── FRONTEND_INTEGRATION.md
│   └── StudyCircle.postman_collection.json
├── middleware/
│   ├── authMiddleware.js      # JWT protect & optionalAuth guards
│   ├── errorMiddleware.js     # AppError, 404, Mongoose & Multer error handler
│   └── uploadMiddleware.js    # Multer disk storage, MIME & extension filters
├── models/
│   ├── AcademicResource.js
│   ├── GroupMessage.js
│   ├── LearningGoal.js
│   ├── StudyActivityLog.js
│   ├── StudyGroup.js
│   ├── StudySession.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   ├── groupRoutes.js
│   ├── messageRoutes.js
│   ├── progressRoutes.js
│   ├── resourceRoutes.js
│   ├── sessionRoutes.js
│   └── userRoutes.js
├── tests/
│   └── api.test.js            # Automated REST API test suite
├── uploads/
│   ├── avatars/
│   └── resources/
├── utils/
│   ├── asyncHandler.js
│   ├── formatters.js          # Serializers matching frontend TypeScript types
│   ├── generateToken.js
│   ├── sanitize.js            # Input trimming, regex escaping, ObjectId checks
│   └── seed.js                # Sample database seeder
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

---

## MongoDB Setup Instructions

### Option A: Local MongoDB Community Server
1. Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) and ensure `mongod` is running locally on port `27017`.
2. In `.env`, set:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/studycircle
   ```

### Option B: MongoDB Atlas (Cloud)
1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com/).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` during development).
4. Copy the connection string and set `MONGO_URI` in `.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/studycircle?retryWrites=true&w=majority
   ```

---

## Getting Started

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Create environment configuration**:
   ```bash
   cp .env.example .env
   ```
   Update `JWT_SECRET` (use a strong 32+ character random string), `MONGO_URI`, and `CLIENT_URL` (e.g., `http://localhost:3000`).

3. **Seed sample student data (optional)**:
   ```bash
   npm run seed
   ```
   Seeds 6 demo student accounts (e.g., `aarav.mehta@campus.edu` / `password123`), 6 study groups, discussions, academic resources, sessions, learning goals, and activity logs.

4. **Start the API server**:
   ```bash
   npm run dev     # Development with file watching
   npm start       # Production
   ```

5. **Run automated API tests**:
   ```bash
   npm test
   ```

---

## REST API Endpoints Summary

Base URL: `http://localhost:5000/api`

### Health
- `GET /health` — Service health status

### Authentication (`/api/auth`)
- `POST /auth/register` — Register a student account (returns JWT + `StudentProfile`)
- `POST /auth/login` — Authenticate student & return JWT
- `GET /auth/me` *(Protected)* — Get authenticated student profile & favourite resource IDs
- `POST /auth/logout` — Client-side token removal acknowledgment

### Student Profile (`/api/users`)
- `GET /users/me` *(Protected)* — Get profile details
- `PUT /users/me` *(Protected)* — Update profile fields (and optional `avatar` upload)
- `POST /users/me/avatar` *(Protected)* — Upload profile avatar (`PNG`, `JPG`, `JPEG`, `WEBP`, max 5 MB)

### Study Groups (`/api/groups`)
- `GET /groups` — List & search/filter groups (`search`, `subject`, `course`, `semester`, `sort=recent|popular`)
- `POST /groups` *(Protected)* — Create a new study group
- `GET /groups/created` *(Protected)* — Groups created by the logged-in student
- `GET /groups/joined` *(Protected)* — Groups joined by the logged-in student
- `GET /groups/:id` — Get study group details
- `POST /groups/:id/join` *(Protected)* — Join group (enforces duplicate & `maxMembers` checks)
- `POST /groups/:id/leave` *(Protected)* — Leave group

### Group Discussions (`/api/messages`)
- `GET /messages/:groupId` — Fetch discussion messages for a group
- `POST /messages/:groupId` *(Protected)* — Post message (`Discussion`, `Question`, `Notes`, `Exam Prep`; members only)
- `DELETE /messages/:messageId` *(Protected)* — Delete own message
- `POST /messages/:messageId/upvote` *(Protected)* — Upvote message
- `DELETE /messages/:messageId/upvote` *(Protected)* — Remove upvote

### Academic Resources (`/api/resources`)
- `GET /resources` — List/filter resources (`search`, `subject`, `fileType`, `course`, `semester`, `groupId`, `favouritesOnly`)
- `POST /resources` *(Protected)* — Upload resource metadata + file via `multipart/form-data` (`file` field, max 10 MB)
- `GET /resources/favourites` *(Protected)* — Get student's saved favourite resources
- `GET /resources/:id` — Get resource metadata
- `GET /resources/:id/download` — Download resource file and increment `downloads`
- `POST /resources/:id/favourite` *(Protected)* — Save resource to favourites
- `DELETE /resources/:id/favourite` *(Protected)* — Remove resource from favourites

### Study Sessions (`/api/sessions`)
- `GET /sessions` — List sessions (`groupId`, `joinedOnly`)
- `POST /sessions` *(Protected)* — Schedule session for a group (members only)
- `GET /sessions/group/:groupId` — Sessions for a specific group
- `POST /sessions/:id/rsvp` *(Protected)* — RSVP to session
- `DELETE /sessions/:id/rsvp` *(Protected)* — Cancel RSVP

### Study Progress & Goals (`/api/progress`) *(All Protected)*
- `GET /progress/summary` — Weekly hours, session counts, active groups, goals, and logs
- `GET /progress/weekly` — 7-day (`Mon`–`Sun`) activity breakdown
- `GET /progress/goals` — List learning goals
- `POST /progress/goals` — Create learning goal
- `PATCH /progress/goals/:id` — Update goal
- `PATCH /progress/goals/:id/toggle` — Toggle goal completion
- `DELETE /progress/goals/:id` — Delete goal
- `GET /progress/logs` — List study activity logs
- `POST /progress/logs` — Log study session hours (auto-advances matching subject goals)

---

## Additional Documentation

- **Frontend Integration Guide**: `docs/FRONTEND_INTEGRATION.md`
- **Postman Collection**: `docs/StudyCircle.postman_collection.json`
