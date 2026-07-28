import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import furnitureRoutes from './furniture.routes';
import statsRoutes from './stats.routes';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/furniture', furnitureRoutes);
router.use('/stats', statsRoutes);

export default router;
