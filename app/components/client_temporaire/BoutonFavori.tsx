"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { IconeCoeur } from "../Icones";

export default function BoutonFavori({ barId }: { barId: string | number }) {
  const [clientId, setClientId] = useState<string | null>(null);
  const [favori, setFavori] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    (async () => {
      const { data } = await supabase.auth.getSession();
      const id = data.session?.user.id ?? null;
      if (annule) return;
      setClientId(id);
      if (!id) return;
      const { data: trouve } = await supabase
        .from("favoris")
        .select("bar_id")
        .eq("client_id", id)
        .eq("bar_id", barId)
        .limit(1);
      if (!annule) setFavori((trouve?.length ?? 0) > 0);
    })();
    return () => {
      annule = true;
    };
  }, [barId]);

  async function basculer() {
    setMessage(null);
    if (!clientId) {
      setMessage("Connecte-toi dans Profil pour garder tes favoris.");
      return;
    }
    const { error } = favori
      ? await supabase.from("favoris").delete().eq("client_id", clientId).eq("bar_id", barId)
      : await supabase.from("favoris").insert({ client_id: clientId, bar_id: barId });
    if (error) {
      setMessage(favori ? "Impossible de le retirer. Réessaie." : "Les favoris sont réservés aux comptes clients.");
      return;
    }
    setFavori(!favori);
  }

  return (
    <span className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        onClick={basculer}
        aria-pressed={favori}
        aria-label={favori ? "Retirer des favoris" : "Ajouter aux favoris"}
        className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform active:scale-90"
        style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)", color: "var(--hv-tomate)" }}
      >
        <IconeCoeur taille={20} plein={favori} />
      </button>
      {message && (
        <span role="status" className="max-w-[150px] text-right text-xs" style={{ color: "var(--hv-texte-doux)" }}>
          {message}
        </span>
      )}
    </span>
  );
}
