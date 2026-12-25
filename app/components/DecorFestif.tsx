import { DECOR } from "../lib/reglages";

// La touche festive en haut des pages. Le choix se fait dans lib/reglages.ts (DECOR).
// Le mouvement s'arrête tout seul si le téléphone est réglé sur « réduire les animations ».

const ORANGE = "#F7A35C";
const COULEURS = ["var(--hv-plat)", "var(--hv-loisirs)", "var(--hv-verre)", ORANGE, "var(--hv-vif)"];

const STYLE = `
@keyframes hv-flotte {
  0%, 100% { transform: translate(0, 0) rotate(-14deg); }
  50% { transform: translate(2px, 4px) rotate(16deg); }
}
@keyframes hv-balance {
  0%, 100% { transform: rotate(-8deg); }
  50% { transform: rotate(8deg); }
}
@keyframes hv-brille {
  0%, 100% { opacity: 0.12; }
  50% { opacity: 0.5; }
}
.hv-confetti { animation: hv-flotte 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.hv-fanion { animation: hv-balance 3s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 0; }
.hv-halo { animation: hv-brille 3s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .hv-confetti, .hv-fanion, .hv-halo { animation: none; }
}
`;

// Position et taille de chaque confetti : [x, y, taille]
const CONFETTIS = [
  [165, 14, 4], [184, 33, 5.5], [202, 13, 5.5], [218, 36, 3.5], [233, 19, 4.5],
  [250, 36, 5.5], [263, 12, 4], [278, 29, 5], [291, 11, 3.5], [292, 46, 3.5],
];

// La hauteur du fil de la guirlande (deux courbes qui se suivent)
function hauteurFil(x: number): number {
  const u = (x % 150) / 150;
  return Math.round((1 + 60 * u * (1 - u)) * 10) / 10;
}

const FIL = "M0 1 Q75 31 150 1 Q225 31 300 1";
const FANIONS = Array.from({ length: 14 }, (_, i) => 12 + i * 21);
const AMPOULES = Array.from({ length: 12 }, (_, i) => 12 + i * 25);

// La place à laisser au-dessus du titre, en pixels
export const HAUTEUR_DECOR = DECOR === "fanions" || DECOR === "guinguette" ? 26 : 0;

export default function DecorFestif() {
  if (DECOR === "aucun") return null;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 w-full"
      style={{ top: "env(safe-area-inset-top)", height: 60 }}
      viewBox="0 0 300 60"
      preserveAspectRatio={DECOR === "confettis" ? "xMaxYMin meet" : "xMidYMin slice"}
    >
      <style>{STYLE}</style>
      {DECOR === "confettis" &&
        CONFETTIS.map(([x, y, r], i) => (
          <path
            key={i}
            className="hv-confetti"
            style={{ fill: COULEURS[i % 5], animationDelay: -i * 0.7 + "s" }}
            d={`M${x} ${y - r * 1.35}L${x + r} ${y}L${x} ${y + r * 1.35}L${x - r} ${y}Z`}
          />
        ))}
      {(DECOR === "fanions" || DECOR === "guinguette") && (
        <path d={FIL} fill="none" style={{ stroke: "var(--hv-texte)" }} strokeWidth="1.2" />
      )}
      {DECOR === "fanions" &&
        FANIONS.map((x, i) => (
          <path
            key={x}
            className="hv-fanion"
            style={{ fill: COULEURS[i % 5], animationDelay: -i * 0.3 + "s" }}
            d={`M${x - 8} ${hauteurFil(x)}h16l-8 16Z`}
          />
        ))}
      {DECOR === "guinguette" &&
        AMPOULES.map((x, i) => (
          <g key={x} style={{ fill: COULEURS[(i + 3) % 5] }}>
            <circle className="hv-halo" style={{ animationDelay: -i * 0.5 + "s" }} cx={x} cy={hauteurFil(x) + 8} r="9" />
            <circle cx={x} cy={hauteurFil(x) + 8} r="4.8" />
          </g>
        ))}
    </svg>
  );
}
