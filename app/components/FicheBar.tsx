"use client";

import { useState } from "react";
import AcheterAvecAge from "./client_temporaire/AcheterAvecAge";
import CompteARebours from "./CompteARebours";
import Losange from "./Losange";
import BoutonFavori from "./client_temporaire/BoutonFavori";
import { nomOffre, type EtablissementAffiche } from "../lib/etablissements";
import { statutHoraires, stockLibelle } from "../lib/horaires";
import { IconePhoto } from "./Icones";
import { boissonAvecAlcool, categorieOffre, infosCategorie, libelleGenre } from "../lib/familles";
import { distanceLisible, majuscule } from "../lib/affichage";
import { PAIEMENT_EN_LIGNE, POLICE_RETRO } from "../lib/reglages";
import { dateParis, formatPrix, heureParis } from "../lib/utils";

type Props = {
  bar: EtablissementAffiche;
  maintenant: number | null;
  aujourdhui: string;
  onFermer: () => void;
  onVoirSurCarte?: () => void; // absent quand on est déjà sur la carte
};

export default function FicheBar({ bar, maintenant, aujourdhui, onFermer, onVoirSurCarte }: Props) {
  const [photoCassee, setPhotoCassee] = useState(false);
  const [menuYAller, setMenuYAller] = useState(false);

  const statut = statutHoraires(bar.horaires_semaine, maintenant);
  const matchCeSoir = bar.matchs.find((m) => dateParis(m.date_heure) === aujourdhui);
  const alcool = bar.offres.some((o) => boissonAvecAlcool(o));
  const destination = bar.latitude + "," + bar.longitude;

  const liensItineraire = [
    { nom: "Google Maps", url: "https://www.google.com/maps/dir/?api=1&destination=" + destination },
    { nom: "Waze", url: "https://waze.com/ul?ll=" + destination + "&navigate=yes" },
    { nom: "Plans (Apple)", url: "https://maps.apple.com/?daddr=" + destination },
  ];

  const categories = Array.from(new Set(bar.offres.map((o) => categorieOffre(o.categorie))));
  const mots: string[] = [];
  if (bar.etiquette) mots.push(majuscule(bar.etiquette));
  if (bar.type_bar) mots.push(majuscule(bar.type_bar));
  if (bar.ambiance) mots.push(majuscule(bar.ambiance));
  if (bar.terrasse) mots.push("Terrasse");
  // sans doublon : l'étiquette et le type disent souvent la même chose
  const tags = Array.from(new Set(mots)).filter((mot) => mot !== "Lieu");

  return (
    <div
      role="dialog"
      aria-label={"Fiche de " + bar.nom}
      className="hv-fiche absolute inset-x-0 z-[1380] mx-auto flex max-h-[68vh] max-w-2xl flex-col overflow-hidden rounded-t-3xl border-t shadow-2xl"
      style={{
        bottom: "calc(env(safe-area-inset-bottom) + 64px)",
        background: "var(--hv-fond)",
        color: "var(--hv-texte)",
        borderColor: "var(--hv-bord)",
      }}
    >
      <button
        type="button"
        onClick={onFermer}
        aria-label="Fermer la fiche"
        className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border text-base"
        style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
      >
        ✕
      </button>

      <div className="overflow-y-auto">
        {/* LA PHOTO, OU LES LOSANGES DU LIEU S'IL N'Y EN A PAS */}
        {bar.photo_url && !photoCassee ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bar.photo_url}
            alt={"Photo de " + bar.nom}
            loading="lazy"
            onError={() => setPhotoCassee(true)}
            className="h-36 w-full object-cover"
          />
        ) : (
          <div
            className="flex h-16 w-full items-center justify-center gap-2"
            style={{ background: "var(--hv-haut)" }}
            aria-hidden="true"
          >
            {categories.map((c) => (
              <Losange key={c} couleur={infosCategorie(c).couleur} taille={30} />
            ))}
          </div>
        )}

        <div className="space-y-3 p-4">
          {/* LE NOM ET L'ADRESSE */}
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl leading-tight" style={{ fontFamily: POLICE_RETRO }}>
                {bar.nom}
              </h2>
              <BoutonFavori barId={bar.id} />
            </div>
            {tags.length > 0 && (
              <p className="mt-1 text-[13px]" style={{ color: "var(--hv-texte-doux)" }}>
                {tags.join(" · ")}
              </p>
            )}
            {bar.adresse && (
              <p className="mt-0.5 text-[13px]" style={{ color: "var(--hv-texte-doux)" }}>
                {bar.adresse}
                {bar.distanceKm !== null ? " · " + distanceLisible(bar.distanceKm) : ""}
              </p>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
              {onVoirSurCarte && (
                <button type="button" onClick={onVoirSurCarte} className="py-1 text-[13px] font-medium underline">
                  Voir sur la carte
                </button>
              )}
              {/* Seulement si le gérant a rempli la case dans « Mon lieu » */}
              {bar.instagram?.startsWith("https://www.instagram.com/") && (
                <a
                  href={bar.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-medium"
                  style={{ borderColor: "var(--hv-bord)", background: "var(--hv-carte)" }}
                >
                  <IconePhoto taille={16} />
                  Instagram
                </a>
              )}
            </div>
          </div>

          {/* OUVERT / FERMÉ */}
          {statut.etat !== "inconnu" ? (
            <p className="text-[13px] font-semibold">{"● " + statut.texte}</p>
          ) : (
            bar.horaires && <p className="text-[13px]">{"Horaires : " + bar.horaires}</p>
          )}

          {/* LE MATCH */}
          {matchCeSoir && (
            <p className="text-[13px] font-semibold">
              {"⚽ Match ce soir : " + matchCeSoir.intitule + " à " + heureParis(matchCeSoir.date_heure)}
            </p>
          )}

          {/* LES OFFRES */}
          <ul className="space-y-2">
            {bar.offres.map((offre) => {
              const stock = stockLibelle(offre.quantite);
              const infos = infosCategorie(categorieOffre(offre.categorie));
              return (
                <li
                  key={String(offre.id)}
                  className="rounded-xl border p-3"
                  style={{ background: infos.fond, borderColor: "var(--hv-bord)" }}
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5">
                      <Losange couleur={infos.couleur} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-[15px] font-semibold leading-snug">{nomOffre(offre)}</p>
                      {offre.genre && (
                        <p className="text-xs" style={{ color: "var(--hv-texte-doux)" }}>{libelleGenre(offre.genre)}</p>
                      )}
                      <p>
                        <strong className="text-lg font-semibold">{formatPrix(offre.prix_reduit)}</strong>{" "}
                        <s className="text-[13px]" style={{ color: "var(--hv-texte-doux)" }}>
                          {formatPrix(offre.prix_normal)}
                        </s>
                      </p>
                      {stock && (
                        <p className={"text-xs " + (stock.urgent ? "font-semibold" : "")}>{stock.texte}</p>
                      )}
                    </div>
                    <CompteARebours fin={offre.fin} />
                  </div>
                  {PAIEMENT_EN_LIGNE && (
                    <div className="hv-acheter mt-3">
                      <AcheterAvecAge offreId={String(offre.id)} avecAlcool={boissonAvecAlcool(offre)} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {!PAIEMENT_EN_LIGNE && (
            <p className="text-[13px]" style={{ color: "var(--hv-texte-doux)" }}>
              {"Montre l'offre au lieu et paie sur place. Paiement dans l'appli bientôt disponible."}
            </p>
          )}

          {alcool && (
            <p className="text-[11px]" style={{ color: "var(--hv-texte-doux)" }}>
              {"L'abus d'alcool est dangereux pour la santé, à consommer avec modération. Vente d'alcool interdite aux mineurs."}
            </p>
          )}
        </div>
      </div>

      {/* ALLEZ, J'Y VAIS : toujours visible en bas de la fiche */}
      <div className="border-t p-3" style={{ borderColor: "var(--hv-bord)", background: "var(--hv-fond)" }}>
        {menuYAller && (
          <div className="mb-2 grid grid-cols-3 gap-2">
            {liensItineraire.map((lien) => (
              <a
                key={lien.nom}
                href={lien.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border px-2 py-2.5 text-center text-[13px] font-medium"
                style={{ borderColor: "var(--hv-bord)", background: "var(--hv-carte)" }}
              >
                {lien.nom}
              </a>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setMenuYAller(!menuYAller)}
          aria-expanded={menuYAller}
          className="w-full rounded-full px-4 py-3 text-base transition-transform active:scale-[0.98]"
          style={{ background: "var(--hv-bouton-fond)", color: "var(--hv-bouton-texte)", fontFamily: POLICE_RETRO }}
        >
          {"Allez, j'y vais"}
        </button>
      </div>
    </div>
  );
}
