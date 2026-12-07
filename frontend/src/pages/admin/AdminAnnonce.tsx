// frontend/src/pages/admin/AdminAnnonce.tsx

import { useEffect, useState } from 'react';
import type { Annonce, AnnonceInput } from '../../services/annonce.service';
import { getAnnonceAdmin, saveAnnonce } from '../../services/admin/annonce.service';
import AnnonceForm from '../../components/admin/AnnonceForm';
import ConfirmModal from '../../components/admin/ConfirmModal';

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR') : '—';

// Vrai si l'annonce est réellement affichée aujourd'hui sur le site
function estEnLigne(a: Annonce) {
  const now = new Date();
  return (
    a.actif &&
    (!a.dateDebut || new Date(a.dateDebut) <= now) &&
    (!a.dateFin || new Date(a.dateFin) >= now)
  );
}

function AdminAnnonce() {
  const [annonce, setAnnonce] = useState<Annonce | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmRetrait, setConfirmRetrait] = useState(false);

  useEffect(() => {
    loadAnnonce();
  }, []);

  async function loadAnnonce() {
    try {
      setIsLoading(true);
      setError(null);
      setAnnonce(await getAnnonceAdmin());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSave(data: AnnonceInput) {
    try {
      await saveAnnonce(data);
      setIsEditing(false);
      await loadAnnonce();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    }
  }

  // Retire l'annonce du site sans perdre son contenu
  async function handleRetirer() {
    if (!annonce) return;
    try {
      await saveAnnonce({
        actif: false,
        titre: annonce.titre,
        message: annonce.message,
        dateDebut: annonce.dateDebut,
        dateFin: annonce.dateFin,
        lienLabel: annonce.lienLabel,
        lienHref: annonce.lienHref,
      });
      setConfirmRetrait(false);
      await loadAnnonce();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du retrait');
    }
  }

  if (isLoading) return <p>Chargement de l'annonce...</p>;

  const enLigne = annonce ? estEnLigne(annonce) : false;

  return (
    <div className="min-h-screen bg-surface p-4 text-primary sm:p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Annonce exceptionnelle
            </h1>
            <p className="mt-1 text-sm opacity-70">
              Gère le message affiché en haut de la page d’accueil.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 font-semibold text-surface shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            {annonce ? 'Modifier l’annonce' : '+ Nouvelle annonce'}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-secondary/30 bg-secondary/10 px-4 py-3 text-sm"
          >
            {error}
          </div>
        )}

        {!annonce ? (
          <div className="rounded-xl border border-primary/10 bg-surface px-6 py-12 text-center shadow-sm">
            <p className="font-medium">Aucune annonce enregistrée.</p>
            <p className="mt-1 text-sm opacity-70">
              Crée une annonce pour l’afficher sur la page d’accueil.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-primary/10 bg-surface p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                  enLigne ? 'bg-primary/10 text-primary' : 'bg-secondary/20 text-primary'
                }`}
              >
                {enLigne
                  ? 'En ligne'
                  : annonce.actif
                    ? 'Active, hors période'
                    : 'Retirée du site'}
              </span>

              {annonce.actif && (
                <button
                  type="button"
                  onClick={() => setConfirmRetrait(true)}
                  className="rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-primary transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  Retirer du site
                </button>
              )}
            </div>

            <h2 className="mt-4 text-lg font-bold">{annonce.titre}</h2>
            <p className="mt-1 whitespace-pre-line text-sm opacity-80">{annonce.message}</p>

            <dl className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold">Début</dt>
                <dd className="opacity-75">{formatDate(annonce.dateDebut)}</dd>
              </div>
              <div>
                <dt className="font-semibold">Fin</dt>
                <dd className="opacity-75">{formatDate(annonce.dateFin)}</dd>
              </div>
              {annonce.lienHref && (
                <div className="sm:col-span-2">
                  <dt className="font-semibold">Lien</dt>
                  <dd className="opacity-75">
                    {annonce.lienLabel || 'En savoir plus'} → {annonce.lienHref}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {isEditing && (
          <AnnonceForm
            initialData={annonce}
            onSave={handleSave}
            onCancel={() => setIsEditing(false)}
          />
        )}

        {confirmRetrait && (
          <ConfirmModal
            title="Retirer l’annonce"
            message="Retirer l’annonce de la page d’accueil ? Son contenu est conservé, tu pourras la réactiver."
            onConfirm={handleRetirer}
            onCancel={() => setConfirmRetrait(false)}
          />
        )}
      </div>
    </div>
  );
}

export default AdminAnnonce;