'use strict';

const express = require('express');
const quizController = require('../controllers/quizController');
const {
  validateQuizIdentifier,
  validateStartQuiz,
  validateSubmitQuiz,
} = require('../middleware/validate');

const router = express.Router();

router.get('/', quizController.listQuizzes);
router.get('/:identifier', validateQuizIdentifier, quizController.getQuiz);
router.post('/:quizId/start', validateStartQuiz, quizController.startQuiz);
router.post('/:quizId/submit', validateSubmitQuiz, quizController.submitQuiz);

module.exports = router;
