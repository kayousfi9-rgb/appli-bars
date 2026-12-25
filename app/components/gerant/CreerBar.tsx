"use client";

import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import { FAMILLES, type Famille } from "../../lib/familles";
import { LICENCES } from "../../lib/licence";
import { BOUTON, CHAMP, ENCADRE, styleChoix, styleMessage, TEXTE_DOUX } from "../../lib/styles";
import type { BarGerant } from "../../lib/types";

type Props = { utilisateur: User; onCree: (bar: BarGerant) => void };

export default function CreerBar({ utilisateur, onCree }: Props) {
  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [siret, setSiret] = useState("");
  const [famille, setFamille] = useState<Famille>("manger_boire");
  const [etiquette, setEtiquette] = useState("");
  const [terrasse, setTerrasse] = useState(false);
  const [alcool, setAlcool] = useState<boolean | null>(null);
  const [licenceType, setLicenceType] = useState("");
  const [licenceNumero, setLicenceNumero] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    const siretPropre = siret.replace(/\s/g, "");
    if (!nom.trim() || !adresse.trim()) return setMessage("Le nom et l'adresse sont obligatoires.");
    if (!/^\d{14}$/.test(siretPropre)) return setMessage("Le SIRET doit contenir exactement 14 chiffres.");
    if (alcool === null) return setMessage("Dis-nous si tu vends de l'alcool.");
    if (alcool && (licenceType === "" || licenceNumero.trim().length < 3)) {
      return setMessage("Indique le type et le numéro de ta licence.");
    }

    setChargement(true);
    try {
      // 1) L'adresse devient un point sur la carte (service public gratuit, sans clé)
      const reponse = await fetch("https://data.geopf.fr/geocodage/search?q=" + encodeURIComponent(adresse) + "&limit=1");
      const json = await reponse.json();
      const resultat = json.features?.[0];
      if (!resultat) {
        setMessage("Adresse introuvable. Essaie avec le numéro, la rue, le code postal et la ville.");
        return;
      }
      const [lng, lat] = resultat.geometry.coordinates as [number, number];

      // 2) On enregistre le lieu, « non vérifié » tant que Happyvo ne l'a pas contrôlé
      const texteLicence = LICENCES.find((l) => l.id === licenceType)?.texte;
      const { data, error } = await supabase
        .from("bars")
        .insert({
          owner_id: utilisateur.id,
          nom: nom.trim(),
          adresse: resultat.properties?.label ?? adresse,
          latitude: lat,
          longitude: lng,
          siret: siretPropre,
          licence: alcool && texteLicence ? texteLicence : "Sans licence",
          verifie: false,
          categorie_etab: famille,
          etiquette: etiquette.trim() || null,
          type_bar: etiquette.trim() || "lieu",
          terrasse,
        })
        .select("id, nom, adresse, verifie")
        .single();
      if (error) {
        setMessage(
          error.message.includes("siret") ? "Ce SIRET est déjà utilisé par un autre lieu." : "Enregistrement impossible : " + error.message
        );
        return;
      }

      // 3) La licence part en vérification. En cas de souci, elle se renvoie depuis « Mon lieu ».
      if (alcool) await supabase.rpc("declarer_licence", { p_type: licenceType, p_numero: licenceNumero.trim() });
      onCree(data as BarGerant);
    } catch {
      setMessage("Problème de connexion. Réessaie dans un instant.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <form onSubmit={envoyer} className={ENCADRE + " space-y-4"}>
      <div>
        <h2 className="text-lg font-semibold">Créer mon lieu</h2>
        <p className={TEXTE_DOUX + " mt-1"}>
          {"Ces informations sont contrôlées avant ta mise en ligne. La photo et les horaires se règlent ensuite, dans « Mon lieu »."}
        </p>
      </div>

      <label className="block text-sm font-semibold">
        Nom du lieu
        <input className={CHAMP + " mt-1.5 font-normal"} value={nom} onChange={(e) => setNom(e.target.value)} required />
      </label>

      <label className="block text-sm font-semibold">
        Adresse complète
        <input className={CHAMP + " mt-1.5 font-normal"} placeholder="12 rue du Commerce, 75015 Paris" value={adresse} onChange={(e) => setAdresse(e.target.value)} required />
      </label>

      <label className="block text-sm font-semibold">
        SIRET (14 chiffres)
        <input className={CHAMP + " mt-1.5 font-normal"} inputMode="numeric" value={siret} onChange={(e) => setSiret(e.target.value)} required />
      </label>

      <fieldset>
        <legend className="text-sm font-semibold">Ton lieu, c'est plutôt</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {FAMILLES.map((f) => (
            <button key={f.id} type="button" aria-pressed={famille === f.id} onClick={() => setFamille(f.id)} className={styleChoix(famille === f.id)}>
              {f.libelle}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-semibold">
        En un ou deux mots
        <input
          className={CHAMP + " mt-1.5 font-normal"}
          maxLength={40}
          value={etiquette}
          onChange={(e) => setEtiquette(e.target.value)}
          placeholder="brasserie, boulangerie, laser game, padel…"
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-5 w-5" checked={terrasse} onChange={(e) => setTerrasse(e.target.checked)} />
        {"J'ai une terrasse"}
      </label>

      <fieldset>
        <legend className="text-sm font-semibold">Tu vends de l'alcool ?</legend>
        <div className="mt-1.5 flex gap-2">
          <button type="button" aria-pressed={alcool === true} onClick={() => setAlcool(true)} className={styleChoix(alcool === true)}>
            Oui, avec licence
          </button>
          <button type="button" aria-pressed={alcool === false} onClick={() => setAlcool(false)} className={styleChoix(alcool === false)}>
            Non
          </button>
        </div>
        {alcool === false && (
          <p className={TEXTE_DOUX + " mt-1.5"}>
            {"Tu pourras publier des plats, des boissons sans alcool, du sport et des loisirs. Tu peux ajouter une licence plus tard."}
          </p>
        )}
      </fieldset>

      {alcool && (
        <div className="space-y-3">
          <label className="block text-sm font-semibold">
            Type de licence
            <select className={CHAMP + " mt-1.5 font-normal"} value={licenceType} onChange={(e) => setLicenceType(e.target.value)}>
              <option value="">Choisir…</option>
              {LICENCES.map((l) => (
                <option key={l.id} value={l.id}>{l.texte}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Numéro de licence
            <input className={CHAMP + " mt-1.5 font-normal"} maxLength={40} value={licenceNumero} onChange={(e) => setLicenceNumero(e.target.value)} />
          </label>
        </div>
      )}

      {message && <p role="alert" className={styleMessage(false)}>{message}</p>}
      <button type="submit" disabled={chargement} className={BOUTON}>
        {chargement ? "Enregistrement…" : "Enregistrer mon lieu"}
      </button>
    </form>
  );
}
