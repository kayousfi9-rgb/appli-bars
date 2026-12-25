"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { lireMode, type Mode } from "../lib/mode";

// Donne le mode en cours (visiteur, client, gérant ou équipe) et se met à jour
// tout seul à chaque connexion ou déconnexion.
export function useMode(): Mode {
  const [mode, setMode] = useState<Mode>({ type: "chargement" });

  useEffect(() => {
    let actif = true;
    const lire = () => {
      lireMode()
        .then((m) => {
          if (actif) setMode(m);
        })
        .catch(() => {
          // Pas de réseau : on garde l'affichage précédent
        });
    };
    lire();
    const { data: abonnement } = supabase.auth.onAuthStateChange((evenement) => {
      // Le simple renouvellement du badge de connexion ne change pas le mode
      if (evenement !== "TOKEN_REFRESHED") setTimeout(lire, 0);
    });
    // Le lieu vient d'être créé : on relit
    window.addEventListener("happyvo-mode", lire);
    return () => {
      actif = false;
      abonnement.subscription.unsubscribe();
      window.removeEventListener("happyvo-mode", lire);
    };
  }, []);

  return mode;
}
