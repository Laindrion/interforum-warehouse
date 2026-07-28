import { Router } from 'express';
import { categoryController } from '../controllers/category.controller';
import { validate } from '../middleware/validate';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { uploadImages } from '../middleware/upload';
import {
   idParamSchema,
   createCategorySchema,
   updateCategorySchema,
   listCategoriesQuerySchema,
} from '../validators/category.validators';

const router = Router();

// Public (guest) endpoints
router.get('/', requireAuth, validate({ query: listCategoriesQuerySchema }), categoryController.list);
router.get('/options', requireAuth, categoryController.options);
router.get('/:id', requireAuth, validate({ params: idParamSchema }), categoryController.getById);

// Admin endpoints (single optional image field named "image")
router.post(
   '/',
   requireAuth,
   requireAdmin,
   uploadImages.single('image'),
   validate({ body: createCategorySchema }),
   categoryController.create
);

router.put(
   '/:id',
   requireAuth,
   requireAdmin,
   uploadImages.single('image'),
   validate({ params: idParamSchema, body: updateCategorySchema }),
   categoryController.update
);

router.delete(
   '/:id',
   requireAuth,
   requireAdmin,
   validate({ params: idParamSchema }),
   categoryController.remove
);

export default router;
