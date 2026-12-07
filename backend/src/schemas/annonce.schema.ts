// backend/src/schemas/annonce.schema.ts

import { z } from 'zod';

// Chaîne vide ou absente -> null (les champs d'un formulaire vide arrivent en "")
const texteOptionnel = z
  .string()
  .trim()
  .max(200)
  .nullish()
  .transform((v) => (v ? v : null));

const dateOptionnelle = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => (v ? new Date(v) : null))
  .refine((d) => d === null || !isNaN(d.getTime()), 'Date invalide');

// Seuls les liens internes ("/menu") ou en https sont acceptés (anti "javascript:")
const lienOptionnel = z
  .string()
  .trim()
  .max(300)
  .nullish()
  .transform((v) => (v ? v : null))
  .refine(
    (v) => v === null || v.startsWith('/') || v.startsWith('https://'),
    'Le lien doit commencer par / ou https://',
  );

export const upsertAnnonceSchema = z
  .object({
    actif: z.boolean(),
    titre: z.string().trim().min(2, 'Titre trop court').max(80),
    message: z.string().trim().min(5, 'Message trop court').max(500),
    dateDebut: dateOptionnelle,
    dateFin: dateOptionnelle,
    lienLabel: texteOptionnel,
    lienHref: lienOptionnel,
  })
  .refine(
    (d) => !d.dateDebut || !d.dateFin || d.dateFin >= d.dateDebut,
    { message: 'La date de fin doit être après la date de début', path: ['dateFin'] },
  );

export type UpsertAnnonceInput = z.infer<typeof upsertAnnonceSchema>;