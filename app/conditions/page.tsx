import type { Metadata } from "next";
import PageLegale from "../components/PageLegale";
import { DATE_MISE_A_JOUR } from "../lib/conditions";
import { CONDITIONS, VENTE } from "../lib/textesLegaux";

export const metadata: Metadata = { title: "Conditions d'utilisation et de vente · Happyvo" };

export default function PageConditions() {
  return (
    <PageLegale
      parties={[
        { id: "utilisation", titre: "Conditions d'utilisation", miseAJour: DATE_MISE_A_JOUR, sections: CONDITIONS },
        { id: "vente", titre: "Conditions de vente", miseAJour: DATE_MISE_A_JOUR, sections: VENTE },
      ]}
    />
  );
}
