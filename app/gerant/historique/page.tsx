import CadrePage from "../../components/CadrePage";
import LiensGerant from "../../components/gerant/LiensGerant";
import HistoriqueVentes from "../../components/gerant/HistoriqueVentes";

export default function PageGerantHistorique() {
  return (
    <CadrePage titre="Mes ventes" large>
      <LiensGerant />
      <div className="mt-4">
        <HistoriqueVentes />
      </div>
    </CadrePage>
  );
}
