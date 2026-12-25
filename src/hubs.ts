// Páginas por comunidad autónoma (solo ES): /es/municipios/<comunidad>. Reúnen las fichas de esa comunidad, sus
// cifras medidas y la norma o el plan propio que le toca. Solo comunidades con 7 o más municipios con ficha.
import { LANGS, MUNI_INDEX_PATHS, PSEO_SLUGS, type Lang } from "./langs";
import { LANG_MENU_CSS } from "./langmenu";
import { FAVICON_LINKS, SHARED_GUIDE_CSS, escHtml, liveGuides, renderHeaderAndFooter } from "./guides";
import { findRadon, findSism, liveMunis, regionStats, type MuniRow } from "./refdata";
import { muniVariants } from "./sources";
import { floodArea, solarYield } from "./muni-local";
import { isLive, type ScheduledUrl } from "./schedule";

const ORIGIN = "https://casaxtruth.eu";
const num = (v: number, d = 0) => v.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d });
const g = (slug: string) => `/es/guias/${slug}`;

interface Hub {
  slug: string;
  name: string;
  /** "en Cataluña", "en la Región de Murcia". */
  en: string;
  match: (ccaa: string) => boolean;
  radonProv: string[];
  sismProv: string[];
  title: string;
  desc: string;
  lead: string;
  /** HTML revisado a mano: lo propio de la comunidad. */
  rules: string;
  guides: string[];
  publishAt: string;
}

const HUBS: Hub[] = [
  {
    slug: "comunitat-valenciana",
    name: "Comunitat Valenciana",
    en: "en la Comunitat Valenciana",
    match: (c) => c === "Comunitat Valenciana",
    radonProv: ["valencia / valencia", "castellon / castello"],
    sismProv: ["valencia/valencia", "alicante/alacant"],
    title: "Zonas inundables en la Comunitat Valenciana: mapa",
    desc: "Qué parte de cada municipio valenciano es inundable, en km² y porcentaje, con datos oficiales. Y qué añade el PATRICOVA al mapa estatal.",
    lead: "Aquí la primera pregunta antes de comprar es el agua. Dos pueblos pegados pueden no parecerse en nada: mira la tabla y luego tu calle.",
    rules:
      "<p>Hay dos mapas. El estatal (SNCZI) dibuja hasta dónde llega el agua. El PATRICOVA, el plan de la Generalitat, limita qué se puede construir en las zonas de peligro. Si uno marca tu calle y el otro no, no te quedes con el que más te guste: pregunta por escrito en el ayuntamiento.</p><p>En la Vega Baja y la provincia de Alicante mira también la norma sísmica: es la parte de la comunidad con los valores más altos.</p>",
    guides: ["como-saber-si-una-casa-esta-en-zona-inundable", "patricova-inuncat-snczi-zona-t500-comprar-piso", "seguro-hogar-hipoteca-consorcio-zona-inundable", "marea-extrema-costera-500-anos"],
    publishAt: "2026-12-19"
  },
  {
    slug: "cataluna",
    name: "Cataluña",
    en: "en Cataluña",
    match: (c) => c.startsWith("Cataluña"),
    radonProv: ["barcelona", "gerona / girona", "lerida / lleida", "tarragona"],
    sismProv: ["barcelona", "girona", "lleida", "tarragona"],
    title: "Zonas inundables y radón en Cataluña por municipio",
    desc: "Superficie inundable, radón y norma sísmica de los municipios catalanes con ficha, con datos oficiales. Y para qué sirve el INUNCAT.",
    lead: "En Cataluña se cruzan tres mapas: ríos, radón y norma sísmica. Ninguno descarta un piso por sí solo, pero los tres cambian lo que tienes que preguntar.",
    rules:
      "<p>El INUNCAT suena a mapa, pero es el plan de emergencias por inundaciones: dice cómo se responde, no si tu calle se moja. Para la calle, usa nuestro mapa o el visor de la <a href=\"https://aca.gencat.cat/ca/laigua/proteccio-i-conservacio/gestio-de-la-inundabilitat/\" target=\"_blank\" rel=\"noopener noreferrer\">Agència Catalana de l'Aigua</a>, que lleva las cuencas internas.</p><p>Muchos municipios están además en zona tensionada, con tope al alquiler. Si compras para alquilar, mira eso antes que el precio.</p>",
    guides: ["como-saber-si-una-casa-esta-en-zona-inundable", "patricova-inuncat-snczi-zona-t500-comprar-piso", "zona-tensionada-que-significa-comprar-alquilar", "mapa-gas-radon-espana-viviendas"],
    publishAt: "2026-12-21"
  },
  {
    slug: "andalucia",
    name: "Andalucía",
    en: "en Andalucía",
    match: (c) => c === "Andalucía",
    radonProv: ["almeria", "cordoba", "granada", "huelva", "jaen", "malaga", "sevilla"],
    sismProv: ["almeria", "cadiz", "cordoba", "granada", "huelva", "jaen", "malaga", "sevilla"],
    title: "Riesgo sísmico e inundación en Andalucía por municipio",
    desc: "Aceleración sísmica de norma, superficie inundable y radón de los municipios andaluces con ficha. Datos oficiales y qué mirar antes de comprar.",
    lead: "En Andalucía el año de construcción importa más que en casi toda España: gran parte del territorio está dentro de la norma sísmica.",
    rules:
      "<p>El valor sísmico de la tabla no predice terremotos. Es el que la norma usa para calcular edificios: cuanto más alto, más exige. Por eso la pregunta útil es de qué año es el edificio y si ha tenido reformas de estructura.</p><p>En la costa mira también el temporal marino, que va aparte de los ríos. Y en el interior, los cauces que están secos casi todo el año.</p>",
    guides: ["riesgo-sismico-terreno-viviendas-espana", "comprar-piso-antiguo-ano-catastro-ite-cedula", "marea-extrema-costera-500-anos", "como-saber-si-una-casa-esta-en-zona-inundable"],
    publishAt: "2026-12-24"
  },
];

const hubPath = (h: Hub) => `${MUNI_INDEX_PATHS.es}/${h.slug}`;
export const liveHubs = () => HUBS.filter((h) => isLive(h.publishAt));
export const getHubSitemapEntries = () => liveHubs().map((h) => ({ url: `${ORIGIN}${hubPath(h)}`, lastmod: h.publishAt }));
export const getScheduledHubUrls = (): ScheduledUrl[] => HUBS.map((h) => ({ url: `${ORIGIN}${hubPath(h)}`, publishAt: h.publishAt }));
export const hubLinks = () => liveHubs().map((h) => ({ href: hubPath(h), name: h.name }));
/** Página de la comunidad de un municipio, si ya está publicada. */
export function hubFor(m: MuniRow): { href: string; en: string } | null {
  const h = liveHubs().find((x) => x.match(m.ccaa));
  return h ? { href: hubPath(h), en: h.en } : null;
}

const CSS = `
.hub-lead{max-width:760px;color:#3F3F46;font-size:1.05rem}
.hub-facts{max-width:760px;padding-left:20px;margin:14px 0 8px}
.hub-facts li{margin-bottom:8px}
.hub-table td,.hub-table th{white-space:nowrap}
.hub-note{max-width:760px;font-size:.88rem;color:#52525B}
main h2{margin-top:30px}
main p{max-width:760px}
`;

export function handleHubRoute(pathname: string): Response | null {
  const base = `${MUNI_INDEX_PATHS.es}/`;
  if (!pathname.startsWith(base)) return null;
  const slug = pathname.slice(base.length).replace(/\/$/, "");
  const h = liveHubs().find((x) => x.slug === slug);
  if (!h) return null;
  const canonical = `${ORIGIN}${hubPath(h)}`;
  if (pathname.endsWith("/")) return Response.redirect(canonical, 301);

  const rows = liveMunis()
    .filter((m) => h.match(m.ccaa))
    .map((m) => {
      const v = muniVariants(m.nombre);
      return { m, f: floodArea(m.slug), radon: findRadon(v, m.ine_code.slice(0, 2))?.zone || 0, g: findSism(v, m.ine_code.slice(0, 2))?.ab_g || 0, sun: solarYield(m.slug) };
    })
    .sort((a, b) => (b.f?.t500_pct || 0) - (a.f?.t500_pct || 0) || a.m.nombre.localeCompare(b.m.nombre, "es"));
  const mapped = rows.filter((r) => r.f?.t500_pct);
  const st = regionStats(h.radonProv, h.sismProv);
  const top = mapped[0];
  const low = mapped[mapped.length - 1];
  const maxG = Math.max(...rows.map((r) => r.g));
  const topG = rows.filter((r) => r.g === maxG && maxG >= 0.04);
  const sunny = [...rows].filter((r) => r.sun).sort((a, b) => (b.sun || 0) - (a.sun || 0));
  const link = (m: MuniRow, kind: "flood" | "property") => `<a href="/es/${PSEO_SLUGS[kind].es}/${m.slug}">${escHtml(m.nombre)}</a>`;

  const facts: string[] = [];
  if (top?.f && low?.f && mapped.length > 2) {
    facts.push(
      `<strong>Agua:</strong> de los ${rows.length} municipios con ficha, el que más suelo inundable tiene es ${link(top.m, "flood")} (${num(top.f.t500_pct || 0, 1)} % del término en la crecida de 500 años). El que menos, ${link(low.m, "flood")} (${num(low.f.t500_pct || 0, 1)} %).${mapped.length < rows.length ? ` En ${rows.length - mapped.length} no hay manchas oficiales que medir, y eso no significa que no haya riesgo.` : ""}`
    );
  } else {
    facts.push(`<strong>Agua:</strong> ${mapped.length ? `solo podemos medir la superficie inundable en ${mapped.length} de los ${rows.length} municipios con ficha` : `no podemos medir la superficie inundable en ninguno de los ${rows.length} municipios con ficha`}, porque el Ministerio no publica allí las manchas de 10, 100 y 500 años. No significa que no haya riesgo: otras capas oficiales sí señalan cauces peligrosos.`);
  }
  if (st.radonTotal) {
    facts.push(`<strong>Radón:</strong> ${num(st.radonTotal)} municipios ${h.en} están en la lista oficial del Código Técnico, ${st.radonZone2 === 0 ? "ninguno en la zona II" : st.radonZone2 === st.radonTotal ? "todos en la zona II" : `${num(st.radonZone2)} de ellos en la zona II`}, la más exigente.`);
  }
  if (st.sismTotal && topG.length) {
    facts.push(
      `<strong>Sismicidad:</strong> la norma sismorresistente asigna 0,04 g o más a ${num(st.sismTotal)} municipios ${h.en}. Entre los que tienen ficha, el valor más alto es ${num(maxG, 2)} g, en ${topG.slice(0, 3).map((r) => link(r.m, "property")).join(", ")}${topG.length > 3 ? ` y ${topG.length - 3} más` : ""}.`
    );
  }
  if (sunny.length > 1) {
    const a = sunny[0];
    const z = sunny[sunny.length - 1];
    facts.push(`<strong>Sol:</strong> 1 kWp de placas al sur produce al año ${num(a.sun || 0)} kWh en ${link(a.m, "property")} y ${num(z.sun || 0)} en ${link(z.m, "property")} (PVGIS, sin contar la sombra de los vecinos).`);
  }

  const body = rows
    .map(
      (r) =>
        `<tr><td><strong>${link(r.m, "property")}</strong></td><td>${r.f?.t500_km2 ? `<a href="/es/${PSEO_SLUGS.flood.es}/${r.m.slug}">${num(r.f.t500_km2, r.f.t500_km2 < 1 ? 2 : 1)} km²</a>` : "Sin dato medible"}</td><td>${r.f?.t500_pct != null ? `${num(r.f.t500_pct, 1)} %` : "·"}</td><td>${r.radon ? `Zona ${r.radon === 2 ? "II" : "I"}` : "Fuera de la lista"}</td><td>${r.g ? `${num(r.g, 2)} g` : "Menos de 0,04 g"}</td></tr>`
    )
    .join("");
  const bySlug = new Map(liveGuides().map((x) => [x.slug, x]));
  const guides = h.guides.map((s) => bySlug.get(g(s))).filter((x) => !!x);
  const others = liveHubs().filter((x) => x.slug !== h.slug);

  const alts = Object.fromEntries(LANGS.map((l) => [l, l === "es" ? hubPath(h) : MUNI_INDEX_PATHS[l]])) as Record<Lang, string>;
  const { header, footer } = renderHeaderAndFooter("es", alts, "none");
  const h1 = `Comprar casa ${h.en}: inundación, radón y sismicidad por municipio`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: h1, url: canonical, inLanguage: "es", description: h.desc, datePublished: h.publishAt, about: { "@type": "AdministrativeArea", name: h.name } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${ORIGIN}/es/` },
          { "@type": "ListItem", position: 2, name: "Municipios", item: `${ORIGIN}${MUNI_INDEX_PATHS.es}` },
          { "@type": "ListItem", position: 3, name: h.name, item: canonical }
        ]
      }
    ]
  };
  const title = h.title.length <= 46 ? `${h.title} | Casa × Truth` : h.title;
  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(h.desc)}" />
  <link rel="canonical" href="${canonical}" />
  ${FAVICON_LINKS}
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(h.desc)}" />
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
      <div class="breadcrumb"><a href="/es/">Inicio</a><span>/</span><a href="${MUNI_INDEX_PATHS.es}">Municipios</a><span>/</span><span>${escHtml(h.name)}</span></div>
      <h1>${escHtml(h1)}</h1>
      <p class="hub-lead">${escHtml(h.lead)}</p>
      <p><a class="chip" href="/es/#buscar">Comprobar una dirección concreta</a></p>
      <h2>Lo que dicen los datos</h2>
      <ul class="hub-facts">${facts.map((x) => `<li>${x}</li>`).join("")}</ul>
      <h2>Qué cambia ${escHtml(h.en)}</h2>
      ${h.rules}
      <h2>Municipio a municipio</h2>
      <div class="table-wrap"><table class="guide-table hub-table"><thead><tr><th>Municipio</th><th>Inundable en 500 años</th><th>Del término</th><th>Radón</th><th>Valor sísmico</th></tr></thead><tbody>${body}</tbody></table></div>
      <p class="hub-note">Inundación: cálculo propio con las láminas fluviales del SNCZI (MITECO) y los límites del IGN, diciembre de 2026; es suelo, no viviendas, y no incluye el temporal de costa. Radón: CTE DB HS 6. Sismicidad: NCSE-02. Son datos del municipio entero: para una casa, comprueba la dirección.</p>
      ${guides.length ? `<h2>Para seguir</h2><ul class="hub-facts">${guides.map((x) => `<li><a href="${x.slug}">${escHtml(x.title)}</a></li>`).join("")}</ul>` : ""}
      ${others.length ? `<h2>Otras comunidades</h2><div class="chips">${others.map((x) => `<a class="chip" href="${hubPath(x)}">${escHtml(x.name)}</a>`).join("")}</div>` : ""}
    </main>
    ${footer}
  </div>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
