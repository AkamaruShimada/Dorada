// frontend/components/sections/LivraisonBanner

// Icône camion partagée entre les deux variantes
const iconCamion = (
  <>
    <path d="M3 6h11v10H3z" />
    <path d="M14 10h4l3 3v3h-7z" />
    <circle cx="7.5" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </>
);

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
  },
  {
    label: 'Livraison professionnelle',
    title: 'Livraison pour les professionnels',
    text: 'Notre service de livraison est exclusivement réservé aux entreprises privées et publiques, associations et clubs (minimum de commande : 60 €).',
    icon: iconCamion,
  },
];

// Variante 2 : service livraison entreprise (une seule carte, en pleine largeur)
const infosEntreprise = [
  {
    label: 'Service livraison entreprise',
    title: 'SERVICE LIVRAISON ENTREPRISE',
    text: 'Vous êtes une entreprise privée ou publique ? Nous réservons notre service de livraison pour vos employés le midi sur nos jours d\u2019ouverture (minimum 60 € de commande).',
    icon: iconCamion,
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
      aria-label={
        isEntreprise ? 'Service de livraison entreprise' : 'Modes de retrait et de livraison'
      }
    >
      <div
        className={`mx-auto grid max-w-6xl gap-5 md:gap-8 ${
          isEntreprise ? '' : 'md:grid-cols-2'
        }`}
      >
        {infos.map((info) => (
          <div
            key={info.label}
            className={`flex items-start gap-4 rounded-2xl border p-5 md:p-6 ${
              isEntreprise
                ? 'border-secondary/40 bg-transparent'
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
          </div>
        ))}
      </div>
    </section>
  );
}

export default LivraisonBanner;