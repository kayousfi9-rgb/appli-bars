"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

type Props = {

  offreId: string;

};

export default function BoutonAcheter({ offreId }: Props) {

  const [chargement, setChargement] = useState(false);

  async function acheter() {

    setChargement(true);

    // Le serveur doit savoir qui achète : on lui envoie le jeton de connexion.
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setChargement(false);
      alert("Connecte-toi ou crée un compte dans Profil pour acheter.");
      return;
    }

    const reponse = await fetch("/api/stripe/creer-paiement", {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + data.session.access_token,
      },

      body: JSON.stringify({ offreId }),

    });

    const donnees = await reponse.json();

    setChargement(false);

    if (donnees.url) {

      window.location.href = donnees.url;

    } else {

      alert(donnees.erreur || "Une erreur est survenue, réessaie.");

    }

  }

  return (

    <button onClick={acheter} disabled={chargement}>

      {chargement ? "Un instant…" : "Acheter"}

    </button>

  );

}
