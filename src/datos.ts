// Páginas de datos abiertos y prensa (server-side, HTML como string, igual que las guías):
//   /es/datos/radon-municipios-espana  /en/data/radon-spain-municipalities
//   /es/prensa                         /en/press
// Los agregados de radón vienen precalculados en src/data/radon-ranking.ts (lo genera scripts/growth/ranking-radon.mjs).
import { LANG_MENU_CSS, hreflangLinks } from "./langmenu";
import { PSEO_SLUGS, tx, routePath, type Lang } from "./langs";
import { FAVICON_LINKS, SHARED_GUIDE_CSS, escHtml, renderHeaderAndFooter } from "./guides";
import { liveMunis } from "./refdata";
import { isLive, type ScheduledUrl } from "./schedule";
import { RADON_META, RADON_MUNICIPALITIES, RADON_PROVINCES } from "./data/radon-ranking";
import { SISMICA_META, SISMICA_RANKED, SISMICA_REST, type SismicaProvince } from "./data/sismica-ranking";
import { DATA_PHOTOS } from "./data/muni-photos";

export type DataLang = "es" | "en";
type DataPageId = "radon" | "sismica" | "press" | "widget";

export interface DataPageDef {
  id: DataPageId;
  /** AAAA-MM-DD (Madrid). Sin fecha: publicada ya. */
  publishAt?: string;
  urls: Record<DataLang, string>;
  lastmod: string;
  title: Record<DataLang, string>;
  description: Record<DataLang, string>;
}

const ORIGIN = "https://casaxtruth.eu";
const BOE_URL = "https://www.boe.es/eli/es/rd/2019/12/20/732";
const BOE_DOC = "https://www.boe.es/buscar/act.php?id=BOE-A-2019-18528";
const INE_URL = "https://www.ine.es/daco/daco42/codmun/diccionario26.xlsx";
const CSN_URL = "https://www.csn.es/radon";
const CC_URL = "https://creativecommons.org/licenses/by/4.0/deed.es";
const CC_URL_EN = "https://creativecommons.org/licenses/by/4.0/";
const RADON_DOI = "10.5281/zenodo.25112096";
const RADON_DOI_URL = `https://doi.org/${RADON_DOI}`;
const RADON_HF_URL = "https://huggingface.co/datasets/Kyryl24/radon-spain-municipalities";
const CSV_MUNI = "/datos/radon-municipios-espana.csv";
const CSV_PROV = "/datos/radon-provincias-espana.csv";
const RADON_GUIDE_ES = "/es/guias/mapa-gas-radon-espana-viviendas";
const EN_RADON_GUIDE = "/en/guides/radon-map-spain-homes";
const EN_RADON_DATE = "2026-12-20";
/** Enlace a la guía de radón para textos en inglés: la EN desde su fecha, antes la ES. */
const EN_RADON_LINK = (): string =>
  isLive(EN_RADON_DATE) ? `<a href="${EN_RADON_GUIDE}">Radon in Spanish homes</a>` : `<a href="${RADON_GUIDE_ES}">Gas radón en viviendas de España</a> (in Spanish)`;
const CONTACT = "hola@casaxtruth.eu";
const CSV_SISMICA = "/datos/viviendas-antiguas-sismicidad-provincias.csv";
const SISMICA_PUBLISH = "2026-12-22";
const INE_CENSO_URL = "https://www.ine.es/jaxi/Tabla.htm?tpx=59521";
const INE_API_URL = "https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/59521?nult=1";
const BOE_PDS1 = "https://www.boe.es/boe/dias/1974/11/21/pdfs/A23585-23601.pdf";
const BOE_NCSE94 = "https://www.boe.es/eli/es/rd/1994/12/29/2543";
const BOE_NCSE02 = "https://www.boe.es/eli/es/rd/2002/09/27/997";
const SISMICA_GUIDE_ES = "/es/guias/riesgo-sismico-terreno-viviendas-espana";
const SISMICA_GUIDE_EN = "/en/guides/seismic-risk-ground-spain-homes";

export const DATA_PAGES: DataPageDef[] = [
  {
    id: "radon",
    urls: { es: "/es/datos/radon-municipios-espana", en: "/en/data/radon-spain-municipalities" },
    lastmod: "2026-12-10",
    title: {
      es: "Ranking de radón por provincia en España | Casa × Truth",
      en: "Spain radon zones ranking by province | Casa × Truth"
    },
    description: {
      es: `Los ${fmt(RADON_META.total, "es")} municipios de España en zona I o II de radón del Código Técnico: ranking por provincia, lista y CSV CC BY 4.0.`,
      en: `The ${fmt(RADON_META.total, "en")} Spanish municipalities in Building Code radon zones: ranking by province, full list and CSV under CC BY 4.0.`
    }
  },
  {
    id: "sismica",
    publishAt: SISMICA_PUBLISH,
    urls: { es: "/es/datos/viviendas-antes-norma-sismica", en: "/en/data/homes-built-before-seismic-code" },
    lastmod: SISMICA_PUBLISH,
    title: {
      es: "Viviendas antes de 1981 y riesgo sísmico | Casa × Truth",
      en: "Pre-1981 homes in Spain's seismic zones | Casa × Truth"
    },
    description: {
      es: `Viviendas construidas hasta 1980 en las ${SISMICA_RANKED.length - 1} provincias con más peligro sísmico (INE 2021 y NCSE-02), tabla y CSV CC BY 4.0.`,
      en: `Share of homes built up to 1980 in Spain's ${SISMICA_RANKED.length - 1} most seismic provinces (INE 2021 Census & NCSE-02), table and CSV CC BY 4.0.`
    }
  },
  {
    id: "press",
    urls: { es: "/es/prensa", en: "/en/press" },
    lastmod: "2026-12-10",
    title: {
      es: "Prensa y datos abiertos | Casa × Truth",
      en: "Press and open data | Casa × Truth"
    },
    description: {
      es: "Qué es Casa × Truth, datos descargables con licencia CC BY 4.0, cómo citarlos, servidor MCP público para asistentes de IA y contacto para prensa.",
      en: "What Casa × Truth is, downloadable data under CC BY 4.0, how to cite it, the public MCP server for AI assistants and press contact."
    }
  }
];

function fmt(n: number, lang: DataLang): string {
  const s = String(Math.round(n));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",");
}

function pct(n: number, lang: DataLang): string {
  const s = n.toFixed(1);
  return lang === "es" ? `${s.replace(".", ",")} %` : `${s}%`;
}

function livePages(): DataPageDef[] {
  return DATA_PAGES.filter((p) => isLive(p.publishAt));
}

export function getDataSitemapEntries(): Array<{ url: string; lastmod: string }> {
  const out: Array<{ url: string; lastmod: string }> = [];
  for (const p of livePages()) {
    out.push({ url: `${ORIGIN}${p.urls.es}`, lastmod: p.lastmod });
    out.push({ url: `${ORIGIN}${p.urls.en}`, lastmod: p.lastmod });
  }
  return out;
}

export function getDataLlmsLines(): string[] {
  const lines: string[] = [];
  const radon = livePages().find((p) => p.id === "radon");
  const press = livePages().find((p) => p.id === "press");
  if (radon) {
    lines.push(
      `- Radon ranking by province, ${fmt(RADON_META.total, "en")} municipalities (EN): ${ORIGIN}${radon.urls.en}`,
      `- Ranking de radón por provincia, ${fmt(RADON_META.total, "es")} municipios (ES): ${ORIGIN}${radon.urls.es}`,
      `- Open data CSV, radon by municipality (CC BY 4.0): ${ORIGIN}${CSV_MUNI}`,
      `- Open data CSV, radon by province (CC BY 4.0): ${ORIGIN}${CSV_PROV}`,
      `- Same radon data archived on Zenodo, DOI ${RADON_DOI}: ${RADON_DOI_URL}`,
      `- Same radon data on Hugging Face: ${RADON_HF_URL}`
    );
  }
  const sismica = livePages().find((p) => p.id === "sismica");
  if (sismica) {
    lines.push(
      `- Homes built before the seismic code, by province (EN): ${ORIGIN}${sismica.urls.en}`,
      `- Viviendas construidas antes de la norma sísmica, por provincia (ES): ${ORIGIN}${sismica.urls.es}`,
      `- Open data CSV, old homes and seismic hazard by province (CC BY 4.0): ${ORIGIN}${CSV_SISMICA}`
    );
  }
  if (press) {
    lines.push(`- Press and open data (EN): ${ORIGIN}${press.urls.en}`, `- Prensa y datos abiertos (ES): ${ORIGIN}${press.urls.es}`);
  }
  return lines;
}

// ---------------------------------------------------------------------------------------------
// Piezas comunes
// ---------------------------------------------------------------------------------------------

export const DATA_CSS = `
  .data-note { font-size: 0.88rem; color: var(--muted); margin: 6px 0 0; max-width: 78ch; }
  .data-note a { color: var(--accent); }
  .cta-row { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0 6px; }
  .btn-line { background: #FFFFFF; color: var(--accent); border: 1.5px solid var(--accent); }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .data-table { min-width: 620px; }
  .data-table tbody tr:nth-child(even) td { background: #FBFCFE; }
  .data-table td a { color: var(--accent); text-decoration: none; font-weight: 600; }
  .bar-chart { width: 100%; height: auto; display: block; }
  .bar-chart text { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
  .muni-q { width: 100%; max-width: 420px; padding: 11px 14px; border: 1.5px solid var(--ink); border-radius: 2px; font-size: 1rem; font-family: inherit; color: var(--ink); }
  .muni-status { font-size: 0.9rem; color: var(--muted); margin: 8px 0 12px; min-height: 1.4em; }
  .prov-details { background: #FFFFFF; border: 1px solid var(--line); border-radius: 2px; padding: 10px 14px; margin-bottom: 8px; }
  .prov-details > summary { cursor: pointer; font-weight: 600; }
  .prov-details > summary span { font-weight: 400; color: var(--muted); font-size: 0.9rem; }
  .zgrp { margin-top: 10px; }
  .zhead { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); margin: 8px 0 4px; }
  .muni-list { list-style: none; margin: 0; padding: 0; columns: 3 190px; column-gap: 20px; font-size: 0.92rem; color: #1E293B; }
  .muni-list li { break-inside: avoid; padding: 1px 0; }
  .cite-box { background: var(--soft); border: 1px solid var(--line); border-left: 4px solid var(--teal); border-radius: 2px; padding: 14px 16px; margin: 10px 0 16px; font-size: 0.98rem; }
  .file-list { list-style: none; margin: 10px 0 18px; padding: 0; display: grid; gap: 10px; }
  .file-list li { border: 1px solid var(--line); border-top: 2px solid var(--ink); border-radius: 2px; padding: 12px 14px; background: #FFFFFF; }
  .file-list a { font-weight: 700; color: var(--accent); }
  .file-list p { margin: 4px 0 0; font-size: 0.92rem; color: var(--muted); }
  .article-body ul.plain { margin: 0 0 14px; padding-left: 20px; max-width: 72ch; color: #1E293B; }
  .article-body ul.plain li { margin-bottom: 6px; }
  .article-body code { background: var(--soft); border: 1px solid var(--line); padding: 1px 6px; border-radius: 2px; font-size: 0.92em; }
`;

export function pageShell(opts: {
  lang: DataLang;
  def: DataPageDef;
  headerAlts: Record<Lang, string>;
  schema: unknown[];
  body: string;
  ogType?: "article" | "website";
  ogImage?: string;
}): Response {
  const { lang, def, body } = opts;
  const canonical = `${ORIGIN}${def.urls[lang]}`;
  const { header, footer } = renderHeaderAndFooter(lang, opts.headerAlts, "none");
  const title = def.title[lang];
  const desc = def.description[lang];
  const hreflang = hreflangLinks({ es: `${ORIGIN}${def.urls.es}`, en: `${ORIGIN}${def.urls.en}` });
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(desc)}" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  ${FAVICON_LINKS}
  ${hreflang}
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(desc)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="${opts.ogType || "article"}" />
  <meta property="og:image" content="${escHtml(opts.ogImage || `${ORIGIN}/img/og-portada.jpg`)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": opts.schema }).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <style>${SHARED_GUIDE_CSS}${DATA_CSS}${LANG_MENU_CSS}</style>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "YOUR_ID"}'></script>
</head>
<body>
  <div class="wrap">
    ${header}
    <main>
      ${body}
    </main>
    ${footer}
  </div>
</body>
</html>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" }
  });
}

export function altsFor(def: DataPageDef): Record<Lang, string> {
  // DE y FI no tienen versión propia: el menú apunta a la inglesa.
  return { es: def.urls.es, en: def.urls.en, de: def.urls.en, fi: def.urls.en };
}

export function breadcrumb(lang: DataLang, last: string): string {
  return `<div class="breadcrumb"><a href="/${lang}/">${tx(lang, "Inicio", "Home")}</a><span>/</span><span>${escHtml(last)}</span></div>`;
}

function searchLink(lang: DataLang): string {
  return `<a class="btn" href="/${lang}/#buscar">${tx(lang, "Comprobar una dirección", "Check an address")}</a>`;
}

// ---------------------------------------------------------------------------------------------
// Ranking de radón
// ---------------------------------------------------------------------------------------------

function barChartSvg(lang: DataLang): string {
  const top = RADON_PROVINCES.slice(0, 15);
  const max = top[0].zone2;
  const rowH = 30;
  const labelW = 150;
  const barMax = 470;
  const width = labelW + barMax + 60;
  const height = top.length * rowH + 12;
  const label = tx(
    lang,
    "Gráfico de barras: las 15 provincias con más municipios en zona II de radón",
    "Bar chart: the 15 provinces with the most municipalities in radon zone II"
  );
  const rows = top
    .map((p, i) => {
      const y = 6 + i * rowH;
      const w = Math.max(2, Math.round((p.zone2 / max) * barMax));
      return `<text x="${labelW - 10}" y="${y + 18}" text-anchor="end" font-size="13" fill="#0B1220">${escHtml(p.name)}</text><rect x="${labelW}" y="${y + 4}" width="${w}" height="20" fill="#1446A0"/><text x="${labelW + w + 8}" y="${y + 19}" font-size="13" font-weight="700" fill="#0B1220">${fmt(p.zone2, lang)}</text>`;
    })
    .join("");
  return `<figure class="diagram-card">
    <div class="diagram-cap">${tx(lang, "Municipios en zona II de radón, 15 provincias con más", "Municipalities in radon zone II, top 15 provinces")}</div>
    <svg class="bar-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escHtml(label)}"><title>${escHtml(label)}</title>${rows}</svg>
    <p class="data-note">${tx(lang, "Fuente: Casa × Truth a partir del CTE DB HS 6, Apéndice B (RD 732/2019).", "Source: Casa × Truth based on CTE DB HS 6, Appendix B (RD 732/2019).")} <a href="${BOE_URL}" rel="noopener">BOE</a></p>
  </figure>`;
}

function provinceTable(lang: DataLang): string {
  const listedSlugs = new Set(RADON_MUNICIPALITIES.map((m) => m[0]));
  const rows = RADON_PROVINCES.map((p, i) => {
    const name = listedSlugs.has(p.slug) ? `<a href="#prov-${p.slug}">${escHtml(p.name)}</a>` : escHtml(p.name);
    return `<tr><td class="num">${i + 1}</td><td>${name}</td><td class="num">${fmt(p.zone2, lang)}</td><td class="num">${fmt(p.zone1, lang)}</td><td class="num">${fmt(p.total, lang)}</td><td class="num">${fmt(p.ine, lang)}</td><td class="num">${pct(p.pctZone2, lang)}</td></tr>`;
  }).join("");
  const th = tx(
    lang,
    ["N.º", "Provincia", "Municipios en zona II", "Municipios en zona I", "Total en la lista", "Municipios de la provincia (INE)", "% en zona II"],
    ["No.", "Province", "Municipalities in zone II", "Municipalities in zone I", "Total listed", "Municipalities in the province (INE)", "% in zone II"]
  );
  const total = `<tr><td></td><td><b>${tx(lang, "Total España", "Spain total")}</b></td><td class="num"><b>${fmt(RADON_META.zone2, lang)}</b></td><td class="num"><b>${fmt(RADON_META.zone1, lang)}</b></td><td class="num"><b>${fmt(RADON_META.total, lang)}</b></td><td class="num"><b>${fmt(RADON_META.ineTotal, lang)}</b></td><td class="num"><b>${pct((RADON_META.zone2 / RADON_META.ineTotal) * 100, lang)}</b></td></tr>`;
  return `<div class="table-wrap"><table class="guide-table data-table"><thead><tr>${th.map((h) => `<th>${escHtml(h)}</th>`).join("")}</tr></thead><tbody>${rows}${total}</tbody></table></div>`;
}

function normMuniKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function buildLiveMuniSlugMap(): Map<string, string> {
  const map = new Map<string, string>();
  const add = (key: string, slug: string) => {
    const k = normMuniKey(key);
    if (k && !map.has(k)) map.set(k, slug);
  };
  for (const m of liveMunis()) {
    for (const part of m.nombre.split("/")) {
      add(part, m.slug);
      const art = part.match(/^(?:El|La|Los|Las|L'|Els|Les|O|A|Os|As)\s+(.+)$/i);
      if (art) add(art[1], m.slug);
    }
    add(m.slug.replace(/-/g, " "), m.slug);
  }
  return map;
}

function resolveLiveMuniSlug(name: string, slugMap: Map<string, string>): string | undefined {
  for (const part of name.split("/")) {
    const hit = slugMap.get(normMuniKey(part));
    if (hit) return hit;
    const comma = part.match(/^(.+?),\s*(El|La|Los|Las|L'|Els|Les|O|A|Os|As)$/i);
    if (comma) {
      const reordered = `${comma[2]} ${comma[1]}`.replace(/'\s+/, "'");
      const hitReordered = slugMap.get(normMuniKey(reordered)) || slugMap.get(normMuniKey(comma[1]));
      if (hitReordered) return hitReordered;
    }
  }
  return undefined;
}

function municipalityLists(lang: DataLang): string {
  const bySlug = new Map(RADON_PROVINCES.map((p) => [p.slug, p]));
  const liveMap = buildLiveMuniSlugMap();
  const groups = RADON_MUNICIPALITIES.map(([slug, z1, z2]) => {
    const p = bySlug.get(slug)!;
    const renderItem = (m: string) => {
      const mSlug = resolveLiveMuniSlug(m, liveMap);
      return mSlug
        ? `<li><a href="/${lang}/${PSEO_SLUGS.property[lang]}/${mSlug}">${escHtml(m)}</a></li>`
        : `<li>${escHtml(m)}</li>`;
    };
    const part = (head: string, list: string[]) =>
      list.length ? `<div class="zgrp"><div class="zhead">${escHtml(head)} (${fmt(list.length, lang)})</div><ul class="muni-list">${list.map(renderItem).join("")}</ul></div>` : "";
    return `<details class="prov-details" id="prov-${slug}"><summary>${escHtml(p.name)} <span>${tx(lang, "zona II", "zone II")}: ${fmt(z2.length, lang)} · ${tx(lang, "zona I", "zone I")}: ${fmt(z1.length, lang)}</span></summary>${part(tx(lang, "Zona II", "Zone II"), z2)}${part(tx(lang, "Zona I", "Zone I"), z1)}</details>`;
  }).join("");
  const none = tx(lang, "Ningún municipio coincide.", "No municipality matches.");
  const found = tx(lang, "municipios encontrados", "municipalities found");
  const script = `(function(){
var q=document.getElementById('muni-q');var st=document.getElementById('muni-status');if(!q)return;
var details=[].slice.call(document.querySelectorAll('.prov-details'));
var items=[].slice.call(document.querySelectorAll('.prov-details .muni-list li')).map(function(li){return {el:li,n:li.textContent.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()};});
function run(){
var t=q.value.trim().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
var hits=0;
items.forEach(function(it){var ok=!t||it.n.indexOf(t)!==-1;it.el.hidden=!ok;if(ok&&t)hits++;});
details.forEach(function(d){
var vis=d.querySelectorAll('.muni-list li:not([hidden])').length;
d.hidden=!!t&&vis===0;
d.open=!!t&&vis>0;
[].forEach.call(d.querySelectorAll('.zgrp'),function(g){g.hidden=!!t&&g.querySelectorAll('li:not([hidden])').length===0;});
});
st.textContent=t?(hits?hits+' ${found}':'${none}'):'';
}
q.addEventListener('input',run);
})();`;
  return `<input id="muni-q" class="muni-q" type="search" autocomplete="off" placeholder="${tx(lang, "Escribe un municipio", "Type a municipality")}" aria-label="${tx(lang, "Buscar un municipio en la lista", "Search the list for a municipality")}" />
      <div id="muni-status" class="muni-status" aria-live="polite"></div>
      ${groups}
      <script>${script}</script>`;
}

function renderRadon(lang: DataLang, def: DataPageDef): Response {
  const m = RADON_META;
  const top3 = RADON_PROVINCES.slice(0, 3);
  // % de municipios de la provincia en zona II; Ceuta fuera (1 municipio).
  const topPct = RADON_PROVINCES.filter((p) => p.slug !== "ceuta").slice().sort((a, b) => b.pctZone2 - a.pctZone2).slice(0, 3);
  const f = (n: number) => fmt(n, lang);
  const canonical = `${ORIGIN}${def.urls[lang]}`;
  const h1 = tx(lang, "Municipios y provincias de España en zona de radón", "Spanish municipalities and provinces in radon zones");
  const csvM = ORIGIN + CSV_MUNI;
  const csvP = ORIGIN + CSV_PROV;
  const top = RADON_PROVINCES[0];

  const direct = tx(
    lang,
    `El radón es un gas natural radiactivo que sale del suelo y puede acumularse dentro de las casas. El Código Técnico de la Edificación lista ${f(m.total)} municipios de España en zona de radón: ${f(m.zone1)} en zona I y ${f(m.zone2)} en zona II. Las provincias con más municipios en zona II son ${top3.map((p) => `${p.name} (${f(p.zone2)})`).join(", ")}. En porcentaje de municipios, encabezan ${topPct.map((p) => `${p.name} (${pct(p.pctZone2, lang)})`).join(", ").replace(/, ([^,]*)$/, " y $1")}. Estar en la lista no significa que una casa concreta tenga radón alto: significa que la norma obliga a proteger la obra nueva. La única forma de saber el nivel de una vivienda es medirlo.`,
    `Radon is a natural radioactive gas that comes out of the ground and can build up inside homes. The Spanish Building Code lists ${f(m.total)} municipalities in radon zones: ${f(m.zone1)} in zone I and ${f(m.zone2)} in zone II. The provinces with the most zone II municipalities are ${top3.map((p) => `${p.name} (${f(p.zone2)})`).join(", ")}. By share of municipalities, the top ones are ${topPct.map((p) => `${p.name} (${pct(p.pctZone2, lang)})`).join(", ").replace(/, ([^,]*)$/, " and $1")}. Being on the list does not mean a given home has high radon: it means the rules require new buildings to be protected. The only way to know the level in a home is to measure it.`
  );

  const faqs = tx(
    lang,
    [
      { q: "¿Qué significa que mi municipio esté en zona de radón?", a: "Significa que el Código Técnico de la Edificación obliga a incluir medidas de protección frente al radón en la obra nueva de ese municipio. No dice qué nivel de radón tiene una vivienda concreta, ni que sea peligrosa." },
      { q: "¿Cuál es la diferencia entre zona I y zona II?", a: "La norma pide una barrera de protección en ambas. En zona II exige, además, un sistema adicional: una cámara de aire ventilada bajo el suelo (lo que la norma llama espacio de contención ventilado) o un sistema de despresurización del terreno. En zona I basta la barrera (o, como alternativa, esa cámara de aire)." },
      { q: "Mi municipio no sale en la lista. ¿Estoy libre de radón?", a: `No se puede afirmar. La lista recoge los municipios donde las medidas del Consejo de Seguridad Nuclear indican una probabilidad significativa de superar el nivel de referencia. El radón existe en el terreno de muchos sitios y solo una medición dice qué hay en una vivienda. Alicante, Cádiz y Melilla no tienen ningún municipio en la lista.` },
      { q: "¿Cómo se sabe el radón que hay en una casa?", a: "Midiéndolo. La norma fija un nivel de referencia de 300 becquerelios por metro cúbico (Bq/m³, la unidad que mide cuánto radón hay en el aire) de promedio anual dentro de los locales habitables. Para saber el valor de una vivienda hay que dejar un detector durante unos meses; el Consejo de Seguridad Nuclear explica cómo hacerlo." },
      { q: "¿Puedo usar estos datos en un artículo o un trabajo?", a: "Sí. Son de uso libre con licencia CC BY 4.0: basta citar la fuente con enlace. Abajo tienes el texto de cita y los CSV." }
    ],
    [
      { q: "What does it mean if my municipality is in a radon zone?", a: "It means the Spanish Building Code requires radon protection measures in new buildings there. It does not say what the radon level of a specific home is, and it does not say the home is dangerous." },
      { q: "What is the difference between zone I and zone II?", a: "Both require a protective barrier. Zone II also requires an additional system: a ventilated air chamber under the floor (what the code calls a ventilated containment space) or a soil depressurisation system. In zone I the barrier is enough (or, as an alternative, that air chamber)." },
      { q: "My municipality is not on the list. Is it free of radon?", a: "That cannot be said. The list holds the municipalities where Nuclear Safety Council measurements show a significant probability of exceeding the reference level. Radon exists in the ground in many places and only a measurement tells what a home has. Alicante, Cádiz and Melilla have no municipality on the list." },
      { q: "How do I find out the radon level in a home?", a: "By measuring it. The rules set a reference level of 300 becquerels per cubic metre (Bq/m³, the unit that measures how much radon is in the air) as an annual average inside habitable rooms. To know a home's value you leave a detector for a few months; the Nuclear Safety Council explains how." },
      { q: "Can I use this data in an article or a study?", a: "Yes. It is free to use under CC BY 4.0: just credit the source with a link. The citation text and the CSV files are below." }
    ]
  );

  const faqHtml = faqs.map((x) => `<details open><summary>${escHtml(x.q)}</summary><p>${escHtml(x.a)}</p></details>`).join("");

  const citeText = tx(lang, "Fuente: Casa × Truth a partir del CTE DB HS 6 (RD 732/2019)", "Source: Casa × Truth based on CTE DB HS 6 (RD 732/2019)");
  const radonPhoto = DATA_PHOTOS["radon-granito"];
  const radonHeroHtml = radonPhoto
    ? `<figure class="guide-hero-fig"><picture><source srcset="${escHtml(radonPhoto.file)}" type="image/webp" /><img src="${escHtml(radonPhoto.ogImage || radonPhoto.file)}" alt="${escHtml(radonPhoto.alt)}" width="1200" height="675" loading="eager" decoding="async" /></picture><figcaption>${tx(lang, "Arquitectura tradicional sobre terreno granítico en Galicia", "Traditional architecture over granitic bedrock in Galicia")} · ${escHtml(radonPhoto.author)} (<a href="${escHtml(radonPhoto.sourceUrl)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>, <a href="${escHtml(radonPhoto.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escHtml(radonPhoto.license)}</a>)</figcaption></figure>`
    : "";

  const body = `
      ${breadcrumb(lang, h1)}
      <h1>${escHtml(h1)}</h1>
      <div class="meta-row">
        <span class="cat-tag">${tx(lang, "Datos abiertos", "Open data")}</span>
        <span>${tx(lang, "Actualizado el 10 de diciembre de 2026", "Updated 10 December 2026")}</span>
        <span>${tx(lang, "Licencia CC BY 4.0", "Licence CC BY 4.0")}</span>
      </div>
      ${radonHeroHtml}
      <div class="answer-box">
        <div class="answer-label">${tx(lang, "Respuesta rápida", "Quick answer")}</div>
        <div>${escHtml(direct)}</div>
      </div>
      <div class="cta-row">
        ${searchLink(lang)}
        <a class="btn btn-line" href="${CSV_MUNI}" download>${tx(lang, "Descargar CSV de municipios", "Download municipalities CSV")}</a>
      </div>

      <div class="article-shell">
        <article class="article-body">
          <h2>${tx(lang, "Qué dice la norma", "What the rules say")}</h2>
          <p>${tx(
            lang,
            `El Real Decreto 732/2019 (<a href="${BOE_URL}" rel="noopener">BOE</a>) introdujo en el Código Técnico de la Edificación la sección DB HS 6, de protección frente al radón. Su Apéndice B recoge los municipios en los que, según las medidas del Consejo de Seguridad Nuclear (CSN), "hay una probabilidad significativa de que los edificios allí construidos sin soluciones específicas de protección frente al radón presenten concentraciones de radón superiores al nivel de referencia". Ese nivel es de 300 becquerelios por metro cúbico (Bq/m³, la unidad que mide cuánto radón hay en el aire) como promedio anual dentro de los locales habitables.`,
            `Royal Decree 732/2019 (<a href="${BOE_URL}" rel="noopener">BOE</a>) added the DB HS 6 section on radon protection to the Spanish Building Code. Its Appendix B lists the municipalities where, based on Nuclear Safety Council (CSN) measurements, there is "a significant probability" that buildings built there without specific radon protection will show radon concentrations above the reference level (original text in Spanish). That level is 300 becquerels per cubic metre (Bq/m³, the unit that measures how much radon is in the air) as an annual average inside habitable rooms.`
          )}</p>
          <p>${tx(
            lang,
            `Los municipios se clasifican en dos zonas. En zona I se exige una barrera de protección entre el terreno y los locales habitables (o, como alternativa, una cámara de aire ventilada bajo el suelo). En zona II se exige esa barrera más un sistema adicional: esa cámara de aire (lo que la norma llama espacio de contención ventilado) o un sistema de despresurización del terreno. La sección se aplica a edificios nuevos y, en la parte afectada, a ampliaciones, cambios de uso y reformas. No se aplica a locales no habitables.`,
            `Municipalities are split into two zones. In zone I a protective barrier is required between the ground and habitable rooms (or, as an alternative, a ventilated air chamber under the floor). In zone II that barrier is required plus an additional system: that air chamber (what the code calls a ventilated containment space) or a soil depressurisation system. The section applies to new buildings and, for the affected part, to extensions, changes of use and refurbishments. It does not apply to non-habitable rooms.`
          )}</p>
          <p class="data-note">${tx(lang, "Texto oficial:", "Official text:")} <a href="${BOE_DOC}" rel="noopener">BOE-A-2019-18528</a>, ${tx(lang, "DB HS 6 (Anejo II), secciones 1 a 3 y Apéndice B", "DB HS 6 (Annex II), sections 1 to 3 and Appendix B")}.</p>

          <h2>${tx(lang, "Las 15 provincias con más municipios en zona II", "The 15 provinces with the most zone II municipalities")}</h2>
          ${barChartSvg(lang)}

          <h2>${tx(lang, "Ranking completo por provincia", "Full ranking by province")}</h2>
          <p>${tx(
            lang,
            `Ordenado por número de municipios en zona II. Para cada provincia se indica cuántos de sus municipios figuran en la lista y qué parte del total de municipios de la provincia suponen. En ${fmt(m.provincesListed, "es")} de los 52 territorios (50 provincias más Ceuta y Melilla) hay al menos un municipio en la lista.`,
            `Sorted by number of zone II municipalities. For each province the table shows how many of its municipalities are on the list and what share of the province's municipalities that is. ${fmt(m.provincesListed, "en")} of the 52 territories (50 provinces plus Ceuta and Melilla) have at least one municipality on the list.`
          )}</p>
          ${provinceTable(lang)}
          <p class="data-note">${tx(
            lang,
            `Fuentes: municipios en zona I y II, <a href="${BOE_DOC}" rel="noopener">Apéndice B del DB HS 6</a> (RD 732/2019). Municipios de cada provincia, <a href="${INE_URL}" rel="noopener">INE, Relación de municipios a 1 de enero de 2026</a> (${fmt(m.ineTotal, "es")} municipios). El porcentaje es nuestro cálculo: municipios en zona II entre municipios de la provincia. Alicante, Cádiz y Melilla no figuran en el Apéndice B.`,
            `Sources: zone I and II municipalities, <a href="${BOE_DOC}" rel="noopener">Appendix B of DB HS 6</a> (RD 732/2019). Municipalities per province, <a href="${INE_URL}" rel="noopener">INE, municipality register at 1 January 2026</a> (${fmt(m.ineTotal, "en")} municipalities). The percentage is our own calculation: zone II municipalities divided by the province's municipalities. Alicante, Cádiz and Melilla do not appear in Appendix B.`
          )}</p>

          <h2>${tx(lang, "Busca tu municipio", "Find your municipality")}</h2>
          <p>${tx(
            lang,
            "Escribe el nombre o abre una provincia. En la norma todos los municipios de una misma zona tienen la misma exigencia, así que no hay un orden entre ellos.",
            "Type the name or open a province. In the rules every municipality of the same zone has the same requirement, so there is no ranking among them."
          )}</p>
          ${municipalityLists(lang)}

          <h2>${tx(lang, "Qué hacer si quieres saber el radón de una casa", "What to do to know the radon level of a home")}</h2>
          <p>${tx(
            lang,
            `La lista indica dónde la norma pide proteger los edificios nuevos. Para una vivienda concreta, el único dato real es una medición con un detector durante unos meses (<a href="${CSN_URL}" rel="noopener">información del Consejo de Seguridad Nuclear</a>). Antes de comprar o alquilar, puedes ver el dato oficial de su municipio y otros riesgos de la dirección en nuestro buscador. La guía <a href="${RADON_GUIDE_ES}">Gas radón en viviendas de España</a> explica qué plantas se ven más afectadas.`,
            `The list shows where the rules require protection in new buildings. For a specific home, the only real figure is a measurement with a detector over a few months (<a href="${CSN_URL}" rel="noopener">Nuclear Safety Council information</a>, in Spanish). Before buying or renting you can see the official municipality value and the other risks of an address in our search. Our guide ${EN_RADON_LINK()} explains which floors are most affected.`
          )}</p>

          <h2>${tx(lang, "Cómo citar estos datos", "How to cite this data")}</h2>
          <p>${tx(
            lang,
            `Los datos de esta página son de uso libre con licencia <a href="${CC_URL}" rel="noopener">CC BY 4.0</a>: puedes copiarlos, usarlos y modificarlos citando la fuente con enlace. Texto de cita:`,
            `The data on this page is free to use under <a href="${CC_URL_EN}" rel="noopener">CC BY 4.0</a>: you may copy, use and adapt it if you credit the source with a link. Citation text:`
          )}</p>
          <div class="cite-box"><a href="${escHtml(canonical)}">${escHtml(citeText)}</a></div>
          <p>${tx(lang, "Los mismos datos están archivados en Zenodo, el repositorio científico del CERN, con un identificador permanente para citarlos (DOI):", "The same data is archived on Zenodo, the CERN research repository, with a permanent identifier for citations (DOI):")} <a href="${RADON_DOI_URL}" rel="noopener">${RADON_DOI}</a>. ${tx(lang, "Y en", "Also on")} <a href="${RADON_HF_URL}" rel="noopener">Hugging Face</a>.</p>
          <p class="data-note">${tx(lang, "Los datos de origen son del Código Técnico de la Edificación (BOE) y del Consejo de Seguridad Nuclear.", "The underlying data comes from the Spanish Building Code (BOE) and the Nuclear Safety Council.")}</p>

          <h2>${tx(lang, "Descargas", "Downloads")}</h2>
          <ul class="file-list">
            <li><a href="${CSV_MUNI}" download>radon-municipios-espana.csv</a><p>${tx(lang, `${f(m.total)} filas. Columnas: municipio, provincia, zona_radon_cte (I o II), fuente.`, `${f(m.total)} rows. Columns: municipio, provincia, zona_radon_cte (I or II), fuente.`)}</p></li>
            <li><a href="${CSV_PROV}" download>radon-provincias-espana.csv</a><p>${tx(lang, `${f(RADON_PROVINCES.length)} filas. Columnas: provincia, municipios_zona_i, municipios_zona_ii, total_listados, municipios_provincia_ine_2026, porcentaje_zona_ii.`, `${f(RADON_PROVINCES.length)} rows. Columns: provincia, municipios_zona_i, municipios_zona_ii, total_listados, municipios_provincia_ine_2026, porcentaje_zona_ii.`)}</p></li>
          </ul>
          <p class="data-note">${tx(lang, "Más datos y contacto para prensa en", "More data and press contact at")} <a href="${tx(lang, "/es/prensa", "/en/press")}">${tx(lang, "Prensa y datos abiertos", "Press and open data")}</a>.</p>

          <section class="faq">
            <h2>${tx(lang, "Preguntas frecuentes", "Frequently asked questions")}</h2>
            ${faqHtml}
          </section>
        </article>

        <aside>
          <div class="aside-card">
            <h3>${tx(lang, "Comprueba una dirección", "Check an address")}</h3>
            <p>${tx(lang, "Radón, inundabilidad, ruido, sismicidad y sol de una vivienda, con datos oficiales.", "Radon, flooding, noise, seismicity and sun for a home, with official data.")}</p>
            <a class="btn btn-dark" style="width:100%;text-align:center;" href="/${lang}/#buscar">${tx(lang, "Abrir buscador", "Open search")}</a>
          </div>
          <div class="aside-card">
            <h3>${tx(lang, "Guía relacionada", "Related guide")}</h3>
            <div class="chips"><a class="chip" style="display:block;padding:10px 12px;" href="${lang === "en" && isLive(EN_RADON_DATE) ? EN_RADON_GUIDE : RADON_GUIDE_ES}">${tx(lang, "Gas radón en viviendas de España", isLive(EN_RADON_DATE) ? "Radon in Spanish homes" : "Radon gas in Spanish homes (Spanish)")}</a></div>
          </div>
        </aside>
      </div>`;

  const schema: unknown[] = [
    {
      "@type": "Dataset",
      name: tx(lang, "Municipios de España en zona de radón (CTE DB HS 6)", "Spanish municipalities in radon zones (CTE DB HS 6)"),
      description: def.description[lang],
      url: canonical,
      inLanguage: lang,
      license: CC_URL_EN,
      isAccessibleForFree: true,
      keywords: ["radón", "radon", "CTE DB HS 6", "municipios", "provincias", "España"],
      spatialCoverage: { "@type": "Place", name: "España" },
      dateModified: def.lastmod,
      creator: { "@type": "Organization", name: "Casa × Truth", url: `${ORIGIN}/` },
      citation: citeText,
      isBasedOn: BOE_URL,
      identifier: RADON_DOI_URL,
      sameAs: RADON_DOI_URL,
      distribution: [
        { "@type": "DataDownload", encodingFormat: "text/csv", name: "radon-municipios-espana.csv", contentUrl: csvM },
        { "@type": "DataDownload", encodingFormat: "text/csv", name: "radon-provincias-espana.csv", contentUrl: csvP }
      ]
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: tx(lang, "Inicio", "Home"), item: `${ORIGIN}/${lang}/` },
        { "@type": "ListItem", position: 2, name: h1, item: canonical }
      ]
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } }))
    }
  ];
  void top;
  return pageShell({ lang, def, headerAlts: altsFor(def), schema, body, ogType: "website", ogImage: radonPhoto?.ogImage ? `${ORIGIN}${radonPhoto.ogImage}` : undefined });
}

// ---------------------------------------------------------------------------------------------
// Viviendas construidas antes de la norma sísmica, por provincia
// ---------------------------------------------------------------------------------------------

function sismicaBarChart(lang: DataLang): string {
  const rows = SISMICA_RANKED;
  const rowH = 30;
  const labelW = 120;
  const barMax = 440; // ancho de la escala 0 a 100 %
  const width = labelW + barMax + 70;
  const height = rows.length * rowH + 34;
  const nat = SISMICA_META.national.pct1980;
  const natX = labelW + Math.round((nat / 100) * barMax);
  const label = tx(
    lang,
    `Gráfico de barras: porcentaje de viviendas construidas hasta 1980 en ${rows.length - 1} provincias y Melilla con algún municipio de 0,08 g o más`,
    `Bar chart: share of homes built up to 1980 in ${rows.length - 1} provinces and Melilla with at least one municipality of 0.08 g or more`
  );
  const bars = rows
    .map((p, i) => {
      const y = 6 + i * rowH;
      const w = Math.max(2, Math.round((p.pct1980 / 100) * barMax));
      return `<text x="${labelW - 10}" y="${y + 18}" text-anchor="end" font-size="13" fill="#0B1220">${escHtml(p.name)}</text><rect x="${labelW}" y="${y + 4}" width="${w}" height="20" fill="#1446A0"/><text x="${labelW + w + 8}" y="${y + 19}" font-size="13" font-weight="700" fill="#0B1220">${pct(p.pct1980, lang)}</text>`;
    })
    .join("");
  const line = `<line x1="${natX}" x2="${natX}" y1="2" y2="${rows.length * rowH + 8}" stroke="#0B1220" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${natX}" y="${rows.length * rowH + 26}" text-anchor="middle" font-size="12" fill="#0B1220">${tx(lang, "Total España", "Spain total")} ${pct(nat, lang)}</text>`;
  return `<figure class="diagram-card">
    <div class="diagram-cap">${tx(lang, "Viviendas construidas hasta 1980, % del total con año conocido", "Homes built up to 1980, % of those with a known year")}</div>
    <svg class="bar-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escHtml(label)}"><title>${escHtml(label)}</title>${bars}${line}</svg>
    <p class="data-note">${tx(lang, "Fuente: Casa × Truth a partir del Censo de Población y Viviendas 2021 del INE.", "Source: Casa × Truth based on the 2021 Population and Housing Census, INE.")} <a href="${INE_CENSO_URL}" rel="noopener">INE</a></p>
  </figure>`;
}

function sismicaTable(lang: DataLang, rows: SismicaProvince[], numbered: boolean): string {
  const liveMap = buildLiveMuniSlugMap();
  const body = rows
    .map((p, i) => {
      const mSlug = resolveLiveMuniSlug(p.name, liveMap);
      const nameCell = mSlug ? `<a href="/${lang}/${PSEO_SLUGS.property[lang]}/${mSlug}">${escHtml(p.name)}</a>` : escHtml(p.name);
      return `<tr>${numbered ? `<td class="num">${i + 1}</td>` : ""}<td>${nameCell}</td><td class="num">${p.abMax.toFixed(2).replace(".", lang === "es" ? "," : ".")}</td><td class="num">${fmt(p.muni08, lang)}</td><td class="num">${fmt(p.total, lang)}</td><td class="num">${pct(p.pct1970, lang)}</td><td class="num">${fmt(p.to1980, lang)}</td><td class="num">${pct(p.pct1980, lang)}</td><td class="num">${pct(p.pct2000, lang)}</td></tr>`;
    })
    .join("");
  const th = tx(
    lang,
    [...(numbered ? ["N.º"] : []), "Provincia", "Aceleración sísmica máxima de la provincia (g)", "Municipios con 0,08 g o más", "Viviendas (Censo 2021)", "% hasta 1970", "Viviendas hasta 1980", "% hasta 1980", "% hasta 2000"],
    [...(numbered ? ["No."] : []), "Province", "Highest official ground acceleration in the province (g)", "Municipalities at 0.08 g or more", "Homes (2021 Census)", "% up to 1970", "Homes up to 1980", "% up to 1980", "% up to 2000"]
  );
  return `<div class="table-wrap"><table class="guide-table data-table"><thead><tr>${th.map((h) => `<th>${escHtml(h)}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function renderSismica(lang: DataLang, def: DataPageDef): Response {
  const M = SISMICA_META;
  const R = SISMICA_RANKED;
  const f = (n: number) => fmt(n, lang);
  const canonical = `${ORIGIN}${def.urls[lang]}`;
  const guide = lang === "es" ? SISMICA_GUIDE_ES : SISMICA_GUIDE_EN;
  const csvUrl = ORIGIN + CSV_SISMICA;
  const h1 = tx(lang, "Viviendas de antes de 1981 en las provincias con más peligro de terremotos", "Homes built before 1981 in Spain's most earthquake-prone provinces");
  const nProv = R.length - 1; // provincias del grupo; la última entrada es Melilla (ciudad autónoma)
  const highest = R.slice().sort((a, b) => b.abMax - a.abMax)[0]; // provincia con la aceleración más alta
  const top = R[0];
  const low = R[R.length - 1];
  const g = (n: number) => n.toFixed(2).replace(".", lang === "es" ? "," : ".");
  const citeText = tx(lang, "Fuente: Casa × Truth a partir del Censo 2021 del INE y la NCSE-02", "Source: Casa × Truth based on the INE 2021 Census and the NCSE-02 code");
  const sismPhoto = DATA_PHOTOS["viviendas-sismica"];
  const sismHeroHtml = sismPhoto
    ? `<figure class="guide-hero-fig"><picture><source srcset="${escHtml(sismPhoto.file)}" type="image/webp" /><img src="${escHtml(sismPhoto.ogImage || sismPhoto.file)}" alt="${escHtml(sismPhoto.alt)}" width="1200" height="675" loading="eager" decoding="async" /></picture><figcaption>${tx(lang, "Viviendas tradicionales en Lorca (Murcia), una de las zonas con mayor aceleración sísmica de España", "Traditional residential area in Lorca (Murcia), one of Spain's highest seismic hazard zones")} · ${escHtml(sismPhoto.author)} (<a href="${escHtml(sismPhoto.sourceUrl)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>, <a href="${escHtml(sismPhoto.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escHtml(sismPhoto.license)}</a>)</figcaption></figure>`
    : "";

  const direct = tx(
    lang,
    `En España, el ${pct(M.national.pct1980, "es")} de las viviendas se construyó hasta 1980 (el ${pct(M.national.pct1970, "es")}, hasta 1970), según el Censo de 2021 del INE. España tiene normas para construir contra terremotos desde 1969 (provisional) y 1974 (definitiva). Las normas se aplican a la obra nueva, no a lo ya construido. En el conjunto de las ${nProv} provincias y Melilla que tienen algún municipio de 0,08 g (la medida oficial de la sacudida que se espera en cada pueblo; la más alta de España es 0,25 g, en Granada) o más, contando toda la provincia y no solo esos municipios, hay ${f(M.rankedTo1980)} viviendas de ese periodo, el ${pct(M.rankedPct1980, "es")} de las que tienen año conocido. El porcentaje va del ${pct(low.pct1980, "es")} de ${low.name} al ${pct(top.pct1980, "es")} de ${top.name}. En ${highest.name}, la de mayor aceleración (${g(highest.abMax)} g), es el ${pct(highest.pct1980, "es")}. Una vivienda antigua no es insegura por serlo: el censo no dice cómo está construida ni si se ha reformado o reforzado. Barcelona encabeza la lista por lo antiguo de sus viviendas, no porque tiemble más: su máximo es 0,09 g, frente a 0,25 g en Granada.`,
    `In Spain, ${pct(M.national.pct1980, "en")} of homes were built up to 1980 (${pct(M.national.pct1970, "en")} up to 1970), according to the INE 2021 Census. Spain has had earthquake building rules since 1969 (provisional) and 1974 (permanent). These codes apply to new construction, not to what is already built. Across the ${nProv} provinces and Melilla that have at least one municipality of 0.08 g (the official measure of expected ground shaking; Spain's highest is 0.25 g, in Granada) or more, counting the whole province and not just those municipalities, there are ${f(M.rankedTo1980)} homes from that period, ${pct(M.rankedPct1980, "en")} of those with a known year. The share ranges from ${pct(low.pct1980, "en")} in ${low.name} to ${pct(top.pct1980, "en")} in ${top.name}. In ${highest.name}, the province with the highest acceleration (${g(highest.abMax)} g), it is ${pct(highest.pct1980, "en")}. An old home is not unsafe just for being old: the census does not say how it was built or whether it has been refurbished or reinforced. Barcelona tops the list because of its old housing stock, not because it shakes more: its maximum is 0.09 g, against 0.25 g in Granada.`
  );

  const faqs = tx(
    lang,
    [
      { q: "¿Una vivienda construida antes de la norma sísmica es insegura?", a: "No se puede afirmar. La norma se aplica a la obra nueva del momento y no obliga a modificar lo ya construido. Cómo responde un edificio a un terremoto depende de su estructura, del terreno, de su estado y de las reformas o refuerzos que haya tenido, y el censo no recoge nada de eso. Solo un técnico que vea el edificio puede valorarlo." },
      { q: "¿Qué normas sísmicas ha habido en España?", a: "La primera norma sismorresistente propia fue la PGS-1 (antes, la norma MV-101 de 1962 ya incluía un capítulo de acciones sísmicas), aprobada de forma provisional en 1969 (Decreto 106/1969). La sustituyó la PDS-1 en 1974 (Decreto 3209/1974). La NCSE-94 la sustituyó con el Real Decreto 2543/1994, publicado en febrero de 1995. La NCSE-02, la más reciente, se aprobó con el Real Decreto 997/2002 y derogó la anterior. En esta página usamos el año de construcción en tramos del INE (hasta 1970, hasta 1980, hasta 2000), que no coinciden exactamente con esas fechas." },
      { q: "¿Qué es la aceleración básica (ab)?", a: "Es el valor con el que la norma NCSE-02 mide la peligrosidad sísmica de cada municipio: la aceleración horizontal del suelo que la norma toma como referencia, medida en múltiplos de g, la aceleración de la gravedad. En el ranking entran las provincias con algún municipio de 0,08 g o más." },
      { q: "¿Por qué el porcentaje es de toda la provincia y no de los municipios con riesgo?", a: "Porque hemos usado la tabla por provincia del INE, que es la que cubre toda España con cifras completas. El INE publica también datos por municipio, con redondeos por secreto estadístico. Una provincia puede tener zonas muy distintas, así que la cifra de la provincia no describe un barrio ni una casa." },
      { q: "¿Puedo usar estos datos en un artículo o un trabajo?", a: "Sí. Son de uso libre con licencia CC BY 4.0: basta citar la fuente con enlace. Abajo tienes el texto de cita y el CSV." }
    ],
    [
      { q: "Is a home built before the seismic code unsafe?", a: "That cannot be said. The code applies to new construction at the time and does not require changes to what is already built. How a building responds to an earthquake depends on its structure, the ground, its condition and any refurbishment or reinforcement, and the census records none of that. Only a technician who sees the building can assess it." },
      { q: "Which seismic codes has Spain had?", a: "The first dedicated seismic code was the PGS-1 (the 1962 MV-101 building standard already had a chapter on seismic loads), approved provisionally in 1969 (Decree 106/1969). The PDS-1 replaced it in 1974 (Decree 3209/1974). The NCSE-94 replaced it with Royal Decree 2543/1994, published in February 1995. The NCSE-02, the most recent, was approved by Royal Decree 997/2002 and repealed the previous one. This page uses INE construction-year bands (up to 1970, up to 1980, up to 2000), which do not match those dates exactly." },
      { q: "What is basic acceleration (ab)?", a: "It is the value the NCSE-02 code uses to measure the seismic hazard of each municipality: the horizontal ground acceleration the code uses as its reference, measured in multiples of g, the acceleration of gravity. The ranking includes provinces with at least one municipality of 0.08 g or more." },
      { q: "Why is the percentage for the whole province and not for the municipalities at risk?", a: "Because we used INE's province-level table, which covers all of Spain with complete figures. INE also publishes municipality data, with roundings for statistical confidentiality. A province can have very different areas, so the province figure does not describe a neighbourhood or a house." },
      { q: "Can I use this data in an article or a study?", a: "Yes. It is free to use under CC BY 4.0: just credit the source with a link. The citation text and the CSV file are below." }
    ]
  );
  const faqHtml = faqs.map((x) => `<details open><summary>${escHtml(x.q)}</summary><p>${escHtml(x.a)}</p></details>`).join("");

  const body = `
      ${breadcrumb(lang, h1)}
      <h1>${escHtml(h1)}</h1>
      <div class="meta-row">
        <span class="cat-tag">${tx(lang, "Datos abiertos", "Open data")}</span>
        <span>${tx(lang, "Actualizado el 22 de diciembre de 2026", "Updated 22 December 2026")}</span>
        <span>${tx(lang, "Licencia CC BY 4.0", "Licence CC BY 4.0")}</span>
      </div>
      ${sismHeroHtml}
      <div class="answer-box">
        <div class="answer-label">${tx(lang, "Respuesta rápida", "Quick answer")}</div>
        <div>${escHtml(direct)}</div>
      </div>
      <div class="cta-row">
        ${searchLink(lang)}
        <a class="btn btn-line" href="${CSV_SISMICA}" download>${tx(lang, "Descargar CSV por provincia", "Download province CSV")}</a>
      </div>

      <div class="article-shell">
        <article class="article-body">
          <h2>${tx(lang, "Qué se ha cruzado y cómo leerlo", "What was combined and how to read it")}</h2>
          <p>${tx(
            lang,
            `Hemos juntado dos datos oficiales. El primero es el número de viviendas por año de construcción de cada provincia, del <a href="${INE_CENSO_URL}" rel="noopener">Censo de Población y Viviendas 2021 del INE</a> (tabla 59521, viviendas familiares convencionales, ${f(M.national.total)} en toda España; ${f(M.national.noConsta)} sin año conocido, que no entran en los porcentajes). El segundo es la peligrosidad sísmica de cada municipio, la aceleración básica ab de la norma NCSE-02 (<a href="${BOE_NCSE02}" rel="noopener">Real Decreto 997/2002, BOE</a>).`,
            `We combined two official sources. The first is the number of homes by construction year in each province, from the <a href="${INE_CENSO_URL}" rel="noopener">INE 2021 Population and Housing Census</a> (table 59521, conventional dwellings (flats and houses, whether lived in, used as second homes or empty), ${f(M.national.total)} across Spain; ${f(M.national.noConsta)} with no known year, which are left out of the percentages). The second is the seismic hazard of each municipality, the basic acceleration ab of the NCSE-02 code (<a href="${BOE_NCSE02}" rel="noopener">Royal Decree 997/2002, BOE</a>).`
          )}</p>
          <p>${tx(
            lang,
            `El INE da el año de construcción en tramos de diez años, así que no se puede cortar justo en las fechas de las normas. Usamos tres cortes: hasta 1970 (antes de la PDS-1 de 1974, <a href="${BOE_PDS1}" rel="noopener">Decreto 3209/1974</a>; solo 1969 y 1970 caen ya bajo la PGS-1 provisional), hasta 1980 (incluye los seis años posteriores a la PDS-1, así que parte de esas viviendas ya se proyectó con norma) y hasta 2000 (antes de la NCSE-02; la anterior, la <a href="${BOE_NCSE94}" rel="noopener">NCSE-94</a>, es de 1994). La norma se aplica a la obra nueva: no obliga a cambiar lo ya construido, y las reformas y refuerzos posteriores no aparecen en el censo.`,
            `INE gives the construction year in ten-year bands, so it cannot be cut exactly at the dates of the codes. We use three cut-offs: up to 1970 (before the PDS-1 of 1974, <a href="${BOE_PDS1}" rel="noopener">Decree 3209/1974</a>; only 1969 and 1970 already fall under the provisional PGS-1), up to 1980 (it includes the six years after the PDS-1, so part of those homes was already designed under a code) and up to 2000 (before the NCSE-02; the previous one, the <a href="${BOE_NCSE94}" rel="noopener">NCSE-94</a>, dates from 1994). The code applies to new construction: it does not require changes to what is already built, and later refurbishments and reinforcements do not show in the census.`
          )}</p>

          <h2>${tx(lang, `Ranking: ${nProv} provincias y Melilla con algún municipio de 0,08 g o más`, `Ranking: ${nProv} provinces and Melilla with at least one municipality of 0.08 g or more`)}</h2>
          <p>${tx(
            lang,
            `Entran las provincias que tienen algún municipio con ab de 0,08 g o más. Ese corte es criterio nuestro: la NCSE-02 se aplica desde 0,04 g, y por debajo de 0,08 g no obliga a la mayoría de edificios de viviendas corrientes, si su estructura está bien atada en todas direcciones. Se ordenan por el porcentaje de viviendas construidas hasta 1980. Un porcentaje alto no significa más riesgo: significa que una parte mayor del parque de viviendas es anterior a las normas y no se sabe cuántas se han reforzado. En las provincias con más aceleración (Granada, Málaga, Murcia, Alicante) la cifra no es la más alta.`,
            `Provinces with at least one municipality with ab of 0.08 g or more are included. That cut-off is our own choice: the NCSE-02 applies from 0.04 g, and below 0.08 g it exempts ordinary buildings with a structure well tied in every direction. They are sorted by the share of homes built up to 1980. A high percentage does not mean more risk: it means a larger part of the housing stock predates the codes, and it is not known how many have been reinforced. In the provinces with the highest acceleration (Granada, Málaga, Murcia, Alicante) the figure is not the highest.`
          )}</p>
          ${sismicaBarChart(lang)}
          ${sismicaTable(lang, R, true)}
          <p class="data-note">${tx(
            lang,
            `Fuentes: viviendas, <a href="${INE_CENSO_URL}" rel="noopener">INE, Censo 2021, tabla 59521</a> (<a href="${INE_API_URL}" rel="noopener">datos en JSON</a>). Aceleración básica ab, norma NCSE-02 (<a href="${BOE_NCSE02}" rel="noopener">BOE</a>). Los porcentajes son nuestro cálculo sobre las viviendas con año de construcción conocido. El porcentaje es de toda la provincia, no solo de sus municipios con peligrosidad. Total España: ${pct(M.national.pct1970, "es")} hasta 1970, ${pct(M.national.pct1980, "es")} hasta 1980, ${pct(M.national.pct2000, "es")} hasta 2000.`,
            `Sources: homes, <a href="${INE_CENSO_URL}" rel="noopener">INE, 2021 Census, table 59521</a> (<a href="${INE_API_URL}" rel="noopener">JSON data</a>). Basic acceleration ab, NCSE-02 code (<a href="${BOE_NCSE02}" rel="noopener">BOE</a>). Percentages are our own calculation over homes with a known construction year. The percentage covers the whole province, not only its hazard municipalities. Spain total: ${pct(M.national.pct1970, "en")} up to 1970, ${pct(M.national.pct1980, "en")} up to 1980, ${pct(M.national.pct2000, "en")} up to 2000.`
          )}</p>

          <h2>${tx(lang, "Resto de provincias", "Other provinces")}</h2>
          <p>${tx(
            lang,
            "Provincias y ciudades autónomas sin ningún municipio de 0,08 g o más (con municipios de 0,04 a 0,07 g o sin ninguno), en orden alfabético.",
            "Provinces and autonomous cities with no municipality of 0.08 g or more (with municipalities of 0.04 to 0.07 g, or none), in alphabetical order."
          )}</p>
          <details class="prov-details"><summary>${tx(lang, `Ver las ${SISMICA_REST.length} restantes`, `Show the other ${SISMICA_REST.length}`)}</summary>${sismicaTable(lang, SISMICA_REST, false)}</details>

          <h2>${tx(lang, "Qué hacer si te importa una vivienda concreta", "What to do about a specific home")}</h2>
          <p>${tx(
            lang,
            `Esta página habla de provincias, no de casas. Para una dirección, nuestro buscador muestra la aceleración sísmica oficial de su municipio, y la guía <a href="${SISMICA_GUIDE_ES}">Riesgo sísmico, terreno y viviendas en España</a> explica qué mirar: el tipo de terreno y la estructura pesan más que el año por sí solo. Para saber cómo está un edificio concreto hace falta un técnico competente (arquitecto o ingeniero) que lo vea.`,
            `This page is about provinces, not houses. For an address, our search shows the official seismic acceleration of its municipality, and the guide <a href="${SISMICA_GUIDE_EN}">Seismic risk, ground and homes in Spain</a> explains what to look at: the type of ground and the structure matter more than the year on its own. To know the state of a specific building you need a qualified technician (architect or engineer) to see it.`
          )}</p>

          <h2>${tx(lang, "Cómo citar estos datos", "How to cite this data")}</h2>
          <p>${tx(
            lang,
            `Los datos de esta página son de uso libre con licencia <a href="${CC_URL}" rel="noopener">CC BY 4.0</a>: puedes copiarlos, usarlos y modificarlos citando la fuente con enlace. Texto de cita:`,
            `The data on this page is free to use under <a href="${CC_URL_EN}" rel="noopener">CC BY 4.0</a>: you may copy, use and adapt it if you credit the source with a link. Citation text:`
          )}</p>
          <div class="cite-box"><a href="${escHtml(canonical)}">${escHtml(citeText)}</a></div>
          <p class="data-note">${tx(lang, "Los datos de origen son del Instituto Nacional de Estadística y de la norma NCSE-02 (BOE).", "The underlying data comes from the Spanish National Statistics Institute (INE) and the NCSE-02 code (BOE).")}</p>

          <h2>${tx(lang, "Descargas", "Downloads")}</h2>
          <ul class="file-list">
            <li><a href="${CSV_SISMICA}" download>viviendas-antiguas-sismicidad-provincias.csv</a><p>${tx(lang, "52 filas más el total de España. Columnas: provincia, codigo_ine, ab_maxima_ncse02_g, municipios_ab_0_04_o_mas, municipios_ab_0_08_o_mas, viviendas_total, viviendas_sin_dato_de_anio, viviendas_hasta_1970, viviendas_hasta_1980, viviendas_hasta_2000, porcentaje_hasta_1970, porcentaje_hasta_1980, porcentaje_hasta_2000, fuente.", "52 rows plus the Spain total. Columns: provincia, codigo_ine, ab_maxima_ncse02_g, municipios_ab_0_04_o_mas, municipios_ab_0_08_o_mas, viviendas_total, viviendas_sin_dato_de_anio, viviendas_hasta_1970, viviendas_hasta_1980, viviendas_hasta_2000, porcentaje_hasta_1970, porcentaje_hasta_1980, porcentaje_hasta_2000, fuente.")}</p></li>
          </ul>
          <p class="data-note">${tx(lang, "Más datos y contacto para prensa en", "More data and press contact at")} <a href="${tx(lang, "/es/prensa", "/en/press")}">${tx(lang, "Prensa y datos abiertos", "Press and open data")}</a>.</p>

          <section class="faq">
            <h2>${tx(lang, "Preguntas frecuentes", "Frequently asked questions")}</h2>
            ${faqHtml}
          </section>
        </article>

        <aside>
          <div class="aside-card">
            <h3>${tx(lang, "Comprueba una dirección", "Check an address")}</h3>
            <p>${tx(lang, "Radón, inundabilidad, ruido, sismicidad y sol de una vivienda, con datos oficiales.", "Radon, flooding, noise, seismicity and sun for a home, with official data.")}</p>
            <a class="btn btn-dark" style="width:100%;text-align:center;" href="/${lang}/#buscar">${tx(lang, "Abrir buscador", "Open search")}</a>
          </div>
          <div class="aside-card">
            <h3>${tx(lang, "Guía relacionada", "Related guide")}</h3>
            <div class="chips"><a class="chip" style="display:block;padding:10px 12px;" href="${guide}">${tx(lang, "Riesgo sísmico, terreno y viviendas en España", "Seismic risk, ground and homes in Spain")}</a></div>
          </div>
        </aside>
      </div>`;

  const schema: unknown[] = [
    {
      "@type": "Dataset",
      name: tx(lang, "Viviendas por año de construcción y peligrosidad sísmica, por provincia", "Homes by construction year and seismic hazard, by province"),
      description: def.description[lang],
      url: canonical,
      inLanguage: lang,
      license: CC_URL_EN,
      isAccessibleForFree: true,
      keywords: ["sismicidad", "NCSE-02", "Censo 2021", "viviendas", "año de construcción", "provincias", "España"],
      spatialCoverage: { "@type": "Place", name: "España" },
      dateModified: def.lastmod,
      creator: { "@type": "Organization", name: "Casa × Truth", url: `${ORIGIN}/` },
      citation: citeText,
      isBasedOn: [INE_CENSO_URL, BOE_NCSE02],
      sameAs: INE_CENSO_URL,
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", name: "viviendas-antiguas-sismicidad-provincias.csv", contentUrl: csvUrl }]
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: tx(lang, "Inicio", "Home"), item: `${ORIGIN}/${lang}/` },
        { "@type": "ListItem", position: 2, name: h1, item: canonical }
      ]
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } }))
    }
  ];
  return pageShell({ lang, def, headerAlts: altsFor(def), schema, body, ogType: "website", ogImage: sismPhoto?.ogImage ? `${ORIGIN}${sismPhoto.ogImage}` : undefined });
}


// ---------------------------------------------------------------------------------------------
// Prensa y datos abiertos
// ---------------------------------------------------------------------------------------------

function renderPress(lang: DataLang, def: DataPageDef): Response {
  const m = RADON_META;
  const f = (n: number) => fmt(n, lang);
  const canonical = `${ORIGIN}${def.urls[lang]}`;
  const radonDef = DATA_PAGES.find((p) => p.id === "radon")!;
  const radonLive = isLive(radonDef.publishAt);
  const radonUrl = radonDef.urls[lang];
  const h1 = tx(lang, "Prensa y datos abiertos", "Press and open data");
  const citeText = tx(lang, "Fuente: Casa × Truth a partir del CTE DB HS 6 (RD 732/2019)", "Source: Casa × Truth based on CTE DB HS 6 (RD 732/2019)");

  const about = tx(
    lang,
    "Casa × Truth es una radiografía pública de viviendas y barrios de España hecha con datos oficiales. Para cada dirección reúne inundabilidad (MITECO, SNCZI), ruido (SICA), radón (Código Técnico de la Edificación), sismicidad (NCSE-02), parcela y edificios (Catastro INSPIRE) y sol (PVGIS). Cada dato se cita con su fuente oficial y lo que es una simulación se marca como ejemplo.",
    "Casa × Truth is a public X-ray of homes and neighbourhoods in Spain built on official data. For each address it brings together flood risk (MITECO, SNCZI), noise (SICA), radon (Spanish Building Code), seismicity (NCSE-02), plot and buildings (Cadastre INSPIRE) and sun (PVGIS). Every figure is cited with its official source and anything simulated is labelled as an example."
  );

  const sources = tx(
    lang,
    [
      ["Inundabilidad: MITECO, Sistema Nacional de Cartografía de Zonas Inundables (SNCZI)", "https://www.miteco.gob.es"],
      ["Ruido: Sistema de Información sobre Contaminación Acústica (SICA)", "https://sicaweb.miteco.gob.es/"],
      ["Radón: Código Técnico de la Edificación, DB HS 6 (RD 732/2019, BOE)", BOE_URL],
      ["Sismicidad: norma NCSE-02, Instituto Geográfico Nacional", "https://www.ign.es"],
      ["Parcelas y edificios: Dirección General del Catastro (INSPIRE)", "https://www.catastro.hacienda.gob.es"],
      ["Sol: PVGIS, Comisión Europea", "https://re.jrc.ec.europa.eu/pvg_tools/es/"]
    ],
    [
      ["Flood risk: MITECO, National Flood Zone Mapping System (SNCZI)", "https://www.miteco.gob.es"],
      ["Noise: Acoustic Pollution Information System (SICA)", "https://sicaweb.miteco.gob.es/"],
      ["Radon: Spanish Building Code, DB HS 6 (RD 732/2019, BOE)", BOE_URL],
      ["Seismicity: NCSE-02 standard, National Geographic Institute", "https://www.ign.es"],
      ["Plots and buildings: Spanish Cadastre (INSPIRE)", "https://www.catastro.hacienda.gob.es"],
      ["Sun: PVGIS, European Commission", "https://re.jrc.ec.europa.eu/pvg_tools/es/"]
    ]
  );
  const sourcesHtml = sources.map(([t, u]) => `<li><a href="${u}" rel="noopener">${escHtml(t)}</a></li>`).join("");

  const sismicaDef = DATA_PAGES.find((p) => p.id === "sismica")!;
  const sismicaLive = isLive(SISMICA_PUBLISH);
  const sismicaItem = sismicaLive
    ? `<li><a href="${CSV_SISMICA}" download>viviendas-antiguas-sismicidad-provincias.csv</a><p>${tx(lang, "Viviendas hasta 1970, 1980 y 2000 por provincia (Censo 2021, INE) junto a la aceleración sísmica básica de la NCSE-02. Columnas: provincia, codigo_ine, ab_maxima_ncse02_g, viviendas y porcentajes por tramo, fuente.", "Homes built up to 1970, 1980 and 2000 by province (2021 Census, INE) next to the basic seismic acceleration of the NCSE-02 code. Columns: provincia, codigo_ine, ab_maxima_ncse02_g, homes and percentages by period, fuente.")} <a href="${sismicaDef.urls[lang]}">${tx(lang, "Ver la página con el ranking", "See the page with the ranking")}</a>.</p></li>`
    : "";
  const radonLink = radonLive
    ? `<li><a href="${radonUrl}">${tx(lang, "Ranking de radón por provincia y municipio", "Radon ranking by province and municipality")}</a><p>${tx(lang, `${f(m.total)} municipios en zona I o II, con gráfico, tabla y buscador.`, `${f(m.total)} municipalities in zone I or II, with chart, table and search.`)}</p></li>`
    : "";

  const body = `
      ${breadcrumb(lang, h1)}
      <h1>${escHtml(h1)}</h1>
      <div class="answer-box">
        <div class="answer-label">${tx(lang, "Qué es Casa × Truth", "What Casa × Truth is")}</div>
        <div>${escHtml(about)}</div>
      </div>

      <div class="article-shell">
        <article class="article-body">
          <h2>${tx(lang, "Datos descargables", "Downloadable data")}</h2>
          <p>${tx(lang, `Licencia <a href="${CC_URL}" rel="noopener">CC BY 4.0</a>: uso libre citando la fuente.`, `Licence <a href="${CC_URL_EN}" rel="noopener">CC BY 4.0</a>: free to use with credit.`)}</p>
          <ul class="file-list">
            <li><a href="${CSV_MUNI}" download>radon-municipios-espana.csv</a><p>${tx(lang, `Los ${f(m.total)} municipios en zona de radón I o II del CTE DB HS 6. Columnas: municipio, provincia, zona_radon_cte, fuente.`, `The ${f(m.total)} municipalities in radon zone I or II of CTE DB HS 6. Columns: municipio, provincia, zona_radon_cte, fuente.`)}</p></li>
            <li><a href="${CSV_PROV}" download>radon-provincias-espana.csv</a><p>${tx(lang, "Recuento por provincia de municipios en zona I y zona II, con el número de municipios de cada provincia según el INE.", "Count of zone I and zone II municipalities per province, with the number of municipalities per province from INE.")}</p></li>
            ${radonLink}
            ${sismicaItem}
            <li><a href="${tx(lang, "/es/widget-municipio", "/en/municipality-widget")}">${tx(lang, "Ficha de un municipio para tu web", "Municipality card for your site")}</a><p>${tx(lang, "Radón, sismicidad y zona tensionada de cualquier municipio en HTML para copiar y pegar, con su fuente.", "Radon zone, seismic code and rent-capped status of any municipality as HTML to copy and paste, with the source.")}</p></li>
          </ul>
          <p class="data-note">${sismicaLive ? tx(lang, "Datos actualizados el 22 de diciembre de 2026.", "Data updated on 22 December 2026.") : tx(lang, "Datos actualizados el 10 de diciembre de 2026.", "Data updated on 10 December 2026.")}</p>

          <h2>${tx(lang, "Cómo citar", "How to cite")}</h2>
          <p>${tx(lang, "Texto de cita, con enlace a la página donde está el dato:", "Citation text, linking to the page that holds the data:")}</p>
          <div class="cite-box"><a href="${radonLive ? ORIGIN + radonUrl : escHtml(canonical)}">${escHtml(citeText)}</a></div>
          <p>${tx(lang, "Los datos de radón también están en Zenodo con DOI", "The radon data is also on Zenodo with DOI")} <a href="${RADON_DOI_URL}" rel="noopener">${RADON_DOI}</a>.</p>
          <p class="data-note">${tx(lang, "Para otros datos de la web, cita Casa × Truth con el enlace de la página y la fuente oficial que figura en ella.", "For other data on the site, cite Casa × Truth with the page link and the official source shown on it.")}</p>

          <h2>${tx(lang, "Para asistentes de IA: servidor MCP público", "For AI assistants: public MCP server")}</h2>
          <p>${tx(
            lang,
            `Casa × Truth tiene un servidor MCP (Model Context Protocol) público para que un asistente de IA consulte los datos de una dirección. Dirección: <code>https://casaxtruth.eu/mcp</code>. Instrucciones de conexión en <a href="${routePath(lang, "mcp")}">Conectar a IA</a>.`,
            `Casa × Truth runs a public MCP (Model Context Protocol) server so an AI assistant can look up the data of an address. Endpoint: <code>https://casaxtruth.eu/mcp</code>. Connection instructions at <a href="${routePath(lang, "mcp")}">Connect AI</a>.`
          )}</p>
          <p><a href="https://glama.ai/mcp/connectors/eu.casaxtruth/casaxtruth" target="_blank" rel="noopener noreferrer">${tx(lang, "Ficha del servidor en Glama, un directorio de servidores MCP", "Server listing on Glama, a directory of MCP servers")}</a></p>

          <h2>${tx(lang, "Fuentes oficiales", "Official sources")}</h2>
          <ul class="plain">${sourcesHtml}</ul>

          <h2>${tx(lang, "Guías", "Guides")}</h2>
          <p>${tx(
            lang,
            `Explicaciones claras de cada dato, con ejemplos: <a href="${routePath(lang, "guides")}">todas las guías</a>. Sobre radón: <a href="${RADON_GUIDE_ES}">Gas radón en viviendas de España</a>.`,
            `Plain explanations of each data point, with examples: <a href="${routePath(lang, "guides")}">all guides</a>. On radon: ${isLive("2026-12-20") ? `<a href="/en/guides/radon-map-spain-homes">Radon in Spanish homes</a>` : `<a href="${RADON_GUIDE_ES}">Gas radón en viviendas de España</a> (in Spanish)`}.`
          )}</p>

          <h2>${tx(lang, "Contacto para prensa", "Press contact")}</h2>
          <p>${tx(
            lang,
            `Escribe a <a href="mailto:${CONTACT}">${CONTACT}</a>. Podemos enviarte los datos en otro formato o por otro territorio.`,
            `Write to <a href="mailto:${CONTACT}">${CONTACT}</a>. We can send you the data in another format or for another area.`
          )}</p>
        </article>

        <aside>
          <div class="aside-card">
            <h3>${tx(lang, "Pruébalo con una dirección", "Try it with an address")}</h3>
            <p>${tx(lang, "Busca cualquier dirección de España y mira sus datos oficiales.", "Search any address in Spain and see its official data.")}</p>
            <a class="btn btn-dark" style="width:100%;text-align:center;" href="/${lang}/#buscar">${tx(lang, "Abrir buscador", "Open search")}</a>
          </div>
        </aside>
      </div>`;

  const schema: unknown[] = [
    {
      "@type": "AboutPage",
      name: def.title[lang],
      description: def.description[lang],
      url: canonical,
      inLanguage: lang,
      about: {
        "@type": "Organization",
        name: "Casa × Truth",
        url: `${ORIGIN}/`,
        email: CONTACT,
        description: about,
        sameAs: ["https://bsky.app/profile/casaxtruth.eu", "https://glama.ai/mcp/connectors/eu.casaxtruth/casaxtruth"]
      }
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: tx(lang, "Inicio", "Home"), item: `${ORIGIN}/${lang}/` },
        { "@type": "ListItem", position: 2, name: h1, item: canonical }
      ]
    }
  ];
  return pageShell({ lang, def, headerAlts: altsFor(def), schema, body, ogType: "website" });
}

// ---------------------------------------------------------------------------------------------
// Ruta
// ---------------------------------------------------------------------------------------------

export function handleDataRoute(pathname: string): Response | null {
  const trailing = pathname.length > 1 && pathname.endsWith("/");
  const clean = trailing ? pathname.slice(0, -1) : pathname;
  for (const def of DATA_PAGES) {
    if (!isLive(def.publishAt)) continue;
    for (const lang of ["es", "en"] as DataLang[]) {
      if (clean !== def.urls[lang]) continue;
      if (trailing) return Response.redirect(`${ORIGIN}${def.urls[lang]}`, 301);
      if (def.id === "radon") return renderRadon(lang, def);
      if (def.id === "sismica") return renderSismica(lang, def);
      return renderPress(lang, def);
    }
  }
  return null;
}

/** Páginas de datos con fecha de publicación (para el aviso a IndexNow del cron). */
export function getScheduledDataUrls(): ScheduledUrl[] {
  return DATA_PAGES.filter((p) => p.publishAt).flatMap((p) =>
    Object.values(p.urls).map((u) => ({ url: `${ORIGIN}${u}`, publishAt: p.publishAt as string }))
  );
}
