import CadrePage from "../components/CadrePage";
import MotDePasseOublie from "../components/client_temporaire/MotDePasseOublie";

export default function PageMotDePasseOublie() {
  return (
    <CadrePage titre="Mot de passe oublié" retour={{ lien: "/", texte: "Retour aux offres" }}>
      <MotDePasseOublie />
    </CadrePage>
  );
}
