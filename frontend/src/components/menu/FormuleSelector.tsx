// frontend/src/components/menu/FormuleSelector.tsx

import { useMemo, useState } from 'react';
import type { Empanada, Extra, Boisson, Sauce, Formule } from '../../types/admin.types';
import { formatPrix } from '../../utils/pricing';
import { stockRestant, type Categorie, type Reservations } from '../../utils/stock';

export type FormuleSelection = {
  formule: Formule;
  empanadas: Empanada[];
  extras: Extra[];
  boissons: Boisson[];
  sauces: Sauce[];
};

type Produit = {
  id: number;
  nom: string;
  image_url: string;
  supplementFormuleTtc: number;
  stock: number;
  actif: boolean;
};

type Props = {
  formule: Formule;
  empanadas: Empanada[];
  extras: Extra[];
  boissons: Boisson[];
  sauces: Sauce[];
  reservations: Reservations;
  onClose: () => void;
  onConfirm: (s: FormuleSelection) => void;
};

type Etape = {
  cat: Categorie;
  titre: string;     // titre de l'étape
  court: string;     // libellé du récap
  quota: number;
  produits: Produit[];
};

function FormuleSelector({
  formule, empanadas, extras, boissons, sauces, reservations, onClose, onConfirm
}: Props) {
  // Étapes : on ignore les catégories dont le quota est 0
  const etapes: Etape[] = useMemo(() => {
    const toutes: Etape[] = [
      { cat: 'empanadas', titre: 'Vos empanadas', court: 'Empanadas', quota: formule.nombreEmpanadas, produits: empanadas.filter(p => p.actif) },
      { cat: 'extras',    titre: 'Vos douceurs',  court: 'Douceurs',  quota: formule.nombreExtras,    produits: extras.filter(p => p.actif) },
      { cat: 'boissons',  titre: 'Vos boissons',    court: 'Boissons',  quota: formule.nombreBoissons,  produits: boissons.filter(p => p.actif) },
      { cat: 'sauces',    titre: 'Vos sauces',    court: 'Sauces',    quota: formule.nombreSauces,    produits: sauces.filter(p => p.actif) }
    ];
    return toutes.filter(e => e.quota > 0);
  }, [formule, empanadas, extras, boissons, sauces]);

  // Choix : liste d'ids par catégorie (un id répété = plusieurs fois le même produit)
  const [choix, setChoix] = useState<Record<Categorie, number[]>>({
    empanadas: [], extras: [], boissons: [], sauces: []
  });
  // index = étape courante ; index === etapes.length = récapitulatif
  const [index, setIndex] = useState(0);

  const recap = index >= etapes.length;
  const etape = etapes[index];

  const compte = (cat: Categorie, id: number) => choix[cat].filter(x => x === id).length;

  // Stock restant pour un produit, en tenant compte de ce qui est déjà choisi dans cette formule
  const restant = (p: Produit, cat: Categorie) =>
    Math.max(stockRestant(p, cat, reservations) - compte(cat, p.id), 0);

  const ajouter = (e: Etape, p: Produit) => {
    const actuels = choix[e.cat];
    if (actuels.length >= e.quota || restant(p, e.cat) <= 0) return;
    const suivants = [...actuels, p.id];
    setChoix({ ...choix, [e.cat]: suivants });
    // Quota atteint : on passe à l'étape suivante après un court délai (feedback visuel)
    if (suivants.length === e.quota) {
      setTimeout(() => setIndex(i => Math.min(i + 1, etapes.length)), 350);
    }
  };

  const retirer = (e: Etape, id: number) => {
    const actuels = [...choix[e.cat]];
    const pos = actuels.lastIndexOf(id);
    if (pos === -1) return;
    actuels.splice(pos, 1);
    setChoix({ ...choix, [e.cat]: actuels });
  };

  const complet = etapes.every(e => choix[e.cat].length === e.quota);

  // Supplément total (affichage dans le récap)
  const supplementTotal = etapes.reduce((total, e) => (
    total + choix[e.cat].reduce((s, id) => s + (e.produits.find(p => p.id === id)?.supplementFormuleTtc ?? 0), 0)
  ), 0);

  const valider = () => {
    if (!complet) return;
    const resolve = <T extends { id: number }>(arr: T[], ids: number[]) =>
      ids.map(id => arr.find(p => p.id === id)!).filter(Boolean);
    onConfirm({
      formule,
      empanadas: resolve(empanadas, choix.empanadas),
      extras: resolve(extras, choix.extras),
      boissons: resolve(boissons, choix.boissons),
      sauces: resolve(sauces, choix.sauces)
    });
  };

  const grouper = (e: Etape) => {
    const compteur = new Map<number, number>();
    choix[e.cat].forEach(id => compteur.set(id, (compteur.get(id) ?? 0) + 1));
    return [...compteur.entries()].map(([id, n]) => ({
        id,
        n,
        nom: e.produits.find(p => p.id === id)?.nom ?? ''
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-primary/70 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="formule-modal-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-t-2xl bg-surface text-primary shadow-2xl sm:rounded-2xl"
      >
        {/* En-tête : titre + fil d'étapes */}
        <header className="border-b border-primary/10 px-5 pb-3 pt-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id="formule-modal-title" className="font-serif text-xl font-semibold">
              {formule.nom}
            </h2>
            <button type="button" onClick={onClose} aria-label="Fermer" className="text-2xl leading-none text-primary/50 hover:text-primary">
              ×
            </button>
          </div>

          {/* Fil d'étapes cliquable */}
          <ol className="mt-3 flex gap-2">
            {etapes.map((e, i) => {
              const fait = choix[e.cat].length === e.quota;
              const actif = i === index;
              return (
                <li key={e.cat} className="flex-1">
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    className={`w-full rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wider transition
                      ${actif ? 'bg-primary text-cream' : fait ? 'bg-secondary/25 text-primary' : 'bg-primary/5 text-primary/50'}`}
                  >
                    {fait && !actif ? '✓ ' : ''}{e.court}
                  </button>
                </li>
              );
            })}
          </ol>
        </header>

        {/* Corps */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!recap && etape && (
            <>
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="font-serif text-lg">{etape.titre}</h3>
                <span className="text-sm text-primary/60">
                  {choix[etape.cat].length}/{etape.quota} choisie{etape.quota > 1 ? 's' : ''}
                </span>
              </div>

              {/* Barre de progression */}
              <div className="mb-4 h-1 overflow-hidden rounded-full bg-primary/10">
                <div
                  className="h-full bg-secondary transition-all"
                  style={{ width: `${(choix[etape.cat].length / etape.quota) * 100}%` }}
                />
              </div>

              {/* Grille de vignettes */}
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {etape.produits.map(p => {
                  const n = compte(etape.cat, p.id);
                  const left = restant(p, etape.cat);
                  const epuise = left <= 0 && n === 0;
                  const plein = choix[etape.cat].length >= etape.quota;
                  return (
                    <li key={p.id}>
                      <div className={`relative overflow-hidden rounded-xl border transition
                        ${n > 0 ? 'border-secondary bg-secondary/10' : 'border-primary/10 bg-cream/70'}
                        ${epuise ? 'opacity-40' : ''}`}>
                        <button
                          type="button"
                          onClick={() => ajouter(etape, p)}
                          disabled={epuise || plein || left <= 0}
                          className="block w-full text-left disabled:cursor-not-allowed"
                          aria-label={`Ajouter ${p.nom}`}
                        >
                          <img
                            src={p.image_url || 'https://placehold.co/300x300?text=?'}
                            alt=""
                            className="aspect-square w-full object-cover"
                          />
                          <div className="p-2">
                            <p className="text-sm font-semibold leading-tight">{p.nom}</p>
                            <p className="mt-0.5 text-xs text-primary/60">
                              {epuise
                                ? 'Épuisé'
                                : p.supplementFormuleTtc
                                  ? `+${formatPrix(p.supplementFormuleTtc)}`
                                  : 'Inclus'}
                            </p>
                          </div>
                        </button>

                        {/* Pastille quantité + retrait */}
                        {n > 0 && (
                          <div className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-cream">
                            <span>×{n}</span>
                            <button
                              type="button"
                              onClick={() => retirer(etape, p.id)}
                              aria-label={`Retirer ${p.nom}`}
                              className="px-1 text-secondary hover:text-cream"
                            >
                              −
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {/* Récapitulatif */}
          {recap && (
            <>
              <h3 className="mb-3 font-serif text-lg">Votre sélection</h3>
              <ul className="space-y-3">
                {etapes.map((e, i) => (
                  <li key={e.cat} className="rounded-xl border border-primary/10 bg-cream/70 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary/60">{e.court}</span>
                      <button type="button" onClick={() => setIndex(i)} className="text-xs text-secondary underline">
                        Modifier
                      </button>
                    </div>
                    <ul className="mt-2 space-y-1">
                        {grouper(e).map(l => (
                            <li key={l.id} className="flex items-center justify-between text-sm">
                            <span>{l.nom}</span>
                            <span className="font-semibold text-secondary">×{l.n}</span>
                            </li>
                        ))}
                    </ul>
                  </li>
                ))}
              </ul>
              {supplementTotal > 0 && (
                <p className="mt-3 text-sm text-primary/70">
                  Suppléments : <strong>+{formatPrix(supplementTotal)}</strong>
                </p>
              )}
            </>
          )}
        </div>

        {/* Pied : navigation */}
        <footer className="flex items-center justify-between gap-3 border-t border-primary/10 px-5 py-3">
          <button
            type="button"
            onClick={() => (index === 0 ? onClose() : setIndex(index - 1))}
            className="text-sm text-primary/70 hover:text-primary"
          >
            {index === 0 ? 'Annuler' : '← Retour'}
          </button>

          {recap ? (
            <button
              type="button"
              onClick={valider}
              disabled={!complet}
              className="bg-primary px-5 py-2 text-sm font-bold uppercase tracking-[.12em] text-cream transition hover:bg-secondary hover:text-primary disabled:opacity-40"
            >
              Ajouter · {formatPrix(formule.prixTtc + supplementTotal)}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIndex(index + 1)}
              disabled={choix[etape.cat].length < etape.quota}
              className="border border-primary px-5 py-2 text-sm font-semibold transition hover:bg-primary hover:text-cream disabled:opacity-40"
            >
              {index === etapes.length - 1 ? 'Voir le récap →' : 'Suivant →'}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}

export default FormuleSelector;