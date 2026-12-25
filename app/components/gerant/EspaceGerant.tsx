"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import type { BarGerant } from "../../lib/types";
import { chargerMonEtablissement } from "../../lib/equipe";
import { BOUTON, ENCADRE, TEXTE_DOUX } from "../../lib/styles";
import Connexion from "./Connexion";
import CreerBar from "./CreerBar";
import TableauDeBord from "./TableauDeBord";

export default function EspaceGerant() {
  const [utilisateur, setUtilisateur] = useState<User | null>(null);
  const [pret, setPret] = useState(false);
  // undefined : pas encore lu ; null : aucun lieu sur ce compte
  const [bar, setBar] = useState<BarGerant | null | undefined>(undefined);
  // Un compte serveur ou client n'a rien à créer ici : on le lui dit, au lieu d'afficher le formulaire
  const [autreCompte, setAutreCompte] = useState<"serveur" | "client" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  // 1) Qui est connecté ?
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUtilisateur(data.session?.user ?? null);
      setPret(true);
    });
    const { data: abonnement } = supabase.auth.onAuthStateChange((_evenement, session) => {
      setUtilisateur(session?.user ?? null);
    });
    return () => abonnement.subscription.unsubscribe();
  }, []);

  // 2) A-t-il déjà un lieu ?
  const idUtilisateur = utilisateur?.id ?? null;
  useEffect(() => {
    let annule = false;
    (async () => {
      setBar(undefined);
      setErreur(null);
      setAutreCompte(null);
      if (!idUtilisateur) return;
      const { data, error } = await supabase
        .from("bars")
        .select("id, nom, adresse, verifie")
        .eq("owner_id", idUtilisateur)
        .limit(1);
      if (annule) return;
      if (error) return setErreur(error.message);
      if (!data?.[0]) {
        const etablissement = await chargerMonEtablissement();
        const { data: fiche } = await supabase.from("clients").select("id").eq("id", idUtilisateur).limit(1);
        if (annule) return;
        setAutreCompte(etablissement?.role === "serveur" ? "serveur" : fiche?.[0] ? "client" : null);
      }
      setBar((data?.[0] as BarGerant) ?? null);
    })();
    return () => {
      annule = true;
    };
  }, [idUtilisateur]);

  function lieuCree(nouveau: BarGerant) {
    setBar(nouveau);
    window.dispatchEvent(new Event("happyvo-mode")); // le bandeau affiche le nom du lieu
  }

  if (!pret) return <p className={TEXTE_DOUX}>Chargement…</p>;
  if (!utilisateur) return <Connexion />;

  return (
    <div className="space-y-8">
      {erreur && <p className="text-sm">{"Impossible de lire ton lieu : " + erreur}</p>}
      {bar === undefined && !erreur && <p className={TEXTE_DOUX}>Chargement de ton lieu…</p>}
      {bar === null && !autreCompte && <CreerBar utilisateur={utilisateur} onCree={lieuCree} />}
      {bar === null && autreCompte === "serveur" && (
        <div className={ENCADRE + " space-y-3"}>
          <p>Tu es connecté avec un compte serveur. Tout se passe dans Comptoir et scan.</p>
          <a href="/equipe" className={BOUTON + " block text-center"}>Ouvrir Comptoir et scan</a>
        </div>
      )}
      {bar === null && autreCompte === "client" && (
        <div className={ENCADRE + " space-y-3"}>
          <p>Tu es connecté avec un compte client. Pour inscrire ton lieu, crée un compte gérant avec une autre adresse e-mail.</p>
          <button type="button" onClick={() => supabase.auth.signOut()} className={BOUTON}>
            Me déconnecter et créer mon compte gérant
          </button>
        </div>
      )}
      {bar && <TableauDeBord bar={bar} />}

      <div className="flex items-center justify-between gap-3 border-t border-[var(--hv-bord)] pt-4 text-sm">
        <span className="min-w-0 truncate">{"Connecté : " + utilisateur.email}</span>
        <button type="button" onClick={() => supabase.auth.signOut()} className="shrink-0 underline">
          Me déconnecter
        </button>
      </div>
    </div>
  );
}
