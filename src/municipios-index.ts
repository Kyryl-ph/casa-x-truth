// Índice de todos los municipios con ficha (SSR, 4 idiomas). Sirve para que buscadores y personas
// lleguen a cada ficha desde una sola página enlazada en el pie de todas las páginas del servidor.
import type { Env } from "./types";
import { LANGS, MUNI_INDEX_PATHS, PSEO_SLUGS, tx, type Lang } from "./langs";
import { LANG_MENU_CSS, hreflangLinks } from "./langmenu";
import { FAVICON_LINKS, SHARED_GUIDE_CSS, escHtml, renderHeaderAndFooter } from "./guides";
import { getAllMunicipalities } from "./pseo";
import { hubLinks } from "./hubs";

const ORIGIN = "https://casaxtruth.eu";


const CSS = `
.prov{margin:26px 0 0}
.prov h2{font-size:1.1rem;margin:0 0 8px}
.muni-pair{display:inline-flex;align-items:stretch;border:1px solid var(--line);border-radius:2px;background:#fff;overflow:hidden}
.muni-pair a{padding:6px 10px;font-size:.9rem;text-decoration:none;line-height:1.3}
.muni-pair .muni-main{color:var(--ink);font-weight:500}
.muni-pair .muni-main:hover{color:var(--accent);background:#F8FAFC}
.muni-pair .muni-sep{color:#94A3B8;font-size:.82rem;padding:6px 0;background:#F4F7FC;border-left:1px solid var(--line)}
.muni-pair .muni-flood{color:var(--accent);background:#F4F7FC;padding-left:4px;font-size:.82rem;font-weight:600}
.muni-pair .muni-flood:hover{background:#E8EFFB}
.muni-intro{color:#3F3F46;max-width:720px}
.muni-filter-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:16px 0 6px}
.muni-filter{flex:1;min-width:220px;max-width:420px;padding:10px 14px;border:1.5px solid #0B1220;border-radius:2px;font:inherit;font-size:.96rem}
`;

export async function handleMuniIndexRoute(pathname: string, env: Env): Promise<Response | null> {
  const clean = pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const lang = LANGS.find((l) => MUNI_INDEX_PATHS[l] === clean);
  if (!lang) return null;
  if (clean !== pathname) return Response.redirect(`${ORIGIN}${clean}`, 301);

  const munis = await getAllMunicipalities(env);
  const T = <X>(es: X, en: X, de: X, fi: X): X => tx(lang, es, en, de, fi);
  const byProv = new Map<string, typeof munis>();
  for (const m of munis) {
    const list = byProv.get(m.provincia) || [];
    list.push(m);
    byProv.set(m.provincia, list);
  }
  const collator = new Intl.Collator("es");
  const provinces = [...byProv.keys()].sort(collator.compare);

  const sections = provinces
    .map((p) => {
      const list = (byProv.get(p) || []).sort((a, b) => collator.compare(a.nombre, b.nombre));
      const floodLabel = T("zona inundable", "flood map", "Hochwasser", "tulvakartta");
      const chips = list
        .map(
          (m) =>
            `<span class="muni-pair"><a class="muni-main" href="/${lang}/${PSEO_SLUGS.property[lang]}/${m.slug}">${escHtml(m.nombre)}</a><span class="muni-sep" aria-hidden="true"> · </span><a class="muni-flood" href="/${lang}/${PSEO_SLUGS.flood[lang]}/${m.slug}" title="${escHtml(m.nombre)} (${escHtml(floodLabel)})">${escHtml(floodLabel)}</a></span>`
        )
        .join("");
      return `<section class="prov"><h2>${escHtml(p)}</h2><div class="chips">${chips}</div></section>`;
    })
    .join("\n");

  const n = munis.length;
  const title = T(
    `${n} municipios en España: vivienda e inundación | Casa × Truth`,
    `${n} Spanish cities: property & flood checks | Casa × Truth`,
    `${n} spanische Gemeinden: Haus- & Hochwasser-Check | Casa × Truth`,
    `${n} Espanjan kuntaa: asunto- ja tulvatarkistus | Casa × Truth`
  );
  const desc = T(
    `Elige tu municipio y mira con datos oficiales las zonas inundables, el radón, la sismicidad, el clima y el alquiler. ${n} municipios por provincia.`,
    `Pick a Spanish municipality and see official flood zones, radon, seismic rating, climate and rent data. ${n} municipalities by province.`,
    `Wählen Sie eine spanische Gemeinde: amtliche Hochwasserzonen, Radon, Erdbebenwert, Klima und Mieten. ${n} Gemeinden nach Provinz.`,
    `Valitse Espanjan kunta: viralliset tulva-alueet, radon, maanjäristysluokka, ilmasto ja vuokrat. ${n} kuntaa maakunnittain.`
  );
  const h1 = T("Municipios con ficha", "Municipalities covered", "Erfasste Gemeinden", "Mukana olevat kunnat");
  const intro = T(
    `${n} municipios, ordenados por provincia. Cada ficha reúne los datos oficiales del municipio (radón, sismicidad, clima, alquiler) y el enlace al mapa de zonas inundables. Para una dirección concreta, usa el buscador.`,
    `${n} municipalities, sorted by province. Each page brings together the official municipal data (radon, seismic rating, climate, rent) and a link to the flood zone map. For a specific address, use the search.`,
    `${n} Gemeinden, nach Provinz sortiert. Jede Seite bündelt die amtlichen Daten der Gemeinde (Radon, Erdbebenwert, Klima, Miete) und den Link zur Hochwasserkarte. Für eine konkrete Adresse nutzen Sie die Suche.`,
    `${n} kuntaa maakunnittain. Jokainen sivu kokoaa kunnan viralliset tiedot (radon, maanjäristysluokka, ilmasto, vuokra) ja linkin tulvakarttaan. Tietylle osoitteelle käytä hakua.`
  );

  const alts = { es: MUNI_INDEX_PATHS.es, en: MUNI_INDEX_PATHS.en, de: MUNI_INDEX_PATHS.de, fi: MUNI_INDEX_PATHS.fi };
  const { header, footer } = renderHeaderAndFooter(lang, alts, "none");
  const canonical = `${ORIGIN}${MUNI_INDEX_PATHS[lang]}`;
  const hreflang = hreflangLinks(Object.fromEntries(LANGS.map((l) => [l, `${ORIGIN}${MUNI_INDEX_PATHS[l]}`])) as Record<Lang, string>);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: h1,
        url: canonical,
        inLanguage: lang,
        description: desc
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Casa × Truth", item: `${ORIGIN}/${lang}/` },
          { "@type": "ListItem", position: 2, name: h1, item: canonical }
        ]
      }
    ]
  };

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(desc)}" />
  <link rel="canonical" href="${canonical}" />
  ${FAVICON_LINKS}
  ${hreflang}
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${ORIGIN}/img/og-portada.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <style>${SHARED_GUIDE_CSS}${CSS}${LANG_MENU_CSS}</style>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "YOUR_ID"}'></script>
</head>
<body>
  <div class="wrap">
    ${header}
    <main>
      <div class="breadcrumb"><a href="/${lang}/">${T("Inicio", "Home", "Start", "Etusivu")}</a><span>/</span><span>${escHtml(h1)}</span></div>
      <h1>${escHtml(h1)}</h1>
      <p class="muni-intro">${escHtml(intro)}</p>
      <div class="muni-filter-row">
        <input id="muni-filter" class="muni-filter" type="search" placeholder="${escHtml(T("Filtrar municipio o provincia (ej. Madrid, València)...", "Filter city or province (e.g. Madrid, Valencia)...", "Stadt oder Provinz filtern...", "Suodata kunta tai maakunta..."))}" aria-label="${escHtml(T("Filtrar municipios", "Filter municipalities", "Gemeinden filtern", "Suodata kuntia"))}" />
        <a class="chip" href="/${lang}/#buscar">${T("Buscar una dirección o marcar en el mapa", "Search an address or click on the map", "Adresse suchen oder auf Karte wählen", "Hae osoite tai valitse kartalta")}</a>
      </div>
      ${lang === "es" && hubLinks().length ? `<section><h2>Por comunidad autónoma</h2><div class="chips">${hubLinks().map((x) => `<a class="chip" href="${x.href}">${escHtml(x.name)}</a>`).join("")}</div></section>` : ""}
      ${sections}
    </main>
    ${footer}
  </div>
  <script>
    (function(){
      var inp = document.getElementById("muni-filter");
      if (!inp) return;
      function norm(s){ return (s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().trim(); }
      inp.addEventListener("input", function(){
        var q = norm(inp.value);
        document.querySelectorAll("section.prov").forEach(function(sec){
          var provTitle = norm(sec.querySelector("h2") && sec.querySelector("h2").textContent);
          var provMatch = q && provTitle.indexOf(q) !== -1;
          var any = false;
          sec.querySelectorAll(".chips .muni-pair").forEach(function(pair){
            var main = pair.querySelector("a.muni-main");
            var show = !q || provMatch || norm(main && main.textContent).indexOf(q) !== -1;
            pair.style.display = show ? "" : "none";
            if (show) any = true;
          });
          sec.style.display = (!q || any) ? "" : "none";
        });
      });
    })();
  </script>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
