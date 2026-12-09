'use strict';

const { attemptStore } = require('../storage');

async function findAll() {
  const document = await attemptStore.read();
  return Array.isArray(document.attempts) ? document.attempts : [];
}

async function findById(attemptId) {
  const attempts = await findAll();
  return attempts.find((attempt) => attempt.id === attemptId) || null;
}

async function findByUser(userId) {
  const attempts = await findAll();
  return attempts.filter((attempt) => attempt.userId === userId);
}

async function findInProgress(userId, quizId) {
  const attempts = await findAll();
  return (
    attempts.find(
      (attempt) =>
        attempt.userId === userId &&
        attempt.quizId === quizId &&
        attempt.status === 'in_progress',
    ) || null
  );
}

async function create(attempt) {
  await attemptStore.update((document) => {
    if (!Array.isArray(document.attempts)) document.attempts = [];
    document.attempts.push(attempt);
    return attempt;
  });
  return attempt;
}

/**
 * Atomically creates an attempt only if the user has no active attempt for the
 * quiz. This prevents double-clicks (or React StrictMode double effects) from
 * creating parallel attempts.
 */
async function createIfNoActive(userId, quizId, attempt) {
  return attemptStore.update((document) => {
    if (!Array.isArray(document.attempts)) document.attempts = [];

    const active = document.attempts.find(
      (candidate) =>
        candidate.userId === userId &&
        candidate.quizId === quizId &&
        candidate.status === 'in_progress' &&
        new Date(candidate.expiresAt).getTime() > Date.now(),
    );

    if (active) return { created: false, attempt: active };

    document.attempts.push(attempt);
    return { created: true, attempt };
  });
}

/**
 * Applies a mutation to one attempt. The mutator receives a copy and must
 * return the updated record (or mutate it in place).
 */
async function update(attemptId, mutator) {
  return attemptStore.update((document) => {
    if (!Array.isArray(document.attempts)) document.attempts = [];
    const index = document.attempts.findIndex(
      (attempt) => attempt.id === attemptId,
    );
    if (index === -1) return null;

    const updated = mutator(document.attempts[index]);
    document.attempts[index] = updated ?? document.attempts[index];
    return document.attempts[index];
  });
}

module.exports = {
  findAll,
  findById,
  findByUser,
  findInProgress,
  create,
  createIfNoActive,
  update,
};
