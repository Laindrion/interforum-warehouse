import { Router } from 'express';
import { statsController } from '../controllers/stats.controller';
import { requireAdmin, requireAuth } from '../middleware/auth';

const router = Router();

// Dashboard stats are public so the guest home page can show category counts.
router.get('/dashboard', requireAuth, statsController.dashboard);

// Audit log is admin-only.
router.get('/audit', requireAuth, requireAdmin, statsController.auditLog);

export default router;
