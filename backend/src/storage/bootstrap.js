'use strict';

const fs = require('node:fs');
const path = require('node:path');
const config = require('../config');

const DATA_FILES = ['modules.json', 'quizzes.json', 'attempts.json'];

/**
 * Creates the data directory and copies the seed files the first time the app
 * runs. Existing data is never overwritten here (use `npm run seed -- --reset`).
 */
function bootstrapStorage() {
  fs.mkdirSync(config.dataDir, { recursive: true });

  for (const fileName of DATA_FILES) {
    const target = path.join(config.dataDir, fileName);
    const seed = path.join(config.seedDir, fileName);

    if (!fs.existsSync(target)) {
      if (!fs.existsSync(seed)) {
        throw new Error(`Missing seed file: ${seed}`);
      }
      fs.copyFileSync(seed, target);
    }
  }
}

module.exports = { bootstrapStorage, DATA_FILES };
