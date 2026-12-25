import { NextRequest, NextResponse } from "next/server";
import { signalerProbleme } from "../../../lib/alertes";
import { utilisateurDepuisRequete } from "../../../lib/authRoutes";
import { aUnNomLibre, boissonAvecAlcool } from "../../../lib/familles";
import { adresseAppelant, limiteAtteinte, reponseTropDeDemandes } from "../../../lib/limiteur";
import { ADRESSE_SITE, commissionCentimes, stripe } from "../../../lib/stripe";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

function refus(erreur: string, status = 400) {
  return NextResponse.json({ erreur }, { status });
}

// Ouvre la page de paiement Stripe pour UNE offre.
// Le navigateur n'envoie que l'identifiant de l'offre : le prix est toujours relu dans la base.
export async function POST(request: NextRequest) {
  if (await limiteAtteinte("payer:ip:" + adresseAppelant(request), 60, 60)) return reponseTropDeDemandes();

  const utilisateur = await utilisateurDepuisRequete(request);
  if (!utilisateur) return refus("Connecte-toi dans Profil pour acheter.", 401);

  const { offreId } = (await request.json().catch(() => ({}))) as { offreId?: string };
  if (!offreId) return refus("Offre manquante.");

  // 1) Il faut une fiche client (elle garantit aussi les 18 ans)
  const { data: client } = await supabaseAdmin.from("clients").select("id").eq("id", utilisateur.id).maybeSingle();
  if (!client) return refus("Il faut un compte client pour acheter. Va dans Profil.", 403);

  // 2) L'offre et le lieu, relus dans la base
  const { data: offre, error } = await supabaseAdmin
    .from("offres")
    .select(
      "id, produit, nom_plat, categorie, type_boisson, prix_reduit, quantite, debut, fin, bars(id, nom, verifie, stripe_account_id, stripe_onboarding_complete)"
    )
    .eq("id", offreId)
    .maybeSingle();
  if (error || !offre) return refus("Offre introuvable.", 404);
  const bar = Array.isArray(offre.bars) ? offre.bars[0] : offre.bars;

  if (!bar?.verifie) return refus("Ce lieu n'est pas disponible.");
  if (!bar.stripe_account_id || !bar.stripe_onboarding_complete) {
    return refus("Ce lieu ne peut pas encore encaisser de paiement.");
  }
  const maintenant = Date.now();
  if (new Date(offre.debut).getTime() > maintenant) return refus("Cette offre n'a pas encore commencé.");
  if (new Date(offre.fin).getTime() <= maintenant) return refus("Trop tard, cette offre est terminée.");
  if (offre.quantite !== null && offre.quantite <= 0) return refus("Trop tard, tout est parti !");

  // 3) Alcool : la case « J'ai 18 ans ou plus » doit avoir été cochée
  if (boissonAvecAlcool(offre)) {
    const { data: majeur } = await supabaseAdmin.rpc("a_confirme_majorite", { p_utilisateur: utilisateur.id });
    if (majeur !== true) return refus("Confirme d'abord que tu as 18 ans ou plus, puis réessaie.", 403);
  }

  // 4) La page de paiement. Elle se ferme au plus tôt 30 minutes après (minimum imposé par Stripe).
  const prix = Math.round(Number(offre.prix_reduit) * 100);
  const nom = (aUnNomLibre(offre.categorie) && offre.nom_plat ? offre.nom_plat : offre.produit) || "Offre";
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: { currency: "eur", product_data: { name: nom + " · " + bar.nom }, unit_amount: prix },
          quantity: 1,
        },
      ],
      payment_intent_data: {
        application_fee_amount: commissionCentimes(prix),
        transfer_data: { destination: bar.stripe_account_id },
      },
      metadata: { offre_id: String(offre.id), client_id: utilisateur.id, bar_id: String(bar.id) },
      expires_at: Math.floor(maintenant / 1000) + 31 * 60,
      success_url: ADRESSE_SITE + "/paiement-succes?session={CHECKOUT_SESSION_ID}",
      cancel_url: ADRESSE_SITE + "/paiement-annule",
    });
    return NextResponse.json({ url: session.url });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : "erreur inconnue";
    console.error("Stripe, créer un paiement :", message);
    await signalerProbleme("Stripe : création du paiement impossible", { offre: String(offre.id), message });
    return refus("Le paiement n'a pas pu s'ouvrir. Réessaie dans un instant.", 502);
  }
}
