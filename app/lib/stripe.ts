import Stripe from "stripe";

// On ne précise pas de version de l'API : la bibliothèque installée utilise la sienne.
// Ainsi, une mise à jour de Stripe ne casse plus la construction du site.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "cle_absente");

// L'adresse du site, sans barre à la fin (utile si la variable en contient une par erreur)
export const ADRESSE_SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

// Vrai si ce compte n'existe pas (ou plus) avec les clés actuelles : par exemple un compte
// créé avec d'autres clés. Une simple panne de réseau ne compte pas.
export function compteIntrouvable(erreur: unknown): boolean {
  return (
    erreur instanceof Stripe.errors.StripeError &&
    (erreur.code === "account_invalid" || erreur.code === "resource_missing")
  );
}

// Un lieu peut vendre quand son inscription est finie, qu'il peut encaisser,
// et que Stripe a le droit de lui verser sa part (« transfers »).
export function comptePret(compte: Stripe.Account): boolean {
  return Boolean(compte.details_submitted && compte.charges_enabled && compte.capabilities?.transfers === "active");
}

// La commission de Happyvo : 5 % du prix payé, en centimes
export function commissionCentimes(prixCentimes: number): number {
  return Math.round(prixCentimes * 0.05);
}
