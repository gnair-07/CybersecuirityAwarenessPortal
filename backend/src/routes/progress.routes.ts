import { Router } from 'express';

const router = Router();

// Placeholder for feat/dashboard-admin branch.
// Teammate: mount real handlers here (e.g., GET /me, GET /admin/summary).
router.get('/', (_req, res) => {
  res.status(200).json({ message: 'progress endpoint ready' });
});

export default router;
