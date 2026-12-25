import { NextRequest, NextResponse } from "next/server";
import { signalerProbleme } from "../../../lib/alertes";
import { barDuGerant, utilisateurDepuisRequete } from "../../../lib/authRoutes";
import { ADRESSE_SITE, compteIntrouvable, stripe } from "../../../lib/stripe";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

// « Relier mon compte bancaire » : crée le compte Stripe du lieu (une seule fois),
// puis renvoie l'adresse du formulaire Stripe à remplir.
// Stripe demande l'e-mail du gérant sous forme de « jeton », créé dans son navigateur (voir CompteStripe.tsx).
export async function POST(request: NextRequest) {
  const utilisateur = await utilisateurDepuisRequete(request);
  if (!utilisateur) return NextResponse.json({ erreur: "Tu n'es plus connecté." }, { status: 401 });
  // Le lieu vient du compte connecté, jamais du navigateur
  const lieu = await barDuGerant(utilisateur.id);
  if (!lieu) return NextResponse.json({ erreur: "Aucun lieu n'est rattaché à ce compte." }, { status: 403 });

  const { jetonCompte } = (await request.json().catch(() => ({}))) as { jetonCompte?: string };

  try {
    const { data: bar, error } = await supabaseAdmin
      .from("bars")
      .select("stripe_account_id")
      .eq("id", lieu.id)
      .single();
    if (error) throw new Error("Lecture du lieu : " + error.message);

    let compte = bar.stripe_account_id as string | null;
    if (compte) {
      // Compte créé avec d'autres clés, supprimé ou fictif : on en refait un neuf
      try {
        await stripe.accounts.retrieve(compte);
      } catch (erreur) {
        if (!compteIntrouvable(erreur)) throw erreur;
        compte = null;
      }
    }
    if (!compte) {
      if (typeof jetonCompte !== "string" || !jetonCompte) {
        return NextResponse.json({ erreur: "Recharge la page, puis réessaie." }, { status: 400 });
      }
      // Le lieu a son propre compte Stripe complet : il encaisse (merchant) et reçoit sa part (recipient)
      const nouveau = await stripe.v2.core.accounts.create({
        account_token: jetonCompte,
        dashboard: "full",
        identity: { country: "FR" },
        configuration: {
          merchant: { capabilities: { card_payments: { requested: true } } },
          recipient: { capabilities: { stripe_balance: { stripe_transfers: { requested: true } } } },
        },
        defaults: { currency: "eur", responsibilities: { fees_collector: "stripe", losses_collector: "stripe" } },
        metadata: { bar_id: lieu.id },
      });
      compte = nouveau.id;
      const { error: erreurMaj } = await supabaseAdmin
        .from("bars")
        .update({ stripe_account_id: compte, stripe_onboarding_complete: false })
        .eq("id", lieu.id);
      if (erreurMaj) throw new Error("Enregistrement du compte : " + erreurMaj.message);
    }

    const lien = await stripe.v2.core.accountLinks.create({
      account: compte,
      use_case: {
        type: "account_onboarding",
        account_onboarding: { refresh_url: ADRESSE_SITE + "/gerant", return_url: ADRESSE_SITE + "/gerant" },
      },
    });
    return NextResponse.json({ url: lien.url });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "erreur inconnue";
    console.error("Stripe, relier un compte :", message);
    await signalerProbleme("Stripe : relier un compte impossible", { lieu: lieu.id, message });
    return NextResponse.json({ erreur: "Stripe a répondu : " + message }, { status: 502 });
  }
}
