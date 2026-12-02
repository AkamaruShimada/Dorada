// frontend/src/pages/MenuPage.tsx

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Empanada, Extra, Boisson, Sauce } from '../types/admin.types';
import type { ProduitCartItem } from '../types/cart.types.ts';
import { useCart } from '../contexts/CartContext';
import { useMenu } from '../hooks/useMenu';
import useCleanCart from '../hooks/useCleanCart';

import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import CartBubble from '../components/layout/CartBubble.tsx';

import PageBanner from '../components/sections/PageBanner';
import TraiteurBanner from '../components/sections/TraiteurBanner';
import LivraisonBanner from '../components/sections/LivraisonBanner.tsx';

import EmpanadaSection from '../components/menu/EmpanadaSection';
import ExtraSection from '../components/menu/ExtraSection';
import BoissonSection from '../components/menu/BoissonSection';
import SauceSection from '../components/menu/SauceSection.tsx';
import FormuleSection from '../components/menu/FormuleSection';
import { type FormuleSelection } from '../components/menu/FormuleSelector'
import UpsellModal from '../components/menu/UpsellModal';

import { reservationsPanier, stockVendableCategorie } from '../utils/stock';

function toCartItem(
  kind: ProduitCartItem['kind'], 
  produit: Empanada | Extra | Boisson | Sauce
): Omit<ProduitCartItem, 'quantite'> {
  return { 
    kind, 
    id: produit.id, 
    nom: produit.nom, 
    description: produit.description, 
    prixHt: produit.prixHt,
    tauxTva: produit.tauxTva, 
    imageUrl: produit.image_url, 
    stock: produit.stock 
  };
}

function toFormuleCartItem({ formule, empanadas, extras, boissons, sauces }: FormuleSelection) {
  const choix = (p: { id: number; nom: string; supplementFormuleTtc: number }) => ({
    id: p.id,
    nom: p.nom,
    supplementFormuleTtc: p.supplementFormuleTtc
  });

  return {
    kind: 'formule' as const,
    id: formule.id,
    nom: formule.nom,
    description: formule.description,
    imageUrl: formule.image_url,
    prixTtc: formule.prixTtc,
    nombreEmpanadas: formule.nombreEmpanadas,
    nombreExtras: formule.nombreExtras,
    nombreBoissons: formule.nombreBoissons,
    nombreSauces: formule.nombreSauces,
    empanadasChoisies: empanadas.map(choix),
    extrasChoisis: extras.map(choix),
    boissonsChoisies: boissons.map(choix),
    saucesChoisies: sauces.map(choix)
  };
}

function MenuPage() {
  const { catalogue, isLoading, error, reload } = useMenu();
  const { items, addItem, addFormule, setQuantite } = useCart();
  const navigate = useNavigate();
  const [upsellOuvert, setUpsellOuvert] = useState(false);

  useCleanCart(catalogue);
  
  const retirerProduit = (kind: string, id: number, quantiteActuelle: number) =>
    setQuantite(`${kind}-${id}`, quantiteActuelle - 1);

  const reservations = useMemo(() => reservationsPanier(items), [items]);

  const quantites = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const key = `${item.kind}:${item.id}`;
      map.set(key, (map.get(key) ?? 0) + item.quantite);
    }
    return map;
  }, [items]);

  const quantiteDans = (kind: 'empanada' | 'extra' | 'boisson' | 'sauce' | 'formule', id: number) => 
    quantites.get(`${kind}:${id}`) ?? 0;

  if (isLoading) return <><Header /><main className="bg-surface p-8 text-center">Chargement du menu…</main><Footer /></>;
  if (error) return <><Header /><main className="bg-surface p-8 text-center"><p role="alert">{error}</p><button type="button" onClick={reload} className="mt-3 underline">Réessayer</button></main><Footer /></>;
  if (!catalogue) return <><Header /><main className="min-h-[40vh] bg-surface" /><Footer /></>;

  const { empanadas, extras, boissons, sauces, formules } = catalogue;

  const stocks = {
    empanadas: stockVendableCategorie(empanadas, 'empanadas', reservations),
    extras: stockVendableCategorie(extras, 'extras', reservations),
    boissons: stockVendableCategorie(boissons, 'boissons', reservations),
    sauces: stockVendableCategorie(sauces, 'sauces', reservations)
  };

  const saucesUpsell = sauces.filter((s) => s.actif && s.stock > 0);
  const boissonsUpsell = boissons.filter((b) => b.actif && b.stock > 0);

  const formulesClassiques = formules.filter(f => f.type === 'FORMULE');
  const boxes = formules.filter(f => f.type === 'BOX');

  return (
    <>
      <Header />

      <main className="bg-surface text-primary">
        <PageBanner 
          title="Nos produits / et formules" 
          subtitle="Des empanadas artisanales pour chaque envie." 
          imageUrl="https://res.cloudinary.com/b9qac4kt/image/upload/v1794940965/home_banner.png" 
          imageAlt="Empanadas artisanales dorées" 
        />
        
        <LivraisonBanner/>
        <div className="mx-auto max-w-7xl space-y-16 px-5 py-14 sm:px-8 md:py-20">

          <EmpanadaSection
            empanadas={empanadas}
            reservations={reservations}
            quantiteDansPanier={(id) => quantiteDans('empanada', id)}
            onAdd={(p) => addItem(toCartItem('empanada', p))}
            onRemove={(e) => retirerProduit('empanada', e.id, quantiteDans('empanada', e.id))}
          />

          <SauceSection
            sauces={sauces}
            reservations={reservations}
            quantiteDansPanier={(id) => quantiteDans('sauce', id)}
            onAdd={(p) => addItem(toCartItem('sauce', p))}
            onRemove={(s) => retirerProduit('sauce', s.id, quantiteDans('sauce', s.id))}
          />

          <FormuleSection
            formules={boxes}
            empanadas={empanadas}
            extras={extras}
            boissons={boissons}
            sauces={sauces}
            stocks={stocks}
            reservations={reservations}
            quantiteDansPanier={(id) => quantiteDans('formule', id)}
            onAdd={(selection) => {
              addFormule(toFormuleCartItem(selection)),
              setUpsellOuvert(true)
              }
            }
            titre="Nos box à partager"
            sectionId="section-box"
            badgePremiere={null}
          />

          <FormuleSection
            formules={formulesClassiques}
            empanadas={empanadas}
            extras={extras}
            boissons={boissons}
            sauces={sauces}
            stocks={stocks}
            reservations={reservations}
            quantiteDansPanier={(id) => quantiteDans('formule', id)}
            onAdd={(selection) => addFormule(toFormuleCartItem(selection))}
          />

          <div className="grid gap-10 md:grid-cols-2 md:gap-12">
            <div>
              <ExtraSection
                extras={extras}
                reservations={reservations}
                quantiteDansPanier={(id) => quantiteDans('extra', id)}
                onAdd={(p) => addItem(toCartItem('extra', p))}
                onRemove={(e) => retirerProduit('extra', e.id, quantiteDans('extra', e.id))}
                />
            </div>
            
            <div className="border-t border-secondary/40 pt-8 md:border-l md:border-t-0 md:pl-12 md:pt-0">
              <BoissonSection
                boissons={boissons}
                reservations={reservations}
                quantiteDansPanier={(id) => quantiteDans('boisson', id)}
                onAdd={(p) => addItem(toCartItem('boisson', p))}
                onRemove={(b) => retirerProduit('boisson', b.id, quantiteDans('boisson', b.id))}
              />
            </div>
          </div>
        </div>
        <TraiteurBanner/>
      </main>
    
      <Footer />
      <CartBubble/>
      <UpsellModal
        open={upsellOuvert}
        sauces={saucesUpsell}
        boissons={boissonsUpsell}
        quantiteDansPanier={(type, id) => quantiteDans(type, id)}
        onAddSauce={(s) => {
          if (quantiteDans('sauce', s.id) >= s.stock) return;
          addItem(toCartItem('sauce', s as Sauce));
        }}
        onAddBoisson={(b) => {
          if (quantiteDans('boisson', b.id) >= b.stock) return;
          addItem(toCartItem('boisson', b as Boisson));
        }}
        onClose={() => setUpsellOuvert(false)}
        onGoToCart={() => { setUpsellOuvert(false); navigate('/panier'); }}
      />
    </>
  );
}

export default MenuPage;