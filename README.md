# Cybersecurity Awareness Learning Portal — Assessment Engine

An independent, full-stack implementation of the **Assessment Engine & Backend APIs** module for a college project on cybersecurity awareness.

It contains a Node.js + Express REST API, JSON persistence, 7 learning modules with 42 realistic questions, and a React + TypeScript + Tailwind quiz interface with server-side grading, countdown timers, answer review and attempt history.

> Built by **Gokul K Rajesh (USN: 4AL25CS040)** on branch `feat/quiz-backend-api`.
> This folder is intentionally standalone: it does not import or modify any teammate's code and can be merged into the main repository later.

---

## Highlights

- Module and quiz catalogue with safe previews (answers never exposed before submission)
- Randomised questions from per-module question pools
- Configurable, server-enforced time limits with a small network-latency grace period
- Server-side answer validation, scoring, pass/fail decisions and explanations
- Persistent attempt history and per-user progress in JSON files
- Quiz interface with countdown timer, question navigator, answer persistence, auto-submit and review
- Previous attempts, best scores, completion status and timestamps
- Thin controllers, validated inputs, consistent errors and isolated storage repositories
- No authentication: a temporary learner ID is used for the standalone demo

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js, Express 4, JSON storage |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| Tests | Node.js built-in test runner + `fetch` |

---

## Project structure

```
Cybersecurity-Assessment-Engine/
├── package.json                 # convenience scripts for both apps
├── README.md
├── docs/
│   └── API.md                   # full API contract and examples
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── app.js               # express app, middleware, route mounting
│   │   ├── server.js            # HTTP server bootstrap
│   │   ├── config/              # environment configuration
│   │   ├── routes/              # URL definitions only
│   │   ├── controllers/         # request/response handling
│   │   ├── services/            # quiz, scoring, progress and module logic
│   │   ├── repositories/        # JSON-backed data access
│   │   ├── storage/             # atomic JSON store + seed bootstrap
│   │   ├── validators/          # input normalisation and validation
│   │   ├── middleware/          # validation, 404 and error handling
│   │   ├── utils/               # API errors, sampling, time helpers
│   │   ├── seeds/               # sample modules, questions and empty attempts
│   │   ├── scripts/seed.js      # re-seed content / reset attempts
│   │   └── data/                # generated at runtime (git-ignored)
│   └── tests/api.test.js        # 8 integration tests
└── frontend/
    ├── package.json
    ├── .env.example
    ├── vite.config.ts           # dev server proxy /api -> localhost:4000
    ├── index.html
    └── src/
        ├── api/                 # typed API client
        ├── components/          # reusable UI components
        ├── hooks/               # data loading, countdown, scroll lock
        ├── lib/                 # formatting, theme accents, local storage
        ├── pages/               # dashboard, module, quiz, results, progress
        ├── types.ts             # shared TypeScript API types
        ├── App.tsx
        └── main.tsx
```

---

## Quick start

### Prerequisites

- Node.js **20 or newer** (tested with Node 24)
- npm 10 or newer

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or manually:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start the backend

```bash
npm run dev:backend
```

- API base: <http://localhost:4000/api>
- Health check: <http://localhost:4000/api/health>

The first start creates `backend/src/data/` from `backend/src/seeds/`.

### 3. Start the frontend

In a second terminal:

```bash
npm run dev:frontend
```

Open <http://localhost:5173>.

The Vite dev server proxies `/api` to `http://localhost:4000`, so no frontend environment configuration is required for local development.

### Temporary learner

Authentication is owned by another teammate. This standalone build uses:

```
demo-user-001
```

Change it with `VITE_TEMP_USER_ID` in `frontend/.env` if you want to simulate another learner.

---

## Available scripts

From the project root:

| Command | Description |
| --- | --- |
| `npm run install:all` | Install backend and frontend dependencies |
| `npm run dev:backend` | Start Express with `node --watch` |
| `npm run dev:frontend` | Start the Vite dev server |
| `npm run test:backend` | Run the 8 backend integration tests |
| `npm run build:frontend` | Type-check and build the production frontend |
| `npm run seed` | Re-copy modules/quizzes; preserve attempt history |
| `npm run seed:reset` | Re-copy content and clear all attempts |

Inside `backend/` you can also run `npm start` for a production-style start. Inside `frontend/`, `npm run preview` serves the built app with the same `/api` proxy.

---

## Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`. All values are optional.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | HTTP port |
| `NODE_ENV` | `development` | Enables debug detail for server errors |
| `DEFAULT_USER_ID` | `demo-user-001` | Used only when a request omits `userId` |
| `CORS_ORIGINS` | `*` | Comma-separated allowed origins |
| `SUBMIT_GRACE_SECONDS` | `5` | Latency allowance before a late submit is marked timed out |
| `JSON_BODY_LIMIT` | `200kb` | Maximum JSON request size |
| `DATA_DIR` | `backend/src/data` | Override the JSON storage folder |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_TEMP_USER_ID` | `demo-user-001` | Temporary identity for the standalone build |
| `VITE_API_BASE_URL` | `/api` | Absolute API URL when not using the Vite proxy |

---

## API overview

Full request/response examples are in [`docs/API.md`](docs/API.md). All routes are prefixed with `/api`.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | Service health |
| GET | `/modules` | List learning modules with quiz summaries |
| GET | `/modules/:id` | Module detail |
| GET | `/quizzes` | List quizzes (no questions or answers) |
| GET | `/quizzes/:moduleId` | Quiz preview with sanitised questions |
| POST | `/quizzes/:quizId/start` | Start or resume an attempt |
| POST | `/quizzes/:quizId/submit` | Submit answers and receive graded review |
| GET | `/progress` | Overview for all learners (`?userId=` to filter) |
| GET | `/progress/:userId` | Detailed progress, module status and attempt history |
| GET | `/progress/:userId/attempts/:attemptId` | Reviewed result of a submitted attempt |

Responses use a consistent envelope:

```json
{ "data": {}, "meta": {} }
```

Errors use:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "userId must be 3-64 characters..."
  },
  "meta": {
    "method": "POST",
    "path": "/api/quizzes/quiz-phishing/start",
    "timestamp": "2026-01-01T10:00:00.000Z"
  }
}
```

### Quick API example

```bash
# Start an attempt
curl -X POST http://localhost:4000/api/quizzes/quiz-phishing/start \
  -H "Content-Type: application/json" \
  -d '{"userId":"demo-user-001"}'

# Submit answers using questionId -> optionId
curl -X POST http://localhost:4000/api/quizzes/quiz-phishing/submit \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo-user-001",
    "attemptId": "att_REPLACE_ME",
    "answers": { "phish-q1": "c", "phish-q2": "b" }
  }'
```

---

## How assessment works

1. `POST /quiz/:id/start` selects a random subset (`questionCount`) from the module's question pool, stores the selected question IDs on an attempt and returns sanitised questions.
2. The server sets `expiresAt = startedAt + timeLimitSeconds` and persists the attempt as `in_progress`.
3. Starting the same quiz again resumes the active attempt; an expired in-progress attempt is finalized automatically and a new attempt is created.
4. `POST /quiz/:id/submit` verifies ownership, attempt status, question IDs and option IDs, then scores on the server.
5. Correct answers and explanations are returned **only after** the attempt is submitted.
6. Progress is calculated from the attempt history: attempts, best/last/average scores, completion, active attempt, and timestamps.

Scoring:

- **Score** = number of correct answers
- **Percentage** = `round(correct / total * 100)`
- **Passed** = percentage >= the quiz's `passingScorePercentage` (default 70%)
- Unanswered questions are incorrect
- Submissions after `expiresAt` beyond the grace period are accepted and graded, but marked `timedOut` with status `expired`

### Time limits and randomisation

Time limits and pass marks are configured per quiz in `backend/src/seeds/quizzes.json`. Questions are sampled per attempt with a cryptographically seeded Fisher–Yates shuffle. Answer options keep a stable order for readable review.

---

## Seed content

| Module | Topic | Questions in pool | Attempt draws | Limit |
| --- | --- | --- | --- | --- |
| Phishing & Email Security | Phishing | 6 | 5 | 8 min |
| Password Security | Passwords | 6 | 5 | 7 min |
| Malware & Threats | Malware | 6 | 5 | 7 min |
| Ransomware Resilience | Ransomware | 6 | 5 | 8 min |
| Safe Browsing & Web Security | Safe browsing | 6 | 5 | 7 min |
| Two-Factor Authentication | 2FA | 6 | 5 | 6 min |
| Social Engineering | Social engineering | 6 | 5 | 7 min |

**42 realistic questions** with four options, correct answers and explanations. Edit `backend/src/seeds/*.json` and run `npm run seed` to refresh content without clearing attempts.

### JSON storage

- Runtime files: `modules.json`, `quizzes.json`, `attempts.json` in `backend/src/data/`
- Writes are serialised and atomic (temporary file + rename)
- Attempt creation uses an atomic "create if no active attempt" check to avoid duplicate sessions
- The data folder is git-ignored; the server bootstraps it from `src/seeds` automatically

---

## Frontend features

- **Dashboard** — readiness summary, stats, 7 module cards, recent attempts
- **Module detail** — objectives, key takeaways, assessment details and per-module history
- **Quiz runner** — one question at a time, MCQ options, navigator, answered counter, countdown, server-clock skew correction, local answer persistence, exit confirmation, submit review, auto-submit at zero
- **Results** — score ring, pass/fail, correct/incorrect/unanswered counts, duration, filters, correct answers and explanations, retake
- **Progress** — completion, average/best scores, per-module status, full attempt history
- Responsive dark UI, keyboard-focusable controls, accessible dialogs and progress bars

Answers are saved to `localStorage` per attempt so a refresh or accidental navigation does not lose unsubmitted selections. Final grading always uses the server copy.

---

## Testing

```bash
npm run test:backend
```

The integration suite starts the Express app on an ephemeral port with an isolated temporary data directory and covers:

1. Health, module catalogue and module detail
2. Quiz preview sanitisation (no correct answers/explanations)
3. Attempt creation and resumption
4. Server-side grading, review data and progress updates
5. Validation failures and duplicate submission conflict
6. Empty submission scoring
7. Late submission marked as timed out
8. Expired attempt finalisation when starting again

Frontend verification:

```bash
npm run build:frontend
```

This runs `tsc -b` (strict mode, unused checks) followed by a production Vite build.

---

## Production build

```bash
npm run build:frontend
npm --prefix backend start
npm --prefix frontend run preview
```

- Preview URL: <http://localhost:4173>
- API: <http://localhost:4000/api>

For separate static hosting, configure the host with SPA fallback and either a reverse proxy for `/api` or set `VITE_API_BASE_URL` to the backend URL before building.

---

## Integration notes

This module is designed to be moved into the main project with minimal changes:

1. Copy `backend/` into the server workspace (for example `server/modules/assessment/`) or mount its router in the main Express app. The API router is isolated in `backend/src/routes/index.js`.
2. Copy the frontend pages/components or host the built frontend separately. The typed API client is isolated in `frontend/src/api/`.
3. Replace `TEMP_USER_ID` in `frontend/src/config.ts` with the authenticated user from the auth teammate's context/provider.
4. Keep or update `DATA_DIR` so assessment JSON data lives in the agreed persistence location.
5. Update `CORS_ORIGINS` for the deployed frontend origin.
6. Authentication and authorization are intentionally **not** implemented here. The API trusts the supplied `userId`; when integrating, ensure the main gateway validates identity and forwards a trusted user ID.

No teammate files or shared code are imported, and nothing has been pushed to GitHub.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Frontend shows "Unable to reach the assessment API" | Start the backend on port 4000 |
| Port already in use | Change `PORT` in `backend/.env` and update the Vite proxy target |
| Need a clean quiz history | Run `npm run seed:reset` |
| Quiz content changes are not showing | Run `npm run seed` and refresh |
| Frontend deep link 404s in production | Configure SPA fallback on the static host |

---

## Author

**Gokul K Rajesh** — USN 4AL25CS040
Responsibility: Assessment Engine & Backend APIs
Branch: `feat/quiz-backend-api`

Built as an independent module for the Cybersecurity Awareness Learning Portal.
