"use client";

import { useCallback, useEffect, useState } from "react";
import { jetonSession } from "../../lib/equipe";
import { PAIEMENT_EN_LIGNE } from "../../lib/reglages";
import { BOUTON, ENCADRE, styleMessage, TEXTE_DOUX } from "../../lib/styles";

type Props = { onStatut: (relie: boolean) => void };

// « Relier mon compte bancaire » : caché tant que PAIEMENT_EN_LIGNE est sur false (lib/reglages.ts).
export default function CompteStripe({ onStatut }: Props) {
  const [relie, setRelie] = useState<boolean | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Demande au serveur où en est l'inscription chez Stripe
  const appeler = useCallback(async (adresse: string) => {
    const jeton = await jetonSession();
    const reponse = await fetch(adresse, { method: "POST", headers: { Authorization: "Bearer " + (jeton ?? "") } });
    return (await reponse.json()) as { relie?: boolean; url?: string; erreur?: string };
  }, []);

  useEffect(() => {
    if (!PAIEMENT_EN_LIGNE) return;
    let actif = true;
    appeler("/api/stripe/statut-compte")
      .then((r) => {
        if (!actif) return;
        setRelie(r.relie === true);
        onStatut(r.relie === true);
        if (r.erreur) setErreur(r.erreur);
      })
      .catch(() => {
        if (actif) setErreur("Impossible de joindre Stripe. Recharge la page.");
      });
    return () => {
      actif = false;
    };
  }, [appeler, onStatut]);

  async function relier() {
    setErreur(null);
    setEnvoi(true);
    try {
      const r = await appeler("/api/stripe/creer-compte-connect");
      if (r.url) {
        window.location.href = r.url;
        return;
      }
      setErreur(r.erreur ?? "Stripe n'a pas répondu. Réessaie.");
    } catch {
      setErreur("Problème de connexion. Réessaie dans un instant.");
    }
    setEnvoi(false);
  }

  if (!PAIEMENT_EN_LIGNE) return null;
  if (relie) return <p className={TEXTE_DOUX}>✓ Compte bancaire relié : tu peux vendre dans l'appli.</p>;

  return (
    <section className={ENCADRE + " space-y-3"}>
      <h2 className="text-lg font-semibold">Être payé dans l'appli</h2>
      <p className={TEXTE_DOUX}>
        {relie === null && !erreur
          ? "Vérification de ton compte…"
          : "Relie ton compte bancaire chez Stripe pour vendre tes offres. Tes informations sont saisies chez Stripe, Happyvo ne les voit pas."}
      </p>
      {relie === false && (
        <button type="button" onClick={relier} disabled={envoi} className={BOUTON}>
          {envoi ? "Ouverture de Stripe…" : "Relier mon compte bancaire"}
        </button>
      )}
      {erreur && <p className={styleMessage(false)}>{erreur}</p>}
    </section>
  );
}
