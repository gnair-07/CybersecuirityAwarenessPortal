'use strict';

const path = require('node:path');

const backendRoot = path.join(__dirname, '..', '..');

function parseNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseNonNegativeNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseNumber(process.env.PORT, 4000),
  defaultUserId: process.env.DEFAULT_USER_ID || 'demo-user-001',
  submitGraceSeconds: parseNonNegativeNumber(process.env.SUBMIT_GRACE_SECONDS, 5),
  dataDir: process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(backendRoot, 'src', 'data'),
  seedDir: path.join(backendRoot, 'src', 'seeds'),
  corsOrigins: (process.env.CORS_ORIGINS || '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jsonBodyLimit: process.env.JSON_BODY_LIMIT || '200kb',
};

module.exports = config;
