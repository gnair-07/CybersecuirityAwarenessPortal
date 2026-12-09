'use strict';

const express = require('express');
const cors = require('cors');
const config = require('./config');
const apiRoutes = require('./routes');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(
  cors({
    origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
    maxAge: 86400,
  }),
);

app.use(express.json({ limit: config.jsonBodyLimit, strict: true }));

app.get('/', (req, res) => {
  res.json({
    data: {
      service: 'Cybersecurity Awareness Learning Portal - Assessment API',
      version: '1.0.0',
      documentation: '/api/health',
      endpoints: [
        'GET /api/modules',
        'GET /api/modules/:id',
        'GET /api/quizzes',
        'GET /api/quizzes/:moduleId',
        'POST /api/quizzes/:quizId/start',
        'POST /api/quizzes/:quizId/submit',
        'GET /api/progress',
        'GET /api/progress/:userId',
        'GET /api/progress/:userId/attempts/:attemptId',
      ],
    },
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
