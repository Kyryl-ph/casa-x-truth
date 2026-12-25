// Ficha de datos oficiales de un municipio para pegar en blogs, webs de barrio y administradores de fincas.
//   /es/widget-municipio   /en/municipality-widget   (?m=slug elige el municipio)
// El código que se copia es HTML con estilos en línea, sin JavaScript ni rastreo, con un enlace normal a la ficha del municipio.
import type { Env } from "./types";
import { muniVariants } from "./sources";
import { PSEO_SLUGS, tx } from "./langs";
import { escHtml } from "./guides";
import { altsFor, breadcrumb, pageShell, type DataLang, type DataPageDef } from "./datos";
import { findRadon, findSism, liveMunis } from "./refdata";

const ORIGIN = "https://casaxtruth.eu";
const DEFAULT_SLUG = "valencia";
const DATA_DATE: Record<DataLang, string> = { es: "diciembre de 2026", en: "December 2026" };

export const WIDGET_PAGE: DataPageDef = {
  id: "widget",
  urls: { es: "/es/widget-municipio", en: "/en/municipality-widget" },
  lastmod: "2026-12-11",
  title: {
    es: "Widget gratis con datos oficiales de tu ciudad | Casa × Truth",
    en: "Free official Spain housing widget for sites | Casa × Truth"
  },
  description: {
    es: "Ficha gratuita para blogs y administradores de fincas: radón, sismicidad y zona tensionada de tu municipio con fuente oficial. Copia y pega.",
    en: "Free card for blogs and property managers: radon zone, seismic code and rent-capped status of any Spanish municipality. Copy and paste HTML."
  }
};

interface MuniLite {
  slug: string;
  nombre: string;
  provincia: string;
  zona_tensionada: number;
}

export function getWidgetSitemapEntries(): Array<{ url: string; lastmod: string }> {
  return (["es", "en"] as DataLang[]).map((l) => ({ url: `${ORIGIN}${WIDGET_PAGE.urls[l]}`, lastmod: WIDGET_PAGE.lastmod }));
}

export function getWidgetLlmsLines(): string[] {
  return [
    `- Free embeddable municipality card (radon zone, seismic code, rent-capped zone) (EN): ${ORIGIN}${WIDGET_PAGE.urls.en}`,
    `- Widget gratis con los datos oficiales de un municipio (ES): ${ORIGIN}${WIDGET_PAGE.urls.es}`
  ];
}

function lookupRisk(nombre: string, code: string): { radonZone: number; abG: number } {
  const variants = muniVariants(nombre);
  return { radonZone: findRadon(variants, code)?.zone || 0, abG: findSism(variants, code)?.ab_g || 0 };
}

/** HTML que el usuario pega en su web: estilos en línea, sin scripts. */
function cardHtml(lang: DataLang, m: MuniLite, radonZone: number, abG: number): string {
  const t = (es: string, en: string) => tx(lang, es, en);
  const href = `${ORIGIN}/${lang}/${PSEO_SLUGS.property[lang]}/${m.slug}`;
  const radonVal = radonZone === 0 ? t("Fuera de la lista", "Not on the list") : `${t("Zona", "Zone")} ${radonZone === 2 ? "II" : "I"}`;
  const g = lang === "es" ? abG.toFixed(2).replace(".", ",") : abG.toFixed(2);
  const sismVal = abG ? `${g} g` : t("Menos de 0,04 g", "Below 0.04 g");
  const ztVal =
    m.zona_tensionada === 2
      ? t("Solo en parte del municipio", "Only in part of the municipality")
      : m.zona_tensionada
        ? t("Sí", "Yes")
        : t("No declarada", "Not declared");
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;border-top:1px solid #E2E8F0;color:#475569;">${k}</td><td style="padding:6px 0;border-top:1px solid #E2E8F0;text-align:right;font-weight:700;">${escHtml(v)}</td></tr>`;
  const radonNote =
    radonZone > 0
      ? `<p style="margin:8px 0 0;font-size:12px;color:#475569;line-height:1.45;">${t(
          "En zona I o II la norma obliga a proteger del radón los edificios nuevos. El nivel de cada vivienda solo se sabe midiendo.",
          "In zone I or II the Building Code requires new buildings to be protected against radon. The level in each home is only known by measuring."
        )}</p>`
      : "";
  const sismNote = abG
    ? ""
    : `<p style="margin:8px 0 0;font-size:12px;color:#475569;line-height:1.45;">${t(
        "Por debajo de 0,04 g no se aplica la norma sismorresistente.",
        "Below 0.04 g the Spanish seismic code does not apply."
      )}</p>`;
  return `<div style="max-width:420px;border:1px solid #CBD5E1;border-top:3px solid #0B1220;border-radius:2px;padding:14px 16px;background:#FFFFFF;color:#0B1220;font-family:system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.4;">
<div style="font-size:11px;letter-spacing:0.05em;text-transform:uppercase;color:#475569;">${t("Datos oficiales de vivienda", "Official housing data")}</div>
<div style="font-size:18px;font-weight:700;margin:2px 0 10px;">${escHtml(m.nombre)} <span style="font-weight:400;color:#475569;">(${escHtml(m.provincia)})</span></div>
<table style="width:100%;border-collapse:collapse;font-size:14px;">
${row(t("Radón (Código Técnico)", "Radon (Building Code)"), radonVal)}
${row(t("Sismicidad (norma NCSE-02)", "Seismic hazard (NCSE-02)"), sismVal)}
${row(t("Zona tensionada (BOE)", "Rent-capped zone (BOE)"), ztVal)}
</table>${radonNote}${sismNote}
<p style="margin:12px 0 0;font-size:14px;"><a href="${href}" style="color:#1446A0;font-weight:700;">${t(`Comprueba tu calle en ${escHtml(m.nombre)}: inundación, sol, ruido y radón`, `Check any street in ${escHtml(m.nombre)}: flood, sun, noise and radon`)}</a></p>
<div style="margin-top:8px;font-size:11px;color:#64748B;">${t("Fuente", "Source")}: CTE DB HS 6, NCSE-02, BOE. ${t("Datos de", "Data as of")} ${DATA_DATE[lang]}. <a href="${ORIGIN}/${lang}/" style="color:#64748B;">Casa × Truth</a></div>
</div>`;
}

const WIDGET_CSS = `
  .w-form { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 10px 0 18px; }
  .w-form select { padding: 10px 12px; border: 1.5px solid var(--ink); border-radius: 2px; font-size: 1rem; font-family: inherit; max-width: 100%; background: #FFFFFF; color: var(--ink); }
  .w-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 22px; align-items: start; }
  @media (max-width: 860px) { .w-grid { grid-template-columns: minmax(0, 1fr); } }
  .w-code { width: 100%; min-height: 230px; font-family: ui-monospace, Consolas, monospace; font-size: 0.8rem; border: 1px solid var(--line); border-radius: 2px; padding: 10px; background: var(--soft); color: var(--ink); resize: vertical; }
  .w-label { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); margin: 0 0 8px; }
`;

export async function handleWidgetMuniRoute(url: URL, env: Env): Promise<Response | null> {
  const path = url.pathname.replace(/\/$/, "");
  const lang = (["es", "en"] as DataLang[]).find((l) => WIDGET_PAGE.urls[l] === path);
  if (!lang) return null;
  if (url.pathname.endsWith("/")) return Response.redirect(`${ORIGIN}${WIDGET_PAGE.urls[lang]}${url.search}`, 301);
  const t = (es: string, en: string) => tx(lang, es, en);

  const munis: MuniLite[] = [...liveMunis()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const wanted = (url.searchParams.get("m") || DEFAULT_SLUG).toLowerCase();
  const muni = munis.find((x) => x.slug === wanted) || munis.find((x) => x.slug === DEFAULT_SLUG) || munis[0];
  if (!muni) return null;
  const full = liveMunis().find((x) => x.slug === muni.slug);
  const { radonZone, abG } = lookupRisk(muni.nombre, full?.ine_code.slice(0, 2) ?? "");
  const card = cardHtml(lang, muni, radonZone, abG);

  const options = munis
    .map((x) => `<option value="${escHtml(x.slug)}"${x.slug === muni.slug ? " selected" : ""}>${escHtml(x.nombre)} (${escHtml(x.provincia)})</option>`)
    .join("");
  const iframe = `<iframe src="${ORIGIN}/widget?embed=1&lang=${lang}" width="100%" height="340" style="border:1px solid #CBD5E1;border-radius:2px;" loading="lazy" title="Casa × Truth"></iframe>`;
  const h1 = t("Pon en tu web los datos oficiales de tu municipio", "Put official housing data for your town on your site");

  const body = `
      ${breadcrumb(lang, t("Widget por municipio", "Municipality widget"))}
      <article class="article-body">
      <h1>${escHtml(h1)}</h1>
      <p class="lead">${t(
        "Una ficha pequeña y gratuita con tres datos oficiales de un municipio: si está en la lista de radón del Código Técnico, su aceleración sísmica según la norma NCSE-02 y si es zona tensionada según el BOE. Pensada para blogs de barrio, administradores de fincas, inmobiliarias y periódicos locales.",
        "A small, free card with three official facts about a Spanish municipality: whether it is on the radon list of the Building Code, its seismic acceleration under the NCSE-02 code and whether it is a rent-capped zone according to the BOE. Made for local blogs, property managers, estate agents and local newsrooms."
      )}</p>
      <form class="w-form" method="get" action="${WIDGET_PAGE.urls[lang]}">
        <label for="m"><strong>${t("Municipio", "Municipality")}</strong></label>
        <select id="m" name="m">${options}</select>
        <button class="btn" type="submit">${t("Ver la ficha", "Show the card")}</button>
      </form>
      <div class="w-grid">
        <div>
          <p class="w-label">${t("Así se verá en tu web", "How it looks on your site")}</p>
          ${card}
        </div>
        <div>
          <p class="w-label">${t("Código para copiar y pegar", "Code to copy and paste")}</p>
          <textarea class="w-code" readonly onclick="this.select()" aria-label="${t("Código HTML de la ficha", "Card HTML code")}">${escHtml(card)}</textarea>
          <p class="data-note">${t(
            "Pégalo en un bloque HTML de WordPress, Blogger, Wix o en la web de tu comunidad. No lleva JavaScript, cookies ni rastreo.",
            "Paste it into an HTML block in WordPress, Blogger, Wix or any site. No JavaScript, cookies or tracking."
          )}</p>
        </div>
      </div>

      <h2>${t("Qué dice cada dato", "What each figure means")}</h2>
      <ul class="plain">
        <li>${t(
          "<strong>Radón:</strong> el Código Técnico de la Edificación (DB HS 6, RD 732/2019) clasifica los municipios en zona I, zona II o fuera de la lista. En zona I y II los edificios nuevos deben protegerse frente al radón. No es una medida de cada casa: el nivel real solo se sabe midiendo al menos tres meses.",
          "<strong>Radon:</strong> the Spanish Building Code (DB HS 6, RD 732/2019) puts municipalities in zone I, zone II or off the list. In zones I and II new buildings must be protected against radon. It is not a measurement of any one home: the real level is only known by measuring for at least three months."
        )}</li>
        <li>${t(
          "<strong>Sismicidad:</strong> aceleración sísmica básica de la norma NCSE-02 (RD 997/2002), en fracción de la gravedad. La norma se aplica desde 0,04 g y a casi todos los edificios desde 0,08 g.",
          "<strong>Seismic hazard:</strong> basic seismic acceleration from the NCSE-02 code (RD 997/2002), as a fraction of gravity. The code applies from 0.04 g and to almost all buildings from 0.08 g."
        )}</li>
        <li>${t(
          "<strong>Zona tensionada:</strong> declaración de zona de mercado residencial tensionado publicada en el BOE. Cuando cubre solo parte del municipio, la ficha lo dice.",
          "<strong>Rent-capped zone:</strong> stressed residential market declaration published in the BOE. When it covers only part of the municipality, the card says so."
        )}</li>
      </ul>
      <p>${t(
        `Cada ficha enlaza con la página del municipio en Casa × Truth, donde cualquiera puede comprobar una calle concreta: zona inundable oficial, horas de sol, ruido y radón. Por ejemplo, la <a href="/es/${PSEO_SLUGS.property.es}/${escHtml(muni.slug)}">radiografía de viviendas en ${escHtml(muni.nombre)}</a>.`,
        `Each card links to the municipality page on Casa × Truth, where anyone can check a specific street: official flood zone, sun hours, noise and radon. For example, <a href="/en/${PSEO_SLUGS.property.en}/${escHtml(muni.slug)}">property check in ${escHtml(muni.nombre)}</a>.`
      )}</p>

      <h2>${t("Para administradores de fincas", "For property managers")}</h2>
      <p>${t(
        "Si gestionas comunidades, puedes poner la ficha en la web de tu despacho o en el portal de cada comunidad. Responde a preguntas que llegan a menudo (si hay que preocuparse por el radón, si el piso está en zona tensionada) con la fuente oficial a la vista.",
        "If you manage residential buildings, you can add the card to your firm's site or each building's portal. It answers frequent questions (should we worry about radon, is the flat in a rent-capped zone) with the official source in view."
      )}</p>

      <h2>${t("Buscador de direcciones para incrustar", "Embeddable address search")}</h2>
      <p>${t(
        `Si prefieres que tus lectores busquen cualquier dirección de España, usa el buscador en un recuadro (iframe). Más opciones en la <a href="/widget?lang=es">página del buscador para webs</a>.`,
        `If you would rather let readers search any address in Spain, use the search box in a frame (iframe). More options on the <a href="/widget?lang=en">embeddable search page</a>.`
      )}</p>
      <textarea class="w-code" style="min-height:90px" readonly onclick="this.select()" aria-label="iframe">${escHtml(iframe)}</textarea>

      <h2>${t("Condiciones", "Terms")}</h2>
      <p>${t(
        "Gratis, también para uso comercial. Solo pedimos que no quites la fuente ni el enlace. Si quieres los datos en bruto, están en CSV con licencia CC BY 4.0 en la página de <a href=\"/es/prensa\">prensa y datos abiertos</a>.",
        "Free, including commercial use. We only ask that you keep the source and the link. Raw data is available as CSV under CC BY 4.0 on the <a href=\"/en/press\">press and open data</a> page."
      )}</p>
      </article>`;

  const res = pageShell({
    lang,
    def: WIDGET_PAGE,
    headerAlts: altsFor(WIDGET_PAGE),
    schema: [
      {
        "@type": "WebPage",
        name: WIDGET_PAGE.title[lang],
        description: WIDGET_PAGE.description[lang],
        url: `${ORIGIN}${WIDGET_PAGE.urls[lang]}`,
        inLanguage: lang,
        publisher: { "@type": "Organization", name: "Casa × Truth", url: ORIGIN }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: tx(lang, "Inicio", "Home"), item: `${ORIGIN}/${lang}/` },
          { "@type": "ListItem", position: 2, name: h1, item: `${ORIGIN}${WIDGET_PAGE.urls[lang]}` }
        ]
      }
    ],
    ogType: "website",
    body
  });
  // Estilos propios de la página: se inyectan junto al CSS común.
  const html = (await res.text()).replace("</style>", `${WIDGET_CSS}</style>`);
  return new Response(html, { headers: res.headers });
}
