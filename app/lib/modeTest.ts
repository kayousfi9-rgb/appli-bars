// INTERRUPTEUR DU MODE TEST SANS PAIEMENT
// true  : on peut publier des offres sans relier le compte bancaire (tests).
// false : fonctionnement normal, le compte bancaire est obligatoire.
// Se règle avec la variable NEXT_PUBLIC_MODE_TEST_SANS_STRIPE (voir C2 et C3).
export const MODE_TEST_SANS_STRIPE =
  process.env.NEXT_PUBLIC_MODE_TEST_SANS_STRIPE === "true";
 
// Dit si un lieu a le droit de publier des offres.
export function barPeutPublier(bar: {
  stripe_onboarding_complete?: boolean | null;
}): boolean {
  return MODE_TEST_SANS_STRIPE || bar.stripe_onboarding_complete === true;
}
