// frontend/src/components/newsletter/NewsletterForm.tsx
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

type Statut = 'idle' | 'loading' | 'success' | 'error';

const API_URL = import.meta.env.VITE_API_URL ?? '';

interface NewsletterFormProps {
  source?: string;
}

export default function NewsletterForm({ source = 'footer' }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [consentement, setConsentement] = useState(false);
  const [statut, setStatut] = useState<Statut>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (statut === 'loading') return;

    setStatut('loading');
    setMessage('');

    try {
      const reponse = await fetch(`${API_URL}/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consentement, source }),
      });

      const data = await reponse.json().catch(() => ({}));

      if (!reponse.ok) {
        throw new Error(data.message ?? "Inscription impossible pour le moment.");
      }

      setStatut('success');
      setMessage(data.message);
      setEmail('');
      setConsentement(false);
    } catch (err) {
      setStatut('error');
      setMessage(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
  };

  if (statut === 'success') {
    return (
      <p role="status" className="text-sm leading-relaxed text-[#b8892e]">
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate={false} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`newsletter-email-${source}`} className="sr-only">
          Adresse email
        </label>
        <input
          id={`newsletter-email-${source}`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre adresse email"
          className="w-full rounded-sm border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#b8892e] focus:outline-none"
        />
        <button
          type="submit"
          disabled={statut === 'loading' || !consentement}
          className="shrink-0 rounded-sm border border-[#b8892e] bg-[#b8892e] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#001311] transition hover:bg-transparent hover:text-[#b8892e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {statut === 'loading' ? 'Envoi…' : "S'inscrire"}
        </button>
      </div>

      <label className="flex items-start gap-2 text-left text-xs leading-relaxed text-white/60">
        <input
          type="checkbox"
          required
          checked={consentement}
          onChange={(e) => setConsentement(e.target.checked)}
          className="mt-0.5 accent-[#b8892e]"
        />
        <span>
          J'accepte de recevoir la newsletter des Farcis. Désinscription possible à tout
          moment. Voir la{' '}
          <Link to="/confidentialite" className="underline hover:text-[#b8892e]">
            politique de confidentialité
          </Link>
          .
        </span>
      </label>

      {statut === 'error' && (
        <p role="alert" className="text-xs text-red-400">
          {message}
        </p>
      )}
    </form>
  );
}