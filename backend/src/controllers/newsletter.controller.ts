// backend/src/controllers/newsletter.controller.ts

import type { Request, Response } from 'express';
import { inscrireNewsletter, NewsletterError } from '../services/newsletter.service';

const MESSAGES = {
  subscribed: 'Merci ! Vous êtes bien inscrit à la newsletter.',
  already_subscribed: 'Vous êtes déjà inscrit à la newsletter.',
  confirmation_required:
    'Un email de confirmation vous a été envoyé pour valider votre réabonnement. Pensez à vérifier vos spams.',
} as const;

export const inscription = async (req: Request, res: Response) => {
  try {
    const { statut } = await inscrireNewsletter(req.body);
    return res.status(200).json({ statut, message: MESSAGES[statut] });
  } catch (err) {
    if (err instanceof NewsletterError) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
};