# Assessment API reference

Base URL during development: `http://localhost:4000/api`

All responses are JSON. Successful responses use a `data` envelope, with an
optional `meta` object:

```json
{ "data": {}, "meta": {} }
```

Errors always use the following shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable explanation.",
    "details": {}
  },
  "meta": {
    "method": "POST",
    "path": "/api/quizzes/quiz-phishing/start",
    "timestamp": "2026-01-01T10:00:00.000Z"
  }
}
```

`error.details` is omitted when there is nothing extra to report. All
timestamps are ISO-8601 UTC strings. Identifiers are case-insensitive and are
normalised to lowercase.

There is **no authentication** in this standalone module. The API trusts the
supplied temporary `userId`; the integrated project is expected to validate
identity in the gateway/auth module and forward a trusted user ID.

---

## Identifiers

| Value | Rule |
| --- | --- |
| `userId` | 3–64 chars: letters, numbers, `.`, `_`, `:`, `@`, `-`; must start with a letter or number |
| module / quiz ID | 2–64 chars: letters, numbers and hyphens; must start with a letter or number |
| `attemptId` | `att_` followed by 8–80 letters, numbers or hyphens |
| question ID | 1–100 chars: letters, numbers, `_`, `-` |
| option ID | 1–50 chars: letters, numbers, `_`, `-` |

`GET /modules/:id` accepts the module ID (`phishing`) or its slug.
`GET /quizzes/:identifier` accepts the quiz ID (`quiz-phishing`) or the module
ID (`phishing`).

---

## Health

### `GET /health`

```json
{
  "data": {
    "status": "ok",
    "service": "cyber-awareness-assessment-api",
    "version": "1.0.0",
    "timestamp": "2026-01-01T10:00:00.000Z",
    "uptimeSeconds": 42
  }
}
```

---

## Modules

### `GET /modules`

Returns every learning module with its quiz summary (no questions).

```json
{
  "data": [
    {
      "id": "phishing",
      "title": "Phishing & Email Security",
      "tagline": "Spot deceptive messages before they hook you.",
      "description": "Learn how attackers impersonate trusted people and brands...",
      "category": "Threat Awareness",
      "difficulty": "Beginner",
      "estimatedMinutes": 8,
      "icon": "MailWarning",
      "accent": "cyan",
      "learningObjectives": ["Identify the common red flags in a phishing email"],
      "keyPoints": ["Check the sender address, not just the display name"],
      "quizId": "quiz-phishing",
      "quiz": {
        "id": "quiz-phishing",
        "moduleId": "phishing",
        "title": "Phishing & Email Security Quiz",
        "description": "Five questions on spotting and reporting deceptive emails...",
        "timeLimitSeconds": 480,
        "questionCount": 5,
        "poolSize": 6,
        "passingScorePercentage": 70
      }
    }
  ],
  "meta": { "count": 7 }
}
```

`quiz` is `null` for a module without a quiz.

### `GET /modules/:id`

Returns a single module in the same shape as above.

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid identifier format |
| 404 | `NOT_FOUND` | No matching module |

---

## Quizzes

### `GET /quizzes`

Returns quiz metadata only. No questions or answers are included.

```json
{
  "data": [
    {
      "id": "quiz-phishing",
      "moduleId": "phishing",
      "title": "Phishing & Email Security Quiz",
      "description": "Five questions on spotting and reporting deceptive emails...",
      "timeLimitSeconds": 480,
      "questionCount": 5,
      "poolSize": 6,
      "passingScorePercentage": 70,
      "moduleTitle": "Phishing & Email Security",
      "category": "Threat Awareness",
      "accent": "cyan",
      "icon": "MailWarning"
    }
  ],
  "meta": { "count": 7 }
}
```

### `GET /quizzes/:identifier`

Returns the full question pool for preview, **without** `correctOptionId` or
`explanation`. The first five questions of the phishing pool would appear as:

```json
{
  "data": {
    "id": "quiz-phishing",
    "moduleId": "phishing",
    "title": "Phishing & Email Security Quiz",
    "description": "Five questions on spotting and reporting deceptive emails...",
    "timeLimitSeconds": 480,
    "questionCount": 5,
    "poolSize": 6,
    "passingScorePercentage": 70,
    "moduleTitle": "Phishing & Email Security",
    "category": "Threat Awareness",
    "accent": "cyan",
    "questions": [
      {
        "id": "phish-q1",
        "prompt": "You receive an email from \"IT Support\"...",
        "difficulty": "easy",
        "tags": ["email", "credentials"],
        "options": [
          { "id": "a", "text": "Reply to the email and ask whether the request is genuine" },
          { "id": "b", "text": "Click the link but only look at the page without typing anything" },
          { "id": "c", "text": "Do not click. Report the message to IT or your security team" },
          { "id": "d", "text": "Forward it to colleagues so they are aware of the deadline" }
        ]
      }
    ]
  }
}
```

Attempts draw a random subset; use `POST /quizzes/:quizId/start` for the
questions that actually belong to an attempt.

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid identifier format |
| 404 | `NOT_FOUND` | No matching quiz or module |

---

## Attempts

### `POST /quizzes/:quizId/start`

Starts an attempt, or resumes the caller's active attempt for the same quiz.

Request body (optional):

```json
{ "userId": "demo-user-001" }
```

If `userId` is omitted, the configured `DEFAULT_USER_ID` is used.

**201 Created** (new attempt) or **200 OK** (resumed attempt):

```json
{
  "data": {
    "attemptId": "att_5f0c2c1e-2f3a-4c1b-9d4e-8a6f7b1c2d3e",
    "quiz": {
      "id": "quiz-phishing",
      "moduleId": "phishing",
      "moduleTitle": "Phishing & Email Security",
      "title": "Phishing & Email Security Quiz",
      "timeLimitSeconds": 480,
      "questionCount": 5,
      "passingScorePercentage": 70
    },
    "questions": [
      {
        "id": "phish-q4",
        "prompt": "An email asks you to confirm your password...",
        "difficulty": "medium",
        "tags": ["email"],
        "options": [
          { "id": "a", "text": "..." },
          { "id": "b", "text": "..." },
          { "id": "c", "text": "..." },
          { "id": "d", "text": "..." }
        ]
      }
    ],
    "answers": {},
    "startedAt": "2026-01-01T10:00:00.000Z",
    "expiresAt": "2026-01-01T10:08:00.000Z",
    "serverTime": "2026-01-01T10:00:00.000Z"
  },
  "meta": { "resumed": false }
}
```

`meta.resumed` is `true` for a 200 response. `serverTime` lets the client
correct for a skewed local clock when rendering the countdown.

Behaviour:

- A new attempt selects `questionCount` random questions from the pool.
- Repeating the request while the attempt is still valid resumes it, including
  any answers already recorded in the attempt.
- If the stored attempt has expired, it is finalised with status `expired`, then
  a new attempt is created.
- An attempt is unique per `userId` + `quizId` while active; concurrent starts
  cannot create parallel attempts.

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid quiz ID or `userId` |
| 404 | `NOT_FOUND` | No matching quiz |
| 409 | `QUIZ_NOT_AVAILABLE` | The quiz has no questions |

### `POST /quizzes/:quizId/submit`

Grades an attempt on the server and returns the reviewed questions.

Request body:

```json
{
  "userId": "demo-user-001",
  "attemptId": "att_5f0c2c1e-2f3a-4c1b-9d4e-8a6f7b1c2d3e",
  "answers": {
    "phish-q4": "c",
    "phish-q1": "b"
  }
}
```

Rules:

- `answers` maps question IDs to option IDs; unanswered questions are incorrect.
- Only question IDs belonging to the attempt and valid option IDs are accepted.
- The caller must own the attempt.
- A submission after `expiresAt` plus `SUBMIT_GRACE_SECONDS` is still accepted
  and graded, but marked `timedOut: true` with status `expired`.
- An attempt can only be submitted once.

**200 OK**:

```json
{
  "data": {
    "attempt": {
      "id": "att_5f0c2c1e-2f3a-4c1b-9d4e-8a6f7b1c2d3e",
      "userId": "demo-user-001",
      "quizId": "quiz-phishing",
      "moduleId": "phishing",
      "status": "completed",
      "score": 4,
      "maxScore": 5,
      "percentage": 80,
      "passingScorePercentage": 70,
      "passed": true,
      "timedOut": false,
      "startedAt": "2026-01-01T10:00:00.000Z",
      "submittedAt": "2026-01-01T10:03:12.000Z",
      "expiresAt": "2026-01-01T10:08:00.000Z",
      "durationSeconds": 192
    },
    "summary": {
      "totalQuestions": 5,
      "answeredCount": 5,
      "unansweredCount": 0,
      "correctCount": 4,
      "incorrectCount": 1,
      "percentage": 80,
      "passingScorePercentage": 70,
      "passed": true
    },
    "questions": [
      {
        "id": "phish-q4",
        "prompt": "An email asks you to confirm your password...",
        "difficulty": "medium",
        "tags": ["email"],
        "options": [
          { "id": "a", "text": "..." },
          { "id": "b", "text": "..." },
          { "id": "c", "text": "..." },
          { "id": "d", "text": "..." }
        ],
        "correctOptionId": "c",
        "selectedOptionId": "c",
        "isCorrect": true,
        "explanation": "Legitimate services never ask for your password by email..."
      }
    ],
    "quiz": {
      "id": "quiz-phishing",
      "moduleId": "phishing",
      "moduleTitle": "Phishing & Email Security",
      "title": "Phishing & Email Security Quiz"
    }
  }
}
```

Correct answers and explanations are returned **only** by this endpoint (and
the attempt review endpoint) after grading.

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Malformed body, invalid attempt/question/option ID, attempt belongs to another quiz |
| 403 | `FORBIDDEN` | Attempt belongs to a different user |
| 404 | `NOT_FOUND` | Quiz or attempt not found |
| 409 | `ATTEMPT_ALREADY_SUBMITTED` | Attempt is not `in_progress` |

---

## Progress

### `GET /progress`

Overview of all learners that have at least one attempt. Optional filter:

```
GET /progress?userId=demo-user-001
```

Without a filter:

```json
{
  "data": {
    "users": [
      {
        "userId": "demo-user-001",
        "summary": {
          "totalAttempts": 3,
          "inProgressAttempts": 0,
          "passedAttempts": 2,
          "completedModules": 2,
          "totalModules": 7,
          "completionPercentage": 29,
          "averageScorePercentage": 78,
          "bestScorePercentage": 100,
          "lastActivityAt": "2026-01-01T10:03:12.000Z"
        }
      }
    ],
    "generatedAt": "2026-01-01T10:10:00.000Z"
  },
  "meta": { "count": 1 }
}
```

With `?userId=`, `users` contains that learner's overview even if they have no
attempts yet. `meta.count` reports the number of returned users.

### `GET /progress/:userId`

Detailed per-module progress and attempt history.

```json
{
  "data": {
    "userId": "demo-user-001",
    "generatedAt": "2026-01-01T10:10:00.000Z",
    "summary": {
      "totalAttempts": 3,
      "inProgressAttempts": 1,
      "passedAttempts": 2,
      "completedModules": 2,
      "totalModules": 7,
      "completionPercentage": 29,
      "averageScorePercentage": 78,
      "bestScorePercentage": 100,
      "lastActivityAt": "2026-01-01T10:03:12.000Z"
    },
    "modules": [
      {
        "moduleId": "phishing",
        "moduleTitle": "Phishing & Email Security",
        "moduleTagline": "Spot deceptive messages before they hook you.",
        "category": "Threat Awareness",
        "difficulty": "Beginner",
        "icon": "MailWarning",
        "accent": "cyan",
        "quizId": "quiz-phishing",
        "attemptsCount": 2,
        "bestScorePercentage": 100,
        "lastScorePercentage": 80,
        "averageScorePercentage": 90,
        "completed": true,
        "completedAt": "2026-01-01T09:30:00.000Z",
        "lastAttemptAt": "2026-01-01T10:03:12.000Z",
        "activeAttempt": null,
        "history": [
          {
            "id": "att_5f0c2c1e-2f3a-4c1b-9d4e-8a6f7b1c2d3e",
            "quizId": "quiz-phishing",
            "quizTitle": "Phishing & Email Security Quiz",
            "moduleId": "phishing",
            "moduleTitle": "Phishing & Email Security",
            "status": "completed",
            "score": 4,
            "maxScore": 5,
            "percentage": 80,
            "passed": true,
            "timedOut": false,
            "startedAt": "2026-01-01T10:00:00.000Z",
            "submittedAt": "2026-01-01T10:03:12.000Z",
            "durationSeconds": 192
          }
        ]
      }
    ]
  }
}
```

Notes:

- `history` contains finalised attempts only, newest first.
- `activeAttempt` is `null` or `{ attemptId, quizId, startedAt, expiresAt }`.
- `completionPercentage` is the percentage of modules with at least one passing
  attempt.
- `averageScorePercentage` and `bestScorePercentage` are `null` before the first
  graded attempt.

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid `userId` |

### `GET /progress/:userId/attempts/:attemptId`

Reviewed result for a submitted attempt. This is the endpoint the results page
uses when it reloads or is opened from history. The response shape matches the
body of `POST /quizzes/:quizId/submit`.

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid `userId` or `attemptId` |
| 403 | `FORBIDDEN` | Attempt belongs to a different user |
| 404 | `NOT_FOUND` | Attempt or its quiz no longer exists |
| 409 | `ATTEMPT_NOT_SUBMITTED` | Attempt is still `in_progress` |

---

## Status codes and error codes

| HTTP | Code | Meaning |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Missing or malformed input |
| 403 | `FORBIDDEN` | Attempt owned by another user |
| 404 | `NOT_FOUND` | Unknown route, module, quiz or attempt |
| 409 | `ATTEMPT_ALREADY_SUBMITTED` | Attempt already graded |
| 409 | `ATTEMPT_NOT_SUBMITTED` | Review requested before submission |
| 409 | `QUIZ_NOT_AVAILABLE` | Quiz has no questions |
| 500 | `INTERNAL_ERROR` | Unexpected failure |

---

## End-to-end example

```bash
API=http://localhost:4000/api
USER=demo-user-001

# 1. Start (or resume) an attempt
SESSION=$(curl -s -X POST "$API/quizzes/quiz-phishing/start" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":\"$USER\"}")

ATTEMPT_ID=$(echo "$SESSION" | node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).data.attemptId")
echo "Attempt: $ATTEMPT_ID"

# 2. Submit answers (questionId -> optionId)
curl -s -X POST "$API/quizzes/quiz-phishing/submit" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": \"$USER\",
    \"attemptId\": \"$ATTEMPT_ID\",
    \"answers\": { \"phish-q1\": \"c\", \"phish-q2\": \"b\" }
  }"

# 3. Check progress and review the attempt
curl -s "$API/progress/$USER"
curl -s "$API/progress/$USER/attempts/$ATTEMPT_ID"
```

For a guaranteed 100% test run, read `correctOptionId` values from
`backend/src/seeds/quizzes.json` and build the `answers` object from the question
IDs returned by the start endpoint.
