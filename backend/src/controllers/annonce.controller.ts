// backend/src/controllers/annonce.controller.ts

import { Request, Response } from 'express';
import * as annonceService from '../services/annonce.service';

/** Public : l'annonce à afficher sur la home (ou null) */
export const getAnnonceActive = async (req: Request, res: Response) => {
  try {
    const annonce = await annonceService.getAnnonceVisible();
    res.status(200).json(annonce);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/** Admin : l'annonce pour pré-remplir le formulaire */
export const getAnnonceAdmin = async (req: Request, res: Response) => {
  try {
    const annonce = await annonceService.getAnnonce();
    res.status(200).json(annonce);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const saveAnnonce = async (req: Request, res: Response) => {
  try {
    const annonce = await annonceService.upsertAnnonce(req.body);
    res.status(200).json(annonce);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};