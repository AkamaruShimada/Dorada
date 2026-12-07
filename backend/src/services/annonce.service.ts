// backend/src/services/annonce.service.ts

import prisma from '../prisma/client';
import { UpsertAnnonceInput } from '../schemas/annonce.schema';

const ANNONCE_ID = 1;

/** Version admin : renvoie l'annonce telle quelle (même inactive) */
export const getAnnonce = async () => {
  return prisma.annonce.findUnique({ where: { id: ANNONCE_ID } });
};

/** Version publique : null si inactive ou hors période */
export const getAnnonceVisible = async () => {
  const annonce = await getAnnonce();
  if (!annonce || !annonce.actif) return null;

  const now = new Date();
  if (annonce.dateDebut && annonce.dateDebut > now) return null;
  if (annonce.dateFin && annonce.dateFin < now) return null;

  return annonce;
};

export const upsertAnnonce = async (data: UpsertAnnonceInput) => {
  return prisma.annonce.upsert({
    where: { id: ANNONCE_ID },
    update: data,
    create: { id: ANNONCE_ID, ...data },
  });
};