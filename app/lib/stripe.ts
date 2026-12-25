import Stripe from "stripe";

// On ne précise pas de version de l'API : la bibliothèque installée utilise la sienne.
// Ainsi, une mise à jour de Stripe ne casse plus la construction du site.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "cle_absente");

// L'adresse du site, sans barre à la fin (utile si la variable en contient une par erreur)
export const ADRESSE_SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

// La commission de Happyvo : 5 % du prix payé, en centimes
export function commissionCentimes(prixCentimes: number): number {
  return Math.round(prixCentimes * 0.05);
}
