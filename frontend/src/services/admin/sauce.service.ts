// frontend/src/services/admin/empanada.service.ts

import type { Sauce } from '../../types/admin.types';
import { request } from '../api.service';

export const getAllSauces = () => request<Sauce[]>('/sauces');

export const createSauce = (formData: FormData) =>
  request<Sauce>('/sauces/admin', { method: 'POST', body: formData });

export const updateSauce = (id: number, formData: FormData) =>
  request<Sauce>(`/sauces/admin/${id}`, { method: 'PUT', body: formData });

export const deleteSauce = (id: number) =>
  request<void>(`/sauces/admin/${id}`, { method: 'DELETE' });