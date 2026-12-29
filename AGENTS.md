# lint-config

Wspólna konfiguracja ESLint i Prettier dla repo JS/TS. Użycie i zasady reguł: `README.md`. Plany: `plans/`.

Pisz po polsku.

## Zmiana w pakiecie

- Każda decyzja konfiguracji ma plik w `test/fixture/bad` (musi oblać) albo `test/fixture/good` (musi przejść). Najpierw plik, potem zmiana konfiguracji. `npm test` przed commitem.
- Złagodzenie reguły wymaga pomiaru na repo aplikacji: liczby przed i po w opisie PR. Jeden uciążliwy przypadek to za mało.
- Pakiet nie zna ścieżek żadnego repo. Pomijanie plików należy do repo aplikacji (`.lintignore`, `.prettierignore`).
- Komendy `bin/` przyjmują tylko flagi, które nie osłabiają reguł. Nowa flaga = test w `test/bin.test.js`.
- Repo jest publiczne: bez nazw klientów, sekretów i treści z prywatnych repo.

## Wydanie

- Zmiana reguł = nowa wersja w `package.json` i tag `vX.Y.Z` na `main` po scaleniu.
- Repo aplikacji przechodzi na nowy tag osobną zmianą, razem z naprawą albo zamrożeniem nowych błędów.
