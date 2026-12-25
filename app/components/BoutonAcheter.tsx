"use client";

import { useState } from "react";
import { jetonSession } from "../lib/equipe";
import { lireMode } from "../lib/mode";

type Props = { offreId: string };

// Ouvre la page de paiement Stripe. Aucun prix ne part du navigateur.
export default function BoutonAcheter({ offreId }: Props) {
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function acheter() {
    if (chargement) return; // évite le double clic
    setChargement(true);
    setMessage(null);
    try {
      const mode = await lireMode();
      if (mode.type === "gerant" || mode.type === "equipe") {
        setMessage("Tu es en mode gérant. Pour acheter, connecte-toi avec un compte client.");
        setChargement(false);
        return;
      }
      const jeton = await jetonSession();
      if (!jeton) {
        setMessage("Connecte-toi dans Profil pour acheter.");
        setChargement(false);
        return;
      }
      const reponse = await fetch("/api/stripe/creer-paiement", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + jeton },
        body: JSON.stringify({ offreId }),
      });
      const donnees = (await reponse.json()) as { url?: string; erreur?: string };
      if (donnees.url) {
        window.location.href = donnees.url; // le bouton reste grisé pendant le changement de page
        return;
      }
      setMessage(donnees.erreur ?? "Une erreur est survenue, réessaie.");
    } catch {
      setMessage("Problème de connexion. Réessaie dans un instant.");
    }
    setChargement(false);
  }

  return (
    <>
      <button type="button" onClick={acheter} disabled={chargement}>
        {chargement ? "Un instant…" : "Acheter"}
      </button>
      {message && <p role="alert" className="mt-2 text-sm font-semibold">{message}</p>}
    </>
  );
}
