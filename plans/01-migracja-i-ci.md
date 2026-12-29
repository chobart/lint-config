# Plan: ścieżka migracji, pomijanie ścieżek w repo, CI (v1.1.0)

Status: zrobione, czeka na przegląd PR (2026-12-29).

## Problem

- Pakietu używa jedno repo z pięciu. Pozostałe mają setki–tysiące błędów względem `strictTypeChecked`, a pakiet nie daje sposobu na wejście bez naprawy wszystkiego naraz.
- Repo nie ma jak pominąć śledzonych plików cudzych lub generowanych (PR 3: ignorowanie należy do repo aplikacji, ale ESLint czytał tylko `.gitignore`).
- Pakiet nie ma CI ani dokumentu dla agentów.

## Decyzje

1. **Zamrożenie zamiast łagodzenia reguł.** Wbudowany mechanizm ESLint 9 („bulk suppressions”): stare błędy w `eslint-suppressions.json` repo aplikacji, nowe oblewają. Reguły zostają te same we wszystkich repo.
2. **Licznik tylko maleje.** `chobart-lint-ratchet <ref>` porównuje sumy per reguła z gałęzią bazową; wzrost = błąd. Sumy per reguła, nie per plik, żeby przeniesienie pliku nie oblewało.
3. **Zamrażanie osobną komendą** (`chobart-lint-baseline`), nie flagą `chobart-lint`: bramka nigdy nie może sama dopisać zamrożeń.
4. **`.lintignore` w repo aplikacji** (składnia `.gitignore`), obok `.prettierignore`. Pakiet nie zna ścieżek żadnego repo.
5. Zmiany konfiguracji reguł tylko tam, gdzie pomiar na czterech repo pokaże fałszywe alarmy (wyniki: sekcja „Pomiar”).

## Kroki

- [x] `chobart-lint`: dopuścić `--prune-suppressions`.
- [x] `chobart-lint-baseline`, `chobart-lint-ratchet` + testy.
- [x] `.lintignore` + test.
- [x] Poprawki konfiguracji z pomiaru + pliki fixture.
- [x] CI (`npm test` na PR i `main`).
- [x] `AGENTS.md`, `CLAUDE.md`, README, wersja 1.1.0.

## Pomiar

Liczba błędów ESLint na gałęziach głównych repo, 2026-12-29 (bez zmian w kodzie repo):

| Repo | v1.0.1 | v1.1.0 | Uwagi |
|---|---|---|---|
| com | 1135 | 374 | |
| com-docs | 918 | 871 | 780 w zminifikowanym cudzym pliku: do `.lintignore` |
| tenis.pisz.pl | 4737 | 1309 | web + aplikacja Expo |
| home-command | 7222 | 2634 | 1431 to `no-unnecessary-type-assertion` (autofix) |
| screendog | nie zmierzono (`npm ci` padał na npm 11) | 383 | |

Skąd spadek: liczba w szablonie i skrót strzałkowy (ok. 630 w com, 1970 w tenisie, 1020 w home-command), `throw` odpowiedzi React Routera (32–48 na repo), reguły `any` / `!` / atrap w testach (76% zgłoszeń home-command).
Reguły React Native: `react/*` i `jsx-a11y/*` nie dały fałszywych alarmów poza własnym propem `role` (stąd `ignoreNonDOM`); osobny wariant dla Expo nie jest potrzebny.

## Odłożone

- `eslint-plugin-import` (com używa dziś): osobna decyzja.
- Format całych repo Prettierem pakietu (com 588 plików, home-command 2746): osobna zmiana per repo, koliduje z każdą otwartą gałęzią.

## Sprawdzenie

`npm test` zielony; próba na kopii repo aplikacji: zamrożenie → `chobart-lint` zielony → nowy błąd oblewa → `chobart-lint-ratchet` oblewa po dopisaniu zamrożenia.
