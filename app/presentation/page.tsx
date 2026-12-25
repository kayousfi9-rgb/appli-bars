import type { Metadata } from "next";
import { PAIEMENT_EN_LIGNE } from "../lib/reglages";
import PageVitrine, { type SectionVitrine } from "../components/PageVitrine";

export const metadata: Metadata = {
  title: "Happyvo : les bonnes affaires autour de toi, en direct",
  description:
    "Découvre les offres du moment près de toi : boissons, plats, sport, bien-être et sorties à prix réduit. Choisis, vas-y, profite.",
  openGraph: {
    title: "Happyvo : les bonnes affaires autour de toi, en direct",
    description: "Offres à durée limitée dans les bars, restaurants et lieux de loisirs près de chez toi.",
    type: "website",
    locale: "fr_FR",
  },
};

// Les textes de la page. Tu peux les modifier librement, entre les guillemets,
// sans toucher au reste.
const SECTIONS: SectionVitrine[] = [
  {
    titre: "Comment ça marche",
    points: [
      "Ouvre l'appli : « En ce moment » te montre les offres en cours, près de toi.",
      "Choisis une offre et lance l'itinéraire avant la fin du compte à rebours.",
      PAIEMENT_EN_LIGNE
        ? "Paie dans l'appli et montre ton QR code au comptoir."
        : "Montre l'offre au lieu et paie sur place. Le paiement dans l'appli arrive bientôt.",
    ],
  },
  {
    titre: "Pour tous tes moments",
    paragraphes: ["Happyvo ne s'arrête pas aux bars. Il y a trois catégories, trois couleurs sur la carte."],
    points: [
      "Un plat : restaurants, brasseries, boulangeries, food trucks.",
      "Un verre : bars, cafés, avec ou sans alcool.",
      "Sport & loisirs : padel, laser game, escape game, bien-être, spectacle.",
    ],
  },
  {
    titre: "Pensé pour la vraie vie",
    points: [
      "Des offres limitées dans le temps : tu vois combien de temps il reste et combien de places sont disponibles.",
      "La partie « Ça arrive bientôt » annonce les offres des 12 prochaines heures.",
      "Des favoris et des notifications pour ne pas rater les offres de tes lieux préférés.",
    ],
  },
  {
    titre: "Installe Happyvo sur ton téléphone",
    paragraphes: [
      "Pas besoin de passer par une boutique d'applications. Sur Android, ouvre Happyvo dans Chrome et choisis « Installer l'application » dans le menu. Sur iPhone, ouvre Happyvo dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».",
    ],
  },
  {
    titre: "Tu tiens un bar, un restaurant, un lieu de loisirs ?",
    paragraphes: [
      "Remplis ton lieu aux heures creuses et fais connaître tes offres du moment. Tu publies une offre en une minute, tu fixes la quantité et la durée.",
    ],
  },
  {
    titre: "Bon à savoir",
    paragraphes: [
      "Tu peux regarder les offres sans compte. Pour acheter, il en faut un, et il faut avoir 18 ans. L'abus d'alcool est dangereux pour la santé, à consommer avec modération.",
    ],
  },
];

export default function PagePresentation() {
  return (
    <PageVitrine
      titre="Les bonnes affaires autour de toi, en direct"
      accroche="Des offres à durée limitée dans les bars, restaurants et lieux de loisirs près de chez toi."
      boutons={[
        { texte: "Ouvrir l'appli", lien: "/", principal: true },
        { texte: "Je suis un établissement", lien: "/gerants" },
      ]}
      sections={SECTIONS}
    />
  );
}
