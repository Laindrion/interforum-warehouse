import { Router } from 'express';
import { statsController } from '../controllers/stats.controller';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// Dashboard stats — any logged-in user (guest home page shows category counts).
router.get('/dashboard', requireAuth, statsController.dashboard);

// Audit log is admin-only.
router.get('/audit', requireAuth, requireAdmin, statsController.auditLog);

export default router;
