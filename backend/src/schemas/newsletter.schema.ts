// backend/src/schemas/newsletter.schema.ts
import { z } from 'zod';

export const inscriptionNewsletterSchema = z.object({
  email: z.email('Adresse email invalide').trim().toLowerCase().max(254),
  // Case à cocher obligatoire côté formulaire (consentement explicite RGPD)
  consentement: z.literal(true, { error: 'Le consentement est requis' }),
  source: z.string().max(50).optional(),
});

export type InscriptionNewsletterInput = z.infer<typeof inscriptionNewsletterSchema>;