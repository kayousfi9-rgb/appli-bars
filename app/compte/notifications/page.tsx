import CadrePage from "../../components/CadrePage";
import ReglagesNotifications from "../../components/client_temporaire/ReglagesNotifications";
import ActivationPush from "../../components/client_temporaire/ActivationPush";
import ListeNotifications from "../../components/client_temporaire/ListeNotifications";

export default function PageCompteNotifications() {
  return (
    <CadrePage titre="Mes alertes" retour={{ lien: "/?onglet=profil", texte: "Profil" }}>
      <div className="space-y-6">
        <ReglagesNotifications />
        <ActivationPush />
        <ListeNotifications />
      </div>
    </CadrePage>
  );
}
