"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CLE_AFFICHAGE, COULEURS } from "../lib/couleurs";
import { POLICE_RETRO } from "../lib/reglages";
import BandeauMode, { HAUTEUR_BANDEAU } from "./BandeauMode";
import { useMode } from "./useMode";

type Props = {
  titre: string;
  sousTitre?: string;
  retour?: { lien: string; texte: string };
  large?: boolean; // plus large sur ordinateur (pages du gérant)
  children: ReactNode;
};

// Le cadre commun à toutes les pages qui ne sont pas la page de garde :
// mêmes couleurs, même titre rétro, mode sombre, et le bandeau « Mode gérant » si besoin.
export default function CadrePage({ titre, sousTitre, retour, large = false, children }: Props) {
  const mode = useMode();
  const [sombre, setSombre] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function appliquer() {
      let reglage: string | null = null;
      try {
        reglage = localStorage.getItem(CLE_AFFICHAGE);
      } catch {
        // Stockage indisponible : on suit le téléphone
      }
      setSombre(reglage === "sombre" || (reglage !== "clair" && media.matches));
    }
    appliquer();
    media.addEventListener("change", appliquer);
    return () => media.removeEventListener("change", appliquer);
  }, []);

  const pro = mode.type === "gerant" || mode.type === "equipe";
  const largeur = "mx-auto w-full px-4 " + (large ? "max-w-2xl" : "max-w-md");

  return (
    <div
      data-theme={sombre ? "sombre" : "clair"}
      className="hv-racine min-h-screen text-left"
      style={{
        paddingTop: pro ? HAUTEUR_BANDEAU : 0,
        background: "var(--hv-fond)",
        color: "var(--hv-texte)",
        colorScheme: sombre ? "dark" : "light",
      }}
    >
      <style>{COULEURS}</style>
      <BandeauMode mode={mode} />
      <header
        className="pb-3"
        style={{
          background: "var(--hv-haut)",
          paddingTop: pro ? 12 : "calc(env(safe-area-inset-top) + 12px)",
        }}
      >
        <div className={largeur}>
          {retour && (
            <a href={retour.lien} className="inline-block py-1 text-sm font-medium underline">
              {"← " + retour.texte}
            </a>
          )}
          <h1 className="mt-1 text-[22px] leading-tight" style={{ fontFamily: POLICE_RETRO }}>
            {titre}
          </h1>
          {sousTitre && (
            <p className="mt-0.5 text-sm" style={{ color: "var(--hv-texte-doux)" }}>
              {sousTitre}
            </p>
          )}
        </div>
      </header>
      <main className={largeur + " pb-16 pt-4"}>{children}</main>
    </div>
  );
}
