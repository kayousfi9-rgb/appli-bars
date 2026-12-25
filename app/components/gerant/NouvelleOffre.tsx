"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
import type { EtatLicence } from "../../lib/licence";
import {
  BOUTON,
  CHAMP,
  DUREE_MAXIMUM,
  DUREE_MINIMUM,
  ENCADRE,
  erreurOffre,
  lireNombre,
  styleChoix,
  styleMessage,
  versChampLocal,
} from "../../lib/styles";
import ChoixOffre, { colonnesOffre, OFFRE_VIDE, type ValeurOffre } from "./ChoixOffre";

type Props = { barId: string | number; licence: EtatLicence; onPubliee: () => void };

const DUREES = [
  { minutes: "30", texte: "30 min" },
  { minutes: "60", texte: "1 h" },
  { minutes: "120", texte: "2 h" },
  { minutes: "180", texte: "3 h" },
];

export default function NouvelleOffre({ barId, licence, onPubliee }: Props) {
  const [offre, setOffre] = useState<ValeurOffre>(OFFRE_VIDE);
  const [prixNormal, setPrixNormal] = useState("");
  const [prixReduit, setPrixReduit] = useState("");
  const [quantite, setQuantite] = useState("10");
  const [plusTard, setPlusTard] = useState(false);
  const [debut, setDebut] = useState("");
  const [duree, setDuree] = useState("120");
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);

  async function publier(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    const normal = lireNombre(prixNormal);
    const reduit = lireNombre(prixReduit);
    const qte = quantite.trim() === "" ? null : Math.floor(lireNombre(quantite));
    const minutes = Math.floor(lireNombre(duree));
    // « Maintenant » : on recule d'une minute, pour que l'offre soit visible tout de suite
    const debutMs = plusTard ? new Date(debut).getTime() : Date.now() - 60 * 1000;
    const finMs = (plusTard ? debutMs : Date.now()) + minutes * 60 * 1000;

    const erreur = erreurOffre({ nom: offre.nom, normal, reduit, quantite: qte });
    if (erreur) return setMessage({ ok: false, texte: erreur });
    if (Number.isNaN(debutMs)) return setMessage({ ok: false, texte: "Choisis une date et une heure de début." });
    if (plusTard && debutMs < Date.now()) {
      return setMessage({ ok: false, texte: "Ce début est déjà passé. Choisis « Maintenant » ou une heure à venir." });
    }
    if (!(minutes >= DUREE_MINIMUM && minutes <= DUREE_MAXIMUM)) {
      return setMessage({ ok: false, texte: "La durée doit être entre 15 minutes et 12 heures." });
    }

    setEnvoi(true);
    const { error } = await supabase.from("offres").insert({
      bar_id: barId,
      ...colonnesOffre(offre),
      prix_normal: normal,
      prix_reduit: reduit,
      quantite: qte,
      debut: new Date(debutMs).toISOString(),
      fin: new Date(finMs).toISOString(),
    });
    setEnvoi(false);

    if (error) return setMessage({ ok: false, texte: "Publication impossible : " + error.message.replace("un même bar", "un même lieu") });
    setMessage({
      ok: true,
      texte: plusTard
        ? "C'est programmé. L'offre est annoncée dans « Ça arrive bientôt » dans les 12 heures avant son début."
        : "C'est en ligne ! Les clients la voient dans la minute.",
    });
    setOffre({ ...offre, nom: "" });
    setPrixNormal("");
    setPrixReduit("");
    onPubliee();
  }

  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">Publier une offre</h2>
      <form onSubmit={publier} className={ENCADRE + " space-y-4"}>
        <ChoixOffre valeur={offre} onChange={setOffre} licence={licence} />

        <div className="grid grid-cols-3 gap-2">
          <label className="block text-sm font-semibold">
            Prix normal
            <input className={CHAMP + " mt-1.5 font-normal"} inputMode="decimal" value={prixNormal} onChange={(e) => setPrixNormal(e.target.value)} placeholder="7 €" />
          </label>
          <label className="block text-sm font-semibold">
            Prix réduit
            <input className={CHAMP + " mt-1.5 font-normal"} inputMode="decimal" value={prixReduit} onChange={(e) => setPrixReduit(e.target.value)} placeholder="4 €" />
          </label>
          <label className="block text-sm font-semibold">
            Quantité
            <input className={CHAMP + " mt-1.5 font-normal"} inputMode="numeric" value={quantite} onChange={(e) => setQuantite(e.target.value)} placeholder="Illimitée" />
          </label>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">Ça commence</legend>
          <div className="mt-1.5 flex gap-2">
            <button type="button" aria-pressed={!plusTard} onClick={() => setPlusTard(false)} className={styleChoix(!plusTard)}>
              Maintenant
            </button>
            <button
              type="button"
              aria-pressed={plusTard}
              onClick={() => {
                setPlusTard(true);
                setDebut(versChampLocal(Date.now() + 60 * 60 * 1000));
              }}
              className={styleChoix(plusTard)}
            >
              Plus tard
            </button>
          </div>
          {plusTard && (
            <input
              type="datetime-local"
              aria-label="Date et heure de début"
              className={CHAMP + " mt-2"}
              value={debut}
              onChange={(e) => setDebut(e.target.value)}
            />
          )}
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold">Pendant</legend>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {DUREES.map((d) => (
              <button key={d.minutes} type="button" aria-pressed={duree === d.minutes} onClick={() => setDuree(d.minutes)} className={styleChoix(duree === d.minutes)}>
                {d.texte}
              </button>
            ))}
            <label className="flex items-center gap-2 text-sm">
              ou
              <input
                className={CHAMP + " !w-20"}
                inputMode="numeric"
                aria-label="Durée en minutes"
                value={duree}
                onChange={(e) => setDuree(e.target.value)}
              />
              min
            </label>
          </div>
        </fieldset>

        <button type="submit" disabled={envoi} className={BOUTON}>
          {envoi ? "Publication…" : "Publier l'offre"}
        </button>
        {message && <p role="status" className={styleMessage(message.ok)}>{message.texte}</p>}
      </form>
    </section>
  );
}
