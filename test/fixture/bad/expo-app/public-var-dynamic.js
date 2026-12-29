// Dostęp po obliczonej nazwie: Expo nie wie, którą wartość wstawić do paczki.
export function readPublicVar(name) {
  return process.env[`EXPO_PUBLIC_${name}`];
}
