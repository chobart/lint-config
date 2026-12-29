// Porównanie zamrożonych błędów (eslint-suppressions.json) między gałęzią bazową a stanem bieżącym.
export const SUPPRESSIONS_FILE = "eslint-suppressions.json";

// Sumy per reguła, nie per plik: przeniesienie pliku zmienia klucz, ale nie sumę, więc nie oblewa.
export function totalsByRule(suppressions) {
  const totals = new Map();
  for (const rules of Object.values(suppressions)) {
    for (const [rule, { count }] of Object.entries(rules)) {
      totals.set(rule, (totals.get(rule) ?? 0) + count);
    }
  }
  return totals;
}

export function findIncreases(base, current) {
  const baseTotals = totalsByRule(base);
  return [...totalsByRule(current)]
    .filter(([rule, count]) => count > (baseTotals.get(rule) ?? 0))
    .map(([rule, count]) => ({ rule, before: baseTotals.get(rule) ?? 0, after: count }));
}
