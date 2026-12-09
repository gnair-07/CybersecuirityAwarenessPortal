'use strict';

const ApiError = require('../utils/ApiError');
const config = require('../config');

const USER_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:@-]{2,63}$/;
const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{1,63}$/;
const ATTEMPT_ID_PATTERN = /^att_[A-Za-z0-9-]{8,80}$/;
const QUESTION_ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
const OPTION_ID_PATTERN = /^[A-Za-z0-9_-]{1,50}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

function requireObject(value, label = 'Request body') {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw ApiError.badRequest(`${label} must be a JSON object.`);
  }
  return value;
}

function normalizeUserId(value, fallback = null) {
  if (value === undefined || value === null || value === '') {
    if (fallback) return fallback;
    throw ApiError.badRequest(
      'userId is required and must be a valid temporary user identifier.',
    );
  }

  if (typeof value !== 'string') {
    throw ApiError.badRequest('userId must be a string.');
  }

  const userId = value.trim();
  if (!USER_ID_PATTERN.test(userId)) {
    throw ApiError.badRequest(
      'userId must be 3-64 characters and may only contain letters, numbers, dot, underscore, colon, @ and hyphen.',
    );
  }
  return userId;
}

function requireIdentifier(value, label = 'identifier') {
  if (typeof value !== 'string' || !IDENTIFIER_PATTERN.test(value)) {
    throw ApiError.badRequest(
      `${label} must contain only letters, numbers and hyphens.`,
    );
  }
  return value.toLowerCase();
}

function requireAttemptId(value) {
  if (typeof value !== 'string' || !ATTEMPT_ID_PATTERN.test(value)) {
    throw ApiError.badRequest('attemptId is missing or has an invalid format.');
  }
  return value;
}

function normalizeAnswers(value) {
  if (value === undefined || value === null) return {};
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw ApiError.badRequest(
      'answers must be an object mapping question IDs to selected option IDs.',
    );
  }

  const entries = Object.entries(value);
  if (entries.length > 100) {
    throw ApiError.badRequest('answers contains too many entries.');
  }

  const answers = {};
  for (const [questionId, optionId] of entries) {
    if (FORBIDDEN_KEYS.has(questionId)) {
      throw ApiError.badRequest('answers contains an invalid question key.');
    }
    if (!QUESTION_ID_PATTERN.test(questionId)) {
      throw ApiError.badRequest(`Invalid question ID in answers: "${questionId}".`);
    }
    if (typeof optionId !== 'string' || !OPTION_ID_PATTERN.test(optionId)) {
      throw ApiError.badRequest(
        `Invalid option ID for question "${questionId}".`,
      );
    }
    answers[questionId] = optionId;
  }

  return answers;
}

function validateStartQuizPayload(body) {
  const payload = body === undefined || body === null ? {} : requireObject(body);
  return {
    userId: normalizeUserId(payload.userId, config.defaultUserId),
  };
}

function validateSubmitQuizPayload(body) {
  const payload = requireObject(body);
  return {
    userId: normalizeUserId(payload.userId, config.defaultUserId),
    attemptId: requireAttemptId(payload.attemptId),
    answers: normalizeAnswers(payload.answers),
  };
}

module.exports = {
  normalizeUserId,
  requireIdentifier,
  requireAttemptId,
  normalizeAnswers,
  validateStartQuizPayload,
  validateSubmitQuizPayload,
};
