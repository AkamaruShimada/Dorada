// backend/src/routes/newsletter.routes.ts

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { inscription } from '../controllers/newsletter.controller';
import { validate } from '../middlewares/validate.middleware';
import { inscriptionNewsletterSchema } from '../schemas/newsletter.schema';


const router = Router();

const limiteur = rateLimit({ windowMs: 15 * 60 * 1000, max: 5 });

router.post('/', limiteur, validate(inscriptionNewsletterSchema), inscription);

export default router;