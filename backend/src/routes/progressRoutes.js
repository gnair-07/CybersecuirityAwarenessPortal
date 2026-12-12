'use strict';

const express = require('express');
const progressController = require('../controllers/progressController');
const {
  validateProgressQuery,
  validateProgressUser,
  validateAttemptParams,
} = require('../middleware/validate');

const router = express.Router();

router.get('/', validateProgressQuery, progressController.getProgressOverview);
router.get(
  '/:userId/attempts/:attemptId',
  validateAttemptParams,
  progressController.getAttempt,
);
router.get('/:userId', validateProgressUser, progressController.getUserProgress);

module.exports = router;
