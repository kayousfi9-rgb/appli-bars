"use client";

import { useCallback, useEffect, useState } from "react";
import { jetonSession } from "../../lib/equipe";
import { PAIEMENT_EN_LIGNE } from "../../lib/reglages";
import { supabase } from "../../lib/supabase";
import { BOUTON, ENCADRE, styleMessage, TEXTE_DOUX } from "../../lib/styles";

// Envoie l'e-mail du gérant directement à Stripe et reçoit un « jeton » valable 10 minutes.
// Stripe l'impose aux plateformes françaises pour créer le compte d'un lieu.
async function creerJetonCompte(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) throw new Error("Ton compte n'a pas d'adresse e-mail. Reconnecte-toi.");
  const reponse = await fetch("https://api.stripe.com/v2/core/account_tokens", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""),
      "Content-Type": "application/json",
      "Stripe-Version": "2026-11-18.endive",
    },
    body: JSON.stringify({ contact_email: data.user.email }),
  });
  const jeton = (await reponse.json()) as { id?: string; error?: { message?: string } };
  if (!jeton.id) throw new Error("Stripe a répondu : " + (jeton.error?.message ?? "erreur inconnue"));
  return jeton.id;
}

type Props = { onStatut: (relie: boolean) => void };

// « Relier mon compte bancaire » : caché tant que PAIEMENT_EN_LIGNE est sur false (lib/reglages.ts).
export default function CompteStripe({ onStatut }: Props) {
  const [relie, setRelie] = useState<boolean | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Demande au serveur où en est l'inscription chez Stripe
  const appeler = useCallback(async (adresse: string, corps: { jetonCompte?: string } = {}) => {
    const jeton = await jetonSession();
    const reponse = await fetch(adresse, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (jeton ?? "") },
      body: JSON.stringify(corps),
    });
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
      const r = await appeler("/api/stripe/creer-compte-connect", { jetonCompte: await creerJetonCompte() });
      if (r.url) {
        window.location.href = r.url;
        return;
      }
      setErreur(r.erreur ?? "Stripe n'a pas répondu. Réessaie.");
    } catch (e) {
      const connu = e instanceof Error && !(e instanceof TypeError); // TypeError = pas de réseau
      setErreur(connu ? e.message : "Problème de connexion. Réessaie dans un instant.");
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
