import { Router } from 'express';
import { furnitureController } from '../controllers/furniture.controller';
import { validate } from '../middleware/validate';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { uploadImages } from '../middleware/upload';
import { idParamSchema } from '../validators/category.validators';
import {
   createFurnitureSchema,
   updateFurnitureSchema,
   listFurnitureQuerySchema,
   exportFurnitureSchema,
} from '../validators/furniture.validators';

const router = Router();

// Public (guest) endpoints
router.get('/', requireAuth, validate({ query: listFurnitureQuerySchema }), furnitureController.list);
router.get(
   '/export',
   requireAuth,
   validate({ query: listFurnitureQuerySchema }),
   furnitureController.exportExcel
);
// Multi-format export (xlsx | docx | pdf) with explicit selections in the body.
router.post(
   '/export',
   requireAuth,
   requireAdmin,
   validate({ body: exportFurnitureSchema }),
   furnitureController.exportFile
);

router.get('/:id', requireAuth, validate({ params: idParamSchema }), furnitureController.getById);

// Admin endpoints (multiple images under field name "images")
router.post(
   '/',
   requireAuth,
   requireAdmin,
   uploadImages.array('images', 10),
   validate({ body: createFurnitureSchema }),
   furnitureController.create
);

router.put(
   '/:id',
   requireAuth,
   requireAdmin,
   uploadImages.array('images', 10),
   validate({ params: idParamSchema, body: updateFurnitureSchema }),
   furnitureController.update
);

router.delete(
   '/:id',
   requireAuth,
   requireAdmin,
   validate({ params: idParamSchema }),
   furnitureController.remove
);

export default router;
