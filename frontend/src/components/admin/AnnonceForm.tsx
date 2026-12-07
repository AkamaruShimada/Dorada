// frontend/src/components/admin/AnnonceForm.tsx

import { useState } from 'react';
import type { Annonce, AnnonceInput } from '../../services/annonce.service';

interface AnnonceFormProps {
  initialData: Annonce | null; // null = mode création
  onSave: (data: AnnonceInput) => void;
  onCancel: () => void;
}

// "2026-12-27T00:00:00.000Z" -> "2026-12-27" pour <input type="date">
const toDateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

// La date de fin est incluse : l'annonce reste visible toute la journée
const toStartOfDay = (d: string) => (d ? new Date(`${d}T00:00:00`).toISOString() : null);
const toEndOfDay = (d: string) => (d ? new Date(`${d}T23:59:59`).toISOString() : null);

const inputClass =
  'w-full rounded-lg border border-primary/20 bg-surface px-3 py-2.5 outline-none transition placeholder:opacity-50 focus:border-primary focus:ring-2 focus:ring-primary/20';

function AnnonceForm({ initialData, onSave, onCancel }: AnnonceFormProps) {
  const [titre, setTitre] = useState(initialData?.titre ?? '');
  const [message, setMessage] = useState(initialData?.message ?? '');
  const [dateDebut, setDateDebut] = useState(toDateInput(initialData?.dateDebut ?? null));
  const [dateFin, setDateFin] = useState(toDateInput(initialData?.dateFin ?? null));
  const [lienLabel, setLienLabel] = useState(initialData?.lienLabel ?? '');
  const [lienHref, setLienHref] = useState(initialData?.lienHref ?? '');
  const [actif, setActif] = useState(initialData?.actif ?? true);
  const [erreur, setErreur] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (dateDebut && dateFin && dateFin < dateDebut) {
      setErreur('La date de fin doit être après la date de début.');
      return;
    }
    if (lienHref && !lienHref.startsWith('/') && !lienHref.startsWith('https://')) {
      setErreur('Le lien doit commencer par / ou https://');
      return;
    }

    setErreur(null);
    onSave({
      actif,
      titre,
      message,
      dateDebut: toStartOfDay(dateDebut),
      dateFin: toEndOfDay(dateFin),
      lienLabel: lienLabel || null,
      lienHref: lienHref || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 p-4"
      onClick={onCancel}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="annonce-form-title"
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-primary/10 bg-surface p-5 text-primary shadow-2xl sm:p-7"
      >
        <div className="mb-6">
          <h2 id="annonce-form-title" className="text-2xl font-bold">
            {initialData ? 'Modifier' : 'Créer'} l’annonce
          </h2>
          <p className="mt-1 text-sm opacity-70">
            Elle s’affiche en haut de la page d’accueil tant qu’elle est active.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="annonce-titre" className="mb-1.5 block text-sm font-semibold">
              Titre
            </label>
            <input
              id="annonce-titre"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              maxLength={80}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="annonce-message" className="mb-1.5 block text-sm font-semibold">
              Message
            </label>
            <textarea
              id="annonce-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              rows={4}
              required
              className={`${inputClass} resize-y`}
            />
            <p className="mt-1 text-xs opacity-60">{message.length}/500</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="annonce-debut" className="mb-1.5 block text-sm font-semibold">
                Début (optionnel)
              </label>
              <input
                id="annonce-debut"
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="annonce-fin" className="mb-1.5 block text-sm font-semibold">
                Fin incluse (optionnel)
              </label>
              <input
                id="annonce-fin"
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="annonce-lien-label" className="mb-1.5 block text-sm font-semibold">
                Texte du lien (optionnel)
              </label>
              <input
                id="annonce-lien-label"
                value={lienLabel}
                onChange={(e) => setLienLabel(e.target.value)}
                maxLength={200}
                placeholder="Voir le menu"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="annonce-lien-href" className="mb-1.5 block text-sm font-semibold">
                Adresse du lien (optionnel)
              </label>
              <input
                id="annonce-lien-href"
                value={lienHref}
                onChange={(e) => setLienHref(e.target.value)}
                maxLength={300}
                placeholder="/menu ou https://..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="rounded-lg bg-primary/5 p-4">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={actif}
                onChange={(e) => setActif(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Actif (visible sur le site)
            </label>
          </div>

          {erreur && (
            <div
              role="alert"
              className="rounded-lg border border-secondary/30 bg-secondary/10 px-4 py-3 text-sm"
            >
              {erreur}
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-primary/10 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-primary/20 px-4 py-2.5 font-medium transition hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-surface shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
}

export default AnnonceForm;