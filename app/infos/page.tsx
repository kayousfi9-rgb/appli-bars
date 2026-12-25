import type { Metadata } from "next";
import PageLegale from "../components/PageLegale";
import { AIDE, A_PROPOS } from "../lib/textesLegaux";

export const metadata: Metadata = { title: "Aide et contact · Happyvo" };

export default function PageInfos() {
  return (
    <PageLegale
      parties={[
        { id: "aide", titre: "Aide et contact", sections: AIDE },
        { id: "apropos", titre: "À propos de Happyvo", sections: A_PROPOS },
      ]}
    />
  );
}
