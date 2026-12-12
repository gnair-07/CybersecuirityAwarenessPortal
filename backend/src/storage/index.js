'use strict';

const path = require('node:path');
const config = require('../config');
const JsonStore = require('./JsonStore');
const { bootstrapStorage } = require('./bootstrap');

bootstrapStorage();

const moduleStore = new JsonStore(path.join(config.dataDir, 'modules.json'), () => []);
const quizStore = new JsonStore(path.join(config.dataDir, 'quizzes.json'), () => []);
const attemptStore = new JsonStore(path.join(config.dataDir, 'attempts.json'), () => ({
  attempts: [],
}));

module.exports = { moduleStore, quizStore, attemptStore };
