import Link from "next/link";
import Losange from "./components/Losange";

export default function PageIntrouvable() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center"
      style={{ background: "#CFE7F9", color: "#143448" }}
    >
      <div className="flex gap-2">
        <Losange couleur="#B9472C" taille={28} />
        <Losange couleur="#1D5C94" taille={28} />
        <Losange couleur="#3B7324" taille={28} />
      </div>
      <h1 className="text-2xl" style={{ fontFamily: "var(--font-righteous), sans-serif" }}>
        {"Cette page n'existe pas"}
      </h1>
      <p className="max-w-xs text-sm">Le lien est peut-être ancien ou mal recopié. Les offres, elles, sont toujours là.</p>
      <Link
        href="/"
        className="rounded-full px-6 py-3 text-base"
        style={{ background: "#2F7038", color: "#FFFFFF", fontFamily: "var(--font-righteous), sans-serif" }}
      >
        Voir les offres en ce moment
      </Link>
    </main>
  );
}
