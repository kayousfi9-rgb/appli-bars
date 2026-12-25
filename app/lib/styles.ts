// Les styles qui reviennent partout dans les formulaires et les encadrés.
// Les couleurs (var(--hv-…)) sont réglées dans couleurs.ts.
export const CHAMP =
  "w-full rounded-lg border border-[var(--hv-bord)] bg-[var(--hv-fond)] px-3 py-2 text-base text-[var(--hv-texte)]";
export const ENCADRE = "rounded-2xl border border-[var(--hv-bord)] bg-[var(--hv-carte)] p-4";
export const BOUTON =
  "w-full rounded-full bg-[var(--hv-bouton-fond)] px-4 py-3 text-base font-semibold text-[var(--hv-bouton-texte)] disabled:opacity-60";
export const BOUTON_LEGER =
  "rounded-full border border-[var(--hv-accent)] px-3 py-1.5 text-sm font-semibold text-[var(--hv-accent)] disabled:opacity-60";
export const TEXTE_DOUX = "text-sm text-[var(--hv-texte-doux)]";

// Le bouton d'un choix : plein s'il est choisi, vide sinon
export function styleChoix(choisi: boolean): string {
  return (
    "rounded-xl border px-3 py-2 text-sm font-semibold " +
    (choisi
      ? "border-[var(--hv-bouton-fond)] bg-[var(--hv-bouton-fond)] text-[var(--hv-bouton-texte)]"
      : "border-[var(--hv-bord)] bg-[var(--hv-fond)]")
  );
}

export function styleMessage(ok: boolean): string {
  return "rounded-lg p-2.5 text-sm " + (ok ? "bg-green-50 text-green-900" : "bg-red-50 text-red-800");
}

// « 4,50 » ou « 4.5 » devient 4.5. Renvoie NaN si ce n'est pas un nombre.
export function lireNombre(texte: string): number {
  if (texte.trim() === "") return NaN;
  return Number(texte.replace(",", ".").trim());
}

// Un moment devient le texte attendu par un champ date et heure (heure du téléphone)
export function versChampLocal(ms: number): string {
  const d = new Date(ms);
  const deux = (n: number) => String(n).padStart(2, "0");
  return (
    d.getFullYear() + "-" + deux(d.getMonth() + 1) + "-" + deux(d.getDate()) +
    "T" + deux(d.getHours()) + ":" + deux(d.getMinutes())
  );
}

export const PRIX_MINIMUM = 1; // en euros : Stripe refuse les paiements trop petits
export const QUANTITE_MAXIMUM = 200; // contre les fautes de frappe
export const DUREE_MINIMUM = 15; // minutes
export const DUREE_MAXIMUM = 720; // minutes, soit 12 heures

// Les contrôles communs à toutes les offres. Renvoie le message d'erreur, ou null si tout va bien.
export function erreurOffre(o: { nom: string; normal: number; reduit: number; quantite: number | null }): string | null {
  if (o.nom.trim() === "") return "Donne un nom à ton offre.";
  if (!(o.normal > 0) || !(o.reduit > 0)) return "Les deux prix doivent être des nombres positifs.";
  if (o.reduit < PRIX_MINIMUM) return "Le prix réduit doit être d'au moins " + PRIX_MINIMUM + " €.";
  if (o.reduit >= o.normal) return "Le prix réduit doit être plus petit que le prix normal.";
  if (o.quantite !== null && !(o.quantite >= 1 && o.quantite <= QUANTITE_MAXIMUM)) {
    return "La quantité doit être entre 1 et " + QUANTITE_MAXIMUM + ". Laisse vide si elle n'est pas limitée.";
  }
  return null;
}
