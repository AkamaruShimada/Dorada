// backend/src/controllers/sauce.controller.ts

import { Request, Response } from 'express';
import * as sauceService from '../services/sauce.service';
import { uploadImageBuffer, deleteImageByUrl } from '../services/upload.service';
import { createSauceSchema, updateSauceSchema } from '../schemas/sauce.schema';

/**
 * Petit helper pour convertir les Decimal Prisma en number
 * avant de renvoyer au frontend (sinon JSON.stringify plante ou renvoie une string bizarre)
 */
const serializeSauce = (sauce: any) => ({
  ...sauce,
  prixHt: Number(sauce.prixHt),
});

export const getAllSauces = async (req: Request, res: Response) => {
  try {
    const sauces = await sauceService.getAllSauces();
    res.status(200).json(sauces.map(serializeSauce));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const getSauceById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Id invalide' });
    }

    const sauce = await sauceService.getSauceById(id);

    if (!sauce) {
      return res.status(404).json({ message: 'Empanada non trouvée' });
    }

    res.status(200).json(serializeSauce(sauce));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const createSauce = async (req: Request, res: Response) => {
  try {
    let imageUrl: string | undefined;

    if (req.file) {
      // Upload de l'image sur Cloudinary
      imageUrl = await uploadImageBuffer(req.file.buffer, '/Dorada/Sauces');
    }

    const sauce = await sauceService.createSauce({ ...req.body, image_url : imageUrl });
    res.status(201).json(serializeSauce(sauce));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const updateSauce = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Id invalide' });
    }

    const existingSauce = await sauceService.getSauceById(id);
    if (!existingSauce) {
      return res.status(404).json({ message: 'Empanada non trouvée' });
    }

    const { removeImage, ...validatedData } = req.body;

    let imageUrl = existingSauce.image_url;

    if (req.file) {
      // Nouvelle image : on supprime l'ancienne et on upload la nouvelle
      if (imageUrl) {
        await deleteImageByUrl(imageUrl);
      }
      imageUrl = await uploadImageBuffer(req.file.buffer, '/Dorada/Sauces');
    } else if (removeImage && imageUrl) {
      // Suppression demandée sans remplacement
      await deleteImageByUrl(imageUrl);
      imageUrl = null;
    }

    const sauce = await sauceService.updateSauce(id, { ...validatedData, image_url: imageUrl });
    res.status(200).json(serializeSauce(sauce));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const deleteSauce = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Id invalide' });
    }

    const sauce = await sauceService.deleteSauce(id);
    res.status(200).json(sauce);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};