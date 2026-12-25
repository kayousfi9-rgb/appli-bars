"use client";
import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
const champ = "w-full rounded border border-[var(--hv-bord)] bg-[var(--hv-fond)] p-2 text-[var(--hv-texte)]";
export default function MotDePasseOublie() {
 const [email, setEmail] = useState("");
 const [message, setMessage] = useState<string | null>(null);
 const [chargement, setChargement] = useState(false);
 async function envoyer(e: FormEvent) {
 e.preventDefault();
 setChargement(true);
 setMessage(null);
 const { error } = await supabase.auth.resetPasswordForEmail(email, {
 redirectTo: window.location.origin + "/nouveau-mot-de-passe",
 });
 setChargement(false);
 // On affiche le même message dans tous les cas : ça évite de révéler
 // si une adresse est inscrite ou non.
 if (error) setMessage("Erreur : " + error.message);
 else
 setMessage(
 "Si un compte existe avec cette adresse, un lien vient d'être envoyé. Pense à regarder dans les spams."
 );
 }
 return (
 <form
 onSubmit={envoyer}
 className="space-y-4 rounded-xl border border-[var(--hv-bord)] bg-[var(--hv-carte)] p-5"
 >
 <h2 className="text-lg font-semibold">Mot de passe oublié</h2>
 <p className="text-sm text-[var(--hv-texte-doux)]">
 Indique ton adresse e-mail : tu recevras un lien pour choisir un nouveau
 mot de passe. Ça marche pour les comptes clients comme pour les comptes
 gérants.
 </p>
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
 {message && (
 <p className="rounded bg-amber-50 p-2 text-sm text-amber-800">{message}</p>
 )}
 <button
 type="submit"
 disabled={chargement}
 className="w-full rounded-full bg-[var(--hv-bouton-fond)] px-4 py-2 font-medium text-[var(--hv-bouton-texte)] disabled:opacity-50"
 >
 {chargement ? "Envoi..." : "Envoyer le lien"}
 </button>
 </form>
 );
}
