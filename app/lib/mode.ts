import { supabase } from "./supabase";
import { chargerMonEtablissement } from "./equipe";

// Avec quel type de compte est-on connecté ?
export type Mode =
  | { type: "chargement" }
  | { type: "visiteur" }
  | { type: "client" }
  | { type: "gerant"; lieu: string | null } // lieu = null : compte gérant, mais lieu pas encore créé
  | { type: "equipe"; lieu: string };

export async function lireMode(): Promise<Mode> {
  const { data } = await supabase.auth.getSession();
  const utilisateur = data.session?.user;
  if (!utilisateur) return { type: "visiteur" };

  const lieu = await chargerMonEtablissement();
  if (lieu?.role === "gerant") return { type: "gerant", lieu: lieu.nom };
  if (lieu?.role === "serveur") return { type: "equipe", lieu: lieu.nom };

  // Un compte créé depuis l'espace gérant, qui n'a pas encore enregistré son lieu
  if (utilisateur.user_metadata?.type_compte === "gerant") return { type: "gerant", lieu: null };
  return { type: "client" };
}
