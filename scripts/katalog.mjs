// Ręcznie zweryfikowany katalog. Po zmianie uruchom: npm run katalog
import { writeFileSync } from "node:fs";
const CC = "https://code.claude.com/docs/en/", PL = "https://platform.claude.com/docs/en/";
const PR = PL + "build-with-claude/prompt-engineering/", GEM = "https://ai.google.dev/gemini-api/docs/prompting-strategies";
const ASTRA = "https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra", CODEX = "https://developers.openai.com/cookbook/examples/codex/codex_prompting_guide/";

const kategorie = [
  ["prompty", "Prompty i modele", "Jak pisać do konkretnego modelu i co zmienić przy przejściu na nowszy."],
  ["nowosci-ai", "Śledzenie zmian", "Skille, które same sprawdzają dokumentację, changelogi i społeczność."],
  ["research", "Research", "Wyszukiwanie w wielu źródłach z cytatami i kontrolą faktów."],
  ["dokumentacja", "Aktualna dokumentacja", "Żeby agent korzystał z bieżących API, a nie z pamięci modelu."],
  ["kodowanie", "Kodowanie", "Plan, testy i małe kroki w pracy z agentem."],
  ["orkiestracja", "Orkiestracja agentów", "Tani model szuka, mocny model łączy wnioski."],
  ["koszty", "Koszty i kontekst", "Mniej tokenów na start sesji i na każdą wiadomość."],
  ["skille", "Tworzenie skilli", "Szukanie gotowych skilli i pisanie własnych."],
  ["bezpieczenstwo", "Bezpieczeństwo", "Co sprawdzić, zanim zainstalujesz cudzy kod."],
].map(([id, nazwa, opis]) => ({ id, nazwa, opis }));

const porady = [];
const p = (kat, dostawca, model, tytul, tresc, url, wydawca, typ = "oficjalne", data = null) =>
  porady.push({ kat, dostawca, model, tytul, tresc, url, wydawca, typ, data });

p("prompty", "claude", "Opus 5.6, Sonnet 5.6, Haiku 5.5, Fable 5.2", "Ustaw effort jawnie", "Domyślny poziom to high w Fable 5.2, a medium w Opus 5.6, Sonnet 5.6 i Haiku 5.5. Nie przenoś ustawień ze starszych modeli: porównaj kilka poziomów na własnych zadaniach.", PL + "build-with-claude/effort", "Anthropic");
p("prompty", "claude", "Opus 5.6, Haiku 5.5", "Zamień budget_tokens na effort", "Żądania z budżetem myślenia kończą się błędem 400. Ustaw thinking na adaptive albo pomiń to pole, a głębokość reguluj przez effort.", PL + "models/opus-5-6/migration-guide", "Anthropic");
p("prompty", "claude", "Opus 5.6", "Nie wymuszaj narzędzi przez tool_choice", "Wartości any i tool zwracają błąd 400. Zostaw auto lub none, a prośbę o użycie narzędzia wpisz do promptu.", PL + "models/opus-5-6/migration-guide", "Anthropic");
p("prompty", "claude", "Opus 5.6", "Poproś o plan przed działaniem", "W zadaniach programistycznych model potrafi zacząć od narzędzi bez zapowiedzi. Dodaj zdanie, żeby najpierw w jednym lub dwóch zdaniach powiedział, co zrobi.", PR + "prompting-claude-opus-5-6", "Anthropic");
p("prompty", "claude", "Opus 5.6, Fable 5.2", "Nie zmieniaj system promptu w trakcie rozmowy", "Edycja system promptu lub narzędzi w środku rozmowy może skończyć się błędem 400. Nowe instrukcje dopisuj w najnowszej wiadomości. Claude Code pilnuje tego sam.", PL + "models/fable-5-2/migration-guide", "Anthropic");
p("prompty", "claude", "Fable 5.2", "Zamiast „odpowiedz od razu” obniż effort", "Polecenie, by nie rozważać odpowiedzi, nie ogranicza myślenia od poziomu medium w górę. Usuń je i ustaw niższy effort.", PL + "models/fable-5-2/migration-guide", "Anthropic");
p("prompty", "claude", "Haiku 5.5", "Podaj dzisiejszą datę, gdy model wyszukuje", "Wpisz datę do system promptu lub opisu wyszukiwarki, raz na rozmowę. Unikaj „zawsze wyszukuj”, bo wywołuje zbędne zapytania.", PR + "prompting-claude-haiku-5-5", "Anthropic");
p("prompty", "claude", "Haiku 5.5", "Nie proś o wypisanie toku myślenia", "Takie polecenie w prompcie, skillu lub opisie narzędzia może skończyć się odmową. Podsumowanie rozumowania odczytasz z ustawień thinking.", PR + "prompting-claude-haiku-5-5", "Anthropic");
p("prompty", "claude", "Claude 4.6 i nowsze", "Oddzielaj części promptu znacznikami XML", "Instrukcje, kontekst i dane wejściowe trzymaj w osobnych tagach. Model rzadziej pomyli wtedy dane z poleceniem.", PR + "claude-prompting-best-practices", "Anthropic");
p("prompty", "gpt", "GPT-6.3 Astra", "Zacznij od obecnego promptu i odejmuj", "Usuwaj po jednej ogólnej instrukcji naraz i porównuj wyniki na tych samych zadaniach, z ustawieniami rozumowania używanymi produkcyjnie.", ASTRA, "OpenAI");
p("prompty", "gpt", "GPT-6.3 Astra", "Opisz, jak sprawdzić wynik", "W zadaniach bez nadzoru podaj sposób weryfikacji i zostaw swobodę metody. Poproś o pytanie przed zamianą oczekiwanego rezultatu na inny.", ASTRA, "OpenAI");
p("prompty", "gpt", "GPT-6.3 Astra", "Pozwól podważać założenia", "Napisz wprost, że model ma kwestionować założenia sprzeczne z dowodami i oceniać Twój sprzeciw merytorycznie, zamiast od razu ustępować.", ASTRA, "OpenAI");
p("prompty", "gemini", "Gemini 4, Gemini 3.5 Flash", "Usuń temperature, top_p i top_k", "Te parametry są wycofane w Gemini 4 i wariantach 3.5 Flash. Interactions API odrzuca top_k błędem 400.", GEM, "Google");
p("prompty", "gemini", "Gemini Helium, Gemini 4 Neon", "Zacznij od thinking_level high", "Poziom xhigh zostaw na trudne, wieloetapowe problemy. Przy prostych zadaniach wydłuża czas i może wyczerpać limit odpowiedzi.", "https://ai.google.dev/gemini-api/docs/thinking", "Google");
p("prompty", "gemini", "Gemini 3", "Długi kontekst najpierw, pytanie na końcu", "Wklej dokumenty lub kod, a polecenie umieść pod nimi, zaczynając np. od „Na podstawie powyższych informacji”.", GEM, "Google");
p("prompty", "inne", "Grok 4.7", "Dopisuj rozmowę, nie edytuj jej", "Odsyłaj zaszyfrowane rozumowanie w każdej turze i korzystaj z Responses API. Stały początek rozmowy pozwala używać pamięci podręcznej.", "https://docs.grok.com/developers/model-capabilities/text/best-practices", "xAI");
p("prompty", "inne", "DeepSeek V4 Pro, DeepSeek Flash", "Odsyłaj reasoning_content przy narzędziach", "Myślenie jest domyślnie włączone. Jeśli żądanie zawiera narzędzia, dołącz reasoning_content ze wszystkich poprzednich tur, inaczej dostaniesz błąd 400.", "https://api-docs.deepseek.com/guides/thinking_mode", "DeepSeek");
p("prompty", "inne", "Mistral", "Pokaż przykład odpowiedzi", "Pary wejście–wyjście poprawiają przede wszystkim zgodność z formatem. Unikaj nieostrych słów i sprzecznych reguł.", "https://docs.mistral.ai/models/best-practices", "Mistral");

p("nowosci-ai", "claude", "Claude Code", "/loop kończy się po 30 dniach", "Pętla działa tylko w otwartej sesji. Do stałego przeglądu użyj zadania w chmurze przez /schedule albo zadania w aplikacji Desktop.", CC + "scheduled-tasks", "Anthropic");
p("nowosci-ai", "claude", "Claude Code", "Zadanie w chmurze ma ograniczoną sieć", "Domyślne środowisko dopuszcza tylko wybrane domeny. Zanim zaplanujesz przegląd źródeł, dodaj ich adresy do listy dozwolonych.", CC + "routines", "Anthropic");

p("research", "gemini", "Gemini API", "Włącz Google Search przy świeżych faktach", "Do nowych lub rzadkich informacji włącz grounding, a do liczenia wykonywanie kodu. Jedno i drugie ogranicza zmyślone odpowiedzi.", GEM, "Google");
p("research", "inne", "Dowolny model", "Najpierw przejrzyj błędy, potem automatyzuj ocenę", "Ręcznie opisz próbkę wyników i pogrupuj błędy. Dopiero na tej podstawie buduj ocenę przez model, zamiast brać gotowe metryki.", "https://hamel.dev/blog/posts/evals-skills/index.html", "Hamel Husain", "ekspert", "2026-03-02");

p("dokumentacja", "gemini", "Dowolny agent", "Nieudane wyszukanie to nie odpowiedź", "Gdy dokumentacja zwraca błąd lub pustą listę, agent ma to powiedzieć, a nie odpowiadać z pamięci tak, jakby źródło sprawdził.", "https://github.com/google/skills/blob/main/plugins/cloud/google-cloud-developer/skills/retrieving-developer-knowledge/SKILL.md", "Google");

p("kodowanie", "claude", "Claude Code", "Daj polecenie, które potwierdzi wynik", "Wpisz do CLAUDE.md dokładne komendy testów, typów i lintera. Bez sprawdzalnego kryterium agent zbyt łatwo uznaje pracę za skończoną.", CC + "best-practices", "Anthropic");
p("kodowanie", "claude", "Claude Code", "Reguły bezwzględne przenieś do hooków", "Jeśli Claude mimo podkreśleń pomija zapis w CLAUDE.md, wymuś go hookiem lub regułą blokującą. Hook działa za każdym razem.", CC + "best-practices", "Anthropic");
p("kodowanie", "claude", "Claude Code", "Długie zadanie zacznij od /goal", "Podaj warunek zakończenia, który da się sprawdzić, na przykład przechodzące testy. Claude pracuje, aż warunek będzie spełniony.", CC + "whats-new", "Anthropic", "oficjalne", "2026-05-11");
p("kodowanie", "gpt", "Codex", "Trwałe zasady trzymaj w AGENTS.md", "Komendy testów, położenie komponentów i pliki generowane zapisz w repozytorium, a szczegóły zadania w prompcie. Samo Responses API tego pliku nie czyta.", CODEX, "OpenAI", "oficjalne", "2026-02-25");
p("kodowanie", "inne", "Dowolny agent", "Najpierw specyfikacja, potem małe commity", "Ustal problem i plan przed kodem. Zlecaj jedno zadanie naraz, po każdym uruchom testy i zapisz działający krok.", "https://addyosmani.com/blog/ai-coding-workflow/", "Addy Osmani", "ekspert", "2026-01-04");
p("kodowanie", "inne", "Dowolny agent", "Pisz kod, który agent łatwo przeszuka", "Jawne błędy, unikalne nazwy, brak zbiorczych reeksportów, powtarzalne testy i jedna komenda sprawdzająca całość.", "https://lucumr.pocoo.org/2026/2/9/a-language-for-agents/", "Armin Ronacher", "ekspert", "2026-02-09");

p("orkiestracja", "claude", "Claude Code", "40 agentów mieści się w domyślnym limicie", "Limit równoległych agentów to 64, a na komputerach z 4 GB pamięci lub mniej 32. Zmienia go CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS.", CC + "sub-agents", "Anthropic");
p("orkiestracja", "claude", "Claude Code", "Przypisz model i effort każdemu agentowi", "W pliku agenta ustaw model: haiku do wyszukiwania, a model: claude-opus-5-6 i effort: high do syntezy. Literówki w nazwach pól są ignorowane bez błędu.", CC + "sub-agents", "Anthropic");
p("orkiestracja", "claude", "Dane dla Claude 4", "Dopasuj liczbę agentów do pytania", "System badawczy Anthropic zużywał około 15 razy więcej tokenów niż czat. Prosty fakt to jeden agent, porównanie 2–4, a ponad 10 dopiero przy złożonym badaniu.", "https://www.anthropic.com/engineering/multi-agent-research-system", "Anthropic", "oficjalne", "2025-06-13");
p("orkiestracja", "inne", "Dowolny agent", "Jeden agent, jeden niezależny problem", "Równoległość ma sens przy co najmniej dwóch zadaniach bez wspólnego stanu. Każdemu agentowi podaj pełny kontekst, bo nie zna Twojej rozmowy.", "https://github.com/obra/superpowers/blob/main/skills/dispatching-parallel-agents/SKILL.md", "obra/superpowers", "ekspert");

p("koszty", "claude", "Claude Code", "/clear między niezwiązanymi zadaniami", "Stary kontekst kosztuje przy każdej kolejnej wiadomości. Nazwij sesję przez /clear nazwa, a wrócisz do niej przez /resume.", CC + "costs", "Anthropic");
p("koszty", "claude", "Claude Code", "CLAUDE.md do około 200 linii", "Plik wczytuje się w każdej sesji. Zostaw w nim rzeczy podstawowe, a instrukcje poszczególnych procesów przenieś do skilli.", CC + "costs", "Anthropic");
p("koszty", "claude", "Claude Code", "Wyłącz nieużywane serwery MCP", "Listę pokaże /mcp, a zajętość kontekstu /context. Narzędzia wiersza poleceń, takie jak gh, nie dokładają opisów do kontekstu.", CC + "costs", "Anthropic");
p("koszty", "claude", "Claude Code", "Długie wyniki zostaw podagentowi", "Testy, logi i dokumentację przetwarza osobny agent, a do rozmowy wraca tylko streszczenie. Do prostych prac wystarczy Haiku.", CC + "costs", "Anthropic");

p("skille", "inne", "Standard Agent Skills", "SKILL.md poniżej 500 linii", "Szczegóły przenieś do katalogu references i odwołuj się do nich najwyżej jeden poziom w głąb.", "https://agentskills.io/specification", "Agent Skills");
p("skille", "inne", "Standard Agent Skills", "Opis decyduje, czy skill się uruchomi", "Napisz, co skill robi i kiedy go użyć, słowami użytkownika. Limit to 1024 znaki, a nazwa musi być taka sama jak nazwa folderu.", "https://agentskills.io/specification", "Agent Skills");
p("skille", "claude", "Claude Code", "Zablokuj samodzielne uruchamianie skilli ze skutkami", "Wdrożenie, commit czy wysyłka wiadomości powinny mieć disable-model-invocation: true. Uruchomisz je wtedy tylko Ty.", CC + "skills", "Anthropic");

p("bezpieczenstwo", "claude", "Claude Code", "Plugin to kod z Twoimi uprawnieniami", "Zanim go włączysz, sprawdź źródło i listę składników. Nazwa marketplace niczego nie mówi o bezpieczeństwie pojedynczego pluginu.", CC + "plugins/security", "Anthropic");
p("bezpieczenstwo", "claude", "Claude Code", "Przeczytaj hooki, .mcp.json i bin/", "Panel szczegółów nie pokazuje, co uruchamiają hooki. Otwórz te pliki przed instalacją.", CC + "plugins/security", "Anthropic");
p("bezpieczenstwo", "claude", "Claude Code", "Wyłącz autoaktualizację niepewnych źródeł", "Sprawdzone pliki mogą zmienić się w tle. Przy włączonej autoaktualizacji Twoja wcześniejsza kontrola traci ważność.", CC + "plugins/security", "Anthropic");
p("bezpieczenstwo", "inne", "Dowolny agent", "Czysty skan nie oznacza bezpieczeństwa", "Skaner traktuj jako jeden z sygnałów i czytaj kod ryzykownych skilli. Nie uruchamiaj serwerów MCP z nieznanej konfiguracji tylko po to, żeby je sprawdzić.", "https://github.com/cisco-ai-defense/skill-scanner", "Cisco");

const skille = [];
// gwiazdki: przybliżone, odczytane 2026-12-28; zmiana: ostatni commit w tym dniu
const s = (kat, dostawca, repo, nazwa, opis, komenda, uwaga, gwiazdki, licencja, zmiana, oficjalny = false, sciezka = "") =>
  skille.push({ kat, dostawca, repo, nazwa, opis, komenda, uwaga, gwiazdki, licencja, zmiana, oficjalny, url: `https://github.com/${repo}${sciezka}` });

s("nowosci-ai", "claude", "costiash/claude-code-docs", "Live Docs", "Odpowiada na pytania o Claude Code, API i Agent SDK z cytatami, pokazuje zmiany w dokumentacji i sprawdza Twoją konfigurację.", "/plugin marketplace add costiash/claude-code-docs\n/plugin install live-docs@claude-code-docs", "Tylko macOS i Linux. Mały projekt społeczności.", "59", "MIT", "2026-12-27");
s("nowosci-ai", "claude", "ericbuess/claude-code-docs", "Claude Code Docs Mirror", "Lokalna kopia dokumentacji Claude Code, odświeżana co 3 godziny.", null, "Instalacja uruchamia skrypt z sieci, dlatego nie podajemy komendy: najpierw go przeczytaj. Bez wsparcia dla Windows.", "1 tys.", "MIT", "2026-12-27");
s("nowosci-ai", "claude", "marckrenn/claude-code-changelog", "Claude Code Changelog", "Archiwum zmian w promptach i flagach funkcji kolejnych wydań Claude Code.", null, "To repozytorium do obserwowania, nie skill. Projekt nieoficjalny.", "914", null, "2026-12-24");
s("nowosci-ai", "inne", "mvanhorn/last30days-skill", "Last 30 Days", "Zbiera opinie i porady z ostatnich 30 dni z Reddita, X, YouTube, Hacker News, GitHuba i sieci.", "npx skills add mvanhorn/last30days-skill -g", "Uruchamia lokalne skrypty i hook, a część źródeł wymaga kluczy API. Wpisy społeczności wymagają sprawdzenia.", "88 tys.", "MIT", "2026-12-21");
s("nowosci-ai", "inne", "zarazhangrui/follow-builders", "Follow Builders", "Streszcza wpisy osób tworzących AI, podcasty oraz blogi Anthropic Engineering i Claude.", "git clone https://github.com/zarazhangrui/follow-builders.git ~/.claude/skills/follow-builders\ncd ~/.claude/skills/follow-builders/scripts && npm install", "Według README nie wymaga kluczy API.", "7,3 tys.", "MIT", "2026-12-27");
s("prompty", "claude", "anthropics/skills", "claude-api", "Oficjalny przewodnik po API Claude: modele, parametry, migracja i audyt promptów pod aktualne modele.", "/plugin marketplace add anthropics/skills\n/plugin install claude-api@anthropic-agent-skills", "Claude Code może już go mieć wbudowanego.", null, "różne", "2026-12-22", true, "/tree/main/skills/claude-api");
s("prompty", "gpt", "openai/plugins", "OpenAI Developers", "Oficjalny plugin Codex z wiedzą o API, Agents SDK i aplikacjach ChatGPT.", null, "Zastępuje wycofane repozytorium openai/skills. Zawiera skill tworzący klucze API, więc sprawdź go przed włączeniem.", "13 tys.", "własnościowa", "2026-12-23", true, "/tree/main/plugins/openai-developers");
s("prompty", "gemini", "google-gemini/gemini-skills", "gemini-api-dev", "Aktualne nazwy modeli Gemini, zasady API i wzorce kodu.", "npx skills add google-gemini/gemini-skills --skill gemini-api-dev", "README zaznacza, że nie jest to oficjalnie wspierany produkt Google.", "8,4 tys.", "Apache-2.0", "2026-12-18", true);
s("prompty", "inne", "nidhinjs/prompt-master", "Prompt Master", "Zamienia szkic w prompt dopasowany do Claude, GPT, Gemini, Midjourney i innych narzędzi.", "git clone https://github.com/nidhinjs/prompt-master.git ~/.claude/skills/prompt-master", "Projekt społeczności. Profile modeli porównaj z dokumentacją producenta.", "17,5 tys.", "MIT", "2026-12-11");
s("research", "claude", "199-biotechnologies/claude-deep-research-skill", "Deep Research", "Prowadzi badanie etapami, z cytowaniem i oceną źródeł.", "git clone https://github.com/199-biotechnologies/claude-deep-research-skill.git ~/.claude/skills/deep-research", "Ostatnia zmiana w kwietniu 2026.", "1,2 tys.", "MIT", "2026-04-11");
s("research", "inne", "tavily-ai/skills", "Tavily Skills", "Wyszukiwanie, pobieranie stron i raporty z cytatami przez Tavily.", "npx skills add https://github.com/tavily-ai/skills", "Zapytania trafiają do Tavily. Wymaga konta.", "504", "MIT", "2026-12-03");
s("research", "inne", "firecrawl/skills", "Firecrawl Skills", "Pobieranie i przeszukiwanie stron do dalszej analizy.", "npx skills add firecrawl/skills", "Korzysta z usługi Firecrawl i wymaga klucza API.", "214", "ISC", "2026-12-25");
s("dokumentacja", "inne", "upstash/context7", "Context7", "Podaje agentowi aktualną dokumentację bibliotek i przykłady kodu.", "npx ctx7 setup", "Zapytania trafiają do usługi w chmurze. Zakłada klucz API.", "67 tys.", "MIT", "2026-12-25");
s("dokumentacja", "inne", "microsoftdocs/mcp", "Microsoft Learn", "Oficjalna dokumentacja Microsoftu i przykłady kodu przez MCP.", "/plugin install microsoft-docs@claude-plugins-official", null, null, "CC-BY-4.0", "2026-12-17", true);
s("dokumentacja", "gemini", "google/skills", "Google Skills", "Oficjalne skille do produktów Google, w tym wyszukiwanie w dokumentacji deweloperskiej.", "npx skills add google/skills", "Zestaw jest duży, instaluj tylko potrzebne skille.", "27,8 tys.", "Apache-2.0", "2026-12-27", true);
s("dokumentacja", "inne", "cloudflare/skills", "Cloudflare Skills", "Wiedza o platformie Cloudflare wraz z serwerem dokumentacji.", "/plugin marketplace add cloudflare/skills\n/plugin install cloudflare@cloudflare", "Dołącza też inne serwery MCP Cloudflare.", null, "Apache-2.0", "2026-12-17", true);
s("dokumentacja", "inne", "Umair/stalemap", "Stalemap", "Wykrywa zależności zmienione po dacie wiedzy modelu i dopisuje krótką notatkę do CLAUDE.md lub AGENTS.md.", "/plugin marketplace add Umair/stalemap", "Hook pobiera i uruchamia najnowszą wersję z npm przy każdej edycji pliku.", "101", "MIT", "2026-10-21");
s("kodowanie", "inne", "obra/superpowers", "Superpowers", "Zestaw procesów: planowanie, testy przed kodem, debugowanie i praca z podagentami.", "/plugin install superpowers@claude-plugins-official", "Dodaje hook uruchamiany na początku sesji.", "344 tys.", "MIT", "2026-12-12");
s("kodowanie", "claude", "shanraisshan/claude-code-best-practice", "Claude Code Best Practice", "Obszerny, często aktualizowany zbiór praktyk, wzorców i przykładów konfiguracji.", null, "Do czytania, nie do instalacji.", "76 tys.", "MIT", "2026-12-27");
s("kodowanie", "inne", "vercel-labs/agent-skills", "Vercel Agent Skills", "Dobre praktyki React i interfejsów oraz wdrażanie na Vercel.", "npx skills add vercel-labs/agent-skills", null, "36 tys.", "MIT", "2026-12-11", true);
s("orkiestracja", "inne", "wshobson/agents", "Agents", "93 pluginy z agentami i skillami dla Claude Code, Codex, Cursor i innych.", "/plugin marketplace add wshobson/agents", "Wybierz pojedyncze pluginy zamiast całego zestawu.", "44 tys.", "MIT", "2026-12-25");
s("orkiestracja", "inne", "DenisSergeevitch/agents-best-practices", "Agents Best Practices", "Wskazówki projektowania agentów niezależne od dostawcy modelu.", "npx skills add DenisSergeevitch/agents-best-practices -g", "Skill sam sprawdza i aktualizuje swoją kopię przy użyciu.", "2,5 tys.", "MIT", "2026-10-19");
s("koszty", "claude", "ryoppippi/ccusage", "ccusage", "Pokazuje zużycie tokenów i koszty na podstawie lokalnych plików Claude Code.", "npx ccusage@latest", null, "20 tys.", "MIT", "2026-12-27");
s("koszty", "inne", "rtk-ai/rtk", "RTK", "Skraca wyniki poleceń terminala, zanim trafią do kontekstu agenta.", "brew install rtk", "Skrócony wynik może pominąć istotny szczegół. Część projektu ma licencję BUSL.", "91 tys.", "Apache-2.0", "2026-12-26");
s("koszty", "claude", "anthropics/claude-plugins-official", "claude-md-management", "Oficjalny plugin, który ocenia i porządkuje pliki CLAUDE.md.", "/plugin install claude-md-management@claude-plugins-official", null, null, "Apache-2.0", "2026-12-18", true, "/tree/main/plugins/claude-md-management");
s("skille", "inne", "vercel-labs/skills", "find-skills", "Szuka skilli w katalogu skills.sh i pomaga je zainstalować.", "npx skills add vercel-labs/skills --skill find-skills", "Katalog zawiera skille osób trzecich. Sprawdź każdy przed instalacją.", "45 tys.", "MIT", "2026-12-23");
s("skille", "claude", "anthropics/skills", "skill-creator", "Oficjalny skill do tworzenia, testowania i poprawiania skilli.", "/plugin install skill-creator@claude-plugins-official", null, null, "różne", "2026-12-22", true, "/tree/main/skills/skill-creator");
s("skille", "claude", "hesreallyhim/awesome-claude-code", "Awesome Claude Code", "Wybrana ręcznie lista skilli, hooków i narzędzi do Claude Code.", null, "Lista linków, nie skill.", "61 tys.", "własna", "2026-12-27");
s("bezpieczenstwo", "inne", "snyk/agent-scan", "Snyk Agent Scan", "Sprawdza konfiguracje MCP i skille pod kątem wstrzykiwania poleceń i podatności.", "uvx snyk-agent-scan@latest", "Uruchamia sprawdzane serwery MCP i wysyła treść do usługi Snyk. Wymaga tokenu.", "3,4 tys.", "Apache-2.0", "2026-12-24");
s("bezpieczenstwo", "inne", "cisco-ai-defense/skill-scanner", "Cisco Skill Scanner", "Skanuje skille regułami i analizą przepływu danych, opcjonalnie także modelem.", "uv pip install cisco-ai-skill-scanner", "Opcja --use-llm wysyła pliki do wybranego dostawcy modelu.", "2,9 tys.", "Apache-2.0", "2026-12-21");
s("bezpieczenstwo", "inne", "NVIDIA/skillspector", "SkillSpector", "Ocenia ryzyko skilli Claude Code, Codex i MCP oraz podaje werdykt.", "uv tool install --python 3.13 skillspector", "Analiza modelem jest domyślnie włączona, wyłącza ją --no-llm.", "31 tys.", "Apache-2.0", "2026-12-18");

const kat = new Set(kategorie.map((k) => k.id));
for (const x of [...porady, ...skille]) {
  if (!kat.has(x.kat)) throw new Error("Nieznana kategoria: " + x.kat);
  if (!["claude", "gpt", "gemini", "inne"].includes(x.dostawca)) throw new Error("Nieznany dostawca: " + x.dostawca);
  if (new URL(x.url).protocol !== "https:") throw new Error("Zły adres: " + x.url);
}
writeFileSync(new URL("../public/data/katalog.json", import.meta.url), JSON.stringify({ sprawdzono: "2026-12-28", kategorie, porady, skille }, null, 1) + "\n");
console.log(`${porady.length} porad, ${skille.length} skilli`);
