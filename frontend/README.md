# Digital Classroom — Frontend

React 19 + Vite 6 + Tailwind CSS v4 + Aceternity UI frontend for Digital Classroom.

## Scripts

```bash
npm run dev      # Start Vite dev server
npm run build    # Production build into dist/
npm run lint     # Run ESLint
npm run preview  # Preview production build locally
```

## Environment Variables

Create `frontend/.env` when pointing to a deployed backend:

```env
VITE_API_URL=https://your-backend-domain.com/api
VITE_SOCKET_URL=https://your-backend-domain.com
```

## UI & Architecture

- **Design System:** Tailwind CSS v4 (`@tailwindcss/vite`) with Aceternity UI components in `src/components/ui/` (`aurora-background`, `background-beams`, `bento-grid`, `card-hover-effect`, `card-spotlight`, `floating-navbar`, `moving-border`, `sidebar`).
- **API Client:** `src/api/axios.js` attaches `Authorization: Bearer <token>` and `withCredentials: true`, and redirects to `/login` on `401`.
- **Auth & Routing:** `src/context/AuthContext.jsx` and `src/components/ProtectedRoute.jsx` enforce role-based access (`hod`, `teacher`, `student`).
