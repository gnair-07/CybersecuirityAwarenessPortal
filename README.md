<<<<<<< HEAD
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
=======
# Cybersecurity Awareness Learning Portal

A full-stack web platform that helps learners build practical cyber hygiene habits through guided learning modules, phishing/social-engineering simulations, quizzes, and progress tracking.

This repository is structured as a **monorepo** with a React + TypeScript frontend and a Node.js + Express + TypeScript backend. The foundation on this branch provides shared contracts, authentication/RBAC, and isolated module placeholders so feature teams can work in parallel with minimal merge conflicts.

---

## System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Web Browser (React)                            │
│  Login/Register  |  Dashboard  |  Modules  |  Simulator  |  Quizzes | Admin │
└───────────────┬─────────────────────────────────────────────────────────────┘
                │ HTTPS / JSON (REST)
                │ Authorization: Bearer <JWT>
                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     Frontend (Vite + React + TypeScript)                    │
│  - React Router (route guards / RBAC)                                       │
│  - AuthContext (session state)                                              │
│  - Typed API service (services/api.ts)                                      │
│  - Shared contracts (types/index.ts)                                        │
└───────────────┬─────────────────────────────────────────────────────────────┘
                │ /api/*
                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    Backend (Node.js + Express + TypeScript)                 │
│  Routes -> Controllers -> Middleware (JWT verify / role guard) -> DB        │
│                                                                             │
│  /api/auth       /api/modules     /api/quizzes    /api/simulator  /progress │
│     (live)        (placeholder)    (placeholder)   (placeholder) (placeholder)
└───────────────┬─────────────────────────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                 Zero-config local persistence (JSON store)                  │
│                 backend/data/db.json (auto-created/seeded)                  │
│  Collections: users, modules, quiz_attempts, user_progress, badges           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Why this foundation works for parallel development
- **Shared data contracts** are defined in both `frontend/src/types/index.ts` and `backend/src/types/index.ts`.
- **Auth/RBAC is centralized** (JWT middleware + protected routes) so feature modules only plug in their business logic.
- **Route/page placeholders** are already wired, so teammates can implement inside their own folders without editing the core router.

---

## Repository Structure & Ownership

```text
.
├── README.md
├── .gitignore
├── backend/                      # Express API (TypeScript)
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── server.ts             # App entry, CORS, route mounting, error handler
│       ├── types/index.ts        # Shared backend contracts
│       ├── db/database.ts        # JSON-backed zero-config DB + seed data
│       ├── middleware/authMiddleware.ts  # JWT verify + RBAC guard
│       ├── controllers/auth.controller.ts
│       └── routes/
│           ├── auth.routes.ts    # Auth endpoints (live)
│           ├── modules.routes.ts # Placeholder (teammate-owned)
│           ├── quizzes.routes.ts # Placeholder (teammate-owned)
│           ├── simulator.routes.ts # Placeholder (teammate-owned)
│           └── progress.routes.ts  # Placeholder (teammate-owned)
└── frontend/                     # Vite + React + TypeScript + Tailwind
    ├── .env.example
    ├── package.json
    └── src/
        ├── types/index.ts        # Shared frontend contracts
        ├── services/api.ts       # Typed API client (token + 401 handling)
        ├── context/AuthContext.tsx
        ├── components/           # Layout, Navbar, ProtectedRoute, placeholders
        └── pages/
            ├── Auth/             # Login/Register (core)
            ├── Dashboard/        # Teammate-owned
            ├── Modules/          # Teammate-owned
            ├── Simulator/        # Teammate-owned
            ├── Quizzes/          # Teammate-owned
            └── Admin/            # Teammate-owned
```

## Branch Ownership (Team Workflow)

| Branch | Owner scope | Primary folders |
|---|---|---|
| `feat/core-auth-architecture` | Core scaffold, shared types, auth/RBAC, API client, app shell | `backend/src/server.ts`, `backend/src/db/*`, `backend/src/middleware/*`, `backend/src/controllers/auth*`, `backend/src/routes/auth.routes.ts`, `frontend/src/context/*`, `frontend/src/services/*`, `frontend/src/components/*`, `frontend/src/pages/Auth/*` |
| `feat/learning-modules` | Learning module catalog & module detail/completion flow | `backend/src/routes/modules.routes.ts` (+ new controller/service files), `frontend/src/pages/Modules/*` |
| `feat/threat-simulator` | Phishing/social-engineering simulation scenarios & answers | `backend/src/routes/simulator.routes.ts` (+ new controller/service files), `frontend/src/pages/Simulator/*` |
| `feat/quiz-backend-api` | Quiz delivery, scoring, and attempt persistence | `backend/src/routes/quizzes.routes.ts` (+ new controller/service files), `frontend/src/pages/Quizzes/*` |
| `feat/dashboard-admin` | Learner dashboard + admin analytics/console | `backend/src/routes/progress.routes.ts` (+ new controller/service files), `frontend/src/pages/Dashboard/*`, `frontend/src/pages/Admin/*` |

> **Coordination rule:** keep shared contracts in `types/index.ts` aligned across frontend and backend. If a contract change is required, coordinate it in the core branch first to avoid conflicts.

---

## Prerequisites

- **Node.js** 18+ (recommended: 20 LTS)
- **npm** 9+
- No external database server required (local JSON store is auto-created)

---

## Local Setup & Run (Step-by-step)

### 1) Clone and open the project
```bash
git clone https://github.com/gnair-07/CybersecuirityAwarenessPortal.git
cd CybersecuirityAwarenessPortal
```

### 2) Install backend dependencies
```bash
cd backend
npm install
```

### 3) Configure backend environment
Create `backend/.env` from the example (or copy manually on Windows):

**macOS/Linux**
```bash
cp .env.example .env
```

**Windows (PowerShell)**
```powershell
Copy-Item .env.example .env
```

Default backend env values:
```env
PORT=5000
JWT_SECRET=change-me-in-production-use-a-long-random-string
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 4) Start the backend API
```bash
npm run dev
```
Backend runs at: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

### 5) Install frontend dependencies (new terminal)
```bash
cd ../frontend
npm install
```

### 6) (Optional) Configure frontend environment
The frontend defaults to `http://localhost:5000/api`. To override:

**macOS/Linux**
```bash
cp .env.example .env
```

**Windows (PowerShell)**
```powershell
Copy-Item .env.example .env
```

### 7) Start the frontend
```bash
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## Default Seeded Demo Credentials

The backend auto-seeds these accounts on first startup (if they do not already exist):

| Role | Email | Password | Notes |
|---|---|---|---|
| Learner | `learner@portal.edu` | `Learner@123` | Default learner access, seeded hygiene score/streak |
| Admin | `admin@portal.edu` | `Admin@123` | Can access `/admin` (Admin Console) |

> The Login page also includes **"Fill Demo Learner"** and **"Fill Demo Admin"** buttons for quick testing.

---

## REST API Endpoint Contract Reference

Base URL (local): `http://localhost:5000/api`

### Auth (implemented)
| Method | Endpoint | Auth | Description | Request body | Success response |
|---|---|---:|---|---|---|
| `POST` | `/auth/register` | No | Register a new learner account | `{ "name": string, "email": string, "password": string, "usn"?: string }` | `201` `{ token, user }` |
| `POST` | `/auth/login` | No | Log in and receive JWT | `{ "email": string, "password": string }` | `200` `{ token, user }` |
| `GET` | `/auth/me` | Yes (Bearer JWT) | Get current authenticated user profile | — | `200` `{ user }` |

### Core / Health (implemented)
| Method | Endpoint | Auth | Description | Success response |
|---|---|---:|---|---|
| `GET` | `/health` | No | API health/status check | `200` `{ status, service, timestamp }` |

### Module Placeholders (wired, ready for teammates)
These endpoints currently return a `200` ready message and should be replaced/extended by the owning branch.

| Method | Endpoint | Owner branch | Current response |
|---|---|---|---|
| `GET` | `/modules` | `feat/learning-modules` | `{ "message": "modules endpoint ready" }` |
| `GET` | `/quizzes` | `feat/quiz-backend-api` | `{ "message": "quizzes endpoint ready" }` |
| `GET` | `/simulator` | `feat/threat-simulator` | `{ "message": "simulator endpoint ready" }` |
| `GET` | `/progress` | `feat/dashboard-admin` | `{ "message": "progress endpoint ready" }` |

### Suggested Next Contracts (for feature branches)
Use the shared types in `types/index.ts` when implementing these:

- **Modules (`feat/learning-modules`)**
  - `GET /api/modules` -> `LearningModule[]`
  - `GET /api/modules/:id` -> `LearningModule`
  - `POST /api/modules/:id/complete` -> updates user progress

- **Quizzes (`feat/quiz-backend-api`)**
  - `GET /api/quizzes/:moduleId` -> `QuizQuestion[]` (or sanitized questions)
  - `POST /api/quizzes/:moduleId/attempt` -> `QuizAttempt` (+ scoring)

- **Simulator (`feat/threat-simulator`)**
  - `GET /api/simulator` -> `SimulatorScenario[]`
  - `POST /api/simulator/:id/answer` -> `{ correct, explanation }`

- **Progress/Admin (`feat/dashboard-admin`)**
  - `GET /api/progress/me` -> `UserProgress`
  - `GET /api/progress/admin/summary` -> admin metrics (admin role required)

---

## Shared Type Contracts

The following contracts are mirrored in:
- `frontend/src/types/index.ts`
- `backend/src/types/index.ts`

Core interfaces:
- `UserRole`
- `User`
- `AuthResponse`
- `LearningModule`
- `QuizQuestion`
- `QuizAttempt`
- `SimulatorScenario`
- `Badge`
- `UserProgress`

Keep these in sync to prevent frontend/backend drift.

---

## Frontend Notes (Core)

- **Auth state**: `AuthContext` + `useAuth()` (`login`, `register`, `logout`, `user`, `token`, `isAuthenticated`, `isLoading`)
- **RBAC**: `ProtectedRoute` supports `allowedRoles` (e.g., admin-only `/admin`)
- **API client**: `frontend/src/services/api.ts`
  - Uses `VITE_API_URL` (fallback: `http://localhost:5000/api`)
  - Attaches `Authorization: Bearer <token>` automatically
  - Clears invalid auth state on `401`
  - Exports typed service objects: `authApi`, `modulesApi`, `quizzesApi`, `simulatorApi`, `progressApi`

---

## Backend Notes (Core)

- **Framework**: Express + TypeScript (`tsx` for dev)
- **Auth**: `bcryptjs` password hashing + JWT (`jsonwebtoken`)
- **RBAC**: `verifyToken` and `requireRole(...roles)` middleware
- **Persistence**: zero-config JSON-backed store (`backend/data/db.json`) for immediate local boot on Windows/macOS/Linux
- **Seed data**: demo learner/admin users are created automatically on startup

---

## Scripts

### Backend (`/backend`)
- `npm run dev` — start API in watch mode (tsx)
- `npm run build` — compile TypeScript to `dist/`
- `npm run start` — run compiled server
- `npm run typecheck` — TypeScript checks (no emit)

### Frontend (`/frontend`)
- `npm run dev` — start Vite dev server
- `npm run build` — type-check + production build
- `npm run preview` — preview production build
- `npm run typecheck` — TypeScript checks (no emit)

---

## Security & Development Notes

- Change `JWT_SECRET` before any non-local deployment.
- The JSON datastore is intentionally simple for local development and scaffolding; replace with a production database for real deployments.
- Do not commit `.env` files or local `backend/data/*.json` runtime data (already ignored).

---

## License

Project repository: `gnair-07/CybersecuirityAwarenessPortal` (upstream: `senthil-prog/Cybersecurity-Awareness-Learning-Portal`).
Add a license file if/when the project distribution terms are finalized.
>>>>>>> 07f7bb7f3bf59ef0f5e7e67d1f3dcfcf75a9a7d6
