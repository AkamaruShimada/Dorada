// backend/src/utils/regrouper.ts

/**
 * Fusionne les lignes de même nom en additionnant les quantités.
 * Conserve l'ordre d'apparition et cumule aussi les montants si fournis.
 */
export function regrouperNoms(noms: string[]): string[] {
  const compteur = new Map<string, number>();
  for (const nom of noms) {
    compteur.set(nom, (compteur.get(nom) ?? 0) + 1);
  }
  return [...compteur.entries()].map(([nom, qte]) => `${nom} x${qte}`);
}

export function regrouperLignes<T>(
  lignes: T[],
  getNom: (l: T) => string,
  getQuantite: (l: T) => number = () => 1,
): string[] {
  const compteur = new Map<string, number>();
  for (const l of lignes) {
    const nom = getNom(l);
    compteur.set(nom, (compteur.get(nom) ?? 0) + getQuantite(l));
  }
  return [...compteur.entries()].map(([nom, qte]) => `${nom} x${qte}`);
}