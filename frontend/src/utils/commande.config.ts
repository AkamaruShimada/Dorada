// frontend/src/utils/commande.config.ts

export const DELAI_MINIMUM_MINUTES = 30;
export const PAS_CRENEAU_MINUTES = 15;
export const JOURS_RESERVABLES = 14; // jusqu'à combien de jours à l'avance
export const LIVRAISON_MINIMUM_TTC = 50;

// Horaires par jour : 0 = dimanche, 1 = lundi, ... 6 = samedi
// null = fermé. Format "HH:mm".
export const HORAIRES: Record<number, { ouverture: string; fermeture: string } | null> = {
  0: { ouverture: 'null', fermeture: 'null' },
  1: { ouverture: 'null', fermeture: 'null' },
  2: { ouverture: '10:30', fermeture: '14:00' },
  3: { ouverture: '10:30', fermeture: '14:00' },
  4: { ouverture: '10:30', fermeture: '14:00' },
  5: { ouverture: '10:30', fermeture: '14:00' },
  6: { ouverture: 'null', fermeture: 'null' },
};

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

// Dates ou plages bloquées manuellement, au format "YYYY-MM-DD"
// Une date seule = un jour fermé ; une plage = du premier au dernier jour inclus
export const DATES_BLOQUEES: string[] = [
  '2026-12-08',
];

export const PLAGES_BLOQUEES: { debut: string; fin: string }[] = [
  { debut: 'null', fin: 'null' },
];

// Liste à plat de tous les jours bloqués, pour le calcul des créneaux
export const JOURS_BLOQUES_MANUELS: string[] = [
  ...DATES_BLOQUEES,
  ...PLAGES_BLOQUEES.flatMap(({ debut, fin }) => {
    const jours: string[] = [];
    const d = new Date(`${debut}T00:00:00`);
    const f = new Date(`${fin}T00:00:00`);
    for (; d <= f; d.setDate(d.getDate() + 1)) {
      jours.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      );
    }
    return jours;
  }),
];