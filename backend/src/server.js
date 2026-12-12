'use strict';

const path = require('node:path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
  console.log('');
  console.log('  Cybersecurity Awareness Learning Portal - Assessment API');
  console.log(`  Environment : ${config.nodeEnv}`);
  console.log(`  API base    : http://localhost:${config.port}/api`);
  console.log(`  Health      : http://localhost:${config.port}/api/health`);
  console.log(`  Data folder : ${config.dataDir}`);
  console.log('');
});

function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = server;
