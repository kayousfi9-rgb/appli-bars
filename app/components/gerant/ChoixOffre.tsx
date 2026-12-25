"use client";

import Losange from "../Losange";
import { CATEGORIES, GENRES, TYPES_BOISSON, TYPE_PAR_CATEGORIE, type Categorie, type Genre } from "../../lib/familles";
import { majuscule } from "../../lib/affichage";
import type { EtatLicence } from "../../lib/licence";
import { CHAMP, styleChoix, TEXTE_DOUX } from "../../lib/styles";

// Ce que le gérant choisit en premier : la catégorie, puis une précision, puis le nom de l'offre.
export type ValeurOffre = { categorie: Categorie; boisson: string; genre: Genre; nom: string };

export const OFFRE_VIDE: ValeurOffre = { categorie: "plat", boisson: "sans alcool", genre: "sport", nom: "" };

// Les colonnes de la base qui correspondent à ce choix
export function colonnesOffre(v: ValeurOffre) {
  const nom = v.nom.trim();
  return {
    categorie: TYPE_PAR_CATEGORIE[v.categorie],
    produit: nom,
    nom_plat: v.categorie === "verre" ? null : nom,
    type_boisson: v.categorie === "verre" ? v.boisson : null,
    genre: v.categorie === "loisirs" ? v.genre : null,
  };
}

const EXEMPLES_BOISSON: Record<string, string> = {
  bière: "Pinte de blonde",
  vin: "Verre de côtes-du-rhône",
  cocktail: "Spritz maison",
  "sans alcool": "Limonade maison",
};

function exemple(v: ValeurOffre): string {
  if (v.categorie === "plat") return "Burger maison";
  if (v.categorie === "verre") return EXEMPLES_BOISSON[v.boisson] ?? "Limonade maison";
  return GENRES.find((g) => g.id === v.genre)?.exemple ?? "";
}

type Props = { valeur: ValeurOffre; onChange: (valeur: ValeurOffre) => void; licence: EtatLicence };

export default function ChoixOffre({ valeur, onChange, licence }: Props) {
  // Sans licence vérifiée, les boissons alcoolisées ne sont même pas proposées
  const boissons = licence === "avec" ? TYPES_BOISSON : ["sans alcool"];

  return (
    <>
      <fieldset>
        <legend className="text-sm font-semibold">Tu proposes quoi ?</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={valeur.categorie === c.id}
              onClick={() => onChange({ ...valeur, categorie: c.id })}
              className={styleChoix(valeur.categorie === c.id) + " flex flex-col items-center gap-1"}
            >
              <Losange couleur={valeur.categorie === c.id ? "currentColor" : c.couleur} taille={18} />
              {c.libelle}
            </button>
          ))}
        </div>
      </fieldset>

      {valeur.categorie === "verre" && (
        <fieldset>
          <legend className="text-sm font-semibold">Quel verre ?</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {boissons.map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={valeur.boisson === b}
                onClick={() => onChange({ ...valeur, boisson: b })}
                className={styleChoix(valeur.boisson === b)}
              >
                {majuscule(b)}
              </button>
            ))}
          </div>
          {licence === "attente" && (
            <p className={TEXTE_DOUX + " mt-1.5"}>
              {"Ta licence est en cours de vérification. En attendant, tu peux publier des boissons sans alcool."}
            </p>
          )}
          {licence === "sans" && (
            <p className={TEXTE_DOUX + " mt-1.5"}>
              {"Pour vendre de l'alcool, déclare ta licence dans "}
              <a href="/gerant/etablissement#licence" className="font-semibold underline">Mon lieu</a>.
            </p>
          )}
        </fieldset>
      )}

      {valeur.categorie === "loisirs" && (
        <fieldset>
          <legend className="text-sm font-semibold">Quel loisir ?</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={valeur.genre === g.id}
                onClick={() => onChange({ ...valeur, genre: g.id })}
                className={styleChoix(valeur.genre === g.id)}
              >
                {g.libelle}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <label className="block text-sm font-semibold">
        Ton offre
        <input
          className={CHAMP + " mt-1.5 font-normal"}
          maxLength={60}
          value={valeur.nom}
          onChange={(e) => onChange({ ...valeur, nom: e.target.value })}
          placeholder={"Exemple : " + exemple(valeur)}
        />
      </label>
    </>
  );
}
