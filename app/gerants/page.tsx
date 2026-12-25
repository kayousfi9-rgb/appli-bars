import type { Metadata } from "next";
import PageVitrine, { type SectionVitrine } from "../components/PageVitrine";
import { PAIEMENT_EN_LIGNE } from "../lib/reglages";
import { EMAIL_CONTACT, LIEN_INSCRIPTION_GERANT } from "../lib/presentation";

export const metadata: Metadata = {
  title: "Happyvo pour les établissements : remplis ton lieu aux heures creuses",
  description:
    "Publie des offres à durée limitée et attire de nouveaux clients. Bars, restaurants, lieux de sport et de loisirs.",
  openGraph: {
    title: "Happyvo pour les établissements",
    description: "Publie une offre en une minute, remplis ton lieu aux heures creuses.",
    type: "website",
    locale: "fr_FR",
  },
};

// Les textes de la page. Relis-les : ils décrivent ce que fait l'appli aujourd'hui.
const SECTIONS: SectionVitrine[] = [
  {
    titre: "Ce que Happyvo t'apporte",
    points: [
      "De nouveaux clients, qui viennent à toi au bon moment : tu choisis l'heure, la durée et la quantité de chaque offre.",
      "Aucun abonnement.",
      ...(PAIEMENT_EN_LIGNE
        ? [
            "Une commission de 5 % sur les ventes réalisées dans l'appli.",
            "Des clients qui viennent avec un QR code : tu le scannes, la commande est validée.",
          ]
        : ["Pour le moment, le client paie chez toi, comme d'habitude. Le paiement dans l'appli arrive bientôt."]),
    ],
  },
  {
    titre: "Pour tous les types de lieux",
    paragraphes: [
      "Bar, restaurant, café, boulangerie, salle de sport, padel, escape game, laser game, bowling, théâtre... Tu peux proposer une boisson, un plat ou une activité.",
    ],
  },
  {
    titre: "Comment démarrer",
    points: [
      "Crée ton compte établissement.",
      "Renseigne ton lieu : photo, horaires, Instagram si tu veux.",
      ...(PAIEMENT_EN_LIGNE ? ["Relie ton compte bancaire chez Stripe pour être payé."] : []),
      "Si tu vends de l'alcool : déclare ta licence. Nous la vérifions avant d'autoriser les offres de boissons alcoolisées.",
      "Publie ta première offre : elle apparaît sur la carte.",
    ],
  },
  {
    titre: "Pratique au quotidien",
    points: [
      "Offres récurrentes : programme une offre chaque semaine, une seule fois.",
      "Un compte à rebours sur chaque offre : elle disparaît toute seule quand c'est fini.",
      ...(PAIEMENT_EN_LIGNE
        ? [
            "Comptes serveurs : ton équipe scanne les QR codes avec son propre accès, sans voir tes statistiques ni ta banque.",
            "Alerte à chaque nouvelle commande, avec un bip sur l'écran du comptoir.",
            "Un problème avec un client ? Tu traites le signalement et tu rembourses en un clic.",
          ]
        : []),
    ],
  },
  {
    titre: "Une question ?",
    paragraphes: ["Écris-nous : " + EMAIL_CONTACT + ". Nous répondons vite et nous t'aidons à publier ta première offre."],
  },
];

export default function PageGerants() {
  return (
    <PageVitrine
      titre="Remplis ton lieu aux heures creuses"
      accroche="Publie des offres à durée limitée et laisse les clients venir à toi."
      boutons={[
        { texte: "Créer mon compte établissement", lien: LIEN_INSCRIPTION_GERANT, principal: true },
        { texte: "Nous écrire", lien: "mailto:" + EMAIL_CONTACT },
      ]}
      sections={SECTIONS}
    />
  );
}
