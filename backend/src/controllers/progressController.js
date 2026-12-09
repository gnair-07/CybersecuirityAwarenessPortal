'use strict';

const asyncHandler = require('../utils/asyncHandler');
const progressService = require('../services/progressService');
const quizService = require('../services/quizService');

const getProgressOverview = asyncHandler(async (req, res) => {
  const overview = await progressService.getProgressOverview(
    req.validated.userId,
  );
  res.json({
    data: overview,
    meta: { count: overview.users.length },
  });
});

const getUserProgress = asyncHandler(async (req, res) => {
  const progress = await progressService.getUserProgress(req.validated.userId);
  res.json({ data: progress });
});

const getAttempt = asyncHandler(async (req, res) => {
  const result = await quizService.getAttemptResult({
    userId: req.validated.userId,
    attemptId: req.validated.attemptId,
  });
  res.json({ data: result });
});

module.exports = { getProgressOverview, getUserProgress, getAttempt };
