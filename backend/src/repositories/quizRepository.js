'use strict';

const { quizStore } = require('../storage');

async function findAll() {
  const quizzes = await quizStore.read();
  return Array.isArray(quizzes) ? quizzes : [];
}

async function findByIdentifier(identifier) {
  const quizzes = await findAll();
  const needle = String(identifier).toLowerCase();
  return (
    quizzes.find(
      (quiz) =>
        quiz.id.toLowerCase() === needle ||
        quiz.moduleId.toLowerCase() === needle,
    ) || null
  );
}

async function findByModuleId(moduleId) {
  const quizzes = await findAll();
  return quizzes.find((quiz) => quiz.moduleId === moduleId) || null;
}

module.exports = { findAll, findByIdentifier, findByModuleId };
