import CadrePage from "../../components/CadrePage";
import BarsVisites from "../../components/client_temporaire/BarsVisites";

export default function PageCompteBarsVisites() {
  return (
    <CadrePage titre="Mes lieux visités" retour={{ lien: "/?onglet=profil", texte: "Profil" }}>
      <BarsVisites />
    </CadrePage>
  );
}
