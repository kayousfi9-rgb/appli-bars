// LES COULEURS DE HAPPYVO, en clair puis en sombre. Tout se règle ici, pour toute l'appli :
// la page de garde, le côté client et le côté gérant.
export const COULEURS = `
.hv-racine {
  --hv-haut: #A9D5F4;         /* le haut de la page */
  --hv-fond: #CFE7F9;         /* le fond bleu clair */
  --hv-carte: #E5F2FD;        /* les encadrés */
  --hv-carte-verte: #D8ECA8;  /* les encadrés « Un verre » */
  --hv-texte: #143448;
  --hv-texte-doux: #3C5870;
  --hv-bord: #A3CBE8;
  --hv-accent: #2B6832;       /* les liens */
  --hv-bouton-fond: #2F7038;  /* boutons, filtre choisi, compte à rebours */
  --hv-bouton-texte: #FFFFFF;
  --hv-pastille: #2F7038;
  --hv-vif: #6FAE3A;          /* le vert vif du décor */
  --hv-plat: #B9472C;         /* losange « Un plat » */
  --hv-verre: #1D5C94;        /* losange « Un verre » */
  --hv-loisirs: #3B7324;      /* losange « Sport & loisirs » */
  --hv-tomate: #A93E25;       /* supprimer, erreurs */
}
.hv-racine[data-theme="sombre"] {
  --hv-haut: #0D263F;
  --hv-fond: #12304F;
  --hv-carte: #1F4A72;
  --hv-carte-verte: #2B5A4C;
  --hv-texte: #EAF5FF;
  --hv-texte-doux: #BCD2E4;
  --hv-bord: #3B6C98;
  --hv-accent: #BCE07A;
  --hv-bouton-fond: #A9D65C;
  --hv-bouton-texte: #12304F;
  --hv-pastille: #A9D65C;
  --hv-vif: #A9D65C;
  --hv-plat: #FFA583;
  --hv-verre: #9AD0F7;
  --hv-loisirs: #B5DF7C;
  --hv-tomate: #FFB59C;
}
`;

// Le réglage Clair / Sombre / Auto choisi dans le Profil est rangé sous ce nom dans le navigateur.
export const CLE_AFFICHAGE = "happyvo-affichage";
