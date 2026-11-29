// frontend/src/components/menu/SaucesUpsellModal.tsx

import { useEffect } from 'react';
import type { Boisson, Sauce } from '../../types/admin.types';
import { calculerTtc, formatPrix } from '../../utils/pricing';

type Produit = Sauce | Boisson;

type Props = {
  open: boolean;
  sauces: Sauce[];
  boissons: Boisson[];
  quantiteDansPanier: (type: 'sauce' | 'boisson', id: number) => number;
  onAddSauce: (sauce: Produit) => void;
  onAddBoisson: (boisson: Produit) => void;
  onClose: () => void;
  onGoToCart?: () => void;
};

/** Une ligne produit : vignette ronde + nom + prix + bouton */
function LigneProduit({
  produit,
  quantite,
  onAdd,
}: {
  produit: Produit;
  quantite: number;
  onAdd: (p: Produit) => void;
}) {
  // Plus de stock disponible une fois la quantité du panier atteinte
  const stockAtteint = quantite >= produit.stock;

  return (
    <li className="flex items-center gap-3 py-3">
      {produit.image_url ? (
        <img
          src={produit.image_url || 'https://placehold.co/160x160?text=Boisson'}
          alt={produit.nom}
          loading="lazy"
          className="h-12 w-12 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className="h-12 w-12 shrink-0 rounded-full bg-primary/10" aria-hidden="true" />
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{produit.nom}</p>
        <p className="text-sm text-secondary">{formatPrix(calculerTtc(produit.prixHt, produit.tauxTva))}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {quantite > 0 && (
          <span
            className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium"
            aria-label={`${quantite} au panier`}
          >
            ×{quantite}
          </span>
        )}
        <button
          type="button"
          onClick={() => onAdd(produit)}
          disabled={stockAtteint}
          className="rounded-full border border-secondary px-3 py-1 text-sm hover:bg-secondary/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {stockAtteint ? 'Max' : quantite > 0 ? '+ Ajouter' : 'Ajouter'}
        </button>
      </div>
    </li>
  );
}

function Section({
  titre,
  type,
  produits,
  quantiteDansPanier,
  onAdd,
}: {
  titre: string;
  type: 'sauce' | 'boisson'
  produits: Produit[];
  quantiteDansPanier: (type: 'sauce' | 'boisson', id: number) => number;
  onAdd: (p: Produit) => void;
}) {
  if (produits.length === 0) return null;
  return (
    <section className="mt-4">
      <h3 className="font-serif text-base font-semibold">{titre}</h3>
      <ul className="divide-y divide-primary/10">
        {produits.map((p) => (
          <LigneProduit
            key={p.id}
            produit={p}
            quantite={quantiteDansPanier(type, p.id)}
            onAdd={onAdd}
          />
        ))}
      </ul>
    </section>
  );
}

export default function UpsellModal({ 
  open,
  sauces,
  boissons,
  quantiteDansPanier,
  onAddSauce,
  onAddBoisson,
  onClose,
  onGoToCart,
}: Props) {
  // Fermeture avec Échap + blocage du scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  if (sauces.length === 0 && boissons.length === 0) return null;

   return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upsell-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col rounded-2xl bg-cream p-5 text-primary"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="upsell-title" className="font-serif text-xl font-semibold">
          Un petit complément ?
        </h2>
        <p className="mt-1 text-sm opacity-75">
          Votre box est dans le panier. Ajoutez une sauce ou une boisson.
        </p>

        {/* Zone scrollable : les deux sections partagent le même défilement */}
        <div className="mt-2 flex-1 overflow-y-auto">
          <Section
            titre="Sauces maison"
            type="sauce"
            produits={sauces}
            quantiteDansPanier={quantiteDansPanier}
            onAdd={onAddSauce}
          />
          <Section
            titre="Boissons"
            type="boisson"
            produits={boissons}
            quantiteDansPanier={quantiteDansPanier}
            onAdd={onAddBoisson}
          />
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-primary/20 px-4 py-2 text-sm"
          >
            Retour au menu
          </button>
          {onGoToCart && (
            <button
              type="button"
              onClick={onGoToCart}
              className="flex-1 rounded-full bg-primary px-4 py-2 text-sm text-cream"
            >
              Voir le panier
            </button>
          )}
        </div>
      </div>
    </div>
  );
}