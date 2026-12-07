# Digital Classroom — API & Socket.IO Reference

Base URL: `/api` (default `http://localhost:5000/api`)

Authentication uses either an HTTP-only `token` cookie or `Authorization: Bearer <token>` header.

---

## Health Check
- `GET /api/health` — Returns `{ "status": "ok" }`.

## Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/send-otp` | Public | Send 6-digit OTP to email (`{ email }`) |
| `POST` | `/verify-otp` | Public | Verify OTP (`{ email, otp }`) |
| `POST` | `/signup` | Public | Register user after OTP verification (`student`, `teacher`, or `hod` if none exists for department) |
| `POST` | `/login` | Public | Authenticate user (blocks unverified `student`/`teacher` with `403`) |
| `POST` | `/logout` | Public | Clear `token` cookie |

## HOD (`/api/hod`)
All routes require `authenticate` + `verifyHOD` and are scoped to `req.user.department`.
- `GET /profile` — Get HOD profile
- `GET /teachers/approved` — List verified teachers in department
- `GET /teachers/pending` — List pending teachers in department
- `PUT /teachers/approve/:teacherId` — Approve teacher
- `DELETE /teachers/reject/:teacherId` — Reject & remove pending teacher
- `GET /students/pending` — List pending students in department
- `PUT /students/approve/:studentId` — Approve student
- `GET /records?year=1st%20Year` — List students & subjects for department and year

## Teacher (`/api/teacher`)
- `GET /profile` (`authenticate`) — Get teacher profile

## Student (`/api/student`)
All routes require `authenticate` + `verifyStudent`.
- `GET /me` — Get student profile with populated `subjects`
- `POST /join-subject` — Enroll in subject using `{ joinCode }`
- `GET /joined-subjects` — List enrolled subjects

## Subjects (`/api/subjects`)
- `POST /` (`authenticate`, `verifyTeacher`) — Create subject (`{ name, className, sem, department, description }`)
- `GET /` (`authenticate`) — List subjects (`?teacherId=...`, defaults to `req.user._id`)
- `GET /:id` (`authenticate`) — Get single subject details
- `DELETE /:id` (`authenticate`, `verifyTeacher`) — Delete subject (owner only; cascades announcements, comments, Cloudinary files, and enrollments)

## Announcements (`/api/announcements`)
- `POST /:subjectId` (`authenticate`, `verifyTeacher`, `multipart/form-data`) — Create announcement (`title`, `content`, optional `link`, optional `file`)
- `GET /:subjectId` (`authenticate`) — List announcements for subject
- `GET /single/:announcementId` (`authenticate`) — Get single announcement
- `GET /joined-students/:subjectId` (`authenticate`) — List enrolled students for subject
- `DELETE /:announcementId` (`authenticate`, `verifyTeacher`) — Delete announcement (owner only; cascades comments & Cloudinary file)

## Comments (`/api/comments`)
- `POST /:announcementId` (`authenticate`) — Add comment (`{ text }`)
- `GET /:announcementId` (`authenticate`) — List comments with author name and role

## Meetings (`/api/meetings`)
- `POST /create` (`authenticate`, `verifyTeacher`) — Create meeting (`{ title }`) -> returns `meetingId` & `meetingCode`
- `POST /join` (`authenticate`, `verifyStudent`) — Join active meeting (`{ meetingCode }` or `{ meetingId }`)
- `GET /:meetingId` (`authenticate`) — Get meeting details by `meetingId` or `meetingCode`
- `PUT /:meetingId/end` (`authenticate`, `verifyTeacher`) — End meeting (host only)

---

## Socket.IO Events (`/`)

Connections require a valid JWT via `socket.handshake.auth.token` or cookie.

| Direction | Event | Payload |
|---|---|---|
| Client -> Server | `join-meeting` | `{ meetingId }` |
| Server -> Client | `all-users` | `string[]` (existing `socket.id`s in room) |
| Client -> Server | `sending-signal` | `{ userToSignal, signal, callerId }` |
| Server -> Client | `user-joined` | `{ signal, callerId }` |
| Client -> Server | `returning-signal` | `{ callerId, signal }` |
| Server -> Client | `receiving-returned-signal` | `{ signal, id }` |
| Client -> Server | `send-message` | `{ meetingId, user, text }` |
| Server -> Client | `receive-message` | `{ user, text, senderId, timestamp }` |
| Client -> Server | `leave-meeting` | `{ meetingId }` |
| Server -> Client | `user-disconnected` | `socketId` |
| Server -> Client | `meeting-ended` | `{ meetingId }` |
