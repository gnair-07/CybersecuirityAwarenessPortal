'use strict';

const moduleRepository = require('../repositories/moduleRepository');
const quizRepository = require('../repositories/quizRepository');
const ApiError = require('../utils/ApiError');

function toQuizSummary(quiz) {
  const poolSize = quiz.questions.length;
  return {
    id: quiz.id,
    moduleId: quiz.moduleId,
    title: quiz.title,
    description: quiz.description,
    timeLimitSeconds: quiz.timeLimitSeconds,
    questionCount: Math.min(quiz.questionCount ?? poolSize, poolSize),
    poolSize,
    passingScorePercentage: quiz.passingScorePercentage ?? 70,
  };
}

function toModuleResponse(module, quiz) {
  return {
    ...module,
    quiz: quiz ? toQuizSummary(quiz) : null,
  };
}

async function listModules() {
  const [modules, quizzes] = await Promise.all([
    moduleRepository.findAll(),
    quizRepository.findAll(),
  ]);
  const quizzesByModule = new Map(quizzes.map((quiz) => [quiz.moduleId, quiz]));

  return modules.map((module) => toModuleResponse(module, quizzesByModule.get(module.id)));
}

async function getModule(identifier) {
  const module = await moduleRepository.findByIdOrSlug(identifier);
  if (!module) {
    throw ApiError.notFound(`Module "${identifier}" was not found.`);
  }
  const quiz = await quizRepository.findByModuleId(module.id);
  return toModuleResponse(module, quiz);
}

module.exports = { listModules, getModule, toQuizSummary, toModuleResponse };
