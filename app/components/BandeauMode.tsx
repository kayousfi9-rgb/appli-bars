"use client";

import { usePathname } from "next/navigation";
import type { Mode } from "../lib/mode";

// La place que prend le bandeau en haut de l'écran (avec l'encoche du téléphone)
export const HAUTEUR_BANDEAU = "calc(env(safe-area-inset-top) + 42px)";

// « Mode gérant · Le Zinc » : écrit en haut de toutes les pages quand on est connecté en gérant.
// Un client ou un visiteur ne voit rien.
export default function BandeauMode({ mode }: { mode: Mode }) {
  const chemin = usePathname();
  if (mode.type !== "gerant" && mode.type !== "equipe") return null;

  const titre = mode.type === "gerant" ? "Mode gérant" : "Mode équipe";
  const espace = mode.type === "gerant" ? "/gerant" : "/equipe";
  const dansLEspace = chemin.startsWith("/gerant") || chemin.startsWith("/equipe");

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[1450] flex items-end"
      style={{
        height: HAUTEUR_BANDEAU,
        background: "var(--hv-texte)",
        color: "var(--hv-fond)",
      }}
    >
      <div className="mx-auto flex h-[42px] w-full max-w-2xl items-center justify-between gap-3 px-4">
        <p className="min-w-0 truncate text-sm">
          <strong className="font-bold">{titre}</strong>
          {" · " + (mode.lieu ?? "lieu à créer")}
        </p>
        <a
          href={dansLEspace ? "/" : espace}
          className="shrink-0 rounded-full border px-3 py-1 text-xs font-semibold"
          style={{ borderColor: "currentColor" }}
        >
          {dansLEspace ? "Voir l'appli" : "Mon espace"}
        </a>
      </div>
    </div>
  );
}
