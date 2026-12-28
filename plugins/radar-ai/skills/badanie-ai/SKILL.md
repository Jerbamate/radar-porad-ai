---
name: badanie-ai
description: Dogłębne badanie porad o modelach i narzędziach AI z orkiestracją agentów - do 40 zwiadowców na Haiku szuka, Opus 5.6 z effort high weryfikuje i syntetyzuje. Używaj na wyraźną prośbę o dogłębny research, bo zużywa dużo tokenów.
argument-hint: "<pytanie> [maks. liczba agentów, do 40]"
disable-model-invocation: true
---
# Badanie z orkiestracją agentów

Pytanie: $ARGUMENTS

1. Jeśli nie ma pytania, poproś o nie i zakończ.
2. Uruchom jednego agenta `radar-ai:syntetyk`. Przekaż mu pytanie, dzisiejszą datę, język odpowiedzi oraz limit zwiadowców (domyślnie 40, nigdy więcej). To on dobiera faktyczną liczbę, uruchamia zwiadowców i weryfikuje wyniki. Nie wysyłaj zwiadowców samodzielnie.
3. Gdy skończy, przekaż jego syntezę z zachowaniem linków, dat, luk i liczby agentów. Nie dodawaj tez spoza raportu.

## Gdy coś nie działa
- Limit równoległych agentów to domyślnie 64, a na komputerach z 4 GB pamięci lub mniej 32. Zmienia go `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`.
- Syntetyk uruchamia zwiadowców jako agentów zagnieżdżonych, więc `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` nie może wynosić 1.
- Bez dostępu do Opus 5.6 zmień pole `model` w `agents/syntetyk.md` na `inherit`.
