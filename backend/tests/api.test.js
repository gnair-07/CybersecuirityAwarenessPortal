'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const SEED_DIR = path.join(__dirname, '..', 'src', 'seeds');

let app;
let server;
let baseUrl;
let dataDir;
let quizzes;

function seedQuiz(moduleId) {
  const quiz = quizzes.find((candidate) => candidate.moduleId === moduleId);
  assert.ok(quiz, `Seed quiz for module ${moduleId} should exist`);
  return quiz;
}

function answersFor(session, { correctCount, wrongCount = 0 }) {
  const answers = {};

  session.questions.forEach((question, index) => {
    const source = quizQuestions(session.quiz.id).find(
      (candidate) => candidate.id === question.id,
    );
    assert.ok(source, 'Question should exist in the seed quiz');

    if (index < correctCount) {
      answers[question.id] = source.correctOptionId;
    } else if (index < correctCount + wrongCount) {
      const wrongOption = source.options.find(
        (option) => option.id !== source.correctOptionId,
      );
      answers[question.id] = wrongOption.id;
    }
  });

  return answers;
}

function quizQuestions(quizId) {
  const quiz = quizzes.find((candidate) => candidate.id === quizId);
  return quiz.questions;
}

async function api(pathname, options = {}) {
  const { body, headers, ...rest } = options;
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...rest,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(headers || {}),
    },
    ...(body !== undefined
      ? { body: typeof body === 'string' ? body : JSON.stringify(body) }
      : {}),
  });

  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }

  return { status: response.status, body: payload, headers: response.headers };
}

before(async () => {
  dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cyber-quiz-api-test-'));

  for (const fileName of ['modules.json', 'quizzes.json', 'attempts.json']) {
    await fs.copyFile(
      path.join(SEED_DIR, fileName),
      path.join(dataDir, fileName),
    );
  }

  quizzes = JSON.parse(
    await fs.readFile(path.join(SEED_DIR, 'quizzes.json'), 'utf8'),
  );

  process.env.NODE_ENV = 'test';
  process.env.DATA_DIR = dataDir;
  process.env.SUBMIT_GRACE_SECONDS = '0';

  // Load the app only after DATA_DIR is set so the JSON stores use the temp folder.
  app = require('../src/app');

  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (dataDir) {
    await fs.rm(dataDir, { recursive: true, force: true });
  }
});

test('health, module catalogue and module detail are available', async () => {
  const health = await api('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.data.status, 'ok');

  const modules = await api('/api/modules');
  assert.equal(modules.status, 200);
  assert.equal(modules.body.data.length, 7);
  assert.equal(modules.body.meta.count, 7);

  const phishing = modules.body.data.find((module) => module.id === 'phishing');
  assert.ok(phishing);
  assert.equal(phishing.quiz.id, 'quiz-phishing');
  assert.equal(phishing.quiz.questionCount, 5);
  assert.equal(phishing.quiz.poolSize, 6);
  assert.equal(phishing.questions, undefined);

  const detail = await api('/api/modules/phishing');
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.title, 'Phishing & Email Security');
  assert.ok(detail.body.data.learningObjectives.length >= 3);

  const missing = await api('/api/modules/does-not-exist');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, 'NOT_FOUND');
});

test('quiz previews expose questions but never correct answers or explanations', async () => {
  const list = await api('/api/quizzes');
  assert.equal(list.status, 200);
  assert.equal(list.body.data.length, 7);
  assert.ok(list.body.data[0].timeLimitSeconds > 0);
  assert.ok(list.body.data[0].moduleTitle);

  const preview = await api('/api/quizzes/phishing');
  assert.equal(preview.status, 200);
  assert.equal(preview.body.data.questions.length, 6);
  assert.equal(preview.body.data.questions[0].options.length, 4);
  assert.ok(preview.body.data.questions[0].prompt);

  const serialized = JSON.stringify(preview.body);
  assert.equal(serialized.includes('correctOptionId'), false);
  assert.equal(serialized.includes('"explanation"'), false);

  const byQuizId = await api('/api/quizzes/quiz-phishing');
  assert.equal(byQuizId.status, 200);
  assert.equal(byQuizId.body.data.id, 'quiz-phishing');
});

test('starting a quiz creates a randomized attempt and resumes it on repeat', async () => {
  const started = await api('/api/quizzes/quiz-password-security/start', {
    method: 'POST',
    body: { userId: 'test-student' },
  });

  assert.equal(started.status, 201);
  assert.equal(started.body.meta.resumed, false);
  assert.match(started.body.data.attemptId, /^att_/);
  assert.equal(started.body.data.questions.length, 5);
  assert.equal(started.body.data.quiz.questionCount, 5);
  assert.ok(new Date(started.body.data.expiresAt) > new Date(started.body.data.startedAt));
  assert.deepEqual(started.body.data.answers, {});

  const serialized = JSON.stringify(started.body);
  assert.equal(serialized.includes('correctOptionId'), false);
  assert.equal(serialized.includes('"explanation"'), false);

  const resumed = await api('/api/quizzes/quiz-password-security/start', {
    method: 'POST',
    body: { userId: 'test-student' },
  });

  assert.equal(resumed.status, 200);
  assert.equal(resumed.body.meta.resumed, true);
  assert.equal(resumed.body.data.attemptId, started.body.data.attemptId);
});

test('submitting grades on the server, returns review data and updates progress', async () => {
  const started = await api('/api/quizzes/quiz-phishing/start', {
    method: 'POST',
    body: { userId: 'grader-user' },
  });
  assert.equal(started.status, 201);

  const session = started.body.data;
  const answers = answersFor(session, { correctCount: 4, wrongCount: 1 });

  const submitted = await api('/api/quizzes/quiz-phishing/submit', {
    method: 'POST',
    body: {
      userId: 'grader-user',
      attemptId: session.attemptId,
      answers,
    },
  });

  assert.equal(submitted.status, 200);
  assert.equal(submitted.body.data.attempt.status, 'completed');
  assert.equal(submitted.body.data.attempt.score, 4);
  assert.equal(submitted.body.data.attempt.maxScore, 5);
  assert.equal(submitted.body.data.attempt.percentage, 80);
  assert.equal(submitted.body.data.attempt.passed, true);
  assert.equal(submitted.body.data.summary.correctCount, 4);
  assert.equal(submitted.body.data.summary.incorrectCount, 1);
  assert.equal(submitted.body.data.summary.unansweredCount, 0);
  assert.equal(submitted.body.data.quiz.moduleTitle, 'Phishing & Email Security');

  for (const question of submitted.body.data.questions) {
    assert.ok(question.correctOptionId);
    assert.ok(question.explanation);
    assert.ok(Object.hasOwn(question, 'selectedOptionId'));
  }

  const progress = await api('/api/progress/grader-user');
  assert.equal(progress.status, 200);
  assert.equal(progress.body.data.summary.totalAttempts, 1);
  assert.equal(progress.body.data.summary.completedModules, 1);
  assert.equal(progress.body.data.summary.averageScorePercentage, 80);

  const phishing = progress.body.data.modules.find(
    (module) => module.moduleId === 'phishing',
  );
  assert.equal(phishing.completed, true);
  assert.equal(phishing.bestScorePercentage, 80);
  assert.equal(phishing.history.length, 1);
  assert.equal(phishing.history[0].passed, true);

  const attempt = await api(
    `/api/progress/grader-user/attempts/${session.attemptId}`,
  );
  assert.equal(attempt.status, 200);
  assert.equal(attempt.body.data.attempt.id, session.attemptId);
  assert.equal(attempt.body.data.questions.length, 5);

  const wrongUser = await api(
    `/api/progress/somebody-else/attempts/${session.attemptId}`,
  );
  assert.equal(wrongUser.status, 403);

  const duplicate = await api('/api/quizzes/quiz-phishing/submit', {
    method: 'POST',
    body: {
      userId: 'grader-user',
      attemptId: session.attemptId,
      answers,
    },
  });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error.code, 'ATTEMPT_ALREADY_SUBMITTED');

  const overview = await api('/api/progress');
  assert.equal(overview.status, 200);
  assert.ok(
    overview.body.data.users.some((user) => user.userId === 'grader-user'),
  );
});

test('invalid identifiers, payloads and answer references are rejected', async () => {
  const badUser = await api('/api/quizzes/quiz-phishing/start', {
    method: 'POST',
    body: { userId: 'a' },
  });
  assert.equal(badUser.status, 400);
  assert.equal(badUser.body.error.code, 'VALIDATION_ERROR');

  const unknownQuiz = await api('/api/quizzes/quiz-nope/start', {
    method: 'POST',
    body: { userId: 'validator-user' },
  });
  assert.equal(unknownQuiz.status, 404);

  const started = await api('/api/quizzes/quiz-malware/start', {
    method: 'POST',
    body: { userId: 'validator-user' },
  });
  assert.equal(started.status, 201);

  const invalidQuestion = await api('/api/quizzes/quiz-malware/submit', {
    method: 'POST',
    body: {
      userId: 'validator-user',
      attemptId: started.body.data.attemptId,
      answers: { 'malware-q999': 'a' },
    },
  });
  assert.equal(invalidQuestion.status, 400);

  const firstQuestionId = started.body.data.questions[0].id;
  const invalidOption = await api('/api/quizzes/quiz-malware/submit', {
    method: 'POST',
    body: {
      userId: 'validator-user',
      attemptId: started.body.data.attemptId,
      answers: { [firstQuestionId]: 'z' },
    },
  });
  assert.equal(invalidOption.status, 400);

  const invalidJson = await api('/api/quizzes/quiz-malware/submit', {
    method: 'POST',
    body: '{"userId":',
  });
  assert.equal(invalidJson.status, 400);
  assert.equal(invalidJson.body.error.code, 'INVALID_JSON');

  const unknownRoute = await api('/api/unknown');
  assert.equal(unknownRoute.status, 404);

  const badProgressId = await api('/api/progress/a');
  assert.equal(badProgressId.status, 400);

  const freshUser = await api('/api/progress/fresh-user-123');
  assert.equal(freshUser.status, 200);
  assert.equal(freshUser.body.data.summary.totalAttempts, 0);
  assert.equal(freshUser.body.data.modules.length, 7);
});

test('an empty submission scores zero and is marked unanswered', async () => {
  const started = await api('/api/quizzes/quiz-social-engineering/start', {
    method: 'POST',
    body: { userId: 'zero-user' },
  });
  assert.equal(started.status, 201);

  const submitted = await api(
    '/api/quizzes/quiz-social-engineering/submit',
    {
      method: 'POST',
      body: {
        userId: 'zero-user',
        attemptId: started.body.data.attemptId,
        answers: {},
      },
    },
  );

  assert.equal(submitted.status, 200);
  assert.equal(submitted.body.data.attempt.score, 0);
  assert.equal(submitted.body.data.attempt.percentage, 0);
  assert.equal(submitted.body.data.attempt.passed, false);
  assert.equal(submitted.body.data.summary.unansweredCount, 5);
});

test('server marks late submissions as timed out', async () => {
  const dataFile = path.join(dataDir, 'quizzes.json');
  const storedQuizzes = JSON.parse(await fs.readFile(dataFile, 'utf8'));
  const target = storedQuizzes.find((quiz) => quiz.id === 'quiz-safe-browsing');
  target.timeLimitSeconds = 1;
  await fs.writeFile(dataFile, `${JSON.stringify(storedQuizzes, null, 2)}\n`);

  const started = await api('/api/quizzes/quiz-safe-browsing/start', {
    method: 'POST',
    body: { userId: 'slow-user' },
  });
  assert.equal(started.status, 201);

  const session = started.body.data;
  const answers = answersFor(session, { correctCount: 5 });

  await new Promise((resolve) => setTimeout(resolve, 1200));

  const submitted = await api('/api/quizzes/quiz-safe-browsing/submit', {
    method: 'POST',
    body: {
      userId: 'slow-user',
      attemptId: session.attemptId,
      answers,
    },
  });

  assert.equal(submitted.status, 200);
  assert.equal(submitted.body.data.attempt.timedOut, true);
  assert.equal(submitted.body.data.attempt.status, 'expired');
  assert.equal(submitted.body.data.attempt.score, 5);
  assert.equal(submitted.body.data.attempt.percentage, 100);

  const progress = await api('/api/progress/slow-user');
  const safeBrowsing = progress.body.data.modules.find(
    (module) => module.moduleId === 'safe-browsing',
  );
  assert.equal(progress.body.data.summary.inProgressAttempts, 0);
  assert.equal(safeBrowsing.history[0].timedOut, true);
  assert.equal(safeBrowsing.history[0].status, 'expired');
});

test('an attempt that expires is finalized when the user starts again', async () => {
  const dataFile = path.join(dataDir, 'quizzes.json');
  const storedQuizzes = JSON.parse(await fs.readFile(dataFile, 'utf8'));
  const mfa = storedQuizzes.find(
    (quiz) => quiz.id === 'quiz-two-factor-authentication',
  );
  mfa.timeLimitSeconds = 1;
  await fs.writeFile(dataFile, `${JSON.stringify(storedQuizzes, null, 2)}\n`);

  const first = await api('/api/quizzes/quiz-two-factor-authentication/start', {
    method: 'POST',
    body: { userId: 'reopen-user' },
  });
  assert.equal(first.status, 201);

  await new Promise((resolve) => setTimeout(resolve, 1200));

  const second = await api('/api/quizzes/quiz-two-factor-authentication/start', {
    method: 'POST',
    body: { userId: 'reopen-user' },
  });
  assert.equal(second.status, 201);
  assert.notEqual(second.body.data.attemptId, first.body.data.attemptId);

  const progress = await api('/api/progress/reopen-user');
  const mfaProgress = progress.body.data.modules.find(
    (module) => module.moduleId === 'two-factor-authentication',
  );
  assert.equal(mfaProgress.history.length, 1);
  assert.equal(mfaProgress.history[0].status, 'expired');
  assert.equal(mfaProgress.history[0].score, 0);
  assert.ok(mfaProgress.activeAttempt);
});
