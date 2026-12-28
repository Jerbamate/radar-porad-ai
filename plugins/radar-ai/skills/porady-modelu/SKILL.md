---
name: porady-modelu
description: Znajduje aktualne oficjalne zalecenia producenta dla konkretnego modelu AI i poprawia według nich prompt, system prompt, CLAUDE.md lub AGENTS.md. Użyj, gdy ktoś zmienia model, migruje prompt albo pyta, jak pisać do Claude, GPT, Gemini, Mistral lub innego modelu.
argument-hint: "<model> [plik lub prompt]"
---
# Porady dla modelu

Argumenty: $ARGUMENTS

1. Ustal dokładny model. Jeśli ktoś podał rodzinę („Claude”, „GPT”), sprawdź w dokumentacji, który jest najnowszy. Nie polegaj na pamięci.
2. Otwórz oficjalne źródła:
   - Claude: https://platform.claude.com/llms.txt → strony o promptowaniu, migracji i effort dla tego modelu
   - Claude Code: https://code.claude.com/docs/llms.txt
   - GPT i Codex: https://developers.openai.com/api/docs/guides/latest-model
   - Gemini: https://ai.google.dev/gemini-api/docs/prompting-strategies.md.txt oraz `changelog.md.txt` w tym samym katalogu
   - pozostałe: dokumentacja producenta
3. Wypisz najwyżej 8 zaleceń, które dotyczą tego modelu, każde z linkiem. Oddziel zmiany niekompatybilne od wskazówek stylu.
4. Jeśli podano prompt lub plik, pokaż konkretne zmiany i przy każdej zalecenie, z którego wynika. Nie zmieniaj celu promptu. Plik edytuj tylko wtedy, gdy użytkownik o to prosił.
5. Zaproponuj sprawdzenie: te same 3–5 zadań na starej i nowej wersji, jedna zmiana naraz.

Jeśli producent nie publikuje zaleceń dla tego modelu, powiedz to wprost zamiast przenosić porady z innego.
