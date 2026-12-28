#!/usr/bin/env node
// Pobiera nowości z zaufanych źródeł (zrodla.json). Node 20+, bez zależności.
// Użycie: node pobierz-nowosci.mjs [--dni 14] [--dostawca claude|gpt|gemini|inne] [--typ oficjalne|ekspert|wywiad|badanie|repo|hackathon] [--limit 60] [--out plik.json]
// Kod wyjścia 1 tylko wtedy, gdy nie odpowiedziało żadne źródło.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const MIESIACE = "January|February|March|April|May|June|July|August|September|October|November|December";

const ENCJE = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const encje = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (calosc, k) => {
    if (k[0] !== "#") return ENCJE[k.toLowerCase()] ?? calosc;
    const kod = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
    return kod > 0 && kod <= 0x10ffff ? String.fromCodePoint(kod) : "";
  });

export function czysty(s = "", max = 200) {
  const t = encje(encje(s.replace(/<!\[CDATA\[|\]\]>/g, "")).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

const bezMarkdown = (s) =>
  s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\{#[^}]*\}/g, "").replace(/\*\*|`/g, "");

export function bezpiecznyUrl(u) {
  try {
    const url = new URL(encje(u.trim()));
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

const dzien = (s) => {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};

export function parsujFeed(xml) {
  const wpisy = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? [];
  return wpisy.flatMap((w) => {
    const tag = (n) => w.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`))?.[1];
    const linki = w.match(/<link\s[^>]*>/g) ?? [];
    const atom = linki.find((l) => /rel="alternate"/.test(l)) ?? linki.find((l) => !/rel=/.test(l));
    const link = tag("link")?.replace(/<!\[CDATA\[|\]\]>/g, "") || atom?.match(/href="([^"]+)"/)?.[1];
    const url = link && bezpiecznyUrl(link);
    const data = dzien(tag("pubDate") ?? tag("published") ?? tag("updated") ?? "");
    const tytul = czysty(tag("title"));
    return url && data && tytul ? [{ tytul, url, data }] : [];
  });
}

export function parsujMd(md, strona) {
  const re = new RegExp(`^#{2,3} ((?:${MIESIACE}) \\d{1,2}, \\d{4}).*$`, "gm");
  const naglowki = [...md.matchAll(re)];
  return naglowki.flatMap((n, i) => {
    const tresc = md.slice(n.index + n[0].length, naglowki[i + 1]?.index ?? md.length);
    const data = dzien(n[1] + " UTC");
    return tresc
      .split(/^[*-] +/m)
      .slice(1)
      .map((p) => ({ tytul: czysty(bezMarkdown(p.split(/\n\s*\n|\n\s*[*-] /)[0]), 220), url: strona, data }))
      .filter((p) => p.tytul && data);
  });
}

export function parsujAnthropic(html) {
  // Strona nie ma RSS. Wpisy są w osadzonym JSON-ie: "title":…,"description":…,"date":"RRRR-MM-DD","href":"/…"
  const wynik = new Map();
  const re = /"title":"([^"]+)","description":"[^"]*","date":"(\d{4}-\d\d-\d\d)","href":"(\/[^"]+)"/g;
  for (const [, tytul, data, sciezka] of html.replace(/\\"/g, '"').matchAll(re))
    wynik.set(sciezka, { tytul: czysty(tytul), url: "https://www.anthropic.com" + sciezka, data });
  return [...wynik.values()];
}

export const parsujGithub = (json) =>
  JSON.parse(json).items.flatMap((x) => {
    const url = bezpiecznyUrl(x.html_url), data = dzien(x.created_at);
    return url && data ? [{ tytul: czysty(x.full_name), opis: czysty(x.description ?? "", 180), gwiazdki: Number(x.stargazers_count) || 0, url, data }] : [];
  });

// Podcasty ogólne mają `filtr` (wzorzec tytułu), kanały wideo mają `pomin` (fragment adresu, np. /shorts/).
export const wybierz = (wpisy, { filtr, pomin }) =>
  wpisy.filter((w) => (!filtr || new RegExp(filtr, "i").test(w.tytul)) && (!pomin || !w.url.includes(pomin)));

async function pobierz(zrodlo) {
  const github = zrodlo.format === "github";
  const adres = zrodlo.url.replace("{30dni}", dzien(Date.now() - 30 * 864e5));
  // Token (opcjonalny, w GitHub Actions) trafia wyłącznie do api.github.com.
  const token = github && adres.startsWith("https://api.github.com/") && process.env.GITHUB_TOKEN;
  const r = await fetch(adres, {
    headers: { "user-agent": "radar-porad-ai/1.0", ...(token && { authorization: "Bearer " + token }) },
    signal: AbortSignal.timeout(25_000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const t = await r.text();
  const wpisy =
    zrodlo.format === "md" ? parsujMd(t, zrodlo.strona)
    : zrodlo.format === "anthropic-html" ? parsujAnthropic(t)
    : github ? parsujGithub(t)
    : parsujFeed(t);
  if (!wpisy.length) throw new Error("brak rozpoznanych wpisów (zmienił się format?)");
  return wybierz(wpisy, zrodlo)
    .sort((a, b) => (github ? b.gwiazdki - a.gwiazdki : b.data.localeCompare(a.data)))
    .slice(0, zrodlo.limit ?? 10)
    .map((w) => ({ ...w, zrodlo: zrodlo.id, nazwa: zrodlo.nazwa, dostawca: zrodlo.dostawca, typ: zrodlo.typ }));
}

export async function zbierz({ dostawca, typ, dni, limit = 300 } = {}) {
  const wszystkie = JSON.parse(await readFile(new URL("./zrodla.json", import.meta.url), "utf8"));
  const zrodla = wszystkie.filter((z) => (!dostawca || z.dostawca === dostawca) && (!typ || z.typ === typ));
  if (!zrodla.length) throw new Error(`Brak źródeł dla: ${[dostawca, typ].filter(Boolean).join(", ")}`);
  const wyniki = await Promise.allSettled(zrodla.map(pobierz));
  const jutro = dzien(Date.now() + 864e5);
  const od = dni ? dzien(Date.now() - dni * 864e5) : "";
  const widziane = new Set();
  const wpisy = wyniki
    .flatMap((w) => (w.status === "fulfilled" ? w.value : []))
    .filter((w) => w.data >= od && w.data <= jutro)
    .filter((w) => {
      const k = w.url + "|" + w.tytul;
      return widziane.has(k) ? false : widziane.add(k);
    })
    .sort((a, b) => b.data.localeCompare(a.data))
    .slice(0, limit);
  const bledy = wyniki.flatMap((w, i) =>
    w.status === "rejected" ? [{ zrodlo: zrodla[i].id, blad: String(w.reason?.message ?? w.reason) }] : []);
  return { zaktualizowano: new Date().toISOString(), zrodel: zrodla.length, bledy, wpisy };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (n) => {
    const i = process.argv.indexOf("--" + n);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const liczba = (n) => (arg(n) === undefined ? undefined : Number(arg(n)));
  const wynik = await zbierz({ dostawca: arg("dostawca"), typ: arg("typ"), dni: liczba("dni"), limit: liczba("limit") });
  for (const b of wynik.bledy) console.error(`Źródło ${b.zrodlo}: ${b.blad}`);
  if (wynik.bledy.length === wynik.zrodel) {
    console.error("Żadne źródło nie odpowiedziało, nic nie zapisuję.");
    process.exit(1);
  }
  const json = JSON.stringify(wynik, null, 1) + "\n";
  if (arg("out")) {
    await writeFile(arg("out"), json);
    console.error(`Zapisano ${wynik.wpisy.length} wpisów do ${arg("out")}`);
  } else process.stdout.write(json);
}
