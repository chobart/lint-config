Status: zrobione (2.01.2027)

# Dependabot w bibliotece

## Po co

Repo aplikacji mają `.github/dependabot.yml`, to repo nie. Poprawki bezpieczeństwa są włączone w ustawieniach repo, ale bez pliku każda podatność dostaje osobny PR (2.01.2027: trzy PR-y naraz), a akcji GitHuba nikt nie podnosi.

## Decyzja

- Poprawki bezpieczeństwa: jedna paczka (grupa `bezpieczenstwo`).
- Akcje GitHuba: raz w miesiącu, jeden PR.
- Aktualizacje wersji npm wyłączone (`open-pull-requests-limit: 0`): wersje pakietów wyznaczają reguły, a zmiana reguł to nowa wersja pakietu i przejście każdego repo aplikacji na nowy tag. Robi to agent osobnym zadaniem.

Źródło: dokumentacja GitHuba, „Customizing Dependabot security PRs” — limit 0 wyłącza tylko aktualizacje wersji; grupy z `applies-to: security-updates` działają dalej.

## Kroki

- [x] Plik `.github/dependabot.yml`.
- [x] `npm test` zielony (39 z 39).
