'use strict';

const attemptRepository = require('../repositories/attemptRepository');
const quizRepository = require('../repositories/quizRepository');
const moduleRepository = require('../repositories/moduleRepository');
const { differenceInSeconds } = require('../utils/time');

function average(values) {
  if (!values.length) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function latestDate(dates) {
  const valid = dates
    .filter(Boolean)
    .map((value) => ({ value, ms: new Date(value).getTime() }))
    .filter((entry) => Number.isFinite(entry.ms))
    .sort((a, b) => b.ms - a.ms);
  return valid.length ? valid[0].value : null;
}

function toAttemptSummary(attempt, quiz, module) {
  return {
    id: attempt.id,
    quizId: attempt.quizId,
    quizTitle: quiz?.title ?? attempt.quizId,
    moduleId: attempt.moduleId,
    moduleTitle: module?.title ?? attempt.moduleId,
    status: attempt.status,
    score: attempt.score,
    maxScore: attempt.maxScore,
    percentage: attempt.percentage,
    passed: Boolean(attempt.passed),
    timedOut: Boolean(attempt.timedOut),
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    durationSeconds: attempt.submittedAt
      ? differenceInSeconds(attempt.submittedAt, attempt.startedAt)
      : null,
  };
}

function buildProgress(userId, attempts, quizzes, modules) {
  const quizzesByModule = new Map(quizzes.map((quiz) => [quiz.moduleId, quiz]));
  const userAttempts = attempts.filter((attempt) => attempt.userId === userId);

  const moduleProgress = modules.map((module) => {
    const quiz = quizzesByModule.get(module.id) || null;
    const related = userAttempts
      .filter((attempt) => attempt.moduleId === module.id)
      .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));

    const finalized = related.filter((attempt) => attempt.status !== 'in_progress');
    const active = related.find((attempt) => attempt.status === 'in_progress') || null;
    const passedAttempts = finalized.filter((attempt) => attempt.passed);
    const percentages = finalized
      .map((attempt) => attempt.percentage)
      .filter((value) => typeof value === 'number');

    const completionDates = passedAttempts
      .map((attempt) => attempt.submittedAt)
      .filter(Boolean)
      .sort();

    return {
      moduleId: module.id,
      moduleTitle: module.title,
      moduleTagline: module.tagline,
      category: module.category,
      difficulty: module.difficulty,
      icon: module.icon,
      accent: module.accent,
      quizId: quiz?.id ?? module.quizId ?? null,
      attemptsCount: finalized.length,
      bestScorePercentage: percentages.length ? Math.max(...percentages) : null,
      lastScorePercentage: percentages.length ? percentages[0] : null,
      averageScorePercentage: average(percentages),
      completed: passedAttempts.length > 0,
      completedAt: completionDates[0] ?? null,
      lastAttemptAt: latestDate(finalized.map((attempt) => attempt.submittedAt)),
      activeAttempt: active
        ? {
            attemptId: active.id,
            quizId: active.quizId,
            startedAt: active.startedAt,
            expiresAt: active.expiresAt,
          }
        : null,
      history: finalized.map((attempt) =>
        toAttemptSummary(attempt, quiz, module),
      ),
    };
  });

  const finalized = userAttempts.filter((attempt) => attempt.status !== 'in_progress');
  const percentages = finalized
    .map((attempt) => attempt.percentage)
    .filter((value) => typeof value === 'number');
  const completedModules = moduleProgress.filter((module) => module.completed).length;
  const totalModules = moduleProgress.length;

  return {
    userId,
    generatedAt: new Date().toISOString(),
    summary: {
      totalAttempts: finalized.length,
      inProgressAttempts: userAttempts.filter((attempt) => attempt.status === 'in_progress').length,
      passedAttempts: finalized.filter((attempt) => attempt.passed).length,
      completedModules,
      totalModules,
      completionPercentage: totalModules
        ? Math.round((completedModules / totalModules) * 100)
        : 0,
      averageScorePercentage: average(percentages),
      bestScorePercentage: percentages.length ? Math.max(...percentages) : null,
      lastActivityAt: latestDate(
        userAttempts.map((attempt) => attempt.submittedAt || attempt.startedAt),
      ),
    },
    modules: moduleProgress,
  };
}

async function loadData() {
  return Promise.all([
    attemptRepository.findAll(),
    quizRepository.findAll(),
    moduleRepository.findAll(),
  ]);
}

async function getUserProgress(userId) {
  const [attempts, quizzes, modules] = await loadData();
  return buildProgress(userId, attempts, quizzes, modules);
}

async function getProgressOverview(userId = null) {
  const [attempts, quizzes, modules] = await loadData();

  if (userId) {
    return {
      users: [buildProgress(userId, attempts, quizzes, modules)],
      generatedAt: new Date().toISOString(),
    };
  }

  const userIds = [...new Set(attempts.map((attempt) => attempt.userId))];
  const users = userIds
    .map((id) => buildProgress(id, attempts, quizzes, modules))
    .map((progress) => ({
      userId: progress.userId,
      summary: progress.summary,
    }))
    .sort((a, b) => {
      const aTime = a.summary.lastActivityAt
        ? new Date(a.summary.lastActivityAt).getTime()
        : 0;
      const bTime = b.summary.lastActivityAt
        ? new Date(b.summary.lastActivityAt).getTime()
        : 0;
      return bTime - aTime;
    });

  return { users, generatedAt: new Date().toISOString() };
}

module.exports = { getUserProgress, getProgressOverview };
