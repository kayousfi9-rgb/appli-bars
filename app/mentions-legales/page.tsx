import type { Metadata } from "next";
import PageLegale from "../components/PageLegale";
import { DATE_MISE_A_JOUR } from "../lib/conditions";
import { MENTIONS } from "../lib/textesLegaux";

export const metadata: Metadata = { title: "Mentions légales · Happyvo" };

export default function PageMentionsLegales() {
  return (
    <PageLegale
      parties={[{ id: "mentions", titre: "Mentions légales", miseAJour: DATE_MISE_A_JOUR, sections: MENTIONS }]}
    />
  );
}
