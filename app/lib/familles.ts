// 1) LES FAMILLES DE LIEUX : utilisées par le gérant pour ranger son établissement.
// Les mots à gauche (manger_boire, etc.) sont aussi dans la base : ne les change pas.

export type Famille = "manger_boire" | "sport_bienetre" | "sorties";

export type InfosFamille = {
  id: Famille;
  libelle: string; // ex : « Manger & boire »
  emoji: string;
  couleur: string; // la couleur de la famille
};

// Pour changer un nom ou une couleur : c'est ici, à un seul endroit
export const FAMILLES: InfosFamille[] = [
  { id: "manger_boire", libelle: "Manger & boire", emoji: "🍽️", couleur: "#B9472C" },
  { id: "sport_bienetre", libelle: "Sport & bien-être", emoji: "💪", couleur: "#3B7324" },
  { id: "sorties", libelle: "Sorties", emoji: "🎯", couleur: "#1D5C94" },
];

export function infosFamille(valeur: string | null | undefined): InfosFamille {
  return FAMILLES.find((f) => f.id === valeur) ?? FAMILLES[0];
}

// Les trois types d'offre
export type TypeOffre = "boisson" | "plat" | "activite";

// Une offre « plat » ou « activité » a son nom dans nom_plat ; une boisson dans produit
export function aUnNomLibre(categorie: string | null | undefined): boolean {
  return categorie === "plat" || categorie === "activite";
}

// Cette offre est-elle une boisson alcoolisée ? (tout sauf « sans alcool »)
export function boissonAvecAlcool(offre: { categorie: string | null; type_boisson: string | null }): boolean {
  if (offre.categorie === "plat" || offre.categorie === "activite") return false;
  return (offre.type_boisson ?? "").trim().toLowerCase() !== "sans alcool";
}

// 2) LES CATÉGORIES VUES PAR LE CLIENT : ce sont les filtres de la page de garde.
// Elles dépendent de l'offre, pas du lieu : un bar peut proposer un verre ET un plat.
export type Categorie = "plat" | "verre" | "loisirs";

export type InfosCategorie = {
  id: Categorie;
  libelle: string;
  couleur: string; // la couleur du losange (réglée dans Explorateur.tsx, en clair et en sombre)
  fond: string; // le fond de la carte de l'offre
};

export const CATEGORIES: InfosCategorie[] = [
  { id: "plat", libelle: "Un plat", couleur: "var(--hv-plat)", fond: "var(--hv-carte)" },
  { id: "verre", libelle: "Un verre", couleur: "var(--hv-verre)", fond: "var(--hv-carte-verte)" },
  { id: "loisirs", libelle: "Sport & loisirs", couleur: "var(--hv-loisirs)", fond: "var(--hv-carte)" },
];

export function infosCategorie(id: Categorie): InfosCategorie {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

// Dans quelle catégorie ranger une offre ?
export function categorieOffre(typeOffre: string | null | undefined): Categorie {
  if (typeOffre === "plat") return "plat";
  if (typeOffre === "activite") return "loisirs";
  return "verre";
}
