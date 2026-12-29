// Plik JS: nieużywana zmienna z podkreśleniem jest dozwolona tak samo jak w TS.
export function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch (_error) {
    return null;
  }
}
