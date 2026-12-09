'use strict';

const { differenceInSeconds } = require('../utils/time');

/**
 * Grades an attempt on the server. The returned question objects include the
 * correct option and explanation and must only be sent after submission.
 */
function gradeAttempt({ quiz, attempt, answers, now, timedOut }) {
  const questionMap = new Map(quiz.questions.map((question) => [question.id, question]));
  const questions = attempt.questionIds
    .map((questionId) => questionMap.get(questionId))
    .filter(Boolean)
    .map((question) => {
      const selectedOptionId = answers[question.id] ?? null;
      return {
        id: question.id,
        prompt: question.prompt,
        difficulty: question.difficulty || 'medium',
        tags: question.tags || [],
        options: question.options.map((option) => ({ ...option })),
        correctOptionId: question.correctOptionId,
        selectedOptionId,
        isCorrect: selectedOptionId === question.correctOptionId,
        explanation: question.explanation,
      };
    });

  const totalQuestions = questions.length;
  const correctCount = questions.filter((question) => question.isCorrect).length;
  const answeredCount = questions.filter((question) => question.selectedOptionId).length;
  const percentage = totalQuestions > 0
    ? Math.round((correctCount / totalQuestions) * 100)
    : 0;
  const passingScorePercentage = quiz.passingScorePercentage ?? 70;
  const passed = totalQuestions > 0 && percentage >= passingScorePercentage;

  return {
    attempt: {
      id: attempt.id,
      userId: attempt.userId,
      quizId: attempt.quizId,
      moduleId: attempt.moduleId,
      status: timedOut ? 'expired' : 'completed',
      score: correctCount,
      maxScore: totalQuestions,
      percentage,
      passingScorePercentage,
      passed,
      timedOut,
      startedAt: attempt.startedAt,
      submittedAt: new Date(now).toISOString(),
      expiresAt: attempt.expiresAt,
      durationSeconds: differenceInSeconds(
        new Date(now).toISOString(),
        attempt.startedAt,
      ),
    },
    summary: {
      totalQuestions,
      answeredCount,
      unansweredCount: totalQuestions - answeredCount,
      correctCount,
      incorrectCount: answeredCount - correctCount,
      percentage,
      passingScorePercentage,
      passed,
    },
    questions,
  };
}

function toQuestionPreview(question) {
  return {
    id: question.id,
    prompt: question.prompt,
    difficulty: question.difficulty || 'medium',
    tags: question.tags || [],
    options: question.options.map((option) => ({ id: option.id, text: option.text })),
  };
}

module.exports = { gradeAttempt, toQuestionPreview };
