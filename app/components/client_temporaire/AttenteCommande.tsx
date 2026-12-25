"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "../../lib/supabase";

// Après le paiement : on attend que la commande arrive (1 à 5 secondes en général),
// puis on ouvre directement la page avec le QR code.
export default function AttenteCommande() {
  const router = useRouter();
  const session = useSearchParams().get("session");
  const [long, setLong] = useState(false);

  useEffect(() => {
    if (!session) return; // page ouverte sans passer par Stripe
    let essais = 0;
    const minuteur = setInterval(async () => {
      essais += 1;
      if (essais === 15) setLong(true);
      if (essais > 60) return clearInterval(minuteur);
      const { data } = await supabase.from("commandes").select("id").eq("stripe_session_id", session).limit(1);
      if (data && data.length > 0) {
        clearInterval(minuteur);
        router.replace("/compte/commandes");
      }
    }, 1000);
    return () => clearInterval(minuteur);
  }, [router, session]);

  if (!session) {
    return (
      <p className="text-base">
        {"Aucun paiement à afficher ici. Tes achats sont dans "}
        <a href="/compte/commandes" className="font-semibold underline">Mes commandes</a>.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p role="status" className="text-base">
        {long
          ? "Ton paiement est bien passé, mais ton QR code met plus de temps que prévu. Il apparaîtra dans Mes commandes. S'il n'y est pas dans 5 minutes, écris-nous."
          : "Ton paiement est passé. On prépare ton QR code…"}
      </p>
      <a
        href="/compte/commandes"
        className="block rounded-full bg-[var(--hv-bouton-fond)] px-4 py-3 text-center font-semibold text-[var(--hv-bouton-texte)]"
      >
        Voir mes commandes
      </a>
    </div>
  );
}
