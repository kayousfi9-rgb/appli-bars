"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
import { BOUTON_LEGER, CHAMP, ENCADRE, styleMessage } from "../../lib/styles";
import { dateHeureParis } from "../../lib/utils";

type Match = { id: string | number; intitule: string; date_heure: string };

export default function MatchsGerant({ barId }: { barId: string | number }) {
  const [matchs, setMatchs] = useState<Match[]>([]);
  const [intitule, setIntitule] = useState("");
  const [dateHeure, setDateHeure] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);

  const charger = useCallback(async () => {
    const { data } = await supabase
      .from("matchs")
      .select("id, intitule, date_heure")
      .eq("bar_id", barId)
      .gt("date_heure", new Date().toISOString())
      .order("date_heure");
    setMatchs((data as Match[]) ?? []);
  }, [barId]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function ajouter(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!intitule.trim() || !dateHeure) return setMessage({ ok: false, texte: "Indique le match et l'heure." });
    const { error } = await supabase
      .from("matchs")
      .insert({ bar_id: barId, intitule: intitule.trim(), date_heure: new Date(dateHeure).toISOString() });
    if (error) return setMessage({ ok: false, texte: error.message });
    setIntitule("");
    setDateHeure("");
    setMessage({ ok: true, texte: "Match ajouté." });
    charger();
  }

  async function supprimer(id: string | number) {
    setMessage(null);
    const { data, error } = await supabase.from("matchs").delete().eq("id", id).select("id");
    if (error || !data || data.length === 0) {
      return setMessage({ ok: false, texte: error?.message ?? "Suppression refusée." });
    }
    charger();
  }

  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">Mes matchs diffusés</h2>
      {matchs.length > 0 && (
        <ul className="mb-2 space-y-2">
          {matchs.map((m) => (
            <li key={m.id} className={ENCADRE + " flex items-center justify-between gap-2 !p-3 text-sm"}>
              <span>{"⚽ " + m.intitule + " · " + dateHeureParis(m.date_heure)}</span>
              <button type="button" onClick={() => supprimer(m.id)} className="shrink-0 text-sm text-[var(--hv-tomate)] underline">
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={ajouter} className={ENCADRE + " space-y-3"}>
        <label className="block text-sm font-semibold">
          Match
          <input className={CHAMP + " mt-1.5 font-normal"} placeholder="PSG – OM" value={intitule} onChange={(e) => setIntitule(e.target.value)} />
        </label>
        <label className="block text-sm font-semibold">
          Coup d'envoi
          <input type="datetime-local" className={CHAMP + " mt-1.5 font-normal"} value={dateHeure} onChange={(e) => setDateHeure(e.target.value)} />
        </label>
        <button type="submit" className={BOUTON_LEGER}>Ajouter le match</button>
        {message && <p role="status" className={styleMessage(message.ok)}>{message.texte}</p>}
      </form>
    </section>
  );
}
