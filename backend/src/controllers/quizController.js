'use strict';

const asyncHandler = require('../utils/asyncHandler');
const quizService = require('../services/quizService');

const listQuizzes = asyncHandler(async (req, res) => {
  const quizzes = await quizService.listQuizzes();
  res.json({
    data: quizzes,
    meta: { count: quizzes.length },
  });
});

const getQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.getQuiz(req.validated.quizIdentifier);
  res.json({ data: quiz });
});

const startQuiz = asyncHandler(async (req, res) => {
  const { created, session } = await quizService.startQuiz({
    quizId: req.validated.quizIdentifier,
    userId: req.validated.userId,
  });

  res.status(created ? 201 : 200).json({
    data: session,
    meta: { resumed: !created },
  });
});

const submitQuiz = asyncHandler(async (req, res) => {
  const result = await quizService.submitQuiz({
    quizId: req.validated.quizIdentifier,
    userId: req.validated.userId,
    attemptId: req.validated.attemptId,
    answers: req.validated.answers,
  });

  res.json({ data: result });
});

module.exports = { listQuizzes, getQuiz, startQuiz, submitQuiz };
