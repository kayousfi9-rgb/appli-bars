import { NextRequest, NextResponse } from "next/server";
import { signalerProbleme } from "../../../lib/alertes";
import { barDuGerant, utilisateurDepuisRequete } from "../../../lib/authRoutes";
import { ADRESSE_SITE, stripe } from "../../../lib/stripe";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

// « Relier mon compte bancaire » : crée le compte Stripe du lieu (une seule fois),
// puis renvoie l'adresse du formulaire Stripe à remplir.
export async function POST(request: NextRequest) {
  const utilisateur = await utilisateurDepuisRequete(request);
  if (!utilisateur) return NextResponse.json({ erreur: "Tu n'es plus connecté." }, { status: 401 });
  // Le lieu vient du compte connecté, jamais du navigateur
  const lieu = await barDuGerant(utilisateur.id);
  if (!lieu) return NextResponse.json({ erreur: "Aucun lieu n'est rattaché à ce compte." }, { status: 403 });

  try {
    const { data: bar, error } = await supabaseAdmin
      .from("bars")
      .select("stripe_account_id")
      .eq("id", lieu.id)
      .single();
    if (error) throw new Error("Lecture du lieu : " + error.message);

    let compte = bar.stripe_account_id as string | null;
    if (!compte || !compte.startsWith("acct_") || compte.startsWith("acct_test_fictif")) {
      const nouveau = await stripe.accounts.create(
        { type: "standard", country: "FR", metadata: { bar_id: lieu.id } },
        { idempotencyKey: "compte-lieu-" + lieu.id }
      );
      compte = nouveau.id;
      const { error: erreurMaj } = await supabaseAdmin
        .from("bars")
        .update({ stripe_account_id: compte, stripe_onboarding_complete: false })
        .eq("id", lieu.id);
      if (erreurMaj) throw new Error("Enregistrement du compte : " + erreurMaj.message);
    }

    const lien = await stripe.accountLinks.create({
      account: compte,
      refresh_url: ADRESSE_SITE + "/gerant",
      return_url: ADRESSE_SITE + "/gerant",
      type: "account_onboarding",
    });
    return NextResponse.json({ url: lien.url });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "erreur inconnue";
    console.error("Stripe, relier un compte :", message);
    await signalerProbleme("Stripe : relier un compte impossible", { lieu: lieu.id, message });
    return NextResponse.json({ erreur: "Stripe a répondu : " + message }, { status: 502 });
  }
}
