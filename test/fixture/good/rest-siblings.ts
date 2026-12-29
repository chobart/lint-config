// Pole wyjęte tylko po to, żeby nie trafiło do `rest`, nie jest nieużywaną zmienną.
export function withoutId(row: { id: string; name: string }): { name: string } {
  const { id, ...rest } = row;
  return rest;
}
