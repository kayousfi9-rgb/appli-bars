"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import CompteARebours from "../CompteARebours";
import Losange from "../Losange";
import { aUnNomLibre, categorieOffre, infosCategorie } from "../../lib/familles";
import { ENCADRE, styleMessage, TEXTE_DOUX } from "../../lib/styles";
import { formatPrix } from "../../lib/utils";

type Props = { barId: string | number };

type OffreVivante = {
  id: string;
  produit: string;
  prix_normal: number;
  prix_reduit: number;
  debut: string;
  fin: string;
  quantite: number | null;
  categorie: string | null;
  nom_plat: string | null;
};

function formatJourHeure(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

const REPONSES: Record<string, string> = {
  arretee: "L'offre est arrêtée : elle a disparu de la carte. Les clients qui ont déjà payé gardent leur QR code.",
  supprimee: "L'offre n'avait pas commencé : elle est supprimée.",
  deja_terminee: "Cette offre était déjà terminée.",
  introuvable: "Offre introuvable (ou ce n'est pas la tienne).",
  non_connecte: "Tu n'es plus connecté.",
};

export default function OffresEnCours({ barId }: Props) {
  const [offres, setOffres] = useState<OffreVivante[]>([]);
  const [lueA, setLueA] = useState<number | null>(null); // l'heure de la dernière lecture
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [aArreter, setAArreter] = useState<string | null>(null);

  const recharger = useCallback(async () => {
    const { data, error } = await supabase
      .from("offres")
      .select("id, produit, prix_normal, prix_reduit, debut, fin, quantite, categorie, nom_plat")
      .eq("bar_id", barId)
      .gt("fin", new Date().toISOString())
      .order("debut", { ascending: true });
    if (error) {
      setMessage({ ok: false, texte: "Impossible de lire tes offres : " + error.message });
    } else {
      setOffres((data ?? []) as OffreVivante[]);
    }
    setLueA(Date.now());
  }, [barId]);

  // On relit toutes les 20 secondes : une offre finie disparaît, le stock se met à jour
  useEffect(() => {
    recharger();
    const minuteur = setInterval(recharger, 20000);
    return () => clearInterval(minuteur);
  }, [recharger]);

  async function arreter(id: string) {
    setMessage(null);
    const { data, error } = await supabase.rpc("arreter_offre", { p_offre: id });
    setAArreter(null);
    if (error) {
      setMessage({ ok: false, texte: "Impossible d'arrêter l'offre : " + error.message });
    } else {
      const resultat = (data as { resultat?: string } | null)?.resultat ?? "";
      setMessage({ ok: resultat === "arretee" || resultat === "supprimee", texte: REPONSES[resultat] ?? "Fait." });
    }
    recharger();
  }

  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">{"Mes offres (" + offres.length + " sur 3)"}</h2>
      {message && <p role="status" className={styleMessage(message.ok) + " mb-2"}>{message.texte}</p>}
      {lueA === null && <p className="text-sm">Chargement…</p>}
      {lueA !== null && offres.length === 0 && <p className={ENCADRE + " text-sm"}>Aucune offre en cours ni programmée.</p>}

      <ul className="space-y-2">
        {offres.map((o) => {
          const enCours = lueA !== null && new Date(o.debut).getTime() <= lueA;
          return (
            <li key={o.id} className={ENCADRE + " !p-3"}>
              <div className="flex items-start gap-2">
                <span className="mt-0.5">
                  <Losange couleur={infosCategorie(categorieOffre(o.categorie)).couleur} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{aUnNomLibre(o.categorie) && o.nom_plat ? o.nom_plat : o.produit}</p>
                  <p>
                    <strong className="font-semibold">{formatPrix(o.prix_reduit)}</strong>{" "}
                    <s className={TEXTE_DOUX}>{formatPrix(o.prix_normal)}</s>
                  </p>
                  <p className={TEXTE_DOUX}>
                    {o.quantite === null ? "Quantité illimitée" : o.quantite <= 0 ? "Épuisée" : "Il en reste " + o.quantite}
                  </p>
                  {!enCours && (
                    <p className={TEXTE_DOUX}>{"Programmée : " + formatJourHeure(o.debut) + " → " + formatJourHeure(o.fin)}</p>
                  )}
                </div>
                {/* Le même compte à rebours que chez le client */}
                {enCours && <CompteARebours fin={o.fin} />}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {aArreter === o.id ? (
                  <>
                    <button type="button" onClick={() => arreter(o.id)} className="rounded-full bg-[var(--hv-tomate)] px-3 py-1.5 text-sm font-semibold text-[var(--hv-fond)]">
                      {enCours ? "Oui, arrêter maintenant" : "Oui, supprimer"}
                    </button>
                    <button type="button" onClick={() => setAArreter(null)} className="rounded-full border border-[var(--hv-bord)] px-3 py-1.5 text-sm">
                      Annuler
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setAArreter(o.id)} className="rounded-full border border-[var(--hv-tomate)] px-3 py-1.5 text-sm font-semibold text-[var(--hv-tomate)]">
                    {enCours ? "Arrêter" : "Supprimer"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
