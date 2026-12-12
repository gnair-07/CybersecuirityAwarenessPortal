'use strict';

/**
 * Re-seeds learning content (modules and quizzes). Attempt history is
 * preserved unless the --reset flag is supplied.
 *
 * Usage:
 *   npm run seed
 *   npm run seed -- --reset
 */

const fs = require('node:fs');
const path = require('node:path');

require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const config = require('../config');

const CONTENT_FILES = ['modules.json', 'quizzes.json'];
const attemptsFile = path.join(config.dataDir, 'attempts.json');
const reset = process.argv.includes('--reset');

fs.mkdirSync(config.dataDir, { recursive: true });

for (const fileName of CONTENT_FILES) {
  const source = path.join(config.seedDir, fileName);
  const target = path.join(config.dataDir, fileName);
  fs.copyFileSync(source, target);
  console.log(`Seeded ${fileName} -> ${target}`);
}

if (reset || !fs.existsSync(attemptsFile)) {
  fs.writeFileSync(attemptsFile, `${JSON.stringify({ attempts: [] }, null, 2)}\n`);
  console.log(`${reset ? 'Reset' : 'Created'} attempts.json`);
} else {
  console.log('Preserved existing attempts.json (use --reset to clear it)');
}

console.log('\nSeed complete.');
