// Poza pakietem Expo to zwykły kod Node: destrukturyzacja i dostęp po obliczonej nazwie są poprawne.
const { PORT, HOST } = process.env;

export const address = `${HOST ?? "localhost"}:${PORT ?? "3000"}`;

export function readVar(name) {
  return process.env[name];
}
