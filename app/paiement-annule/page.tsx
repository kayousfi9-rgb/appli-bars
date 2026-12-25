import CadrePage from "../components/CadrePage";

export default function PagePaiementAnnule() {
  return (
    <CadrePage titre="Paiement annulé">
      <p className="text-base">{"Rien n'a été débité. L'offre est toujours disponible jusqu'à la fin du compte à rebours."}</p>
      <a href="/" className="mt-5 block rounded-full bg-[var(--hv-bouton-fond)] px-4 py-3 text-center font-semibold text-[var(--hv-bouton-texte)]">
        Retour aux offres
      </a>
    </CadrePage>
  );
}
