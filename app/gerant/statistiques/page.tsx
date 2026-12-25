import CadrePage from "../../components/CadrePage";
import LiensGerant from "../../components/gerant/LiensGerant";
import StatistiquesBar from "../../components/gerant/StatistiquesBar";

export default function PageGerantStatistiques() {
  return (
    <CadrePage titre="Statistiques" large>
      <LiensGerant />
      <div className="mt-4">
        <StatistiquesBar />
      </div>
    </CadrePage>
  );
}
