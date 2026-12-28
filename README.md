# Radar porad AI

Strona ze sprawdzonymi poradami i skillami do pracy z Claude, GPT, Gemini i innymi modelami oraz plugin do Claude Code, który wyszukuje takie porady na bieżąco.

## Plugin `radar-ai`

| Skill | Do czego służy |
|---|---|
| `/radar-ai:radar-porad` | przegląd nowości z oficjalnych kanałów |
| `/radar-ai:badanie-ai` | dogłębne badanie: do 40 agentów na Haiku szuka, Opus 5.6 (effort high) weryfikuje i syntetyzuje |
| `/radar-ai:porady-modelu` | zalecenia producenta dla wybranego modelu i poprawa promptu |
| `/radar-ai:sprawdz-skill` | kontrola cudzego skilla przed instalacją |

Instalacja w Claude Code:

```
/plugin marketplace add Jerbamate/radar-porad-ai
/plugin install radar-ai@radar-porad-ai
```

Z lokalnego folderu: `claude --plugin-dir ./plugins/radar-ai`.

`badanie-ai` zużywa dużo tokenów, więc uruchamia się tylko ręcznie. Mniejszy limit podasz w pytaniu, np. „maks. 5 agentów”.

## Strona

Statyczne pliki w `public/`, bez kroku budowania.

- `public/data/nowosci.json` odświeża codziennie `.github/workflows/nowosci.yml` na podstawie `plugins/radar-ai/skills/radar-porad/scripts/zrodla.json`. Ręcznie: `npm run nowosci`.
- `public/data/katalog.json` powstaje z `scripts/katalog.mjs` poleceniem `npm run katalog`. Ten katalog jest redagowany ręcznie i **nie** aktualizuje się sam. Data sprawdzenia jest na stronie.
- Zakładkę „Najważniejsze” układa `public/waznosc.js` według jawnych reguł, bez modelu AI. Polecane porady wskazuje lista `TOP` w `scripts/katalog.mjs`.
- Rodzaje źródeł: `oficjalne`, `ekspert`, `wywiad` (także wystąpienia), `badanie` (arXiv, często przed recenzją), `hackathon`, `repo` (nowe repozytoria z GitHuba, niesprawdzone).
- Testy: `npm test`.

## Transkrypcje: do podłączenia

Jeszcze niezaimplementowane. Wywiady są w Nowościach jako linki z dopiskiem „Transkrypcja: wkrótce”. Miejsca do zmiany znajdziesz poleceniem `git grep "TODO(transkrypcje)"`:

- `public/app.js`: link do transkrypcji przy wpisie, który ma pole `transkrypcja`
- `plugins/radar-ai/agents/syntetyk.md`: narzędzie do transkrypcji w badaniu
- `scripts/katalog.mjs`: porady z kolejnych wywiadów, z osobą i minutą nagrania

Uwaga: `npm run nowosci` codziennie nadpisuje `nowosci.json`, więc pole `transkrypcja` musi dodawać skrypt pobierający, nie ręczna edycja.

Opisy cudzych skilli powstały na podstawie ich dokumentacji. Nie są audytem bezpieczeństwa.
