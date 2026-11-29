// frontend/src/components/menu/FormulesSection.tsx

import { useState } from 'react';
import type { Empanada, Extra, Boisson, Sauce, Formule } from '../../types/admin.types';
import { formatPrix } from '../../utils/pricing';
import { type Categorie, type Reservations } from '../../utils/stock';
import FormuleSelector, { type FormuleSelection } from './FormuleSelector';

type Props = {
  formules: Formule[];
  titre?: string;
  sectionId?: string;
  badgePremiere?: string | null;
  empanadas: Empanada[];
  extras: Extra[];
  boissons: Boisson[];
  sauces: Sauce[];
  stocks: Record<Categorie, number>;
  reservations: Reservations;
  quantiteDansPanier: (id: number) => number;
  onAdd: (selection: FormuleSelection) => void;
};

type Dispo = {
  disponible: boolean;
  manques: string[];
};

function disponibilite(f:Formule, stocks:Record<Categorie,number>):Dispo { 
  const besoins:Record<Categorie,number>={
    empanadas:f.nombreEmpanadas,
    extras:f.nombreExtras,
    boissons:f.nombreBoissons,
    sauces:f.nombreSauces
  }; 
  
  const manques = (Object.keys(besoins) as Categorie[])
    .filter(c=>besoins[c] > stocks[c])
    .map(c=>`${c} (${stocks[c]}/${besoins[c]})`); 
    return {disponible:!manques.length,manques}; 
}

function FormuleSection({ 
  formules,
  empanadas, 
  extras, 
  boissons,
  sauces,
  stocks,
  reservations,
  titre = 'Nos formules',
  sectionId = 'section-formules',
  badgePremiere = 'La plus choisie',
  quantiteDansPanier,
  onAdd }: Props) {

    const [current, setCurrent] = useState<Formule | null>(null);

    const open = (f: Formule) => {
      if (!f.actif || !disponibilite(f, stocks).disponible) return;
      setCurrent(f);
    };


    if (!formules.length) return null;
    
    return ( 
      <>
        <section aria-labelledby={sectionId}>
          <h2 id={sectionId} className="title-ornament mb-5 text-2xl md:text-3xl">
            {titre}
          </h2>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
            {formules.map((f, index) => {
              const status = disponibilite(f, stocks);
              const off = !f.actif || !status.disponible;
              const estBox = f.type === 'BOX';
              const nbAuPanier = quantiteDansPanier(f.id);
              const phare = index === 0 && !!badgePremiere;

              const libelle = estBox ? 'Composer ma box' : 'Choisir ma formule';
              const libelleAutre = estBox ? 'Composer une autre box' : 'Composer une autre formule';

              return (
                <article
                  key={f.id}
                  className={`flex gap-4 rounded-xl bg-cream/70 p-3 ${
                    // Liseré doré de 3px à gauche uniquement pour le produit phare
                    phare ? 'border-l-[3px] border-secondary' : 'border-l-[3px] border-transparent'
                  }`}
                >
                  {/* Image carrée à gauche */}
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg sm:h-28 sm:w-28">
                    <img
                      src={f.image_url || `https://placehold.co/400x400?text=${f.type}`}
                      alt={f.nom}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {phare && (
                      <span className="absolute left-1 top-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-secondary">
                        {badgePremiere}
                      </span>
                    )}
                    {off && (
                      <span className="absolute inset-0 flex items-center justify-center bg-primary/60 px-1 text-center text-xs font-semibold text-cream">
                        Indisponible
                      </span>
                    )}
                  </div>

                  {/* Texte à droite */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    
                    <h3 className="font-serif text-lg font-semibold uppercase leading-tight">
                      {f.nom}
                    </h3>

                    <p className="text-sm text-base font-semibold tabular-nums">
                      {formatPrix(f.prixTtc)}
                    </p>
                  
                    {/* 2 lignes max pour garder une hauteur régulière */}
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-primary/65">{f.description}</p>

                    {off && (
                      <p role="status" className="mt-1 text-xs text-red-700">
                        {!f.actif ? 'Désactivée' : `Stock insuffisant : ${status.manques.join(', ')}`}
                      </p>
                    )}

                    {/* Bouton discret : outline fin + flèche, poussé en bas */}
                    <button
                      type="button"
                      disabled={off}
                      onClick={() => open(f)}
                      className="mt-auto self-start rounded border border-primary/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary transition hover:border-secondary hover:text-secondary disabled:opacity-40"
                    >
                      {nbAuPanier > 0 ? `${libelleAutre} · ${nbAuPanier} au panier` : libelle} →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      {current && (
        <FormuleSelector
          key={current.id}
          formule={current}
          empanadas={empanadas}
          extras={extras}
          boissons={boissons}
          sauces={sauces}
          reservations={reservations}
          onClose={() => setCurrent(null)}
          onConfirm={selection => {
            onAdd(selection);
            setCurrent(null);
          }}
        />
      )}
  </>
)};

export default FormuleSection;