"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { formatPrix } from "../../lib/utils";
import type { EtatLicence } from "../../lib/licence";
import { CHAMP, erreurOffre, lireNombre } from "../../lib/styles";
import ChoixOffre, { colonnesOffre, OFFRE_VIDE, type ValeurOffre } from "./ChoixOffre";
import {
  JOURS_COURTS,
  heureCourte,
  libelleJours,
  nomModele,
  type OffreRecurrente,
} from "../../lib/recurrence";

type Props = { barId: string | number; licence: EtatLicence };



export default function ModelesRecurrents({ barId, licence }: Props) {
  const [modeles, setModeles] = useState<OffreRecurrente[]>([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [aSupprimer, setASupprimer] = useState<string | null>(null);

  // Le formulaire
  const [offre, setOffre] = useState<ValeurOffre>(OFFRE_VIDE);
  const [prixNormal, setPrixNormal] = useState("");
  const [prixReduit, setPrixReduit] = useState("");
  const [quantite, setQuantite] = useState("");
  const [jours, setJours] = useState<number[]>([]);
  const [debut, setDebut] = useState("18:00");
  const [fin, setFin] = useState("20:00");

  const recharger = useCallback(async () => {
    const { data, error } = await supabase
      .from("offres_recurrentes")
      .select("*")
      .eq("bar_id", barId)
      .order("heure_debut", { ascending: true });
    if (error) {
      setMessage({ ok: false, texte: "Impossible de lire tes offres récurrentes : " + error.message });
    } else {
      setModeles((data ?? []) as OffreRecurrente[]);
    }
    setChargement(false);
  }, [barId]);

  useEffect(() => {
    recharger();
  }, [recharger]);

  function basculerJour(j: number) {
    setJours((avant) => (avant.includes(j) ? avant.filter((x) => x !== j) : [...avant, j]));
  }

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const normal = lireNombre(prixNormal);
    const reduit = lireNombre(prixReduit);
    const qte = quantite.trim() === "" ? null : Math.floor(lireNombre(quantite));

    const erreur = erreurOffre({ nom: offre.nom, normal, reduit, quantite: qte });
    if (erreur) return setMessage({ ok: false, texte: erreur });
    if (jours.length === 0) return setMessage({ ok: false, texte: "Choisis au moins un jour." });
    if (debut === "" || fin === "" || debut === fin) return setMessage({ ok: false, texte: "Les heures de début et de fin doivent être différentes." });

    setEnvoi(true);
    const { error } = await supabase.from("offres_recurrentes").insert({
      bar_id: barId,
      ...colonnesOffre(offre),
      prix_normal: normal,
      prix_reduit: reduit,
      quantite: qte,
      jours: [...jours].sort((a, b) => a - b),
      heure_debut: debut,
      heure_fin: fin,
      actif: true,
    });
    setEnvoi(false);

    if (error) {
      setMessage({ ok: false, texte: "Enregistrement impossible : " + error.message });
      return;
    }
    setMessage({ ok: true, texte: "C'est enregistré. L'offre se créera toute seule aux jours et heures choisis." });
    setOffre({ ...offre, nom: "" });
    setPrixNormal("");
    setPrixReduit("");
    setQuantite("");
    setJours([]);
    recharger();
  }

  async function changerActif(m: OffreRecurrente) {
    setMessage(null);
    const { error } = await supabase.from("offres_recurrentes").update({ actif: !m.actif }).eq("id", m.id);
    if (error) setMessage({ ok: false, texte: "Modification impossible : " + error.message });
    recharger();
  }

  async function supprimer(id: string) {
    setMessage(null);
    const { error } = await supabase.from("offres_recurrentes").delete().eq("id", id);
    setASupprimer(null);
    if (error) setMessage({ ok: false, texte: "Suppression impossible : " + error.message });
    recharger();
  }

  return (
    <section className="mt-6">
      <h2 className="text-xl font-bold">Offres récurrentes</h2>
      <p className="mt-1 text-sm text-[var(--hv-texte-doux)]">
        Par exemple : « Pinte à 4 € tous les jeudis et vendredis de 18h à 20h ». L'offre se publie toute seule, environ 30 minutes avant l'heure de début.
      </p>

      <div className="mt-3 space-y-2">
        {chargement && <p className="text-sm">Chargement…</p>}
        {!chargement && modeles.length === 0 && (
          <p className="rounded-xl border border-[var(--hv-bord)] bg-[var(--hv-carte)] p-3 text-sm">Aucune offre récurrente pour le moment.</p>
        )}
        {modeles.map((m) => (
          <div key={m.id} className="rounded-xl border border-[var(--hv-bord)] bg-[var(--hv-carte)] p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold">{nomModele(m)}</p>
                <p className="text-sm">
                  {formatPrix(m.prix_reduit) + " au lieu de " + formatPrix(m.prix_normal)}
                  {m.quantite !== null ? " · " + m.quantite + " dispo" : ""}
                </p>
                <p className="text-sm text-[var(--hv-texte-doux)]">
                  {libelleJours(m.jours) + " · de " + heureCourte(m.heure_debut) + " à " + heureCourte(m.heure_fin)}
                </p>
              </div>
              <span
                className={"rounded-full px-2 py-0.5 text-xs font-semibold " + (m.actif ? "bg-[var(--hv-bouton-fond)] text-[var(--hv-bouton-texte)]" : "bg-gray-300 text-[var(--hv-texte-doux)]")}
              >
                {m.actif ? "Active" : "En pause"}
              </span>
            </div>
            <div className="mt-2 flex gap-2 text-sm">
              <button type="button" onClick={() => changerActif(m)} className="rounded-full border border-[var(--hv-accent)] px-3 py-1 font-semibold text-[var(--hv-accent)]">
                {m.actif ? "Mettre en pause" : "Réactiver"}
              </button>
              {aSupprimer === m.id ? (
                <>
                  <button type="button" onClick={() => supprimer(m.id)} className="rounded-full bg-[var(--hv-tomate)] px-3 py-1 font-semibold text-[var(--hv-fond)]">
                    Confirmer la suppression
                  </button>
                  <button type="button" onClick={() => setASupprimer(null)} className="rounded-full border border-[var(--hv-bord)] px-3 py-1">
                    Annuler
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setASupprimer(m.id)} className="rounded-full border border-[var(--hv-tomate)] px-3 py-1 font-semibold text-[var(--hv-tomate)]">
                  Supprimer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={ajouter} className="mt-4 space-y-3 rounded-2xl border border-[var(--hv-bord)] p-3">
        <h3 className="font-bold">Ajouter une offre récurrente</h3>

        <ChoixOffre valeur={offre} onChange={setOffre} licence={licence} />

        <div className="grid grid-cols-3 gap-2">
          <label className="block text-sm font-semibold">
            Prix normal (€)
            <input className={CHAMP + " mt-1 font-normal"} inputMode="decimal" value={prixNormal} onChange={(e) => setPrixNormal(e.target.value)} placeholder="7" />
          </label>
          <label className="block text-sm font-semibold">
            Prix réduit (€)
            <input className={CHAMP + " mt-1 font-normal"} inputMode="decimal" value={prixReduit} onChange={(e) => setPrixReduit(e.target.value)} placeholder="4" />
          </label>
          <label className="block text-sm font-semibold">
            Quantité
            <input className={CHAMP + " mt-1 font-normal"} inputMode="numeric" value={quantite} onChange={(e) => setQuantite(e.target.value)} placeholder="20" />
          </label>
        </div>

        <div>
          <p className="text-sm font-semibold">Jours</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {JOURS_COURTS.map((libelle, i) => {
              const numero = i + 1;
              const choisi = jours.includes(numero);
              return (
                <button
                  key={libelle}
                  type="button"
                  onClick={() => basculerJour(numero)}
                  aria-pressed={choisi}
                  className={"w-12 rounded-full border py-2 text-sm font-semibold " + (choisi ? "border-[var(--hv-accent)] bg-[var(--hv-bouton-fond)] text-[var(--hv-bouton-texte)]" : "border-[var(--hv-bord)] bg-[var(--hv-carte)]")}
                >
                  {libelle}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-sm font-semibold">
            De
            <input type="time" className={CHAMP + " mt-1 font-normal"} value={debut} onChange={(e) => setDebut(e.target.value)} />
          </label>
          <label className="block text-sm font-semibold">
            À
            <input type="time" className={CHAMP + " mt-1 font-normal"} value={fin} onChange={(e) => setFin(e.target.value)} />
          </label>
        </div>

        <button type="submit" disabled={envoi} className="w-full rounded-full bg-[var(--hv-bouton-fond)] px-4 py-3 text-base font-bold text-[var(--hv-bouton-texte)] disabled:opacity-60">
          {envoi ? "Enregistrement…" : "Enregistrer l'offre récurrente"}
        </button>

        {message && (
          <p className={"rounded-lg p-2 text-sm " + (message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700")}>{message.texte}</p>
        )}
      </form>
    </section>
  );
}
