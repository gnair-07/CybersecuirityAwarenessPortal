import { Router } from 'express';

const router = Router();

// Placeholder for feat/learning-modules branch.
// Teammate: mount real handlers here (e.g., GET /, GET /:id, POST /:id/complete).
router.get('/', (_req, res) => {
  res.status(200).json({ message: 'modules endpoint ready' });
});

export default router;
