// frontend/src/components/sections/AnnonceBanner.tsx

import { useEffect, useState } from 'react';
import { getAnnonceActive, type Annonce } from '../../services/annonce.service';

export default function AnnonceBanner() {
  const [annonce, setAnnonce] = useState<Annonce | null>(null);

  useEffect(() => {
    getAnnonceActive()
      .then(setAnnonce)
      .catch(() => setAnnonce(null)); // en cas d'erreur : on n'affiche rien
  }, []);

  if (!annonce) return null;

    return (
    <section
        role="status"
        className="border-y-2 border-alert bg-alert-clair px-4 py-4 text-center"
    >
        <p className="font-serif text-lg font-semibold uppercase tracking-wider text-alert">
        <span aria-hidden="true" className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-alert align-middle" />
        {annonce.titre}
        </p>
        <p className="mt-1 text-sm text-primary">{annonce.message}</p>
        {annonce.lienHref && (
        <a
            href={annonce.lienHref}
            className="mt-2 inline-block rounded bg-alerte px-3 py-1 text-sm font-semibold text-surface transition hover:opacity-90"
        >
            {annonce.lienLabel || 'En savoir plus'}
        </a>
        )}
    </section>
    );
}