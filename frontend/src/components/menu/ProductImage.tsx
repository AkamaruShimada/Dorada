// frontend/src/components/menu/ProductImage.tsx

type Props = {
  src?: string | null;
  fallback: string;      // texte du placeholder
  indisponible: boolean; // affiche le badge « Épuisé »
};

/** Image ronde de produit avec badge « Épuisé » superposé si indisponible. */
export default function ProductImage({ src, fallback, indisponible }: Props) {
  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-secondary/50">
      <img
        src={src || `https://placehold.co/160x160?text=${fallback}`}
        alt=""
        className="h-full w-full object-cover"
      />
      {indisponible && (
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-primary/65 px-1 text-center text-[9px] font-semibold uppercase text-cream">
          Épuisé
        </span>
      )}
    </div>
  );
}