"use client";

import { useCallback, useEffect, useState } from "react";
import type { BarGerant } from "../../lib/types";
import { LIBELLES_LICENCE, lireLicence, type EtatLicence } from "../../lib/licence";
import { PAIEMENT_EN_LIGNE } from "../../lib/reglages";
import { ENCADRE, TEXTE_DOUX } from "../../lib/styles";
import CompteStripe from "./CompteStripe";
import LiensGerant from "./LiensGerant";
import MatchsGerant from "./MatchsGerant";
import NouvelleOffre from "./NouvelleOffre";
import OffresEnCours from "./OffresEnCours";

// L'accueil du gérant : ses offres, le formulaire pour publier, ses matchs.
export default function TableauDeBord({ bar }: { bar: BarGerant }) {
  const [licence, setLicence] = useState<EtatLicence | null>(null);
  const [relie, setRelie] = useState(!PAIEMENT_EN_LIGNE);
  // Quand on publie, on change ce numéro pour que la liste se relise
  const [version, setVersion] = useState(0);
  const surStatut = useCallback((valeur: boolean) => setRelie(valeur), []);

  useEffect(() => {
    lireLicence(bar.id).then(setLicence);
  }, [bar.id]);

  return (
    <div className="space-y-6">
      <LiensGerant />

      <div>
        <p className="font-semibold">{bar.nom}</p>
        <p className={TEXTE_DOUX}>{bar.adresse}</p>
        {licence && (
          <a
            href="/gerant/etablissement#licence"
            className="mt-1.5 inline-block rounded-full border border-[var(--hv-bord)] bg-[var(--hv-carte)] px-3 py-1 text-xs font-semibold"
          >
            {LIBELLES_LICENCE[licence]}
          </a>
        )}
      </div>

      {!bar.verifie ? (
        <div className={ENCADRE}>
          <h2 className="font-semibold">Ton lieu est en cours de vérification</h2>
          <p className={TEXTE_DOUX + " mt-2"}>
            {"Nous contrôlons ton SIRET, et ta licence si tu vends de l'alcool. Dès que c'est validé, tu pourras publier ici."}
          </p>
          <p className={TEXTE_DOUX + " mt-2"}>
            {"En attendant, complète ta fiche : une photo et tes horaires donnent envie de venir."}
          </p>
          <a href="/gerant/etablissement" className="mt-3 inline-block text-sm font-semibold underline">
            Compléter Mon lieu
          </a>
        </div>
      ) : (
        <>
          <CompteStripe onStatut={surStatut} />
          <OffresEnCours key={version} barId={bar.id} />
          {relie && licence && (
            <NouvelleOffre barId={bar.id} licence={licence} onPubliee={() => setVersion((v) => v + 1)} />
          )}
          <MatchsGerant barId={bar.id} />
        </>
      )}
    </div>
  );
}
