# Digital Classroom

A full-stack **MERN + Socket.IO + WebRTC** academic collaboration platform built for **HODs**, **Teachers**, and **Students**—featuring department-scoped approvals, subject & announcement streams, file attachments, threaded discussions, and live video classrooms with real-time chat.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Aceternity UI primitives (`motion`), Lucide Icons, Axios, React Router v7, React Toastify, SimplePeer, Socket.IO Client
- **Backend:** Node.js, Express 4, MongoDB + Mongoose, JWT + HTTP-only cookies, Joi validation, Nodemailer (OTP verification), Multer + Cloudinary (attachments), Socket.IO

---

## Project Structure

```text
digital-classroom/
├── backend/
│   ├── config/          # MongoDB & Cloudinary configuration
│   ├── controllers/     # Auth, HOD, Teacher, Student, Subject, Announcement, Comment, Meeting
│   ├── middlewares/     # JWT auth, role guards, Joi validation, Multer, global error handler
│   ├── models/          # Mongoose schemas (HOD, Teacher, Student, Subject, Announcement, Comment, Meeting, OTP)
│   ├── routes/          # Express route definitions
│   ├── socket/          # Authenticated Socket.IO WebRTC signaling & classroom chat
│   ├── utils/           # Email OTP service
│   └── index.js         # Express + HTTP + Socket.IO server entry
├── frontend/
│   ├── src/
│   │   ├── api/         # Centralized Axios instance with auth & 401 handling
│   │   ├── components/  # Role dashboards, Subjects, Meetings, Aceternity UI primitives
│   │   ├── constants/   # Shared department, year, semester, gender constants
│   │   ├── context/     # AuthContext provider
│   │   └── lib/         # Tailwind class-merging utility (cn)
│   └── vite.config.js
└── docs/
    └── API.md           # Complete REST API & Socket.IO event reference
```

---

## Key Features

- **OTP + HOD Verification Flow:** Email OTP verification before signup, plus HOD approval for incoming students and teachers scoped to their department.
- **Role-Based Workspaces:**
  - **HOD Portal:** Approve/reject teachers, approve students, and inspect department academic records by year.
  - **Faculty Portal:** Create subjects (auto-generated 6-char join codes), post announcements with Cloudinary attachments/links, view enrolled students, and host live video meetings.
  - **Student Portal:** Join subjects via code, view announcements/materials, participate in comment threads, and join live video meetings.
- **Live Video & Chat:** Peer-to-peer WebRTC video calls (`simple-peer`) with JWT-authenticated Socket.IO signaling and room-scoped classroom chat.
- **Responsive Design:** Built with Aceternity UI components and Tailwind CSS v4 for mobile, tablet, and desktop screens.

---

## Local Development Setup

### 1. Prerequisites
- Node.js 18+
- MongoDB Atlas (or local MongoDB)
- Cloudinary account (for announcement file uploads)
- Gmail App Password / SMTP credentials (for OTP emails)

### 2. Backend Setup
Create `backend/.env`:
```env
PORT=5000
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>/digital-classroom
JWT_SECRET=your_strong_jwt_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Install dependencies and start the server:
```bash
cd backend
npm install
npm start
```

### 3. Frontend Setup
Optional `frontend/.env` (defaults to `http://localhost:5000`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Install dependencies and start Vite:
```bash
cd frontend
npm install
npm run dev
```

---

## Deployment Architecture (Important)

- **Frontend (`frontend/`):** Deploy on **Vercel** or **Netlify** (`npm run build` -> `dist/`).
- **Backend (`backend/`):** Deploy on a **persistent Node.js host** such as **Render**, **Railway**, **Fly.io**, or a **VPS**.
  > **Note on Vercel for Backend:** Vercel Serverless Functions are stateless and do not support persistent WebSocket connections. While Express REST endpoints can run on Vercel, **Socket.IO (`socket/socketHandler.js`) for WebRTC signaling and live classroom chat requires a persistent Node.js server**.

---

## Documentation
- [API & Socket.IO Reference](docs/API.md)
- [Frontend Guide](frontend/README.md)
