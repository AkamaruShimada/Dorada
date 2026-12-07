// backend/src/config/commande.config.ts

export const DELAI_MINIMUM_MINUTES = 30;
export const FUSEAU = 'Europe/Paris';

export const HORAIRES: Record<number, { ouverture: string; fermeture: string } | null> = {
  0: { ouverture: 'null', fermeture: 'null' },
  1: { ouverture: 'null', fermeture: 'null' },
  2: { ouverture: '10:00', fermeture: '14:30' },
  3: { ouverture: '10:00', fermeture: '14:30' },
  4: { ouverture: '10:00', fermeture: '14:30' },
  5: { ouverture: '10:00', fermeture: '14:30' },
  6: { ouverture: 'null', fermeture: 'null' },
};

// Zones de livraison : code postal -> communes concernées
export const ZONES_LIVRAISON: Record<string, string> = {
  '83130': 'La Garde',
  '83160': 'La Valette-du-Var',
  '83100': 'Toulon Est (Sainte-Musse)',
  '83210': 'La Farlède, Solliès-Pont, Solliès-Ville',
};

export const CODES_POSTAUX_LIVRES = Object.keys(ZONES_LIVRAISON);

export const estCodePostalLivre = (cp: string): boolean =>
  CODES_POSTAUX_LIVRES.includes(cp.trim());

// Compose le texte stocké en base : "adresse, code postal"
export const composerAdresseLivraison = (adresse: string, codePostal: string): string =>
  `${adresse.trim()}, ${codePostal.trim()}`;

// Retrouve le code postal à la fin du texte d'adresse (null si absent)
export const extraireCodePostal = (adresseLivraison: string): string | null => {
  const match = adresseLivraison.trim().match(/(\d{5})$/);
  return match ? match[1] : null;
};