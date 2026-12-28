import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { bezpiecznyUrl, czysty, parsujAnthropic, parsujFeed, parsujGithub, parsujMd, wybierz } from "../plugins/radar-ai/skills/radar-porad/scripts/pobierz-nowosci.mjs";
import { najwazniejsze } from "../public/waznosc.js";
const czytaj = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("RSS i Atom: tytuł, adres i data", () => {
  const rss = `<item><title><![CDATA[A & B]]></title><link>https://a.pl/x</link><pubDate>Tue, 22 Dec 2026 12:00:42 GMT</pubDate></item>`;
  assert.deepEqual(parsujFeed(rss), [{ tytul: "A & B", url: "https://a.pl/x", data: "2026-12-22" }]);
  const atom = `<entry><title>v2</title><link rel="alternate" href="https://a.pl/v2"/><updated>2026-12-24T01:00:00Z</updated></entry>`;
  assert.deepEqual(parsujFeed(atom), [{ tytul: "v2", url: "https://a.pl/v2", data: "2026-12-24" }]);
});
test("odrzuca adresy inne niż https i wpisy bez daty", () => {
  assert.equal(bezpiecznyUrl("javascript:alert(1)"), null);
  assert.equal(bezpiecznyUrl("http://a.pl"), null);
  assert.deepEqual(parsujFeed(`<item><title>x</title><link>javascript:alert(1)</link><pubDate>Tue, 22 Dec 2026 12:00:42 GMT</pubDate></item>`), []);
  assert.deepEqual(parsujFeed(`<item><title>x</title><link>https://a.pl</link></item>`), []);
});
test("repozytoria z API GitHuba", () => {
  const items = [{ full_name: "a/b", description: "<b>Opis</b>", stargazers_count: 5, html_url: "https://github.com/a/b", created_at: "2026-12-20T01:00:00Z" },
    { full_name: "x/y", description: null, stargazers_count: 1, html_url: "javascript:1", created_at: "2026-12-20T01:00:00Z" }];
  assert.deepEqual(parsujGithub(JSON.stringify({ items })), [{ tytul: "a/b", opis: "Opis", gwiazdki: 5, url: "https://github.com/a/b", data: "2026-12-20" }]);
});
test("najważniejsze: kolejność, szum, wiek i limit na źródło", () => {
  const w = (tytul, data = "2026-12-27", zrodlo = "a", typ = "oficjalne") => ({ tytul, data, zrodlo, typ, url: "https://a.pl" });
  const wynik = najwazniejsze([w("v2.1.358"), w("Opening an office"), w("Introducing GPT-7"), w("Code for X can break on Y"), w("Introducing GPT-6", "2026-11-01"),
    w("We launched A"), w("We launched B"), w("We launched C", "2026-12-27", "b")], "2026-12-28T00:00:00Z");
  assert.deepEqual(wynik.map((x) => x.tytul), ["Code for X can break on Y", "Introducing GPT-7", "We launched A", "We launched C"]);
  assert.equal(wynik[0].powod, "Może zepsuć działający kod");
});
test("filtr tytułów i pomijanie krótkich filmów", () => {
  const w = [{ tytul: "AI agents", url: "https://y.com/watch?v=1" }, { tytul: "Roman Empire", url: "https://y.com/watch?v=2" }, { tytul: "AI", url: "https://y.com/shorts/3" }];
  assert.deepEqual(wybierz(w, { filtr: "\\bAI\\b", pomin: "/shorts/" }), [w[0]]);
  assert.equal(wybierz(w, {}).length, 3);
});
test("czyści znaczniki i błędne encje", () => {
  assert.equal(czysty("&lt;b&gt;Hej&lt;/b&gt; &#8217; &#99999999;"), "Hej ’");
});
test("release notes w Markdown", () => {
  const md = "### December 22, 2026\n\n* We’ve launched **[X](https://a.pl)** (`x-1`).\n* Drugi\n\n## December 1, 2026 {#12-1}\n\n*   Trzeci\n    ciąg dalszy\n";
  assert.deepEqual(parsujMd(md, "https://a.pl/n").map((w) => [w.data, w.tytul]),
    [["2026-12-22", "We’ve launched X (x-1)."], ["2026-12-22", "Drugi"], ["2026-12-01", "Trzeci ciąg dalszy"]]);
});
test("Anthropic Engineering: osadzony JSON", () => {
  const h = String.raw`{\"title\":\"Pamięć\",\"description\":\"o\",\"date\":\"2026-11-06\",\"href\":\"/research/p\"}`;
  assert.deepEqual(parsujAnthropic(h), [{ tytul: "Pamięć", url: "https://www.anthropic.com/research/p", data: "2026-11-06" }]);
});
test("dane strony są kompletne", () => {
  const k = JSON.parse(czytaj("public/data/katalog.json")), n = JSON.parse(czytaj("public/data/nowosci.json"));
  for (const c of k.kategorie) assert.ok([...k.porady, ...k.skille].some((x) => x.kat === c.id), c.id);
  for (const t of ["oficjalne", "ekspert", "wywiad", "badanie", "hackathon"]) assert.ok(k.porady.some((x) => x.typ === t), t);
  assert.ok(n.wpisy.length > 20);
  for (const w of n.wpisy) assert.ok(w.url.startsWith("https://") && /^\d{4}-\d\d-\d\d$/.test(w.data) && w.tytul);
});
test("skille i agenci mają poprawny nagłówek", () => {
  const b = "plugins/radar-ai/";
  for (const d of readdirSync(new URL("../" + b + "skills", import.meta.url))) {
    const t = czytaj(`${b}skills/${d}/SKILL.md`);
    assert.equal(t.match(/^name: (.+)$/m)[1], d);
    assert.ok(t.match(/^description: (.+)$/m)[1].length <= 1024);
  }
  assert.match(czytaj(b + "agents/zwiadowca.md"), /^model: haiku$/m);
  const s = czytaj(b + "agents/syntetyk.md");
  assert.match(s, /^model: claude-opus-5-6$/m);
  assert.match(s, /^effort: high$/m);
});
