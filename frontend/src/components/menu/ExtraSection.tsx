//frontend/src/components/menu/ExtraSection.tsx

import type { Extra } from '../../types/admin.types';
import { calculerTtc, formatPrix } from '../../utils/pricing';
import { stockRestant, type Reservations } from '../../utils/stock';
import ProduitImage from './ProductImage';


type Props = {
  extras: Extra[];
  reservations: Reservations;
  quantiteDansPanier: (id: number) => number;
  onAdd: (extra: Extra) => void;
  onRemove: (extra: Extra) => void;
};

function ExtraSection({
  extras,
  reservations,
  quantiteDansPanier,
  onAdd,
  onRemove
}: Props) {
  if (extras.length === 0) return null;

  return (
    
    <section aria-labelledby="section-extras">
      <h2 id="section-extras" 
        className="mb-5 font-serif text-2xl font-semibold uppercase tracking-widest">
          Douceurs maison
      </h2>
      
      <ul className="divide-y divide-primary/15">
        {extras.map((extra) => { 
            const restant = stockRestant(extra, 'extras', reservations); 
            const off = !extra.actif || restant <= 0;
            
            return (
              <li key={extra.id} className="flex items-center gap-3 py-3 first:pt-0">
                <ProduitImage
                  src={extra.image_url}
                  fallback="Extra"
                  indisponible={off}
                />
  
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-lg font-semibold">{extra.nom}</h3>
                  <p className="text-xs leading-5 text-primary/65">{extra.description}</p>
                </div>
                
                <span className="text-sm font-semibold tabular-nums">{formatPrix(calculerTtc(extra.prixHt, extra.tauxTva))}</span>
                <div className="flex items-center gap-1.5">
                  {quantiteDansPanier(extra.id) > 0 && (
                    <button
                      type="button"
                      onClick={() => onRemove(extra)}
                      aria-label={`Retirer ${extra.nom} du panier`}
                      className="rounded-full border border-primary/30 px-2.5 py-1 text-primary/70 hover:bg-primary hover:text-cream"
                    >
                      −
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={off}
                    onClick={() => onAdd(extra)}
                    aria-label={`Ajouter ${extra.nom} au panier`}
                    className="rounded-full border border-secondary px-2.5 py-1 text-secondary hover:bg-secondary hover:text-primary disabled:opacity-35"
                  >
                    {quantiteDansPanier(extra.id) ? `+${quantiteDansPanier(extra.id)}` : '+'}
                  </button>
                </div>
              </li> 
            )
          }
        )}
      </ul>
    </section>
    )
}

export default ExtraSection;