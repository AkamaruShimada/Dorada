// backend/src/services/sauce.service.ts

import prisma from '../prisma/client';
import { CreateSauceInput, UpdateSauceInput } from '../schemas/sauce.schema';


export const getAllSauces = async () => {
  return prisma.sauce.findMany({
    orderBy: { nom: 'asc' },
  });
};

export const getSauceById = async (id: number) => {
  return prisma.sauce.findUnique({ where: { id } });
};

export const createSauce = async (data: CreateSauceInput) => {
  return prisma.sauce.create({ data });
};

export const updateSauce = async (
  id: number,
  data: UpdateSauceInput & { image_url?: string | null }
) => {
  return prisma.sauce.update({ where: { id }, data });
};

/**
 * Suppression "douce" : on désactive plutôt que de supprimer réellement
 * Pourquoi ? Parce que si une empanada a déjà été commandée (CommandeEmpanada
 * y fait référence via empanadaId), la supprimer casserait l'historique des commandes.
 * Prisma refusera d'ailleurs la suppression si une contrainte de clé étrangère existe.
 */
export const deleteSauce = async (id: number) => {
  return prisma.sauce.update({
    where: { id },
    data: { actif: false }
  });
};