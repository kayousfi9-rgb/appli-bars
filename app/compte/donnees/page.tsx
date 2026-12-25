import CadrePage from "../../components/CadrePage";
import MesDonnees from "../../components/client_temporaire/MesDonnees";

export default function PageCompteDonnees() {
  return (
    <CadrePage titre="Mes données" retour={{ lien: "/?onglet=profil", texte: "Profil" }}>
      <MesDonnees />
    </CadrePage>
  );
}
