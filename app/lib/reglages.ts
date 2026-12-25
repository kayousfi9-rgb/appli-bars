// LES RÉGLAGES DE HAPPYVO : tout ce que tu peux changer facilement, à un seul endroit.

// La touche festive en haut des pages.
// Écris un seul de ces mots entre les guillemets : confettis, fanions, guinguette ou aucun.
export type Decor = "confettis" | "fanions" | "guinguette" | "aucun";
export const DECOR = "confettis" as Decor;

// Le paiement dans l'appli.
// true : le client achète et paie en ligne, avec Stripe (fonctionnement normal). false : le bouton Acheter est caché.
export const PAIEMENT_EN_LIGNE = true as boolean;

// Le compte à rebours « plus que 11:42 » apparaît quand il reste moins de ce nombre de minutes.
export const MINUTES_COMPTE_A_REBOURS = 60;

// Les crans du curseur de prix, en euros.
export const CRANS_PRIX = [1, 2, 5, 10, 20, 50, 100, 200, 500];

// « Ça arrive bientôt » : jusqu'à combien d'heures à l'avance on annonce une offre.
export const HEURES_A_VENIR = 12;

// La police rétro des titres, du compte à rebours et du bouton principal.
export const POLICE_RETRO = "var(--font-righteous), var(--font-jost), sans-serif";
