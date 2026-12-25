// Petits outils d'affichage de la page de garde.

export function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// « à 6 min à pied » si c'est proche, « à 3,2 km » si c'est loin.
// La distance est mesurée à vol d'oiseau : on ajoute 30 % pour les détours, à 4,8 km/h.
export function distanceLisible(km: number | null): string | null {
  if (km === null) return null;
  const minutes = Math.max(1, Math.round(((km * 1.3) / 4.8) * 60));
  if (minutes <= 40) return "à " + minutes + " min à pied";
  return "à " + km.toFixed(1).replace(".", ",") + " km";
}

export function lienItineraire(latitude: number, longitude: number): string {
  return "https://www.google.com/maps/dir/?api=1&destination=" + latitude + "," + longitude;
}
