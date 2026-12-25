import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { signalerProbleme } from "../../../lib/alertes";
import { commissionCentimes, comptePret, stripe } from "../../../lib/stripe";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

// Stripe appelle cette adresse quand un paiement est réussi. C'est le SEUL endroit qui crée une commande.
// Deux secrets possibles : celui de « Votre compte » et celui des « Comptes connectés ».
function lireEvenement(corps: string, signature: string): Stripe.Event | null {
  const secrets = [process.env.STRIPE_WEBHOOK_SECRET, process.env.STRIPE_WEBHOOK_SECRET_CONNECT];
  for (const secret of secrets) {
    if (!secret) continue;
    try {
      return stripe.webhooks.constructEvent(corps, signature, secret);
    } catch {
      // Mauvais secret : on essaie l'autre
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  const corps = await request.text(); // le texte brut, sinon la signature ne correspond plus
  const evenement = lireEvenement(corps, request.headers.get("stripe-signature") ?? "");
  if (!evenement) return NextResponse.json({ erreur: "Signature invalide" }, { status: 400 });

  // Un lieu a terminé son inscription chez Stripe
  if (evenement.type === "account.updated") {
    const compte = evenement.data.object as Stripe.Account;
    await supabaseAdmin
      .from("bars")
      .update({ stripe_onboarding_complete: comptePret(compte) })
      .eq("stripe_account_id", compte.id);
    return NextResponse.json({ recu: true });
  }

  // Le deuxième message sert aux moyens de paiement confirmés après coup (virement, prélèvement…)
  if (evenement.type !== "checkout.session.completed" && evenement.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ recu: true });
  }

  const session = evenement.data.object as Stripe.Checkout.Session;
  const { offre_id, client_id, bar_id } = session.metadata ?? {};
  if (session.payment_status !== "paid" || !offre_id || !client_id || !bar_id) {
    return NextResponse.json({ recu: true });
  }

  const centimes = session.amount_total ?? 0;
  const paiement = typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);

  // La base crée la commande et retire 1 au stock en une seule fois.
  // Si Stripe envoie deux fois le même message, la deuxième fois ne fait rien.
  const { data, error } = await supabaseAdmin.rpc("creer_commande_payee", {
    p_offre: offre_id,
    p_client: client_id,
    p_bar: bar_id,
    p_prix: centimes / 100,
    p_commission: commissionCentimes(centimes) / 100,
    p_session: session.id,
    p_paiement: paiement,
    p_jeton: randomUUID(),
  });

  if (error) {
    await signalerProbleme("Paiement reçu mais commande non créée", { session: session.id, message: error.message });
    // Réponse 500 : Stripe réessaiera tout seul un peu plus tard
    return NextResponse.json({ erreur: error.message }, { status: 500 });
  }
  if (data === "stock_depasse") {
    await signalerProbleme("Deux clients ont payé la dernière place", { session: session.id, offre: offre_id });
  }
  return NextResponse.json({ recu: true, resultat: data });
}
