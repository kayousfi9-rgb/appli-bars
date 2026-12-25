// LES TEXTES « AIDE ET LÉGAL » (version 1.1). Une seule source pour toutes les pages.
// Les informations personnelles (nom, SIREN, e-mail…) viennent de infosLegales.ts : ne les écris pas ici.
import { INFOS as I } from "./infosLegales";
import { PAIEMENT_EN_LIGNE } from "./reglages";

export type Bloc = string | { liste: string[] } | { etapes: string[] } | { tableau: string[][] };
export type SectionTexte = { titre: string; blocs: Bloc[] };

export const AIDE: SectionTexte[] = [
  {
    titre: "Comment ça marche ?",
    blocs: [
      {
        etapes: [
          "Ouvre « En ce moment », la Carte ou la Liste pour voir les offres autour de toi.",
          "Touche un lieu pour voir l'offre, le prix, le temps restant et l'adresse.",
          "Lance l'itinéraire et vas-y avant la fin de l'offre.",
          PAIEMENT_EN_LIGNE
            ? "Achète l'offre dans l'appli, puis montre ton QR code au lieu."
            : "Sur place, montre l'offre et paie directement au lieu.",
        ],
      },
    ],
  },
  {
    titre: "Est-ce que je peux payer dans l'appli ?",
    blocs: [
      PAIEMENT_EN_LIGNE
        ? "Oui, par carte. Après le paiement, ton QR code apparaît dans Profil, puis Commandes. Présente-le au lieu avant l'heure limite."
        : "Pas encore. Pour le moment, tu paies sur place. Quand le paiement en ligne ouvrira, tu recevras un QR code à présenter au lieu.",
    ],
  },
  {
    titre: "Dois-je créer un compte ?",
    blocs: [
      "Tu peux regarder toutes les offres sans compte. Il en faut un pour acheter, garder des favoris et recevoir des alertes. Il est réservé aux personnes de 18 ans et plus.",
    ],
  },
  {
    titre: "Le lieu refuse l'offre ou il est fermé, que faire ?",
    blocs: [
      `Écris-nous à ${I.email} avec le nom du lieu, le jour et l'heure. Nous vérifions auprès de l'établissement et nous pouvons retirer l'offre.`,
    ],
  },
  {
    titre: "Je ne reçois pas les alertes",
    blocs: [
      "Vérifie qu'elles sont activées dans ton Profil et autorisées dans les réglages de ton téléphone. Sur iPhone, l'appli doit être ajoutée à l'écran d'accueil.",
    ],
  },
  {
    titre: "Comment supprimer mon compte ?",
    blocs: [
      "Va dans Profil, puis « Mes données ». Tu peux y télécharger tes données ou supprimer ton compte.",
    ],
  },
  {
    titre: "Nous écrire",
    blocs: [
      `E-mail : ${I.email}. Téléphone : ${I.telephone}. Cette adresse sert aussi à signaler un contenu illicite ou trompeur : indique le lieu, l'offre et la raison.`,
    ],
  },
];

export const CONDITIONS: SectionTexte[] = [
  {
    titre: "Qui sommes-nous ?",
    blocs: [
      `Happyvo est une application éditée par ${I.nom}, SIREN ${I.siren}, ${I.adresse}. Elle permet de découvrir des offres à durée limitée publiées par des établissements : bars, restaurants, lieux de sport, de bien-être et d'activités.`,
      "Happyvo met en relation les clients et les établissements. Happyvo ne vend pas les produits et les prestations : ils sont vendus et fournis par l'établissement indiqué sur chaque offre.",
    ],
  },
  {
    titre: "Qui peut publier une offre ?",
    blocs: [
      "Seuls des professionnels peuvent publier. Chaque établissement est vérifié à la main avant d'apparaître dans l'appli. S'il propose de l'alcool, sa licence est contrôlée avant sa première offre alcoolisée.",
    ],
  },
  {
    titre: "Comment les offres sont-elles classées ?",
    blocs: [
      "Les offres s'affichent selon l'heure, la distance si tu actives « Autour de moi », et les filtres que tu choisis. Aucun établissement ne peut payer pour apparaître plus haut. Une offre disparaît quand elle se termine, quand le stock est épuisé, ou quand elle est retirée par l'établissement ou par Happyvo.",
    ],
  },
  {
    titre: "Ton compte",
    blocs: [
      "La création d'un compte est gratuite et réservée aux personnes d'au moins 18 ans. Les informations que tu donnes doivent être exactes. Garde ton mot de passe pour toi et préviens-nous si tu penses que quelqu'un utilise ton compte.",
      "Tu peux supprimer ton compte à tout moment dans « Mes données ». Si une commande payée attend encore d'être récupérée, la suppression devient possible une fois cette commande récupérée ou expirée.",
    ],
  },
  {
    titre: "Ce qui est interdit",
    blocs: [
      {
        liste: [
          "Utiliser une fausse identité ou un compte qui n'est pas le tien.",
          "Publier ou transmettre une information fausse, illicite ou insultante.",
          "Perturber l'appli, contourner ses protections ou en extraire les données en masse.",
          "Revendre ou copier un QR code.",
        ],
      },
      "En cas de manquement, nous pouvons limiter, suspendre ou fermer un compte. Nous t'expliquons la raison par e-mail et tu peux contester la décision en répondant à ce message.",
    ],
  },
  {
    titre: "Alcool",
    blocs: [
      "La vente d'alcool aux mineurs est interdite. L'établissement peut te demander une pièce d'identité et refuser de te servir. L'abus d'alcool est dangereux pour la santé, à consommer avec modération.",
    ],
  },
  {
    titre: "Règles pour les établissements",
    blocs: [
      {
        liste: [
          "Publier des informations exactes : prix, quantité, horaires, photo.",
          "Honorer l'offre jusqu'à l'heure de fin ou jusqu'à épuisement du stock annoncé.",
          "Indiquer comme prix de départ le prix le plus bas pratiqué pendant les 30 jours précédant la réduction, quand la loi l'exige.",
          "Détenir les licences et autorisations nécessaires.",
          "Pendant une offre d'alcool à prix réduit, proposer aussi des boissons sans alcool à prix réduit.",
          "Ne jamais proposer d'alcool à volonté contre un prix forfaitaire.",
        ],
      },
      "Happyvo peut masquer une offre ou suspendre un établissement si une règle n'est pas respectée, si une information est fausse ou si des signalements se répètent. L'établissement reçoit les raisons par e-mail et peut les contester. Sauf urgence ou obligation légale, une fermeture définitive est annoncée au moins 30 jours avant. Une modification de ces règles est annoncée au moins 15 jours avant.",
    ],
  },
  {
    titre: "Responsabilité",
    blocs: [
      "L'établissement est responsable de son offre, de la qualité de ce qu'il vend et de l'accueil sur place. Happyvo est responsable du bon fonctionnement de son propre service et de ses propres fautes. Nous faisons le nécessaire pour que l'appli reste disponible, mais une panne ou une maintenance peut l'interrompre. Rien dans ces conditions ne limite les droits que la loi te donne.",
    ],
  },
  {
    titre: "Propriété intellectuelle",
    blocs: [
      "Le nom Happyvo, son logo, ses textes et son interface sont protégés. Les établissements gardent leurs droits sur leurs photos et nous autorisent à les afficher dans l'appli tant que leur compte est ouvert.",
    ],
  },
  {
    titre: "Changement des conditions",
    blocs: [
      "Si une modification importante est prévue, l'appli te demande d'accepter la nouvelle version. Si tu la refuses, tu peux supprimer ton compte.",
    ],
  },
  {
    titre: "Réclamation, médiation et droit applicable",
    blocs: [
      `Écris d'abord à ${I.email}. Si la réponse ne règle pas le problème, tu peux saisir gratuitement le médiateur de la consommation : ${I.mediateur}.`,
      "Ces conditions suivent le droit français. En cas de procès, tu peux saisir le tribunal que la loi désigne, notamment celui du lieu où tu habites.",
    ],
  },
];

export const VENTE: SectionTexte[] = [
  {
    titre: PAIEMENT_EN_LIGNE ? "Le paiement en ligne" : "Tant que le paiement en ligne est fermé",
    blocs: [
      PAIEMENT_EN_LIGNE ? "Tu paies l'offre dans l'appli, par carte." : "Happyvo n'encaisse rien. L'appli affiche l'offre et tu achètes directement auprès de l'établissement, sur place, dans la limite du stock et avant l'heure de fin.",
    ],
  },
  {
    titre: PAIEMENT_EN_LIGNE ? "Ce qui s'applique" : "Quand le paiement en ligne sera ouvert",
    blocs: [
      PAIEMENT_EN_LIGNE ? "Les articles suivants s'appliquent à chaque commande payée dans l'appli." : "Les articles suivants s'appliqueront à chaque commande payée dans l'appli.",
    ],
  },
  {
    titre: "Le vendeur",
    blocs: [
      "Le vendeur est l'établissement dont le nom et l'adresse figurent sur l'offre. Le contrat est conclu entre lui et toi. Happyvo fournit l'appli et organise le paiement avec son prestataire, Stripe.",
    ],
  },
  {
    titre: "Le prix",
    blocs: [
      "Les prix sont en euros, toutes taxes comprises. L'offre indique le prix réduit et le prix de départ. Happyvo n'ajoute aucun frais pour le client. L'établissement verse à Happyvo une commission de 5 % du prix payé.",
    ],
  },
  {
    titre: "La commande",
    blocs: [
      "Avant de payer, tu vois le lieu, le produit ou la prestation, le prix et l'heure limite. La commande est confirmée quand le paiement est accepté. Tu reçois alors un QR code dans Profil, puis Commandes.",
    ],
  },
  {
    titre: "Le retrait",
    blocs: [
      "Présente ton QR code au lieu avant l'heure limite affichée sur la commande, fixée à 30 minutes après la fin de l'offre. Passé ce délai, la commande expire et n'est pas remboursée automatiquement. Si le lieu était fermé ou n'a pas pu te servir, signale-le : tu as droit au remboursement.",
    ],
  },
  {
    titre: "Droit de rétractation",
    blocs: [
      "Le délai de rétractation de 14 jours ne s'applique pas aux prestations de restauration et de loisirs fournies à une date ou pendant une période déterminée (article L221-28, 12°, du Code de la consommation). Les offres Happyvo sont valables pendant un créneau précis, indiqué avant le paiement.",
    ],
  },
  {
    titre: "Un problème avec ta commande",
    blocs: [
      "Signale-le dans l'appli sous 7 jours. L'établissement examine ta demande et peut te rembourser sur ton moyen de paiement. S'il ne répond pas ou si tu n'es pas d'accord, écris-nous. Ce délai sert à traiter la demande dans l'appli : il ne réduit pas tes droits, y compris la garantie légale de conformité et la garantie contre les vices cachés lorsqu'elles s'appliquent.",
    ],
  },
  {
    titre: "Si l'alcool t'est refusé",
    blocs: [
      "Si tu ne peux pas prouver que tu as 18 ans, l'établissement doit refuser de te servir. Écris-nous : chaque situation est examinée avec l'établissement.",
    ],
  },
  {
    titre: "Réclamation et médiation",
    blocs: [
      `Contact : ${I.email}. Médiateur de la consommation : ${I.mediateur}.`,
    ],
  },
];

export const CONFIDENTIALITE: SectionTexte[] = [
  {
    titre: "Qui est responsable de tes données ?",
    blocs: [
      `${I.nom}, ${I.adresse}. Pour toute question sur tes données : ${I.email}.`,
    ],
  },
  {
    titre: "Quelles données, pourquoi et combien de temps ?",
    blocs: [
      {
        tableau: [
          ["Données", "Pourquoi", "Base légale", "Durée"],
          ["E-mail, prénom, date de naissance", "Créer ton compte et vérifier que tu as 18 ans", "Contrat et obligation légale", "Tant que le compte est actif. Suppression après 2 ans sans connexion, avec un e-mail d'avertissement"],
          ["Favoris et lieux visités", "Afficher ton profil", "Contrat", "Jusqu'à leur retrait ou la suppression du compte"],
          ["Position pendant l'utilisation", "Trier les lieux autour de toi", "Contrat, à ta demande", "Utilisée sur le moment, sans enregistrement"],
          ["Position arrondie à environ 100 mètres", "Envoyer les alertes de proximité si tu les actives", "Consentement", "Jusqu'à la désactivation des alertes"],
          ["Notifications et appareil enregistré", "Envoyer les alertes que tu as choisies", "Consentement", "30 jours pour les notifications, jusqu'à la désactivation pour l'appareil"],
          ["Commandes et remboursements", "Gérer l'achat et la comptabilité", "Contrat et obligation légale", "10 ans pour les pièces comptables, sans ton identité après la suppression du compte"],
          ["Signalements", "Traiter ta réclamation", "Intérêt légitime", "5 ans"],
          ["Acceptation des conditions", "Prouver ton accord", "Intérêt légitime", "5 ans après la fermeture du compte"],
          ["Données techniques et erreurs", "Protéger et réparer l'appli", "Intérêt légitime", "12 mois au maximum"],
        ],
      },
      "L'e-mail et la date de naissance sont obligatoires pour créer un compte. La position et les notifications sont facultatives.",
    ],
  },
  {
    titre: "Pour les établissements",
    blocs: [
      "Nous traitons aussi les coordonnées du lieu, le SIRET, la licence, les horaires, les photos, et le prénom et l'e-mail des membres de l'équipe. Le SIRET et le numéro de licence servent aux contrôles et ne sont pas affichés dans l'appli.",
    ],
  },
  {
    titre: "Qui reçoit tes données ?",
    blocs: [
      {
        liste: [
          "L'établissement voit seulement ce qui sert à ta commande : l'offre, son état et ton prénom si tu l'as donné.",
          "Supabase héberge la base de données et gère la connexion.",
          "Vercel héberge l'appli et mesure l'audience sans cookie.",
          "Sentry reçoit les informations techniques en cas d'erreur.",
          "Stripe traite les paiements. Happyvo ne voit jamais ton numéro de carte complet.",
          "OpenStreetMap reçoit l'adresse internet de ton appareil pour afficher le fond de carte.",
        ],
      },
      "Nous ne vendons pas tes données et nous n'affichons pas de publicité ciblée.",
    ],
  },
  {
    titre: "Tes données sortent-elles de l'Union européenne ?",
    blocs: [
      "La base de données est hébergée en Europe. Certains prestataires sont établis aux États-Unis ou à Singapour et peuvent accéder à des données pour faire fonctionner ou dépanner le service. Ces transferts sont encadrés par les garanties prévues par le RGPD, comme les clauses contractuelles types. Tu peux nous en demander une copie.",
    ],
  },
  {
    titre: "Tes droits",
    blocs: [
      "Tu peux accéder à tes données, les corriger, les effacer, les récupérer, limiter leur utilisation ou t'y opposer. Tu peux retirer ton accord aux alertes et à la position à tout moment, et décider du sort de tes données après ton décès.",
      `Le téléchargement et la suppression se font dans Profil, puis « Mes données ». Pour le reste, écris à ${I.email} : nous répondons sous un mois. Tu peux aussi déposer une réclamation auprès de la CNIL, sur cnil.fr.`,
    ],
  },
  {
    titre: "Cookies",
    blocs: [
      "L'appli utilise seulement le stockage nécessaire à son fonctionnement : rester connecté, garder ton mode d'affichage et ne pas rejouer l'animation. Aucun cookie publicitaire n'est déposé.",
    ],
  },
  {
    titre: "Sécurité",
    blocs: [
      "Les échanges sont chiffrés et chaque utilisateur accède uniquement à ses propres données. Si une fuite présentait un risque élevé pour toi, nous te préviendrions.",
    ],
  },
];

export const MENTIONS: SectionTexte[] = [
  {
    titre: "Éditeur",
    blocs: [
      `${I.nom}`,
      `Adresse : ${I.adresse}`,
      `SIREN : ${I.siren}`,
      `E-mail : ${I.email}`,
      `Téléphone : ${I.telephone}`,
      ...(I.tva === "" ? [] : [`TVA : ${I.tva}`]),
    ],
  },
  {
    titre: "Directeur de la publication",
    blocs: [
      `${I.nom}`,
    ],
  },
  {
    titre: "Hébergement",
    blocs: [
      `Application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Téléphone : ${I.telephoneVercel}. Site : vercel.com.`,
      "Base de données : Supabase Pte. Ltd., 65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513. Site : supabase.com. Les données sont hébergées en Europe.",
    ],
  },
  {
    titre: "Paiement et médiation",
    blocs: [
      `Le paiement est traité par Stripe. Médiateur de la consommation : ${I.mediateur}.`,
    ],
  },
  {
    titre: "Fond de carte",
    blocs: [
      "© les contributeurs d'OpenStreetMap.",
    ],
  },
];

export const A_PROPOS: SectionTexte[] = [
  {
    titre: "",
    blocs: [
      "Happyvo, c'est l'excuse pour sortir maintenant. Un petit prix, un lieu près de toi, un moment qui n'était pas prévu.",
      "Des bars, des restaurants, des lieux de sport et d'activités publient des offres en direct. Elles durent quelques heures. Tu regardes, tu choisis, tu y vas.",
      "Happyvo est né à Paris.",
    ],
  },
];
