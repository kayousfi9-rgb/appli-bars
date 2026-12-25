import CadrePage from "../../components/CadrePage";
import SignalerProbleme from "../../components/client_temporaire/SignalerProbleme";

export default function PageCompteSignaler() {
  return (
    <CadrePage titre="Signaler un problème" retour={{ lien: "/?onglet=profil", texte: "Profil" }}>
      <SignalerProbleme />
    </CadrePage>
  );
}
