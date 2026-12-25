"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
import { aAuMoins18Ans, dateMaximaleInscription } from "../../lib/age";

// Les couleurs suivent le mode clair ou sombre (elles sont réglées dans Explorateur.tsx)
const champ =
  "w-full rounded-lg border border-[var(--hv-bord)] bg-[var(--hv-fond)] p-2.5 text-base text-[var(--hv-texte)]";

export default function ConnexionClient() {
  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [prenom, setPrenom] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [cgu, setCgu] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (mode === "connexion") {
      setChargement(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: motDePasse,
      });
      if (error) setMessage("Connexion impossible : " + error.message);
      setChargement(false);
      return;
    }

    if (!prenom.trim()) {
      setMessage("Indique ton prénom.");
      return;
    }
    if (!dateNaissance) {
      setMessage("Indique ta date de naissance.");
      return;
    }
    if (!aAuMoins18Ans(dateNaissance)) {
      setMessage("L'inscription est réservée aux personnes majeures (18 ans).");
      return;
    }
    if (!cgu) {
      setMessage("Tu dois accepter les conditions d'utilisation.");
      return;
    }

    setChargement(true);
    // Le prénom et la date de naissance voyagent avec le compte :
    // la fiche client sera créée à la première connexion confirmée.
    const { data, error } = await supabase.auth.signUp({
      email,
      password: motDePasse,
      options: {
        data: {
          prenom: prenom.trim(),
          date_naissance: dateNaissance,
          cgu_acceptees: true,
        },
      },
    });

    if (error) {
      setMessage("Inscription impossible : " + error.message);
    } else if (!data.session) {
      setMessage(
        "Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse, puis reviens te connecter."
      );
    }
    setChargement(false);
  }

  return (
    <form
      onSubmit={envoyer}
      className="space-y-4"
    >
      <h2 className="text-base font-semibold">
        {mode === "connexion" ? "Connexion" : "Créer mon compte"}
      </h2>

      {mode === "inscription" && (
        <>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Prénom</span>
            <input
              className={champ}
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium">Date de naissance</span>
            <input
              type="date"
              className={champ}
              max={dateMaximaleInscription()}
              value={dateNaissance}
              onChange={(e) => setDateNaissance(e.target.value)}
              required
            />
            <span className="mt-1 block text-xs text-[var(--hv-texte-doux)]">
              {"Réservé aux majeurs. On te la demande une seule fois, à cause de l'alcool."}
            </span>
          </label>
        </>
      )}

      <label className="block text-sm">
        <span className="mb-1 block font-medium">E-mail</span>
        <input
          type="email"
          required
          className={champ}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1 block font-medium">
          {mode === "inscription" ? "Mot de passe (8 caractères minimum)" : "Mot de passe"}
        </span>
        <input
          type="password"
          required
          minLength={mode === "inscription" ? 8 : undefined}
          className={champ}
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />
      </label>

      {mode === "inscription" && (
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={cgu}
            onChange={(e) => setCgu(e.target.checked)}
          />
          <span>
            Je certifie avoir 18 ans ou plus et j&apos;accepte les{" "}
            <a href="/conditions" target="_blank" rel="noopener noreferrer" className="underline">
              conditions d&apos;utilisation
            </a>
            .
          </span>
        </label>
      )}

      {message && (
        <p role="status" className="rounded-lg border border-[var(--hv-bord)] bg-[var(--hv-fond)] p-2.5 text-sm">{message}</p>
      )}

      <button
        type="submit"
        disabled={chargement}
        className="w-full rounded-full bg-[var(--hv-bouton-fond)] px-4 py-2.5 font-semibold text-[var(--hv-bouton-texte)] disabled:opacity-50"
      >
        {chargement
          ? "..."
          : mode === "connexion"
            ? "Me connecter"
            : "Créer mon compte"}
      </button>

      <button
        type="button"
        onClick={() => {
          setMode(mode === "connexion" ? "inscription" : "connexion");
          setMessage(null);
        }}
        className="w-full text-sm text-[var(--hv-texte)] underline"
      >
        {mode === "connexion"
          ? "Pas encore de compte ? Créer mon compte"
          : "J'ai déjà un compte"}
      </button>

      <a
        href="/mot-de-passe-oublie"
        className="block text-center text-sm text-[var(--hv-texte-doux)] underline"
      >
        Mot de passe oublié ?
      </a>
    </form>
  );
}
