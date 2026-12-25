"use client";

import type { ReactNode } from "react";
import Losange from "./Losange";
import CompteARebours from "./CompteARebours";
import type { ItemCeSoir } from "../lib/cesoir";
import { nomOffre, type EtablissementAffiche, type OffreEtendue } from "../lib/etablissements";
import { categorieOffre, infosCategorie, type Categorie } from "../lib/familles";
import { distanceLisible, lienItineraire } from "../lib/affichage";
import { formatPrix } from "../lib/utils";

export type OffreDirecte = { bar: EtablissementAffiche; offre: OffreEtendue };
export type OffreAVenir = ItemCeSoir & { distanceKm: number | null };

type Props = {
  enCours: OffreDirecte[];
  aVenir: OffreAVenir[];
  erreur: string | null;
  erreurAVenir: string | null;
  filtresActifs: boolean;
  maintenant: number | null;
  onChoisir: (barId: string | number) => void;
};

// « dans 45 min », « dans 2 h 10 »
function dans(debutMs: number, maintenant: number | null): string {
  if (maintenant === null) return "";
  const min = Math.max(1, Math.round((debutMs - maintenant) / 60000));
  if (min < 60) return "dans " + min + " min";
  const reste = min % 60;
  return "dans " + Math.floor(min / 60) + " h" + (reste > 0 ? " " + String(reste).padStart(2, "0") : "");
}

function Contenu({
  categorie,
  lieu,
  titre,
  detail,
  prixReduit,
  prixNormal,
  droite,
}: {
  categorie: Categorie;
  lieu: string;
  titre: string;
  detail: string | null;
  prixReduit: number;
  prixNormal: number;
  droite: ReactNode;
}) {
  return (
    <span className="flex items-start gap-2">
      <span className="mt-0.5">
        <Losange couleur={infosCategorie(categorie).couleur} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words text-[15px] font-semibold leading-snug">{lieu}</span>
        <span className="block break-words text-[13px] leading-snug">{titre}</span>
        {detail && (
          <span className="block text-xs" style={{ color: "var(--hv-texte-doux)" }}>
            {detail}
          </span>
        )}
        <span className="mt-0.5 block">
          <strong className="text-base font-semibold">{formatPrix(prixReduit)}</strong>{" "}
          <s className="text-xs" style={{ color: "var(--hv-texte-doux)" }}>
            {formatPrix(prixNormal)}
          </s>
        </span>
      </span>
      {droite}
    </span>
  );
}

function Message({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-xl border p-3 text-sm"
      style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
    >
      {children}
    </p>
  );
}

// L'onglet « En ce moment » : les offres en cours d'abord, puis « Ça arrive bientôt ».
export default function EnCeMoment({
  enCours,
  aVenir,
  erreur,
  erreurAVenir,
  filtresActifs,
  maintenant,
  onChoisir,
}: Props) {
  // une offre annoncée qui vient de commencer quitte « Ça arrive bientôt »
  const bientot = aVenir.filter((i) => maintenant === null || i.debutMs > maintenant);

  return (
    <div>
      {erreur && <Message>{"Impossible de charger les offres : " + erreur}</Message>}

      {!erreur && enCours.length === 0 && (
        <Message>
          {filtresActifs
            ? "Aucune offre ne correspond à ces filtres. Essaie d'en enlever un."
            : "Aucune offre en cours pour le moment. Reviens vite !"}
        </Message>
      )}

      <ul className="space-y-2">
        {enCours.map(({ bar, offre }) => {
          const categorie = categorieOffre(offre.categorie);
          return (
            <li key={String(offre.id)}>
              <button
                type="button"
                onClick={() => onChoisir(bar.id)}
                className="w-full rounded-xl border px-2.5 py-2 text-left transition-transform active:scale-[0.98]"
                style={{ background: infosCategorie(categorie).fond, borderColor: "var(--hv-bord)" }}
              >
                <Contenu
                  categorie={categorie}
                  lieu={bar.nom}
                  titre={nomOffre(offre)}
                  detail={distanceLisible(bar.distanceKm)}
                  prixReduit={offre.prix_reduit}
                  prixNormal={offre.prix_normal}
                  droite={<CompteARebours fin={offre.fin} />}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <h2 className="mb-2 mt-6 text-base font-semibold">Ça arrive bientôt</h2>
      {erreurAVenir && <Message>{"Impossible de charger les offres à venir : " + erreurAVenir}</Message>}
      {!erreurAVenir && bientot.length === 0 && (
        <Message>Aucune offre annoncée pour les prochaines heures.</Message>
      )}
      <ul className="space-y-2">
        {bientot.map((item) => (
          <li
            key={item.cle}
            className="rounded-xl border px-2.5 py-2"
            style={{ background: infosCategorie(item.categorie).fond, borderColor: "var(--hv-bord)" }}
          >
            <Contenu
              categorie={item.categorie}
              lieu={item.barNom}
              titre={item.titre}
              detail={
                "De " +
                item.debutTexte +
                " à " +
                item.finTexte +
                (item.recurrence ? " · chaque semaine (" + item.recurrence + ")" : "")
              }
              prixReduit={item.prixReduit}
              prixNormal={item.prixNormal}
              droite={
                <span className="shrink-0 text-xs" style={{ color: "var(--hv-texte-doux)" }}>
                  {dans(item.debutMs, maintenant)}
                </span>
              }
            />
            <a
              href={lienItineraire(item.latitude, item.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block py-1 pl-7 text-xs font-medium underline"
            >
              {"Itinéraire" + (item.distanceKm !== null ? " · " + distanceLisible(item.distanceKm) : "")}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
