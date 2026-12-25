import Link from "next/link";
import type { Bloc, SectionTexte } from "../lib/textesLegaux";

export type PartieLegale = { id: string; titre: string; miseAJour?: string; sections: SectionTexte[] };

const RETRO = { fontFamily: "var(--font-righteous), sans-serif" };

// Évite qu'un « ? » ou un « : » se retrouve seul au début d'une ligne
function propre(texte: string): string {
  return texte.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
}

function AfficherBloc({ bloc }: { bloc: Bloc }) {
  if (typeof bloc === "string") return <p className="mb-2 leading-relaxed">{propre(bloc)}</p>;

  if ("liste" in bloc) {
    return (
      <ul className="mb-2 list-disc space-y-1 pl-5 leading-relaxed">
        {bloc.liste.map((texte) => (
          <li key={texte}>{propre(texte)}</li>
        ))}
      </ul>
    );
  }

  if ("etapes" in bloc) {
    return (
      <ol className="mb-2 list-decimal space-y-1 pl-5 leading-relaxed">
        {bloc.etapes.map((texte) => (
          <li key={texte}>{propre(texte)}</li>
        ))}
      </ol>
    );
  }

  // Un tableau devient une suite d'encadrés, plus facile à lire sur un téléphone
  const [entetes, ...lignes] = bloc.tableau;
  return (
    <div className="mb-3 space-y-2">
      {lignes.map((ligne) => (
        <dl key={ligne[0]} className="rounded-xl border border-[#A3CBE8] bg-[#E5F2FD] p-3">
          {ligne.map((texte, i) => (
            <div key={entetes[i]} className={i === 0 ? "font-semibold" : "mt-1"}>
              <dt className={i === 0 ? "sr-only" : "inline text-[#3C5870]"}>{propre(entetes[i] + " : ")}</dt>
              <dd className="inline">{propre(texte)}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}

// La mise en page commune des pages Aide, Conditions, Confidentialité et Mentions légales.
export default function PageLegale({ parties }: { parties: PartieLegale[] }) {
  return (
    <main className="min-h-screen bg-[#CFE7F9] pb-16 text-[15px] text-[#143448]">
      <div className="bg-[#A9D5F4]">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <Link href="/?onglet=profil" className="text-sm font-medium underline">
            ← Retour au profil
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4">
        {parties.map((partie) => (
          <section key={partie.id} id={partie.id} className="scroll-mt-4 pt-6">
            <h1 className="text-2xl leading-tight" style={RETRO}>
              {partie.titre}
            </h1>
            {partie.miseAJour && (
              <p className="mt-1 text-sm text-[#3C5870]">{"Dernière mise à jour : " + partie.miseAJour}</p>
            )}
            {partie.sections.map((section, i) => (
              <div key={section.titre || i} className="mt-4">
                {section.titre !== "" && <h2 className="mb-1.5 text-[17px] font-semibold">{propre(section.titre)}</h2>}
                {section.blocs.map((bloc, j) => (
                  <AfficherBloc key={j} bloc={bloc} />
                ))}
              </div>
            ))}
          </section>
        ))}

        <nav
          aria-label="Autres pages"
          className="mt-8 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#A3CBE8] pt-4 text-sm font-medium"
        >
          <Link href="/infos" className="underline">Aide et contact</Link>
          <Link href="/conditions" className="underline">Conditions</Link>
          <Link href="/confidentialite" className="underline">Confidentialité</Link>
          <Link href="/mentions-legales" className="underline">Mentions légales</Link>
        </nav>
      </div>
    </main>
  );
}
