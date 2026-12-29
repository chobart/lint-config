# @chobart/lint-config

Wspólna konfiguracja ESLint i Prettier dla repo JS/TS. Repo aplikacji nie zmieniają reguł; zmiana reguły to nowa wersja tego pakietu.

## Podpięcie repo

1. `.npmrc` w roocie repo (npm 12 domyślnie odrzuca zależności z gita):
   ```
   allow-git=root
   ```
2. Instalacja w roocie (w monorepo: w roocie, nie w workspace):
   ```
   npm install -D github:chobart/lint-config#v1.1.0
   ```
3. `eslint.config.js` w roocie, dokładnie jedna linia (dla edytora):
   ```js
   export { default } from "@chobart/lint-config";
   ```
4. W `package.json` roota:
   ```json
   "prettier": "@chobart/lint-config/prettier",
   "scripts": {
     "lint": "chobart-lint",
     "lint:ratchet": "chobart-lint-ratchet",
     "format": "chobart-format --write",
     "format:check": "chobart-format"
   }
   ```
5. Usunąć własne `eslint`, `prettier`, ich pluginy i pliki konfiguracji (`.eslintrc*`, `.prettierrc*`, `prettier.config.*`, `eslint.config.*` w workspace'ach).

6. Repo z istniejącym kodem: `npx chobart-lint-baseline` (sekcja „Repo z istniejącymi błędami”).

Wymagania: Node `>=20.9`, TypeScript `>=5.0 <6.1` w repo (typy sprawdza TypeScript repo). npm: 11.12.1 z `allow-git=root` odrzuca w `npm ci` zależność git zapisaną w pliku blokady (`EALLOWGIT`); działają 11.6.2 (opcji nie zna), 11.21.3 (Node 24.24) i 12.2.3.

## Komendy

- `chobart-lint [ścieżki] [--fix] [--format=…] [--cache] [--prune-suppressions] [--no-warn-ignored]` – ESLint z konfiguracją pakietu, `--max-warnings 0`, domyślnie `.`. `--no-warn-ignored` jest dla hooków podających pliki po nazwie.
- `chobart-lint-baseline` – zamraża obecne błędy całego repo w `eslint-suppressions.json`.
- `chobart-lint-ratchet [ref]` – oblewa, gdy zamrożonych błędów jest więcej niż w `ref` (domyślnie `origin/main`).
- `chobart-format [ścieżki] [--check | --write | --list-different]` – Prettier z konfiguracją pakietu, domyślnie `--check .`. Pomija `eslint-suppressions.json`.

Wszystkie uruchamiają ESLint i Prettier w wersjach z tego pakietu, niezależnie od tego, co jest w repo. Inne flagi są odrzucane.

## Repo z istniejącymi błędami

Reguły są te same w każdym repo. Repo, które ma stare błędy, zamraża je zamiast łagodzić reguły:

1. `npx chobart-lint-baseline` – zapisuje liczbę błędów per plik i reguła w `eslint-suppressions.json` (commitowany). Usuwa przy tym martwe komentarze `eslint-disable`, bo ich nie da się zamrozić; innych zmian w kodzie nie robi.
2. Od tej chwili `chobart-lint` przechodzi, a każdy nowy błąd oblewa.
3. Naprawa starego błędu: `chobart-lint` kończy się kodem 2, dopóki plik nie zostanie przycięty (`chobart-lint --prune-suppressions`).
4. Bramka PR: `chobart-lint` i `chobart-lint-ratchet origin/<gałąź bazowa>` (CI musi mieć pobraną gałąź bazową). Licznik porównuje sumy per reguła, więc przeniesienie pliku nie oblewa.

`chobart-lint-baseline` uruchamia się raz, przy podpinaniu repo. Ponowne zamrożenie i każdy nowy wpis w `eslint-suppressions.json` wymaga akceptacji właściciela.
Błędów parsowania nie da się zamrozić: plik TS spoza `tsconfig` trzeba dopisać do `include` albo do `.lintignore`.

## Zasady

- Każda reguła jest błędem albo jest wyłączona; ostrzeżeń nie ma.
- TypeScript: `typescript-eslint` `strictTypeChecked`. React i hooks: `recommended`. Dostępność: `jsx-a11y` `recommended`.
- Dozwolone mimo `strictTypeChecked`: liczba w szablonie tekstu, skrót strzałkowy z funkcją `void` (`() => zrobCos()`), `throw` odpowiedzi React Routera (`Response`, wynik `data()`).
- Testy (`*.test.*`, `*.spec.*`, katalogi `test`, `tests`, `testing`, `e2e`, `__tests__`): wyłączone `no-non-null-assertion`, `no-unsafe-*`, `require-await`, `unbound-method`; w plikach testów bez JSX także `react-hooks/rules-of-hooks` (pomocniki `use*` to tam nie hooki).
- Katalogi `scripts/` i `bin/`: `no-console` wyłączone.
- Pakiety z `expo` w `dependencies` (szukane do trzech poziomów pod katalogiem repo): zabroniona destrukturyzacja `process.env` i dostęp `process.env[...]` — Expo wstawia wartość tylko przy zapisie `process.env.NAZWA`. Nie dotyczy plików `*.config.*`, `scripts/`, `bin/` i testów.
- Prettier: podwójne cudzysłowy, szerokość 120, przecinki na końcu, sortowanie importów, sortowanie klas Tailwinda (domyślny motyw Tailwind 4).
- Ignorowane: `.gitignore` repo oraz `build/`, `dist/`, `coverage/`, `.react-router/`, `.vercel/`, `.expo/`.
- Pliki śledzone w gicie, ale cudze lub generowane, repo wypisuje w `.lintignore` (ESLint) i `.prettierignore` (Prettier); składnia `.gitignore`. Pakiet nie zna ścieżek żadnego repo.

## Wyjątki

Jedyna dozwolona forma: komentarz nad linią, z nazwą reguły i powodem.

```ts
// eslint-disable-next-line no-console -- tymczasowy log do diagnozy
console.log(value);
```

Odrzucane: wyłączenie bez nazwy reguły, bez powodu, na cały plik lub blok, konfiguracja w komentarzu (`/* eslint … */`), nieużywane wyłączenie. Nie da się wyłączyć: `@typescript-eslint/no-floating-promises`, `@typescript-eslint/no-misused-promises`, `@typescript-eslint/ban-ts-comment`, żadnej reguły `react-hooks/*` ani reguł `eslint-comments`.

Każdy nowy wyjątek w PR wymaga akceptacji właściciela.

## Wersje

- Tag semver na każdą zmianę reguł; repo przypina tag, lockfile przypina commit.
- Przejście repo na nowy tag to osobna zmiana („bump”), razem z naprawą nowych błędów.
- ESLint 9, bo `eslint-plugin-react` i `eslint-plugin-jsx-a11y` nie obsługują jeszcze ESLint 10.
- `npm test` sprawdza, że każda reguła oblewa na przykładowym błędzie (`test/fixture/bad/`), a poprawny kod przechodzi (`test/fixture/good/`).
