'use strict';

const { randomUUID } = require('node:crypto');
const moduleRepository = require('../repositories/moduleRepository');
const quizRepository = require('../repositories/quizRepository');
const attemptRepository = require('../repositories/attemptRepository');
const ApiError = require('../utils/ApiError');
const { sample } = require('../utils/shuffle');
const { addSeconds, toDateMs } = require('../utils/time');
const config = require('../config');
const { gradeAttempt, toQuestionPreview } = require('./scoringService');
const { toQuizSummary } = require('./moduleService');

function toPublicQuiz(quiz, module) {
  return {
    ...toQuizSummary(quiz),
    moduleTitle: module?.title ?? quiz.moduleId,
    category: module?.category ?? 'Cybersecurity',
    accent: module?.accent ?? 'cyan',
    questions: quiz.questions.map(toQuestionPreview),
  };
}

async function listQuizzes() {
  const [quizzes, modules] = await Promise.all([
    quizRepository.findAll(),
    moduleRepository.findAll(),
  ]);
  const modulesById = new Map(modules.map((module) => [module.id, module]));

  return quizzes.map((quiz) => {
    const module = modulesById.get(quiz.moduleId);
    return {
      ...toQuizSummary(quiz),
      moduleTitle: module?.title ?? quiz.moduleId,
      category: module?.category ?? 'Cybersecurity',
      accent: module?.accent ?? 'cyan',
      icon: module?.icon ?? 'ShieldCheck',
    };
  });
}

async function getQuiz(identifier) {
  const quiz = await quizRepository.findByIdentifier(identifier);
  if (!quiz) {
    throw ApiError.notFound(`Quiz "${identifier}" was not found.`);
  }
  const module = await moduleRepository.findByIdOrSlug(quiz.moduleId);
  return toPublicQuiz(quiz, module);
}

function buildSession(attempt, quiz, module) {
  const questionMap = new Map(quiz.questions.map((question) => [question.id, question]));
  const questions = attempt.questionIds
    .map((questionId) => questionMap.get(questionId))
    .filter(Boolean)
    .map(toQuestionPreview);

  return {
    attemptId: attempt.id,
    quiz: {
      id: quiz.id,
      moduleId: quiz.moduleId,
      moduleTitle: module?.title ?? quiz.moduleId,
      title: quiz.title,
      timeLimitSeconds: quiz.timeLimitSeconds,
      questionCount: questions.length,
      passingScorePercentage: quiz.passingScorePercentage ?? 70,
    },
    questions,
    answers: attempt.answers || {},
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    serverTime: new Date().toISOString(),
  };
}

function isExpired(attempt, now = Date.now()) {
  const expiresAt = toDateMs(attempt.expiresAt);
  return expiresAt !== null && now >= expiresAt;
}

function finalizeExpiredAttempt(attempt, quiz, now) {
  const result = gradeAttempt({
    quiz,
    attempt,
    answers: attempt.answers || {},
    now,
    timedOut: true,
  });

  return attemptRepository.update(attempt.id, (stored) => {
    if (stored.status !== 'in_progress') return stored;
    return {
      ...stored,
      status: 'expired',
      score: result.attempt.score,
      maxScore: result.attempt.maxScore,
      percentage: result.attempt.percentage,
      passed: result.attempt.passed,
      timedOut: true,
      submittedAt: result.attempt.submittedAt,
    };
  });
}

async function startQuiz({ quizId, userId }) {
  const quiz = await quizRepository.findByIdentifier(quizId);
  if (!quiz) {
    throw ApiError.notFound(`Quiz "${quizId}" was not found.`);
  }

  const module = await moduleRepository.findByIdOrSlug(quiz.moduleId);
  const now = Date.now();

  const existing = await attemptRepository.findInProgress(userId, quiz.id);
  if (existing) {
    if (!isExpired(existing, now)) {
      return { created: false, session: buildSession(existing, quiz, module) };
    }
    await finalizeExpiredAttempt(existing, quiz, now);
  }

  const selectedQuestions = sample(
    quiz.questions,
    Math.min(quiz.questionCount ?? quiz.questions.length, quiz.questions.length),
  );

  if (selectedQuestions.length === 0) {
    throw new ApiError(
      409,
      'QUIZ_NOT_AVAILABLE',
      'This quiz does not contain any questions yet.',
    );
  }

  const startedAt = new Date(now).toISOString();
  const attempt = {
    id: `att_${randomUUID()}`,
    userId,
    quizId: quiz.id,
    moduleId: quiz.moduleId,
    questionIds: selectedQuestions.map((question) => question.id),
    answers: {},
    status: 'in_progress',
    score: null,
    maxScore: selectedQuestions.length,
    percentage: null,
    passed: false,
    timedOut: false,
    startedAt,
    expiresAt: addSeconds(startedAt, quiz.timeLimitSeconds),
    submittedAt: null,
  };

  const { created, attempt: savedAttempt } = await attemptRepository.createIfNoActive(
    userId,
    quiz.id,
    attempt,
  );

  if (savedAttempt.questionIds.length === 0) {
    throw new ApiError(
      409,
      'QUIZ_NOT_AVAILABLE',
      'This quiz does not contain any questions yet.',
    );
  }

  return { created, session: buildSession(savedAttempt, quiz, module) };
}

function validateAnswers(quiz, attempt, answers) {
  const questionMap = new Map(quiz.questions.map((question) => [question.id, question]));

  for (const [questionId, optionId] of Object.entries(answers)) {
    if (!attempt.questionIds.includes(questionId)) {
      throw ApiError.badRequest(
        `Answer submitted for a question that is not part of this attempt: ${questionId}`,
      );
    }

    const question = questionMap.get(questionId);
    if (!question) {
      throw ApiError.badRequest(`Question "${questionId}" is no longer available.`);
    }

    if (!question.options.some((option) => option.id === optionId)) {
      throw ApiError.badRequest(
        `Option "${optionId}" is not valid for question "${questionId}".`,
      );
    }
  }
}

async function submitQuiz({ quizId, userId, attemptId, answers }) {
  const quiz = await quizRepository.findByIdentifier(quizId);
  if (!quiz) {
    throw ApiError.notFound(`Quiz "${quizId}" was not found.`);
  }

  const attempt = await attemptRepository.findById(attemptId);
  if (!attempt) {
    throw ApiError.notFound(`Attempt "${attemptId}" was not found.`);
  }
  if (attempt.quizId !== quiz.id) {
    throw ApiError.badRequest('The attempt does not belong to this quiz.');
  }
  if (attempt.userId !== userId) {
    throw ApiError.forbidden('The attempt belongs to a different user.');
  }
  if (attempt.status !== 'in_progress') {
    throw ApiError.conflict(
      'ATTEMPT_ALREADY_SUBMITTED',
      'This attempt has already been submitted.',
      { attemptId: attempt.id },
    );
  }

  validateAnswers(quiz, attempt, answers);

  const now = Date.now();
  const expiresAt = toDateMs(attempt.expiresAt);
  const timedOut = expiresAt !== null
    && now > expiresAt + config.submitGraceSeconds * 1000;

  const result = gradeAttempt({ quiz, attempt, answers, now, timedOut });

  const savedAttempt = await attemptRepository.update(attempt.id, (stored) => {
    if (stored.status !== 'in_progress') {
      throw ApiError.conflict(
        'ATTEMPT_ALREADY_SUBMITTED',
        'This attempt has already been submitted.',
        { attemptId: stored.id },
      );
    }

    return {
      ...stored,
      answers: { ...answers },
      status: result.attempt.status,
      score: result.attempt.score,
      maxScore: result.attempt.maxScore,
      percentage: result.attempt.percentage,
      passed: result.attempt.passed,
      timedOut,
      submittedAt: result.attempt.submittedAt,
    };
  });

  if (!savedAttempt) {
    throw ApiError.notFound(`Attempt "${attemptId}" was not found.`);
  }

  const module = await moduleRepository.findByIdOrSlug(quiz.moduleId);

  return {
    ...result,
    quiz: {
      id: quiz.id,
      moduleId: quiz.moduleId,
      moduleTitle: module?.title ?? quiz.moduleId,
      title: quiz.title,
    },
  };
}

async function getAttemptResult({ userId, attemptId }) {
  const attempt = await attemptRepository.findById(attemptId);
  if (!attempt) {
    throw ApiError.notFound(`Attempt "${attemptId}" was not found.`);
  }
  if (attempt.userId !== userId) {
    throw ApiError.forbidden('The attempt belongs to a different user.');
  }
  if (attempt.status === 'in_progress') {
    throw ApiError.conflict(
      'ATTEMPT_NOT_SUBMITTED',
      'This attempt has not been submitted yet.',
      { attemptId: attempt.id },
    );
  }

  const quiz = await quizRepository.findByIdentifier(attempt.quizId);
  if (!quiz) {
    throw ApiError.notFound('The quiz for this attempt is no longer available.');
  }

  const module = await moduleRepository.findByIdOrSlug(quiz.moduleId);
  const graded = gradeAttempt({
    quiz,
    attempt,
    answers: attempt.answers || {},
    now: toDateMs(attempt.submittedAt) ?? Date.now(),
    timedOut: attempt.status === 'expired',
  });

  return {
    ...graded,
    attempt: {
      ...graded.attempt,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      status: attempt.status,
    },
    quiz: {
      id: quiz.id,
      moduleId: quiz.moduleId,
      moduleTitle: module?.title ?? quiz.moduleId,
      title: quiz.title,
    },
  };
}

module.exports = {
  listQuizzes,
  getQuiz,
  startQuiz,
  submitQuiz,
  getAttemptResult,
};
