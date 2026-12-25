"use client";

import BoutonFavori from "./client_temporaire/BoutonFavori";
import CompteARebours from "./CompteARebours";
import Losange from "./Losange";
import { nomOffre, type EtablissementAffiche } from "../lib/etablissements";
import { categorieOffre, infosCategorie } from "../lib/familles";
import { distanceLisible } from "../lib/affichage";
import { dateParis, formatPrix, heureParis } from "../lib/utils";

type Props = {
  bars: EtablissementAffiche[];
  aucuneOffre: boolean;
  aujourdhui: string;
  onChoisir: (id: string | number) => void;
  onVoirSurCarte: (id: string | number) => void;
};

// L'onglet Liste : un encadré par lieu, avec toutes ses offres en cours.
export default function ListeBars({ bars, aucuneOffre, aujourdhui, onChoisir, onVoirSurCarte }: Props) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium" style={{ color: "var(--hv-texte-doux)" }}>
        {bars.length + (bars.length > 1 ? " lieux" : " lieu") + " avec une offre en cours"}
      </p>

      {bars.length === 0 && (
        <p
          className="rounded-xl border p-3 text-sm"
          style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
        >
          {aucuneOffre
            ? "Aucune offre en cours pour le moment. Reviens vite !"
            : "Aucun lieu ne correspond à ces filtres. Essaie d'en enlever un."}
        </p>
      )}

      <ul className="space-y-2">
        {bars.map((bar) => {
          const match = bar.matchs.find((m) => dateParis(m.date_heure) === aujourdhui);
          return (
            <li
              key={String(bar.id)}
              className="rounded-xl border px-2.5 py-2"
              style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
            >
              <button type="button" onClick={() => onChoisir(bar.id)} className="block w-full text-left">
                <span className="block break-words text-[15px] font-semibold leading-snug">{bar.nom}</span>
                <span className="block text-xs" style={{ color: "var(--hv-texte-doux)" }}>
                  {distanceLisible(bar.distanceKm) ?? bar.adresse}
                </span>
                {bar.offres.map((offre) => (
                  <span
                    key={String(offre.id)}
                    className="mt-2 flex items-start gap-2 border-t pt-2"
                    style={{ borderColor: "var(--hv-bord)" }}
                  >
                    <Losange couleur={infosCategorie(categorieOffre(offre.categorie)).couleur} taille={16} />
                    <span className="min-w-0 flex-1 text-[13px]">
                      <span className="block break-words">{nomOffre(offre)}</span>
                      <strong className="font-semibold">{formatPrix(offre.prix_reduit)}</strong>{" "}
                      <s className="text-xs" style={{ color: "var(--hv-texte-doux)" }}>
                        {formatPrix(offre.prix_normal)}
                      </s>
                    </span>
                    <CompteARebours fin={offre.fin} />
                  </span>
                ))}
                {match && (
                  <span className="mt-2 block text-xs font-medium">
                    {"⚽ " + match.intitule + " à " + heureParis(match.date_heure)}
                  </span>
                )}
              </button>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button type="button" onClick={() => onVoirSurCarte(bar.id)} className="py-1 font-medium underline">
                  Voir sur la carte
                </button>
                <BoutonFavori barId={bar.id} />
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-center text-[11px]" style={{ color: "var(--hv-texte-doux)" }}>
        {"L'abus d'alcool est dangereux pour la santé, à consommer avec modération. Vente d'alcool interdite aux mineurs."}
      </p>
    </div>
  );
}
