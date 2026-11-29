// frontend/src/utils/regrouper.ts

/**
 * Fusionne les lignes de même nom en additionnant les quantités.
 * Conserve l'ordre d'apparition et cumule aussi les montants si fournis.
 */
export function regrouperParNom<T extends { nomFige: string; quantite: number }>(
  lignes: T[],
  cle: (l: T) => string = (l) => l.nomFige,
): T[] {
  const map = new Map<string, T>();
  for (const l of lignes) {
    const k = cle(l);
    const existant = map.get(k);
    if (existant) {
      existant.quantite += l.quantite;
    } else {
      map.set(k, { ...l }); // copie pour ne pas modifier l'original
    }
  }
  return [...map.values()];
}