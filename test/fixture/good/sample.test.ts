// Plik testu: dozwolone `!`, dane `any` z atrap, async bez await i pomocnik use* poza komponentem.
function useFakeEnvironment(): { value: number } {
  return { value: 1 };
}

const environment = useFakeEnvironment();
const parsed: { items?: number[] } = JSON.parse('{"items":[1]}');

export async function firstItem(): Promise<number> {
  return parsed.items![0] + environment.value;
}
