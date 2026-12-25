"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
import { BOUTON, CHAMP, ENCADRE, styleMessage } from "../../lib/styles";

export default function Connexion() {
  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [chargement, setChargement] = useState(false);
  const inscription = mode === "inscription";

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    setChargement(true);
    setMessage(null);

    if (!inscription) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: motDePasse });
      if (error) setMessage({ ok: false, texte: "Connexion impossible : vérifie l'e-mail et le mot de passe." });
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: motDePasse,
        // Sert à afficher « Mode gérant » même avant la création du lieu. Ne donne aucun droit.
        options: { data: { type_compte: "gerant" } },
      });
      if (error) {
        setMessage({ ok: false, texte: "Inscription impossible : " + error.message });
      } else if (!data.session) {
        setMessage({ ok: true, texte: "Compte créé ! Ouvre l'e-mail reçu pour confirmer ton adresse, puis reviens te connecter." });
      }
    }
    setChargement(false);
  }

  return (
    <form onSubmit={envoyer} className={ENCADRE + " space-y-4"}>
      <h2 className="text-lg font-semibold">{inscription ? "Créer mon compte gérant" : "Connexion gérant"}</h2>

      <label className="block text-sm font-semibold">
        E-mail
        <input type="email" required autoComplete="username" className={CHAMP + " mt-1.5 font-normal"} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>

      <label className="block text-sm font-semibold">
        {inscription ? "Mot de passe (8 caractères minimum)" : "Mot de passe"}
        <input
          type="password"
          required
          minLength={inscription ? 8 : undefined}
          autoComplete={inscription ? "new-password" : "current-password"}
          className={CHAMP + " mt-1.5 font-normal"}
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />
      </label>

      {message && <p role="status" className={styleMessage(message.ok)}>{message.texte}</p>}

      <button type="submit" disabled={chargement} className={BOUTON}>
        {chargement ? "Un instant…" : inscription ? "Créer mon compte" : "Me connecter"}
      </button>

      <button
        type="button"
        onClick={() => {
          setMode(inscription ? "connexion" : "inscription");
          setMessage(null);
        }}
        className="w-full text-sm underline"
      >
        {inscription ? "J'ai déjà un compte" : "Pas encore de compte ? Créer mon compte"}
      </button>
      {!inscription && (
        <a href="/mot-de-passe-oublie" className="block text-center text-sm underline">
          Mot de passe oublié ?
        </a>
      )}
    </form>
  );
}
