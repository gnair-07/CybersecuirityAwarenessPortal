import { Router } from 'express';

const router = Router();

// Placeholder for feat/threat-simulator branch.
// Teammate: mount real handlers here (e.g., GET /scenarios, POST /scenarios/:id/answer).
router.get('/', (_req, res) => {
  res.status(200).json({ message: 'simulator endpoint ready' });
});

export default router;
