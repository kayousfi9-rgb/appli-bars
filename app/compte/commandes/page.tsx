import CadrePage from "../../components/CadrePage";
import MesCommandes from "../../components/client_temporaire/MesCommandes";

export default function PageCompteCommandes() {
  return (
    <CadrePage titre="Mes commandes" retour={{ lien: "/?onglet=profil", texte: "Profil" }}>
      <MesCommandes />
    </CadrePage>
  );
}
