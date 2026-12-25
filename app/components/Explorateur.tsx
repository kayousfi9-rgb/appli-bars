"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import CarteDynamique from "./CarteDynamique";
import BarreOnglets, { type Onglet } from "./BarreOnglets";
import ColonneFiltres, { BarreRecherche, type FiltreCategorie } from "./FiltresCarte";
import DecorFestif, { HAUTEUR_DECOR } from "./DecorFestif";
import ListeBars from "./ListeBars";
import FicheBar from "./FicheBar";
import EnCeMoment, { type OffreAVenir, type OffreDirecte } from "./EnCeMoment";
import PageProfil, { type Reglage } from "./client_temporaire/PageProfil";
import PorteConditions from "./PorteConditions";
import type { Position } from "../lib/types";
import type { ItemCeSoir } from "../lib/cesoir";
import type { Etablissement, EtablissementAffiche } from "../lib/etablissements";
import { categorieOffre } from "../lib/familles";
import { POLICE_RETRO } from "../lib/reglages";
import { dateParis, distanceKm } from "../lib/utils";

type Props = {
  bars: Etablissement[];
  aujourdhui: string; // ex : 2026-11-22 (date du jour à Paris)
  erreur: string | null;
  ceSoir: ItemCeSoir[];
  erreurCeSoir: string | null;
};

const BOISSONS_DE_BASE = ["bière", "vin", "cocktail", "sans alcool"];
const CLE_AFFICHAGE = "happyvo-affichage";

// LES COULEURS DE HAPPYVO, en clair puis en sombre. Tout se règle ici.
const STYLE = `
.hv-racine {
  --hv-haut: #A9D5F4;         /* le haut de la page */
  --hv-fond: #CFE7F9;         /* le fond bleu clair */
  --hv-carte: #E5F2FD;        /* les encadrés */
  --hv-carte-verte: #D8ECA8;  /* les encadrés « Un verre » */
  --hv-texte: #143448;
  --hv-texte-doux: #3C5870;
  --hv-bord: #A3CBE8;
  --hv-accent: #2B6832;       /* les liens */
  --hv-bouton-fond: #2F7038;  /* boutons, filtre choisi, compte à rebours */
  --hv-bouton-texte: #FFFFFF;
  --hv-pastille: #2F7038;
  --hv-vif: #6FAE3A;          /* le vert vif du décor */
  --hv-plat: #B9472C;         /* losange « Un plat » */
  --hv-verre: #1D5C94;        /* losange « Un verre » */
  --hv-loisirs: #3B7324;      /* losange « Sport & loisirs » */
  --hv-tomate: #A93E25;       /* supprimer, erreurs */
}
.hv-racine[data-theme="sombre"] {
  --hv-haut: #0D263F;
  --hv-fond: #12304F;
  --hv-carte: #1F4A72;
  --hv-carte-verte: #2B5A4C;
  --hv-texte: #EAF5FF;
  --hv-texte-doux: #BCD2E4;
  --hv-bord: #3B6C98;
  --hv-accent: #BCE07A;
  --hv-bouton-fond: #A9D65C;
  --hv-bouton-texte: #12304F;
  --hv-pastille: #A9D65C;
  --hv-vif: #A9D65C;
  --hv-plat: #FFA583;
  --hv-verre: #9AD0F7;
  --hv-loisirs: #B5DF7C;
  --hv-tomate: #FFB59C;
}
/* Le fond de carte adouci, pour que les losanges ressortent */
.hv-carte .leaflet-tile-pane {
  filter: saturate(0.55) sepia(0.12) brightness(1.04) contrast(0.92);
}
.hv-carte .leaflet-container {
  background: var(--hv-fond);
  font-family: inherit;
}
.hv-racine[data-theme="sombre"] .hv-carte .leaflet-tile-pane {
  filter: invert(1) hue-rotate(180deg) brightness(0.95) contrast(0.9);
}
.hv-carte .leaflet-bottom {
  margin-bottom: calc(64px + env(safe-area-inset-bottom));
}
.hv-section > * + * {
  border-top: 1px solid var(--hv-bord);
}
.hv-defile {
  scrollbar-width: none;
}
.hv-defile::-webkit-scrollbar {
  display: none;
}
.hv-recherche::placeholder {
  color: var(--hv-texte-doux);
  font-size: 14px;
  opacity: 1;
}
/* Les petits textes posés directement sur la carte */
.hv-flottant .hv-sur-carte {
  background: var(--hv-carte);
  border-radius: 8px;
  padding: 3px 7px;
}
@keyframes hv-apparait {
  from { opacity: 0; transform: scale(0.6); }
  to { opacity: 1; transform: scale(1); }
}
/* Le bouton favori, à la même taille que les autres textes */
.hv-racine button[aria-label$="favoris"] {
  font-size: 14px;
}
.hv-apparait {
  animation: hv-apparait 0.35s ease-out;
}
.hv-acheter button {
  width: 100%;
  border-radius: 999px;
  padding: 12px 18px;
  font-size: 16px;
  font-weight: 600;
  background: var(--hv-bouton-fond);
  color: var(--hv-bouton-texte);
}
.hv-acheter button:disabled {
  opacity: 0.6;
}
@keyframes hv-monte {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
.hv-fiche {
  animation: hv-monte 0.22s ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .hv-fiche, .hv-apparait { animation: none; }
}
`;

export default function Explorateur({ bars, aujourdhui, erreur, ceSoir, erreurCeSoir }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const demande = params.get("onglet");

  // « En ce moment » s'ouvre en premier. Un lien peut demander un autre onglet : /?onglet=carte
  const [onglet, setOnglet] = useState<Onglet>(
    demande === "carte" || demande === "liste" || demande === "profil" ? demande : "moment"
  );
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState<FiltreCategorie>("tout");
  const [etiquette, setEtiquette] = useState("toutes");
  const [boissons, setBoissons] = useState<string[]>([]);
  const [prixMax, setPrixMax] = useState<number | null>(null);
  const [matchSoir, setMatchSoir] = useState(false);
  const [rayon, setRayon] = useState(0); // 0 = partout
  const [position, setPosition] = useState<Position | null>(null);
  const [messageGeo, setMessageGeo] = useState<string | null>(null);
  const [selectionId, setSelectionId] = useState<string | number | null>(null);
  const [reglage, setReglage] = useState<Reglage>("auto");
  const [systemeSombre, setSystemeSombre] = useState(false);
  const [initiale, setInitiale] = useState<string | null>(null);
  // L'heure actuelle, lue dans un useEffect (jamais pendant le rendu)
  const [maintenant, setMaintenant] = useState<number | null>(null);

  // Actualisation automatique toutes les 60 secondes (offres « en direct »)
  useEffect(() => {
    const minuteur = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(minuteur);
  }, [router]);

  // L'horloge : mise à jour toutes les 30 secondes (compte à rebours, ouvert/fermé)
  useEffect(() => {
    setMaintenant(Date.now());
    const minuteur = setInterval(() => setMaintenant(Date.now()), 30000);
    return () => clearInterval(minuteur);
  }, []);

  // Le réglage d'affichage choisi (clair, sombre, auto) et le réglage du téléphone
  useEffect(() => {
    try {
      const enregistre = localStorage.getItem(CLE_AFFICHAGE);
      if (enregistre === "clair" || enregistre === "sombre" || enregistre === "auto") {
        setReglage(enregistre);
      }
    } catch {
      // Stockage indisponible : on reste en automatique
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemeSombre(media.matches);
    function surChangement(e: MediaQueryListEvent) {
      setSystemeSombre(e.matches);
    }
    media.addEventListener("change", surChangement);
    return () => media.removeEventListener("change", surChangement);
  }, []);

  // L'initiale affichée dans l'onglet Profil
  useEffect(() => {
    function majInitiale(utilisateur: User | null | undefined) {
      if (!utilisateur) {
        setInitiale(null);
        return;
      }
      const prenom = utilisateur.user_metadata?.prenom as string | undefined;
      const source = (prenom && prenom.trim()) || utilisateur.email || "";
      setInitiale(source ? source.charAt(0).toUpperCase() : null);
    }
    supabase.auth.getSession().then(({ data }) => majInitiale(data.session?.user));
    const { data: abonnement } = supabase.auth.onAuthStateChange((_evenement, session) => {
      majInitiale(session?.user);
    });
    return () => abonnement.subscription.unsubscribe();
  }, []);

  const sombre = reglage === "sombre" || (reglage === "auto" && systemeSombre);

  function changerReglage(nouveau: Reglage) {
    setReglage(nouveau);
    try {
      localStorage.setItem(CLE_AFFICHAGE, nouveau);
    } catch {
      // Rien à faire
    }
  }

  const boissonsDispo = useMemo(() => {
    const dansLesDonnees = bars.flatMap((b) => b.offres.map((o) => o.type_boisson?.toLowerCase()));
    const toutes = [...BOISSONS_DE_BASE, ...dansLesDonnees];
    return Array.from(new Set(toutes.filter((t): t is string => Boolean(t))));
  }, [bars]);

  // Les genres de loisirs présents (laser game, padel, escape game…)
  const etiquettes = useMemo(() => {
    const toutes = [
      ...bars
        .filter((b) => b.offres.some((o) => categorieOffre(o.categorie) === "loisirs"))
        .map((b) => b.etiquette),
      ...ceSoir.filter((i) => i.categorie === "loisirs").map((i) => i.etiquette),
    ].map((e) => (e ?? "").trim().toLowerCase());
    return Array.from(new Set(toutes.filter((e) => e !== ""))).sort();
  }, [bars, ceSoir]);

  // Le filtre commun aux offres en cours et aux offres à venir
  const passeLesFiltres = useCallback(
    (lieu: {
      nom: string;
      adresse: string | null;
      etiquette: string | null;
      matchs: { date_heure: string }[];
      distance: number | null;
    }): boolean => {
      const mot = recherche.trim().toLowerCase();
      const texte = (lieu.nom + " " + (lieu.adresse ?? "") + " " + (lieu.etiquette ?? "")).toLowerCase();
      if (mot && !texte.includes(mot)) return false;
      if (etiquette !== "toutes" && (lieu.etiquette ?? "").trim().toLowerCase() !== etiquette) return false;
      if (matchSoir && !lieu.matchs.some((m) => dateParis(m.date_heure) === aujourdhui)) return false;
      if (rayon > 0 && lieu.distance !== null && lieu.distance > rayon) return false;
      return true;
    },
    [recherche, etiquette, matchSoir, rayon, aujourdhui]
  );

  const barsAffiches: EtablissementAffiche[] = useMemo(() => {
    const resultat: EtablissementAffiche[] = [];
    for (const bar of bars) {
      const distance = position ? distanceKm(position, { lat: bar.latitude, lng: bar.longitude }) : null;
      if (!passeLesFiltres({ ...bar, distance })) continue;

      const offres = bar.offres
        .filter(
          (o) =>
            // une offre terminée disparaît tout de suite, sans attendre l'actualisation
            (maintenant === null || new Date(o.fin).getTime() > maintenant) &&
            (categorie === "tout" || categorieOffre(o.categorie) === categorie) &&
            (boissons.length === 0 ||
              (o.type_boisson !== null && boissons.includes(o.type_boisson.toLowerCase()))) &&
            o.prix_reduit <= (prixMax ?? Infinity)
        )
        .sort((a, b) => a.prix_reduit - b.prix_reduit);
      if (offres.length === 0) continue;

      const matchCeSoir = bar.matchs.some((m) => dateParis(m.date_heure) === aujourdhui);
      resultat.push({ ...bar, offres, distanceKm: distance, matchSoir: matchCeSoir });
    }

    return resultat.sort((a, b) =>
      a.distanceKm !== null && b.distanceKm !== null
        ? a.distanceKm - b.distanceKm
        : a.offres[0].prix_reduit - b.offres[0].prix_reduit
    );
  }, [bars, passeLesFiltres, categorie, boissons, prixMax, position, aujourdhui, maintenant]);

  // « En ce moment » : une ligne par offre. La plus proche d'abord si on connaît la position,
  // sinon celle qui se termine le plus tôt.
  const offresEnCours: OffreDirecte[] = useMemo(
    () =>
      barsAffiches
        .flatMap((bar) => bar.offres.map((offre) => ({ bar, offre })))
        .sort(
          (a, b) =>
            (a.bar.distanceKm ?? 0) - (b.bar.distanceKm ?? 0) ||
            new Date(a.offre.fin).getTime() - new Date(b.offre.fin).getTime()
        ),
    [barsAffiches]
  );

  // « Ça arrive bientôt » : les mêmes filtres s'appliquent
  const offresAVenir: OffreAVenir[] = useMemo(
    () =>
      ceSoir
        .map((item) => ({
          ...item,
          distanceKm: position ? distanceKm(position, { lat: item.latitude, lng: item.longitude }) : null,
        }))
        .filter(
          (item) =>
            passeLesFiltres({ ...item, nom: item.barNom, distance: item.distanceKm }) &&
            (categorie === "tout" || item.categorie === categorie) &&
            (boissons.length === 0 ||
              (item.typeBoisson !== null && boissons.includes(item.typeBoisson.toLowerCase()))) &&
            item.prixReduit <= (prixMax ?? Infinity)
        ),
    [ceSoir, passeLesFiltres, categorie, boissons, prixMax, position]
  );

  const selection = barsAffiches.find((b) => b.id === selectionId) ?? null;

  const filtresActifs =
    recherche !== "" ||
    categorie !== "tout" ||
    etiquette !== "toutes" ||
    boissons.length > 0 ||
    prixMax !== null ||
    matchSoir ||
    rayon > 0;

  function basculerBoisson(boisson: string) {
    setBoissons((avant) =>
      avant.includes(boisson) ? avant.filter((b) => b !== boisson) : [...avant, boisson]
    );
  }

  function changerCategorie(nouvelle: FiltreCategorie) {
    setCategorie(nouvelle);
    setEtiquette("toutes");
    setBoissons([]);
  }

  function localiser() {
    if (!("geolocation" in navigator)) {
      setMessageGeo("Ton navigateur ne gère pas la localisation.");
      return;
    }
    setMessageGeo("Localisation en cours…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPosition({ lat: p.coords.latitude, lng: p.coords.longitude });
        setMessageGeo(null);
      },
      () =>
        setMessageGeo(
          "Impossible de te localiser. Vérifie que tu as autorisé la localisation pour ce site."
        ),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function oublierPosition() {
    setPosition(null);
    setRayon(0);
    setMessageGeo(null);
  }

  function reinitialiser() {
    setRecherche("");
    setCategorie("tout");
    setEtiquette("toutes");
    setBoissons([]);
    setPrixMax(null);
    setMatchSoir(false);
    setRayon(0);
    setSelectionId(null);
  }

  function changerOnglet(nouveau: Onglet) {
    setSelectionId(null);
    setOnglet(nouveau);
  }

  function voirSurLaCarte(id: string | number) {
    setSelectionId(id);
    setOnglet("carte");
  }

  const barreRecherche = (
    <BarreRecherche recherche={recherche} onRecherche={setRecherche} messageGeo={messageGeo} />
  );

  // La même colonne de filtres dans En ce moment, Carte et Liste
  const colonneFiltres = (
    <ColonneFiltres
      categorie={categorie}
      onCategorie={changerCategorie}
      etiquettes={etiquettes}
      etiquette={etiquette}
      onEtiquette={setEtiquette}
      boissonsDispo={boissonsDispo}
      boissons={boissons}
      onToggleBoisson={basculerBoisson}
      prixMax={prixMax}
      onPrixMax={setPrixMax}
      matchSoir={matchSoir}
      onMatchSoir={setMatchSoir}
      avecPosition={position !== null}
      onLocaliser={localiser}
      onOublierPosition={oublierPosition}
      rayon={rayon}
      onRayon={setRayon}
      filtresActifs={filtresActifs}
      onReinitialiser={reinitialiser}
    />
  );

  return (
    <div
      data-theme={sombre ? "sombre" : "clair"}
      className="hv-racine fixed inset-0 overflow-hidden text-left"
      style={{ background: "var(--hv-fond)", color: "var(--hv-texte)", colorScheme: sombre ? "dark" : "light" }}
    >
      <style>{STYLE}</style>

      {/* LA CARTE, TOUJOURS PRÉSENTE, EN PLEIN ÉCRAN */}
      <div className="hv-carte absolute inset-0">
        <CarteDynamique
          bars={barsAffiches}
          position={position}
          selectionId={selectionId}
          maintenant={maintenant}
          onSelect={setSelectionId}
        />
      </div>

      {/* L'ONGLET CARTE : la recherche et les filtres flottent par-dessus */}
      {onglet === "carte" && (
        <>
          <div
            className="hv-flottant pointer-events-none absolute inset-x-0 top-0 z-[1350] px-3"
            style={{ paddingTop: "calc(env(safe-area-inset-top) + 12px)" }}
          >
            <div className="pointer-events-auto mx-auto max-w-2xl">{barreRecherche}</div>
            <div className="pointer-events-auto mt-2 w-fit">{colonneFiltres}</div>
          </div>

          {selection === null && (
            <p
              className="absolute left-3 z-[1340] rounded-lg px-2.5 py-1 text-xs font-medium"
              style={{ bottom: "calc(env(safe-area-inset-bottom) + 84px)", background: "var(--hv-carte)" }}
            >
              {barsAffiches.length + (barsAffiches.length > 1 ? " lieux" : " lieu") + " avec une offre en cours"}
            </p>
          )}

          {barsAffiches.length === 0 && !erreur && (
            <p
              className="pointer-events-none absolute left-[114px] right-4 top-1/2 z-[1340] rounded-xl border p-3 text-sm"
              style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
            >
              {bars.length === 0
                ? "Aucune offre en cours pour le moment. Reviens vite !"
                : "Aucun lieu ne correspond à ces filtres. Essaie d'en enlever un."}
            </p>
          )}

          {erreur && (
            <p
              className="absolute left-[114px] right-4 top-1/2 z-[1340] rounded-xl border p-3 text-sm"
              style={{ background: "var(--hv-carte)", borderColor: "var(--hv-bord)" }}
            >
              {"Impossible de charger les offres : " + erreur}
            </p>
          )}
        </>
      )}

      {/* LES ONGLETS EN CE MOMENT ET LISTE : même haut de page, mêmes filtres */}
      {(onglet === "moment" || onglet === "liste") && (
        <div
          className="absolute inset-0 z-[1300] flex flex-col"
          style={{ background: "var(--hv-fond)", paddingBottom: "calc(env(safe-area-inset-bottom) + 64px)" }}
        >
          <header
            className="relative shrink-0 px-4 pb-3"
            style={{
              background: "var(--hv-haut)",
              paddingTop: "calc(env(safe-area-inset-top) + " + (14 + HAUTEUR_DECOR) + "px)",
            }}
          >
            <DecorFestif />
            <div className="relative mx-auto max-w-2xl">
              <h1 className="mb-2 text-[22px] leading-tight" style={{ fontFamily: POLICE_RETRO }}>
                {onglet === "moment" ? "En ce moment" : "Liste"}
              </h1>
              {barreRecherche}
            </div>
          </header>

          <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 gap-2.5 px-3">
            <div className="relative z-10 pt-3">{colonneFiltres}</div>
            <main className="min-w-0 flex-1 overflow-y-auto pb-6 pt-3">
              {onglet === "moment" ? (
                <EnCeMoment
                  enCours={offresEnCours}
                  aVenir={offresAVenir}
                  erreur={erreur}
                  erreurAVenir={erreurCeSoir}
                  filtresActifs={filtresActifs}
                  maintenant={maintenant}
                  onChoisir={setSelectionId}
                />
              ) : (
                <ListeBars
                  bars={barsAffiches}
                  aucuneOffre={bars.length === 0}
                  aujourdhui={aujourdhui}
                  onChoisir={setSelectionId}
                  onVoirSurCarte={voirSurLaCarte}
                />
              )}
            </main>
          </div>
        </div>
      )}

      {/* LA FICHE QUI MONTE DU BAS */}
      {onglet !== "profil" && selection !== null && (
        <FicheBar
          key={String(selection.id)}
          bar={selection}
          maintenant={maintenant}
          aujourdhui={aujourdhui}
          onFermer={() => setSelectionId(null)}
          onVoirSurCarte={onglet === "carte" ? undefined : () => voirSurLaCarte(selection.id)}
        />
      )}

      {/* L'ONGLET PROFIL */}
      {onglet === "profil" && <PageProfil reglage={reglage} onReglage={changerReglage} />}

      {/* L'ÉCRAN D'ACCEPTATION DES CONDITIONS (seulement si besoin) */}
      <PorteConditions />

      {/* LA BARRE D'ONGLETS, TOUJOURS EN BAS */}
      <BarreOnglets actif={onglet} onChange={changerOnglet} initiale={initiale} />
    </div>
  );
}
