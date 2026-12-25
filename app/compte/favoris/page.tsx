import CadrePage from "../../components/CadrePage";
import ListeFavoris from "../../components/client_temporaire/ListeFavoris";

export default function PageCompteFavoris() {
  return (
    <CadrePage titre="Mes favoris" retour={{ lien: "/?onglet=profil", texte: "Profil" }}>
      <ListeFavoris />
    </CadrePage>
  );
}
