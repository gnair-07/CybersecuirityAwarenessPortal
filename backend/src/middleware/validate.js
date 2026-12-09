'use strict';

const {
  normalizeUserId,
  requireIdentifier,
  requireAttemptId,
  validateStartQuizPayload,
  validateSubmitQuizPayload,
} = require('../validators');
const config = require('../config');

function assignValidated(req, values) {
  req.validated = { ...(req.validated || {}), ...values };
}

function validateModuleIdentifier(req, res, next) {
  try {
    assignValidated(req, {
      moduleIdentifier: requireIdentifier(req.params.id, 'Module ID'),
    });
    next();
  } catch (error) {
    next(error);
  }
}

function validateQuizIdentifier(req, res, next) {
  try {
    assignValidated(req, {
      quizIdentifier: requireIdentifier(req.params.identifier, 'Quiz ID'),
    });
    next();
  } catch (error) {
    next(error);
  }
}

function validateStartQuiz(req, res, next) {
  try {
    assignValidated(req, {
      quizIdentifier: requireIdentifier(req.params.quizId, 'Quiz ID'),
      ...validateStartQuizPayload(req.body),
    });
    next();
  } catch (error) {
    next(error);
  }
}

function validateSubmitQuiz(req, res, next) {
  try {
    assignValidated(req, {
      quizIdentifier: requireIdentifier(req.params.quizId, 'Quiz ID'),
      ...validateSubmitQuizPayload(req.body),
    });
    next();
  } catch (error) {
    next(error);
  }
}

function validateProgressQuery(req, res, next) {
  try {
    const userId = req.query.userId
      ? normalizeUserId(req.query.userId)
      : null;
    assignValidated(req, { userId });
    next();
  } catch (error) {
    next(error);
  }
}

function validateProgressUser(req, res, next) {
  try {
    assignValidated(req, {
      userId: normalizeUserId(req.params.userId),
    });
    next();
  } catch (error) {
    next(error);
  }
}

function validateAttemptParams(req, res, next) {
  try {
    assignValidated(req, {
      userId: normalizeUserId(req.params.userId),
      attemptId: requireAttemptId(req.params.attemptId),
    });
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  validateModuleIdentifier,
  validateQuizIdentifier,
  validateStartQuiz,
  validateSubmitQuiz,
  validateProgressQuery,
  validateProgressUser,
  validateAttemptParams,
};
