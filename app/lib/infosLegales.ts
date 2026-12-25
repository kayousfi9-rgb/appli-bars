// TES INFORMATIONS LÉGALES : à remplir entre les guillemets, une seule fois.
// Elles s'affichent dans l'aide, les conditions, la confidentialité et les mentions légales.
// Attention : ces informations sont publiques. Une adresse de domiciliation évite d'afficher ton adresse personnelle.
const A_REMPLIR = {
  nom: "", // nom et statut, par exemple "Prénom Nom, entrepreneur individuel"
  siren: "", // 9 chiffres
  adresse: "", // adresse publique
  telephone: "", // téléphone public
  email: "", // e-mail de contact
  tva: "", // numéro de TVA. Laisse vide si tu n'en as pas : la ligne disparaît
  mediateur: "", // médiateur de la consommation : nom, adresse, site
  telephoneVercel: "", // à demander au support de Vercel
};

// Ne touche pas à la suite : tant qu'une case est vide, la page affiche « information à venir ».
const ouAVenir = (texte: string) => texte.trim() || "information à venir";

export const INFOS = {
  nom: ouAVenir(A_REMPLIR.nom),
  siren: ouAVenir(A_REMPLIR.siren),
  adresse: ouAVenir(A_REMPLIR.adresse),
  telephone: ouAVenir(A_REMPLIR.telephone),
  email: ouAVenir(A_REMPLIR.email),
  tva: A_REMPLIR.tva.trim(),
  mediateur: ouAVenir(A_REMPLIR.mediateur),
  telephoneVercel: ouAVenir(A_REMPLIR.telephoneVercel),
};
