// Lit ce que le gérant a tapé : « @lezinc », « lezinc » ou l'adresse complète de la page.
// Renvoie l'adresse propre, null si la case est vide, undefined si ce n'est pas un compte Instagram.
export function lireInstagram(texte: string): string | null | undefined {
  const t = texte.trim();
  if (t === "") return null;
  const nom = t
    .replace(/^(https?:\/\/)?(www\.|m\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(nom)) return undefined;
  return "https://www.instagram.com/" + nom + "/";
}
