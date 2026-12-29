// Liczba w szablonie tekstu i skrót strzałkowy z funkcją void są dozwolone.
export function label(count: number): string {
  return `Pozycji: ${count}`;
}

export function each(items: string[], visit: (item: string) => void): void {
  items.forEach((item) => visit(item));
}
