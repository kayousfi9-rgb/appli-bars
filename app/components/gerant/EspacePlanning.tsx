"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import ModelesRecurrents from "./ModelesRecurrents";
import DupliquerOffres from "./DupliquerOffres";
import CadrePage from "../CadrePage";
import LiensGerant from "./LiensGerant";
import { lireLicence, type EtatLicence } from "../../lib/licence";

type Etat =
  | { statut: "chargement" }
  | { statut: "deconnecte" }
  | { statut: "sansbar" }
  | { statut: "erreur"; message: string }
  | { statut: "pret"; barId: string | number; barNom: string; licence: EtatLicence };

export default function EspacePlanning() {
  const [etat, setEtat] = useState<Etat>({ statut: "chargement" });

  useEffect(() => {
    let annule = false;
    async function charger() {
      const { data: session } = await supabase.auth.getSession();
      const utilisateur = session.session?.user;
      if (!utilisateur) {
        if (!annule) setEtat({ statut: "deconnecte" });
        return;
      }
      const { data, error } = await supabase
        .from("bars")
        .select("id, nom")
        .eq("owner_id", utilisateur.id)
        .limit(1);
      if (annule) return;
      if (error) {
        setEtat({ statut: "erreur", message: error.message });
        return;
      }
      const bar = data?.[0];
      if (!bar) {
        setEtat({ statut: "sansbar" });
        return;
      }
      const licence = await lireLicence(bar.id);
      if (!annule) setEtat({ statut: "pret", barId: bar.id, barNom: bar.nom, licence });
    }
    charger();
    return () => {
      annule = true;
    };
  }, []);

  return (
    <CadrePage titre="Planning" large>
      <LiensGerant />

      {etat.statut === "chargement" && <p className="mt-4 text-sm">Chargement…</p>}

      {etat.statut === "deconnecte" && (
        <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 p-3 text-sm">
          Tu n'es pas connecté. Va sur <Link href="/gerant" className="font-semibold underline">ton espace gérant</Link>, connecte-toi, puis reviens ici.
        </p>
      )}

      {etat.statut === "sansbar" && (
        <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 p-3 text-sm">
          Aucun établissement n'est rattaché à ton compte. Crée-le d'abord dans ton espace gérant.
        </p>
      )}

      {etat.statut === "erreur" && (
        <p className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {"Erreur : " + etat.message}
        </p>
      )}

      {etat.statut === "pret" && (
        <>
          <p className="mt-4 text-sm text-[var(--hv-texte-doux)]">{etat.barNom}</p>
          <p className="mt-1 text-sm text-[var(--hv-texte-doux)]">
            {"Pour publier une nouvelle offre tout de suite, va dans « Mes offres »."}
          </p>
          <ModelesRecurrents barId={etat.barId} licence={etat.licence} />
          <DupliquerOffres barId={etat.barId} />
        </>
      )}
    </CadrePage>
  );
}
