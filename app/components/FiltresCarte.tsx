"use client";

import { useState, type ReactNode } from "react";
import Losange from "./Losange";
import { formatPrix } from "../lib/utils";
import { CATEGORIES, libelleGenre, type Categorie } from "../lib/familles";
import { CRANS_PRIX } from "../lib/reglages";
import { majuscule } from "../lib/affichage";

export type FiltreCategorie = "tout" | Categorie;

type Panneau = "boisson" | "genre" | "prix" | "rayon" | null;

const RAYONS = [
  { valeur: 0, libelle: "Partout" },
  { valeur: 0.5, libelle: "500 m" },
  { valeur: 1, libelle: "1 km" },
  { valeur: 2, libelle: "2 km" },
  { valeur: 5, libelle: "5 km" },
  { valeur: 10, libelle: "10 km" },
];

// ---------- LA BARRE DE RECHERCHE ----------

export function BarreRecherche({
  recherche,
  onRecherche,
  messageGeo,
}: {
  recherche: string;
  onRecherche: (valeur: string) => void;
  messageGeo: string | null;
}) {
  return (
    <div className="relative">
      <div
        className="flex items-center gap-2 rounded-full border px-4 py-2"
        style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
      >
        <input
          type="text"
          value={recherche}
          onChange={(e) => onRecherche(e.target.value)}
          placeholder="Rechercher un lieu ou une adresse"
          aria-label="Rechercher un lieu ou une adresse"
          className="hv-recherche w-full bg-transparent text-base outline-none"
          style={{ color: "var(--hv-texte)" }}
        />
        {recherche !== "" && (
          <button
            type="button"
            onClick={() => onRecherche("")}
            aria-label="Effacer la recherche"
            className="shrink-0 px-1 text-sm"
            style={{ color: "var(--hv-texte-doux)" }}
          >
            ✕
          </button>
        )}
      </div>
      {messageGeo && (
        <p
          role="status"
          className="mt-2 rounded-xl border px-3 py-2 text-xs"
          style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)", color: "var(--hv-texte)" }}
        >
          {messageGeo}
        </p>
      )}
    </div>
  );
}

// ---------- LES PETITS RECTANGLES ----------

function Rectangle({
  actif,
  onClick,
  children,
  petit = false,
}: {
  actif: boolean;
  onClick: () => void;
  children: ReactNode;
  petit?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={
        "flex w-full items-center gap-1 rounded-lg border px-1.5 text-left font-medium leading-tight transition-transform active:scale-95 " +
        (petit ? "min-h-[28px] text-[11px]" : "min-h-[34px] text-xs")
      }
      style={{
        background: actif ? "var(--hv-bouton-fond)" : "var(--hv-carte)",
        color: actif ? "var(--hv-bouton-texte)" : "var(--hv-texte)",
        borderColor: actif ? "var(--hv-bouton-fond)" : "var(--hv-bord)",
      }}
    >
      {children}
    </button>
  );
}

function Choix({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className="rounded-lg border px-3 py-1.5 text-xs font-medium"
      style={{
        background: actif ? "var(--hv-bouton-fond)" : "var(--hv-fond)",
        color: actif ? "var(--hv-bouton-texte)" : "var(--hv-texte)",
        borderColor: actif ? "var(--hv-bouton-fond)" : "var(--hv-bord)",
      }}
    >
      {children}
    </button>
  );
}

// ---------- LA COLONNE DE FILTRES (En ce moment, Carte et Liste) ----------

type Props = {
  categorie: FiltreCategorie;
  onCategorie: (categorie: FiltreCategorie) => void;
  etiquettes: string[];
  etiquette: string;
  onEtiquette: (etiquette: string) => void;
  boissonsDispo: string[];
  boissons: string[];
  onToggleBoisson: (boisson: string) => void;
  prixMax: number | null;
  onPrixMax: (prix: number | null) => void;
  matchSoir: boolean;
  onMatchSoir: (valeur: boolean) => void;
  avecPosition: boolean;
  onLocaliser: () => void;
  onOublierPosition: () => void;
  rayon: number;
  onRayon: (rayon: number) => void;
  filtresActifs: boolean;
  onReinitialiser: () => void;
};

export default function ColonneFiltres({
  categorie,
  onCategorie,
  etiquettes,
  etiquette,
  onEtiquette,
  boissonsDispo,
  boissons,
  onToggleBoisson,
  prixMax,
  onPrixMax,
  matchSoir,
  onMatchSoir,
  avecPosition,
  onLocaliser,
  onOublierPosition,
  rayon,
  onRayon,
  filtresActifs,
  onReinitialiser,
}: Props) {
  const [ouvert, setOuvert] = useState<Panneau>(null);

  function basculer(panneau: Exclude<Panneau, null>) {
    setOuvert(ouvert === panneau ? null : panneau);
  }

  function choisirCategorie(nouvelle: FiltreCategorie) {
    setOuvert(null);
    onCategorie(nouvelle);
  }

  function toucherPosition() {
    if (!avecPosition) onLocaliser();
    basculer("rayon");
  }

  const dernierCran = CRANS_PRIX.length - 1;
  const cran = prixMax === null ? dernierCran : Math.max(0, CRANS_PRIX.indexOf(prixMax));
  const libelleRayon = RAYONS.find((r) => r.valeur === rayon)?.libelle ?? "";

  return (
    <div className="relative w-[90px] shrink-0">
      <div className="flex flex-col gap-1.5" role="group" aria-label="Filtres">
        <Rectangle actif={categorie === "tout"} onClick={() => choisirCategorie("tout")}>
          Tout
        </Rectangle>

        {CATEGORIES.map((c) => (
          <div key={c.id} className="flex flex-col gap-1">
            <Rectangle actif={categorie === c.id} onClick={() => choisirCategorie(c.id)}>
              <Losange couleur={categorie === c.id ? "currentColor" : c.couleur} taille={12} />
              <span>{c.libelle}</span>
            </Rectangle>
            {c.id === "verre" && categorie === "verre" && (
              <Rectangle petit actif={boissons.length > 0} onClick={() => basculer("boisson")}>
                {boissons.length > 0 ? "Lequel ? · " + boissons.length : "Lequel ?"}
              </Rectangle>
            )}
            {c.id === "loisirs" && categorie === "loisirs" && etiquettes.length > 0 && (
              <Rectangle petit actif={etiquette !== "toutes"} onClick={() => basculer("genre")}>
                <span className="truncate">{etiquette !== "toutes" ? libelleGenre(etiquette) : "Lequel ?"}</span>
              </Rectangle>
            )}
          </div>
        ))}

        <Rectangle actif={prixMax !== null} onClick={() => basculer("prix")}>
          {prixMax !== null ? "Prix ≤ " + prixMax + " €" : "Prix"}
        </Rectangle>

        <Rectangle actif={matchSoir} onClick={() => onMatchSoir(!matchSoir)}>
          Match ce soir
        </Rectangle>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toucherPosition}
            aria-label="Autour de moi : choisir le rayon"
            aria-expanded={ouvert === "rayon"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-transform active:scale-95"
            style={{
              background: avecPosition ? "var(--hv-bouton-fond)" : "var(--hv-carte)",
              color: avecPosition ? "var(--hv-bouton-texte)" : "var(--hv-texte)",
              borderColor: avecPosition ? "var(--hv-bouton-fond)" : "var(--hv-bord)",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="6.5" />
              <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" />
            </svg>
          </button>
          {avecPosition && rayon > 0 && (
            <span className="hv-sur-carte text-[11px] font-medium">{libelleRayon}</span>
          )}
        </div>

        {filtresActifs && (
          <button
            type="button"
            onClick={() => {
              setOuvert(null);
              onReinitialiser();
            }}
            className="hv-sur-carte py-1 text-left text-[11px] font-medium underline"
          >
            Effacer
          </button>
        )}
      </div>

      {/* LE PETIT PANNEAU QUI S'OUVRE À CÔTÉ */}
      {ouvert !== null && (
        <div
          className="absolute left-full top-0 z-20 ml-2 rounded-2xl border p-3 shadow-lg"
          style={{
            width: "min(250px, calc(100vw - 122px))",
            background: "var(--hv-carte)",
            borderColor: "var(--hv-bord)",
            color: "var(--hv-texte)",
          }}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              {ouvert === "boisson" && "Quel verre ?"}
              {ouvert === "genre" && "Quel loisir ?"}
              {ouvert === "prix" && "Prix maximum"}
              {ouvert === "rayon" && "Rayon autour de moi"}
            </p>
            <button type="button" onClick={() => setOuvert(null)} aria-label="Fermer" className="px-2 py-1 text-sm">
              ✕
            </button>
          </div>

          {ouvert === "boisson" && (
            <div className="flex flex-wrap gap-2">
              {boissonsDispo.map((b) => (
                <Choix key={b} actif={boissons.includes(b)} onClick={() => onToggleBoisson(b)}>
                  {majuscule(b)}
                </Choix>
              ))}
            </div>
          )}

          {ouvert === "genre" && (
            <div className="flex flex-wrap gap-2">
              <Choix actif={etiquette === "toutes"} onClick={() => onEtiquette("toutes")}>
                Tous
              </Choix>
              {etiquettes.map((e) => (
                <Choix key={e} actif={etiquette === e} onClick={() => onEtiquette(e)}>
                  {libelleGenre(e)}
                </Choix>
              ))}
            </div>
          )}

          {ouvert === "prix" && (
            <>
              <p className="text-lg font-semibold">
                {prixMax === null ? "Pas de limite" : "Jusqu'à " + formatPrix(prixMax)}
              </p>
              <input
                type="range"
                min={0}
                max={dernierCran}
                step={1}
                value={cran}
                onChange={(e) => onPrixMax(CRANS_PRIX[Number(e.target.value)])}
                aria-label="Prix maximum"
                aria-valuetext={CRANS_PRIX[cran] + " euros"}
                className="mt-2 w-full"
                style={{ accentColor: "var(--hv-bouton-fond)" }}
              />
              <div className="flex justify-between text-[11px]" style={{ color: "var(--hv-texte-doux)" }}>
                <span>{CRANS_PRIX[0] + " €"}</span>
                <span>{CRANS_PRIX[dernierCran] + " €"}</span>
              </div>
              {prixMax !== null && (
                <button type="button" onClick={() => onPrixMax(null)} className="mt-2 text-xs underline">
                  Pas de limite
                </button>
              )}
            </>
          )}

          {ouvert === "rayon" && (
            <>
              <div className="flex flex-wrap gap-2">
                {RAYONS.map((r) => (
                  <Choix key={r.valeur} actif={rayon === r.valeur} onClick={() => onRayon(r.valeur)}>
                    {r.libelle}
                  </Choix>
                ))}
              </div>
              {avecPosition && (
                <button
                  type="button"
                  onClick={() => {
                    onOublierPosition();
                    setOuvert(null);
                  }}
                  className="mt-3 text-xs underline"
                >
                  Ne plus utiliser ma position
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
