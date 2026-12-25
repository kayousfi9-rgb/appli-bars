"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PorteConditions from "../PorteConditions";

// Le menu du gérant, le même sur toutes ses pages. Il se fait glisser du doigt sur téléphone.
// Il contient aussi l'écran d'acceptation des conditions, qui n'apparaît que si besoin.
const LIENS = [
  { href: "/gerant", texte: "Mes offres" },
  { href: "/equipe", texte: "Comptoir et scan" },
  { href: "/gerant/planning", texte: "Planning" },
  { href: "/gerant/etablissement", texte: "Mon lieu" },
  { href: "/gerant/equipe", texte: "Équipe" },
  { href: "/gerant/historique", texte: "Ventes" },
  { href: "/gerant/statistiques", texte: "Statistiques" },
  { href: "/gerant/signalements", texte: "Signalements" },
];

export default function LiensGerant() {
  const chemin = usePathname();
  const menu = useRef<HTMLElement>(null);

  // On fait glisser le menu tout seul jusqu'à la page ouverte
  useEffect(() => {
    const ici = menu.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (menu.current && ici) menu.current.scrollLeft = ici.offsetLeft - (menu.current.clientWidth - ici.offsetWidth) / 2;
  }, [chemin]);

  return (
    <>
      <PorteConditions />
      <nav ref={menu} aria-label="Pages du gérant" className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {LIENS.map((l) => {
          const ici = chemin === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={ici ? "page" : undefined}
              className={
                "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-semibold " +
                (ici
                  ? "border-[var(--hv-bouton-fond)] bg-[var(--hv-bouton-fond)] text-[var(--hv-bouton-texte)]"
                  : "border-[var(--hv-bord)] bg-[var(--hv-carte)]")
              }
            >
              {l.texte}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
