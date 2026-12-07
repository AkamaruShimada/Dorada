// frontend/components/sections/LivraisonBanner

import { ZONES_LIVRAISON } from '../../utils/commande.config';

// Lien Uber Eats (centralisé ici pour le modifier facilement)
const UBER_EATS_URL =
  'https://www.ubereats.com/fr/store/les-farcis-–-empanadas-argentines/cWntbYzNXYqTg0_ztqD8wQ?diningMode=DELIVERY&ps=1&sc=SEARCH_SUGGESTION';

const LIVRAISON_OFFERTE_DES = 50; // en euros

// Icône camion partagée entre les deux variantes
const iconCamion = (
  <>
    <path d="M3 6h11v10H3z" />
    <path d="M14 10h4l3 3v3h-7z" />
    <circle cx="7.5" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </>
);

// Encadré discret listant les communes livrées (source unique : ZONES_LIVRAISON)
function ZonesLivraison({ isEntreprise }: { isEntreprise: boolean }) {
  return (
    <aside
      className={`flex flex-col justify-center rounded-2xl border p-5 md:p-6 ${
        isEntreprise
          ? 'border-secondary/40 bg-transparent text-white'
          : 'border-primary/10 bg-surface text-primary'
      }`}
      aria-label="Zones de livraison"
    >
      <p className="text-xs italic leading-relaxed opacity-75">
        <span className="font-semibold not-italic">Communes livrées :</span>{' '}
        {Object.values(ZONES_LIVRAISON).join(' · ')}
      </p>
    </aside>
  );
}

// Pictogramme Uber Eats simplifié (rond + « U »), cliquable via UberEatsLink.
// À remplacer par le SVG officiel de la marque si tu l'as.
function UberEatsLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M8.5 7.5v5a3.5 3.5 0 0 0 7 0v-5" />
    </svg>
  );
}

// Bouton Uber Eats : logo + texte, le tout dans un seul lien cliquable
function UberEatsLink({ label = 'Commander sur Uber Eats' }: { label?: string }) {
  return (
    <a
      href={UBER_EATS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (s'ouvre dans un nouvel onglet)`}
      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-secondary px-4 py-2 text-sm font-semibold text-secondary transition hover:bg-secondary hover:text-primary"
    >
      <UberEatsLogo />
      {label}
      <span aria-hidden="true">→</span>
    </a>
  );
}

// Variante 1 (par défaut) : bannière actuelle, inchangée
const infosDefault = [
  {
    label: 'Click & collect',
    title: 'Click & collect',
    text: 'Nos produits sont disponibles en click&collect dans notre boutique à La Farlède.',
    // Icône "boutique"
    icon: (
      <>
        <path d="M4 9l1.5-5h13L20 9" />
        <path d="M4 9v11h16V9" />
        <path d="M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3" />
        <path d="M10 20v-5h4v5" />
      </>
    ),
    showUberEats: false,
  },
  {
    label: 'Livraison',
    title: 'Livraison',
    text: `Livraison directe offerte dès ${LIVRAISON_OFFERTE_DES} € pour les entreprises privées et publiques, associations et clubs. Pour une commande en solo, retrouvez-nous sur Uber Eats.`,
    icon: iconCamion,
    showUberEats: true,
  },
];

// Variante 2 : service livraison entreprise (une seule carte, en pleine largeur)
const infosEntreprise = [
  {
    label: 'Service livraison',
    title: 'SERVICE LIVRAISON',
    text: `Les empanadas se partagent toujours mieux : livraison directe offerte dès ${LIVRAISON_OFFERTE_DES} € pour vos apéros, repas d\u2019équipe ou commandes groupées, et Uber Eats disponible pour vos envies en solo.`,
    icon: iconCamion,
    showUberEats: true,
  },
];

type LivraisonBannerProps = {
  // 'default' = bannière actuelle, 'entreprise' = service livraison entreprise
  variant?: 'default' | 'entreprise';
};

function LivraisonBanner({ variant = 'default' }: LivraisonBannerProps) {
  const isEntreprise = variant === 'entreprise';
  const infos = isEntreprise ? infosEntreprise : infosDefault;

      return (
    <section
      className={`px-5 pt-5 pb-5 md:pb-5 md:pt-5 ${
        isEntreprise ? 'bg-primary text-white' : 'bg-cream text-primary'
      }`}
      aria-label={isEntreprise ? 'Service de livraison' : 'Modes de retrait et de livraison'}
    >
      <div
        className={`mx-auto grid max-w-6xl gap-5 md:gap-8 ${
          isEntreprise ? 'md:grid-cols-[2fr_1fr]' : 'md:grid-cols-2'
        }`}
      >
        {infos.map((info) => (
          <div
            key={info.label}
            className={`flex items-start gap-4 rounded-2xl border p-5 md:p-6 ${
              isEntreprise
                ? 'border-secondary/40 bg-transparent md:items-center'
                : 'border-primary/10 bg-surface'
            }`}
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-secondary/60 text-secondary">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7"
                aria-hidden="true"
              >
                {info.icon}
              </svg>
            </span>

            {/* Texte + bouton : en colonne sur mobile, côte à côte sur PC (variante entreprise) */}
            <div
              className={`flex-1 ${
                isEntreprise ? 'md:flex md:items-center md:justify-between md:gap-8' : ''
              }`}
            >
              <div>
                <h2
                  className={`font-serif text-lg font-semibold leading-tight ${
                    isEntreprise ? 'tracking-wide text-secondary' : ''
                  }`}
                >
                  {info.title}
                </h2>
                <p
                  className={`mt-1 text-sm leading-relaxed ${
                    isEntreprise ? 'text-white' : 'opacity-75'
                  }`}
                >
                  {info.text}
                </p>
              </div>

              {/* Bouton Uber Eats, uniquement sur les cartes concernées */}
              {info.showUberEats && (
                <div className="mt-4 md:mt-0">
                  <UberEatsLink />
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Encadré des zones : à droite du cadre (entreprise), pleine largeur sous les cartes (défaut) */}
        <div className={isEntreprise ? '' : 'md:col-span-2'}>
          <ZonesLivraison isEntreprise={isEntreprise} />
        </div>
      </div>
    </section>
  );
}

export default LivraisonBanner;