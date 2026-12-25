import { supabase } from "./supabase";

// Les deux types de gérants : avec licence d'alcool vérifiée, ou sans.
// « attente » : la licence est envoyée mais pas encore vérifiée. Le gérant est traité comme « sans ».
export type EtatLicence = "avec" | "attente" | "sans";

export async function lireLicence(barId: string | number): Promise<EtatLicence> {
  const { data } = await supabase
    .from("bars")
    .select("licence_alcool_type, licence_alcool_verifiee")
    .eq("id", barId)
    .limit(1);
  const ligne = data?.[0];
  if (ligne?.licence_alcool_verifiee) return "avec";
  return ligne?.licence_alcool_type ? "attente" : "sans";
}

export const LIBELLES_LICENCE: Record<EtatLicence, string> = {
  avec: "Avec licence d'alcool",
  attente: "Licence en cours de vérification",
  sans: "Sans licence d'alcool",
};

export const LICENCES = [
  { id: "licence_3", texte: "Licence III (bière, vin, cidre…)" },
  { id: "licence_4", texte: "Licence IV (tous les alcools)" },
  { id: "petite_licence_restaurant", texte: "Petite licence restaurant" },
  { id: "licence_restaurant", texte: "Licence restaurant" },
  { id: "licence_emporter", texte: "Licence à emporter" },
];
