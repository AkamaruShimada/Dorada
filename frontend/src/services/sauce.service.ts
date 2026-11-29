// frontend/src/services/sauce.service.ts

import type { Sauce } from '../types/admin.types';
import { request } from './api.service';

export const getSauces = () => request<Sauce[]>('/sauces');