"use client";

import { useEffect, useState } from "react";
import { MINUTES_COMPTE_A_REBOURS, POLICE_RETRO } from "../lib/reglages";

function deuxChiffres(n: number): string {
  return String(n).padStart(2, "0");
}

// Le temps qu'il reste avant la fin d'une offre.
// - pendant la dernière heure : « plus que 11:42 » dans un rectangle, les secondes défilent ;
// - avant : simplement « 2 h » ou « 1 h 40 ».
export default function CompteARebours({ fin }: { fin: string }) {
  // L'heure est lue dans un useEffect, jamais pendant le rendu (règle de cacheComponents)
  const [maintenant, setMaintenant] = useState<number | null>(null);

  useEffect(() => {
    const lire = () => setMaintenant(Date.now());
    lire();
    const minuteur = setInterval(lire, 1000);
    return () => clearInterval(minuteur);
  }, []);

  if (maintenant === null) return null;
  const secondes = Math.floor((new Date(fin).getTime() - maintenant) / 1000);
  if (secondes <= 0) return null;

  if (secondes < MINUTES_COMPTE_A_REBOURS * 60) {
    return (
      <span
        className="hv-apparait block shrink-0 text-center text-[11px] leading-tight"
        style={{ color: "var(--hv-texte-doux)" }}
      >
        plus que
        <span
          className="mt-0.5 block min-w-[58px] rounded-lg px-2 py-0.5 text-[15px]"
          style={{
            background: "var(--hv-bouton-fond)",
            color: "var(--hv-bouton-texte)",
            fontFamily: POLICE_RETRO,
          }}
        >
          {deuxChiffres(Math.floor(secondes / 60)) + ":" + deuxChiffres(secondes % 60)}
        </span>
      </span>
    );
  }

  const heures = Math.floor(secondes / 3600);
  const minutes = Math.floor((secondes % 3600) / 60);
  let texte = heures + " h" + (minutes > 0 ? " " + deuxChiffres(minutes) : "");
  if (heures === 0) texte = minutes + " min";
  if (heures >= 24) texte = Math.floor(heures / 24) + " j";
  return (
    <span className="shrink-0 text-xs" style={{ color: "var(--hv-texte-doux)" }}>
      {texte}
    </span>
  );
}
