// backend/src/routes/annonce.routes.ts

import { Router } from 'express';
import * as annonceController from '../controllers/annonce.controller';
import { validate } from '../middlewares/validate.middleware';
import { upsertAnnonceSchema } from '../schemas/annonce.schema';
import { authenticate, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', annonceController.getAnnonceActive);
router.get('/admin', authenticate, isAdmin, annonceController.getAnnonceAdmin);
router.put('/admin', authenticate, isAdmin, validate(upsertAnnonceSchema), annonceController.saveAnnonce);

export default router;