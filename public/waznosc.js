// Ranking nowości do zakładki „Najważniejsze”. Ocenia tylko tytuł, źródło i datę, więc jest przybliżeniem.
const MODEL = /\b(Claude (Opus|Sonnet|Haiku|Fable)|GPT.\d|Gemini (\d|[A-Z][a-z]+)|Mistral \d|Llama \d|Grok \d|DeepSeek V\d|Qwen ?\d)/;
const REGULY = [
  { powod: "Może zepsuć działający kod", waga: 60, ok: (t, w) => w.typ === "oficjalne" && /can break|breaking change|deprecat|shut ?down|no longer (available|supported)|retir(ed|ing|ement)/i.test(t) },
  { powod: "Nowy model", waga: 50, ok: (t, w) => w.typ === "oficjalne" && MODEL.test(t) && /launched|generally available|^introducing|released/i.test(t) },
  { powod: "Praktyczny poradnik", waga: 45, ok: (t) => /\btips\b|best practices|\bhow (i|we|to)\b|get the most|\bguide\b|lessons|for developers|everything new/i.test(t) },
  { powod: "Zmiana ustawień lub ceny", waga: 40, ok: (t, w) => w.typ === "oficjalne" && /\bdefault\b|\bpricing\b|\brequires?\b/i.test(t) },
  { powod: "Nowa funkcja", waga: 25, ok: (t, w) => w.typ === "oficjalne" && /launched|generally available|^introducing|\bcan now\b/i.test(t) },
  { powod: "Praca z agentami", waga: 20, ok: (t) => /\bagent(s|ic)?\b|\bcoding\b|code review|\bskills?\b|\bMCP\b|prompt|\bevals?\b|claude code|codex/i.test(t) },
];
// Wydania z samym numerem wersji, zajawki i tematy spoza pracy z modelami.
const SZUM = /^v?\d[\d.]*$|release: \d|secret scanning|\bmusic\b|lyria|datasette|holiday|carols|year in review|cost and usage reports/i;

export function ocen(w, dzis) {
  if (SZUM.test(w.tytul)) return null;
  const trafione = REGULY.filter((r) => r.ok(w.tytul, w));
  if (!trafione.length) return null;
  const wiek = Math.max(0, (Date.parse(dzis) - Date.parse(w.data)) / 864e5);
  if (wiek > 14) return null;
  return { ...w, powod: trafione[0].powod, punkty: trafione[0].waga + 5 * (trafione.length - 1) - 2 * wiek };
}

export function najwazniejsze(wpisy, dzis, { ile = 8, naZrodlo = 3 } = {}) {
  const licznik = {}, tytuly = new Set();
  return wpisy.map((w) => ocen(w, dzis)).filter(Boolean)
    .sort((a, b) => b.punkty - a.punkty || b.data.localeCompare(a.data))
    .filter((w) => {
      if (tytuly.has(w.tytul) || (licznik[w.zrodlo] ?? 0) >= naZrodlo) return false;
      tytuly.add(w.tytul);
      licznik[w.zrodlo] = (licznik[w.zrodlo] ?? 0) + 1;
      return true;
    })
    .slice(0, ile);
}
