import { najwazniejsze } from "./waznosc.js";
const $ = (s) => document.querySelector(s);
const repo = $('meta[name="repo"]').content;
const stan = { model: "", typ: "", szukaj: "" };
const TYPY = { oficjalne: "Źródło oficjalne", ekspert: "Opinia praktyka", wywiad: "Wywiad lub wystąpienie", badanie: "Badanie", hackathon: "Hackathon", repo: "Nowe repozytorium" };
const zGithuba = (w) => w.gwiazdki != null;
const NAZWY = { claude: "Claude", gpt: "GPT", gemini: "Gemini", inne: "Inne" };

// Treść zawsze trafia do DOM jako tekst, bo tytuły nowości pochodzą z zewnątrz.
function el(tag, atrybuty = {}, ...dzieci) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(atrybuty)) if (v != null) e.setAttribute(k, v);
  e.append(...dzieci.filter((d) => d != null));
  return e;
}
const link = (tekst, url) =>
  el("a", { href: /^https:\/\//.test(url) ? url : "#", rel: "noopener noreferrer", target: "_blank" }, tekst);
const data = (d, opcje = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("pl-PL", opcje);

const NASZE = [
  { nazwa: "radar-porad", opis: "Pobiera świeże wpisy z kanałów producentów, wywiadów i arXiv, otwiera źródła i wybiera najwyżej siedem zmian, które wpływają na pracę.", komenda: "/radar-ai:radar-porad claude 7" },
  { nazwa: "badanie-ai", opis: "Dzieli pytanie między najwyżej 40 agentów na Haiku: dokumentacja, badania, wywiady i hackathony. Opus 5.6 z effort high sprawdza ich ustalenia i pisze syntezę z linkami.", komenda: "/radar-ai:badanie-ai jak pisać prompty do Opus 5.6", uwaga: "Zużywa dużo tokenów, dlatego uruchamiasz go tylko ręcznie." },
  { nazwa: "porady-modelu", opis: "Odszukuje zalecenia producenta dla wybranego modelu i pokazuje, co według nich poprawić w Twoim prompcie.", komenda: "/radar-ai:porady-modelu gemini-helium prompt.md" },
  { nazwa: "sprawdz-skill", opis: "Czyta instrukcje, skrypty i hooki cudzego skilla przed instalacją i podaje werdykt z miejscami w plikach.", komenda: "/radar-ai:sprawdz-skill https://github.com/autor/skill" },
];

const normalizuj = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l");
const pasuje = (x) =>
  (!stan.model || x.dostawca === stan.model) && (!stan.typ || x.typ === stan.typ) &&
  normalizuj(Object.values(x).filter((v) => typeof v === "string").join(" ")).includes(normalizuj(stan.szukaj.trim()));

function komenda(tekst) {
  const b = el("button", { type: "button" }, "Kopiuj");
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(tekst);
      b.textContent = "Skopiowano";
    } catch {
      b.textContent = "Zaznacz tekst";
    }
    setTimeout(() => (b.textContent = "Kopiuj"), 2000);
  });
  return el("div", { class: "komenda" }, el("pre", { tabindex: "0" }, tekst), b);
}

const etykieta = (typ) => el("span", { class: "typ typ-" + typ }, TYPY[typ]);

const porada = (p) =>
  el("li", {}, el("h3", {}, p.tytul), el("p", {}, p.tresc),
    el("p", { class: "meta" }, `${p.model}. `, etykieta(p.typ), " ",
      link(p.wydawca, p.url), p.data ? `, ${data(p.data)}` : ""));

function skill(s) {
  const fakty = [s.oficjalny ? "Od producenta" : "Od społeczności", s.gwiazdki && `${s.gwiazdki} gwiazdek`,
    s.licencja ? `licencja ${s.licencja}` : "licencji nie ustalono", `ostatnia zmiana ${data(s.zmiana)}`];
  return el("article", { class: "skill" }, el("h3", {}, link(s.nazwa, s.url)), el("p", {}, s.opis),
    s.komenda && komenda(s.komenda), s.uwaga && el("p", { class: "uwaga" }, s.uwaga),
    el("p", { class: "meta" }, fakty.filter(Boolean).join(", ")));
}

const pusto = () => el("p", {}, "Nic nie pasuje do filtrów. Wybierz „Wszystkie”, zmień rodzaj źródła albo skróć wyszukiwane słowo.");

function widokNajwazniejszych(n, kat) {
  const wpisy = n.wpisy.filter((w) => !zGithuba(w) && pasuje(w));
  const zmiany = najwazniejsze(wpisy.filter((w) => w.typ === "oficjalne"), n.zaktualizowano);
  const ludzie = najwazniejsze(wpisy.filter((w) => w.typ !== "oficjalne"), n.zaktualizowano, { ile: 5, naZrodlo: 2 });
  const repa = n.wpisy.filter((w) => w.typ === "repo" && pasuje(w)).sort((a, b) => b.gwiazdki - a.gwiazdki).slice(0, 3);
  const porady = kat.porady.filter((p) => p.top && pasuje(p));
  const lista = (tytul, g) => g.length ? [el("h2", {}, tytul), el("ul", { class: "lista" }, ...g.map((w) =>
    el("li", {}, el("h3", {}, link(w.tytul, w.url)),
      el("p", { class: "meta" }, el("span", { class: "typ" }, w.powod), ` ${w.nazwa}, ${data(w.data)}`))))] : [];
  return [
    el("h1", {}, "Najważniejsze teraz"),
    el("p", { class: "wstep" }, "Skrót z ostatnich 14 dni. Najpierw to, co może zepsuć działający kod, potem nowe modele i praktyczne poradniki."),
    el("p", { class: "meta" }, "Kolejność układa codziennie automat na podstawie tytułu, źródła i daty. Pełna lista jest w ", el("a", { href: "#nowosci" }, "Nowościach"), "."),
    ...lista("Zmiany u producentów", zmiany),
    ...(porady.length ? [el("h2", {}, "Porady, od których warto zacząć"), el("ul", { class: "lista" }, ...porady.map(porada))] : []),
    ...lista("Praktycy, wywiady i badania", ludzie),
    ...(repa.length ? [el("h2", {}, "Najpopularniejsze nowe repozytoria"), el("p", { class: "uwaga" }, "Niesprawdzone. Przejrzyj kod przed instalacją."),
      el("ul", { class: "lista" }, ...repa.map(repozytorium))] : []),
    ...(zmiany.length || porady.length || ludzie.length || repa.length ? [] : [pusto()]),
  ];
}

const repozytorium = (w) => el("li", {}, el("h3", {}, link(w.tytul, w.url)), el("p", {}, w.opis || "Autor nie dodał opisu."),
  el("p", { class: "meta" }, `Gwiazdki: ${w.gwiazdki.toLocaleString("pl-PL")}, utworzono ${data(w.data)}`));

function widokNowosci(n) {
  const wpisy = n.wpisy.filter((w) => !zGithuba(w) && pasuje(w));
  const dni = Map.groupBy ? Map.groupBy(wpisy, (w) => w.data) : wpisy.reduce((m, w) => m.set(w.data, [...(m.get(w.data) ?? []), w]), new Map());
  return [
    el("h1", {}, "Co nowego w modelach AI"),
    el("p", { class: "wstep" }, `Codzienny przegląd: producenci, praktycy, wywiady i wystąpienia oraz prace z arXiv. Tytuły zostają w oryginale.`),
    el("p", { class: "meta" }, `Pobrano ${new Date(n.zaktualizowano).toLocaleString("pl-PL", { dateStyle: "long", timeStyle: "short" })}.` +
      (n.bledy.length ? ` Nie odpowiedziały: ${n.bledy.map((b) => b.zrodlo).join(", ")}.` : "")),
    ...(wpisy.length ? [...dni].map(([d, lista]) =>
      el("section", { class: "dzien" }, el("h2", {}, data(d, { day: "numeric", month: "long" })),
        el("ul", {}, ...lista.map((w) => el("li", {}, link(w.tytul, w.url),
          el("div", { class: "meta" }, w.nazwa + " ", w.typ !== "oficjalne" ? etykieta(w.typ) : null,
            // TODO(transkrypcje): gdy wpis dostanie pole `transkrypcja` z adresem, pokaż tu link.
            w.typ === "wywiad" ? " Transkrypcja: wkrótce" : null)))))) : [pusto()]),
  ];
}

function widokRepo(n) {
  const wpisy = n.wpisy.filter((w) => zGithuba(w) && pasuje(w)).sort((a, b) => b.gwiazdki - a.gwiazdki);
  const grupa = (tytul, typ) => {
    const g = wpisy.filter((w) => w.typ === typ);
    return g.length ? [el("h2", {}, tytul), el("ul", { class: "lista" }, ...g.map(repozytorium))] : [];
  };
  return [
    el("h1", {}, "Nowe repozytoria"),
    el("p", { class: "wstep" }, "Repozytoria z ostatnich 30 dni, codziennie od nowa, według liczby gwiazdek. Opisy pochodzą od autorów."),
    el("p", { class: "uwaga" }, "Tej listy nikt nie sprawdził. Gwiazdki nie świadczą o bezpieczeństwie, więc przejrzyj kod przed instalacją."),
    ...grupa("Skille, Claude Code i MCP", "repo"), ...grupa("Pomysły z hackathonów", "hackathon"),
    ...(wpisy.length ? [] : [pusto()]),
  ];
}

function widokNaszych() {
  return [
    el("h1", {}, "Gotowe skille tej strony"),
    el("p", { class: "wstep" }, "Jeden plugin do Claude Code z czterema skillami. Porady wyszukujesz nim u siebie, kiedy chcesz albo według harmonogramu."),
    el("h2", {}, "Instalacja"),
    ...(repo ? [el("p", {}, "Wklej w Claude Code:"), komenda(`/plugin marketplace add ${repo}\n/plugin install radar-ai@radar-porad-ai`),
      el("p", {}, link("Przejrzyj kod na GitHubie", `https://github.com/${repo}`), " przed instalacją.")]
      : [el("p", {}, "Z folderu projektu uruchom:"), komenda("claude --plugin-dir ./plugins/radar-ai")]),
    ...NASZE.map((s) => el("article", { class: "skill" }, el("h3", {}, s.nazwa), el("p", {}, s.opis), komenda(s.komenda),
      s.uwaga && el("p", { class: "uwaga" }, s.uwaga))),
    el("h2", {}, "Stały przegląd"),
    el("p", {}, "W otwartej sesji, najdłużej przez 30 dni:"), komenda("/loop 24h /radar-ai:radar-porad"),
    el("p", {}, "Bez otwartej sesji utwórz zadanie w chmurze poleceniem /schedule. W jego środowisku dopuść domeny źródeł, bo sieć jest domyślnie ograniczona."),
  ];
}

function widokKategorii(k, kat) {
  const porady = kat.porady.filter((p) => p.kat === k.id && pasuje(p));
  const skille = kat.skille.filter((s) => s.kat === k.id && pasuje(s));
  return [
    el("h1", {}, k.nazwa), el("p", { class: "wstep" }, k.opis),
    ...(porady.length ? [el("h2", {}, "Porady"), el("ul", { class: "lista" }, ...porady.map(porada))] : []),
    ...(skille.length ? [el("h2", {}, "Skille i narzędzia"),
      el("p", { class: "meta" }, `Opis, komendę i datę zmiany sprawdzono ${data(kat.sprawdzono)}. To nie był audyt kodu, więc przejrzyj go przed instalacją.`),
      ...skille.map(skill)] : []),
    ...(porady.length || skille.length ? [] : [pusto()]),
  ];
}

const json = async (u) => {
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${u}: ${r.status}`);
  return r.json();
};

try {
  const [kat, nowosci] = await Promise.all([json("data/katalog.json"), json("data/nowosci.json")]);
  const zakladki = [
    { id: "najwazniejsze", nazwa: "Najważniejsze", ile: () => "", widok: () => widokNajwazniejszych(nowosci, kat) },
    { id: "nowosci", nazwa: "Nowości", ile: () => nowosci.wpisy.filter((w) => !zGithuba(w) && pasuje(w)).length, widok: () => widokNowosci(nowosci) },
    { id: "repozytoria", nazwa: "Nowe repozytoria", ile: () => nowosci.wpisy.filter((w) => zGithuba(w) && pasuje(w)).length, widok: () => widokRepo(nowosci) },
    { id: "nasze-skille", nazwa: "Gotowe skille", ile: () => NASZE.length, widok: widokNaszych },
    ...kat.kategorie.map((k) => ({ id: k.id, nazwa: k.nazwa,
      ile: () => [...kat.porady, ...kat.skille].filter((x) => x.kat === k.id && pasuje(x)).length,
      widok: () => widokKategorii(k, kat) })),
  ];
  const rysuj = () => {
    const z = zakladki.find((x) => "#" + x.id === location.hash) ?? zakladki[0];
    $("#zakladki").replaceChildren(...zakladki.map((x) => el("li", {}, el("a",
      { href: "#" + x.id, "aria-current": x === z ? "page" : null }, x.nazwa, el("small", {}, String(x.ile()))))));
    $("#tresc").replaceChildren(...z.widok().filter(Boolean));
    document.title = `${z.nazwa} | Radar porad AI`;
    const a = $("#zakladki [aria-current]"), ul = $("#zakladki");
    ul.scrollLeft = a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2;
  };
  addEventListener("hashchange", () => {
    if (location.hash === "#tresc") return;
    rysuj();
    scrollTo(0, 0);
    $("#tresc").focus({ preventScroll: true });
  });
  $("#szukaj").addEventListener("input", (e) => { stan.szukaj = e.target.value; rysuj(); });
  $("#typ").addEventListener("change", (e) => { stan.typ = e.target.value; rysuj(); });
  $("#modele").addEventListener("change", (e) => { stan.model = e.target.value; rysuj(); });
  rysuj();
} catch (e) {
  console.error(e);
  $("#tresc").replaceChildren(el("p", {}, "Nie udało się wczytać danych. Odśwież stronę za chwilę."));
}
