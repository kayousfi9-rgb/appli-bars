import type { Metadata } from "next";
import PageLegale from "../components/PageLegale";
import { DATE_MISE_A_JOUR } from "../lib/conditions";
import { CONFIDENTIALITE } from "../lib/textesLegaux";

export const metadata: Metadata = { title: "Confidentialité · Happyvo" };

export default function PageConfidentialite() {
  return (
    <PageLegale
      parties={[
        {
          id: "confidentialite",
          titre: "Confidentialité et mes données",
          miseAJour: DATE_MISE_A_JOUR,
          sections: CONFIDENTIALITE,
        },
      ]}
    />
  );
}
