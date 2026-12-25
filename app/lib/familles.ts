// 1) LES FAMILLES DE LIEUX : utilisées par le gérant pour ranger son établissement.
// Les mots à gauche (manger_boire, etc.) sont aussi dans la base : ne les change pas.

export type Famille = "manger_boire" | "sport_bienetre" | "sorties";

export type InfosFamille = {
  id: Famille;
  libelle: string; // ex : « Manger & boire »
  couleur: string; // la couleur de la famille
};

// Pour changer un nom ou une couleur : c'est ici, à un seul endroit
export const FAMILLES: InfosFamille[] = [
  { id: "manger_boire", libelle: "Manger & boire", couleur: "#B9472C" },
  { id: "sport_bienetre", libelle: "Sport & bien-être", couleur: "#3B7324" },
  { id: "sorties", libelle: "Sorties", couleur: "#1D5C94" },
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

// 3) LES GENRES D'ACTIVITÉ : la précision que le gérant choisit pour une offre « Sport & loisirs ».
// Tu peux changer un libellé. Les mots de gauche (id) sont dans la base : ne les change pas.
export const GENRES = [
  { id: "sport", libelle: "Sport", exemple: "Terrain de padel, 1 h" },
  { id: "jeux", libelle: "Jeux", exemple: "Partie de laser game, 1 h" },
  { id: "bien_etre", libelle: "Bien-être", exemple: "Massage du dos, 30 min" },
  { id: "atelier", libelle: "Atelier", exemple: "Cours de poterie, 2 h" },
  { id: "spectacle", libelle: "Spectacle", exemple: "Place pour le stand-up de 20 h" },
  { id: "autre", libelle: "Autre", exemple: "Entrée pour la visite de 18 h" },
] as const;

export type Genre = (typeof GENRES)[number]["id"];

// Une ancienne offre sans genre est rangée dans « Autre »
export function genreOffre(valeur: string | null | undefined): Genre {
  return GENRES.find((g) => g.id === valeur)?.id ?? "autre";
}

export function libelleGenre(valeur: string | null | undefined): string {
  return GENRES.find((g) => g.id === valeur)?.libelle ?? "Autre";
}

// Les types de boisson. « sans alcool » est le seul autorisé sans licence.
export const TYPES_BOISSON = ["bière", "vin", "cocktail", "sans alcool"];

// Le type d'offre enregistré dans la base pour chaque catégorie vue à l'écran
export const TYPE_PAR_CATEGORIE: Record<Categorie, TypeOffre> = {
  plat: "plat",
  verre: "boisson",
  loisirs: "activite",
};
