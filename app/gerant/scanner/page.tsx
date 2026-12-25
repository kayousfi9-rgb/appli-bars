import CadrePage from "../../components/CadrePage";
import LiensGerant from "../../components/gerant/LiensGerant";
import EspaceScanner from "../../components/gerant/EspaceScanner";

export default function PageGerantScanner() {
  return (
    <CadrePage titre="Scanner une commande" large>
      <LiensGerant />
      <div className="mt-4">
        <EspaceScanner />
      </div>
    </CadrePage>
  );
}
