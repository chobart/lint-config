# Plan: reguły zmiennych środowiskowych w aplikacjach Expo (v1.2.0)

Status: zrobione, czeka na przegląd PR (2026-12-29).

## Problem

- Repo z aplikacją Expo przed przejściem na pakiet miało `eslint-config-expo` z regułami `expo/no-env-var-destructuring` i `expo/no-dynamic-env-var`. Po przejściu na pakiet znikły.
- Expo wstawia wartości `EXPO_PUBLIC_*` do paczki tylko tam, gdzie kod pisze `process.env.NAZWA`. Destrukturyzacja i dostęp po obliczonej nazwie dają w aplikacji `undefined` bez błędu builda.

## Pomiar (2026-12-29, pięć repo, same dwie reguły pluginu 1.2.1 na wszystkich plikach)

| Repo            | Plików | Trafień | Gdzie                                                |
| --------------- | ------ | ------- | ---------------------------------------------------- |
| A (web)         | 614    | 4       | kod serwera 2, testy E2E 2                           |
| B (web + Expo)  | 2538   | 12      | kod serwera 2, testy E2E 8, konfiguracja narzędzia 2 |
| C (web + Expo)  | 655    | 0       | —                                                    |
| D (web + Swift) | 246    | 0       | —                                                    |
| E (biblioteka)  | 55     | 0       | —                                                    |

Wszystkie 16 trafień leży poza kodem aplikacji Expo i jest poprawnym kodem Node. Reguła włączona wszędzie dawałaby same fałszywe trafienia.

## Decyzje

1. Reguły działają tylko w pakietach, których `package.json` ma `expo` w `dependencies`. Pakiet znajduje je sam przy starcie (do trzech poziomów od katalogu repo, bez `node_modules` i katalogów z kropką) — nie zna ścieżek żadnego repo.
2. W takich pakietach pomijane są pliki uruchamiane w Node: `*.config.*`, `scripts/`, `bin/` i testy.
3. Zapis przez `no-restricted-syntax`, bez `eslint-plugin-expo`:
   - plugin 1.2.1 ma `engines.node` bez Node 20 (pakiet deklaruje `>=20.9.0`) i `eslint` w `dependencies`;
   - reguła pluginu o dostępie dynamicznym patrzy tylko na deklaracje zmiennych; selektor łapie każde `process.env[...]`;
   - komunikat po polsku mówi, co napisać zamiast.
4. Katalog `.expo/` jest pomijany jak `.react-router/`: Expo zapisuje w nim przy każdym starcie plik typów tras z `/* eslint-disable */`, a pakiet czyta tylko `.gitignore` z katalogu repo (szablon Expo ignoruje `.expo/` w `.gitignore` aplikacji mobilnej). Zmierzone na świeżej aplikacji po pierwszym buildzie: 4 błędy w `.expo/types/router.d.ts`. Śledzonych plików w `.expo/` w pięciu repo: 0.
5. Reguły `use-dom-exports` i `prefer-box-shadow` z pluginu: poza zakresem (żadne repo ich nie miało jako błąd).

## Kroki

- [x] Pliki `test/fixture/bad/expo-app/` (oba błędy) i `test/fixture/good/` (ten sam kod poza pakietem Expo, plik konfiguracji w pakiecie Expo, poprawny zapis w pakiecie Expo).
- [x] Konfiguracja, `npm test`: 38 z 38 (przed zmianą konfiguracji oba nowe przypadki czerwone).
- [x] Pomiar konfiguracją pakietu na kodzie aplikacji Expo: repo B 1104 pliki, repo C 177 plików — 0 trafień w obu; reguła obejmuje pliki aplikacji, pomija pliki konfiguracji i kod web (`--print-config`).
- [x] README (§ Zasady), wersja 1.2.0.
- [x] PR.
- [x] `.expo/` w pomijanych: przykład `test/fixture/good/expo-app/.expo/`, przed zmianą 5 testów czerwonych.
- [ ] Po scaleniu: tag `v1.2.0` na `main` (właściciel albo na jego polecenie).
