import { Suspense } from "react";
import CadrePage from "../components/CadrePage";
import AttenteCommande from "../components/client_temporaire/AttenteCommande";

export default function PagePaiementSucces() {
  return (
    <CadrePage titre="Ta commande">
      <Suspense fallback={<p>Un instant…</p>}>
        <AttenteCommande />
      </Suspense>
    </CadrePage>
  );
}
