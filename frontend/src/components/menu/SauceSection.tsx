//frontend/src/components/menu/SauceSection

import type { Sauce } from '../../types/admin.types';
import { calculerTtc, formatPrix } from '../../utils/pricing';
import { stockRestant, type Reservations } from '../../utils/stock';

type Props = {
  sauces: Sauce[];
  reservations: Reservations;
  quantiteDansPanier: (id: number) => number;
  onAdd: (sauce: Sauce) => void;
};

function SauceSection({
  sauces,
  reservations,
  quantiteDansPanier,
  onAdd,
}: Props) {
  if (sauces.length === 0) return null;

  return (
    
    <section aria-labelledby="section-sauces">
      <h2 id="section-sauces" 
        className="mb-5 font-serif text-2xl font-semibold uppercase tracking-widest">
          Sauces maison
      </h2>
      
      <ul className="divide-y divide-primary/15">
        {sauces.map((sauce) => { 
            const restant = stockRestant(sauce, 'sauces', reservations); 
            const off = !sauce.actif || restant <= 0;
            
            return (
              <li key={sauce.id} className="flex items-center gap-3 py-3 first:pt-0">
                <img src={sauce.image_url || 'https://placehold.co/160x160?text=Sauce'} 
                  alt="" 
                  className="h-14 w-14 rounded-full border border-secondary/50 object-cover"
                />
  
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-lg font-semibold">{sauce.nom}</h3>
                <p className="text-xs leading-5 text-primary/65">{sauce.description}</p>
              </div>
              
              <span className="text-sm font-semibold tabular-nums">{formatPrix(calculerTtc(sauce.prixHt, sauce.tauxTva))}</span>
              <button 
                type="button" 
                disabled={off} 
                onClick={() => onAdd(sauce)} 
                aria-label={`Ajouter ${sauce.nom} au panier`} 
                className="rounded-full border border-secondary px-2.5 py-1 text-secondary hover:bg-secondary hover:text-primary disabled:opacity-35">
                  {quantiteDansPanier(sauce.id) ? `+${quantiteDansPanier(sauce.id)}` : '+'}
                </button>
                </li> 
            )
          }
        )}
      </ul>
    </section>
    )
}

export default SauceSection;