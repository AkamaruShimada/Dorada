// frontend/src/services/admin/annonce.service.ts

import { request } from '../api.service';
import type { Annonce, AnnonceInput } from '../annonce.service';

export const getAnnonceAdmin = () => request<Annonce | null>('/annonces/admin');

export const saveAnnonce = (data: AnnonceInput) =>
  request<Annonce>('/annonces/admin', {
    method: 'PUT',
    body: JSON.stringify(data),
  });