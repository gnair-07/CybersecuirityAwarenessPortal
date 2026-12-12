import { Router } from 'express';

const router = Router();

// Placeholder for feat/quiz-backend-api branch.
// Teammate: mount real handlers here (e.g., GET /:moduleId, POST /:moduleId/attempt).
router.get('/', (_req, res) => {
  res.status(200).json({ message: 'quizzes endpoint ready' });
});

export default router;
