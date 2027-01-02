Status: zrobione (2.01.2027, lint-config#11)

# Link do sesji w każdym issue, komentarzu i PR

Polecenie właściciela (2.01.2027). Repo nie miało tej zasady: w 7 ostatnich PR-ach linku nie ma żaden.

## Kroki

1. `AGENTS.md`: sekcja „Link do sesji” — co ma linię, skąd link, kiedy wolno „brak”. Sprawdzenie: `npm test`.

## Adres klikalny z każdego urządzenia (2.01.2027)

Sesja w terminalu ze zdalnym sterowaniem bierze adres z `CLAUDE_CODE_BRIDGE_SESSION_ID`. W aplikacji zmienna jest pusta (pomiar 2.01), więc adres strony zdalnej podaje właściciel raz na sesję; do tego czasu wpisywany jest adres `claude://…`.

## Bez proszenia właściciela (2.01.2027)

Prośba o adres strony zdalnej usunięta (wiadomość właściciela: sesja nie ma go o to prosić). Sesja na komputerze: zmienna `CLAUDE_CODE_BRIDGE_SESSION_ID` niepusta → adres `https://`; pusta → `link` z `get_session`.
