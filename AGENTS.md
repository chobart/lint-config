# lint-config

Wspólna konfiguracja ESLint i Prettier dla repo JS/TS. Użycie i zasady reguł: `README.md`. Plany: `plans/`.

Pisz po polsku.

## Zmiana w pakiecie

- Każda decyzja konfiguracji ma plik w `test/fixture/bad` (musi oblać) albo `test/fixture/good` (musi przejść). Najpierw plik, potem zmiana konfiguracji. `npm test` przed commitem.
- Złagodzenie reguły wymaga pomiaru na repo aplikacji: liczby przed i po w opisie PR. Jeden uciążliwy przypadek to za mało.
- Pakiet nie zna ścieżek żadnego repo. Pomijanie plików należy do repo aplikacji (`.lintignore`, `.prettierignore`).
- Komendy `bin/` przyjmują tylko flagi, które nie osłabiają reguł. Nowa flaga = test w `test/bin.test.js`.
- Repo jest publiczne: bez nazw klientów, sekretów i treści z prywatnych repo.

## Pytanie do właściciela

- Potrzebujesz czegoś, co może dać tylko właściciel (zgoda, klucz, wybór): issue „Potrzebne: <co>” z etykietą `czeka-na-barta`, pisane dla sesji, która nie zna tej rozmowy. Odpowiedź w issue nie budzi sesji: czytasz ją sam na początku tury i przed końcem pracy, a każdą wiadomość do właściciela kończysz listą swoich otwartych blokad.

## Link do sesji

- Każde issue, każdy komentarz (w issue i w PR) i każdy opis PR ma linię `Sesja Claude: <link sesji>`: przez link właściciel wraca do sesji, która to napisała.
- Sesja w chmurze: `https://claude.ai/code/session_…`. Sesja na komputerze: gdy zmienna `CLAUDE_CODE_BRIDGE_SESSION_ID` jest niepusta, `https://claude.ai/code/<jej wartość>`; gdy pusta (tak jest w aplikacji), pole `link` z narzędzia `get_session` (`session_id: "self"`), postać `claude://…/local_…` (otwiera sesję na komputerze z aplikacją). Link bierzesz sam; właściciel adresów sesji nie podaje. Subagent: link sesji, która go uruchomiła.
- `Sesja Claude: brak — <powód>` tylko dla tekstu spoza sesji Claude (automat) i sesji w samym terminalu.

## Wydanie

- Zmiana reguł = nowa wersja w `package.json` i tag `vX.Y.Z` na `main` po scaleniu.
- Repo aplikacji przechodzi na nowy tag osobną zmianą, razem z naprawą albo zamrożeniem nowych błędów.
