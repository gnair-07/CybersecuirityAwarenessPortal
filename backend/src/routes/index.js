'use strict';

const express = require('express');
const moduleRoutes = require('./moduleRoutes');
const quizRoutes = require('./quizRoutes');
const progressRoutes = require('./progressRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    data: {
      status: 'ok',
      service: 'cyber-awareness-assessment-api',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    },
  });
});

router.use('/modules', moduleRoutes);
router.use('/quizzes', quizRoutes);
router.use('/progress', progressRoutes);

module.exports = router;
