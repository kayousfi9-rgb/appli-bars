import { NextRequest, NextResponse } from "next/server";
import { barDuGerant, utilisateurDepuisRequete } from "../../../lib/authRoutes";
import { compteIntrouvable, comptePret, stripe } from "../../../lib/stripe";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

// Demande directement à Stripe si le compte du lieu est prêt à encaisser, et met la base à jour.
// L'espace gérant l'appelle à chaque ouverture : pas besoin d'attendre un message de Stripe.
export async function POST(request: NextRequest) {
  const utilisateur = await utilisateurDepuisRequete(request);
  if (!utilisateur) return NextResponse.json({ erreur: "Tu n'es plus connecté." }, { status: 401 });
  const lieu = await barDuGerant(utilisateur.id);
  if (!lieu) return NextResponse.json({ relie: false });

  const { data: bar } = await supabaseAdmin
    .from("bars")
    .select("stripe_account_id, stripe_onboarding_complete")
    .eq("id", lieu.id)
    .single();
  const compte = bar?.stripe_account_id as string | null | undefined;
  if (!compte) return NextResponse.json({ relie: false });

  try {
    const infos = await stripe.accounts.retrieve(compte);
    const relie = comptePret(infos);
    if (relie !== bar?.stripe_onboarding_complete) {
      await supabaseAdmin.from("bars").update({ stripe_onboarding_complete: relie }).eq("id", lieu.id);
    }
    return NextResponse.json({ relie });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "erreur inconnue";
    console.error("Stripe, état du compte :", message);
    // Un compte créé avec d'autres clés (test ou réel) n'existe pas ici : on ferme la vente
    // et on propose de relier à nouveau
    if (compteIntrouvable(erreur)) {
      await supabaseAdmin.from("bars").update({ stripe_onboarding_complete: false }).eq("id", lieu.id);
      return NextResponse.json({ relie: false });
    }
    return NextResponse.json({ relie: false, erreur: "Stripe a répondu : " + message });
  }
}
