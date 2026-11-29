// backend/src/routes/sauce.routes.ts

import { Router } from 'express';
import * as sauceController from '../controllers/sauce.controller';
import { validate } from '../middlewares/validate.middleware';
import { createSauceSchema, updateSauceSchema } from '../schemas/sauce.schema';
import { authenticate, isAdmin } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

router.get('/', sauceController.getAllSauces);

router.get('/:id', sauceController.getSauceById);
router.post('/admin', authenticate, isAdmin, upload.single('image'), validate(createSauceSchema), sauceController.createSauce);
router.put('/admin/:id', authenticate, isAdmin, upload.single('image'), validate(updateSauceSchema), sauceController.updateSauce);
router.delete('/admin/:id', authenticate, isAdmin, sauceController.deleteSauce);

export default router;