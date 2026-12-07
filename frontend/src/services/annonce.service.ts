// frontend/src/services/annonce.service.ts

import { request } from './api.service';

export type Annonce = {
  id: number;
  actif: boolean;
  titre: string;
  message: string;
  dateDebut: string | null;
  dateFin: string | null;
  lienLabel: string | null;
  lienHref: string | null;
};

export type AnnonceInput = Omit<Annonce, 'id'>;

export const getAnnonceActive = () => request<Annonce | null>('/annonces');