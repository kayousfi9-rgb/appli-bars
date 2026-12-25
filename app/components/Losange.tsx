// Le losange de Happyvo : une couleur par catégorie. Il remplace l'étoile sur les offres et la carte.
export default function Losange({ couleur, taille = 20 }: { couleur: string; taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d="M12 1.5L20 12L12 22.5L4 12Z" style={{ fill: couleur }} />
    </svg>
  );
}
