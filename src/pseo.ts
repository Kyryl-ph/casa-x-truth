import type { Env } from "./types";
import { MUNI_PHOTOS } from "./data/muni-photos";
import { climaDeLaZona } from "./clima";
import { muniVariants } from "./sources";
import { FAVICON_LINKS, liveGuides, getGuideSitemapEntries } from "./guides";
import { getDataSitemapEntries } from "./datos";
import { getWidgetSitemapEntries } from "./widget-municipio";
import { getHubSitemapEntries, hubFor } from "./hubs";
import { getSolLandingSitemapEntries } from "./landing-sol";
import { getCasosSitemapEntries } from "./casos";
import { LANGS, LOCALES, MUNI_INDEX_PATHS, PSEO_SLUGS, routePath, tx, type Lang } from "./langs";
import { LANG_MENU_CSS, hreflangLinks, renderLangMenu } from "./langmenu";
import { legalHref } from "./legal-paths";
import { floodHeadline, floodLocalHtml, propertyLocalHtml } from "./muni-local";
import { isLive, todayMadrid, type ScheduledUrl } from "./schedule";
import { allMunis, cteByProvince, findRadon, findSism, liveMunis, type MuniRow } from "./refdata";

const SITE_LASTMOD = "2026-12-18";
const ISLAND_PROVS = new Set(["Baleares", "Illes Balears", "Las Palmas", "Santa Cruz de Tenerife"]);
const COASTAL_SLUGS = new Set([
  "barcelona", "valencia", "malaga", "palma", "las-palmas-de-gran-canaria", "alicante", "vigo", "gijon",
  "a-coruna", "elche", "badalona", "cartagena", "santa-cruz-de-tenerife", "almeria", "san-sebastian",
  "castellon-de-la-plana", "santander", "marbella", "tarragona", "huelva", "mataro", "algeciras",
  "roquetas-de-mar", "cadiz", "telde", "torrevieja", "lorca", "mijas", "el-ejido", "san-fernando",
  "chiclana-de-la-frontera", "el-puerto-de-santa-maria", "arona", "velez-malaga", "fuengirola", "orihuela",
  "gandia", "pontevedra", "benidorm", "estepona", "benalmadena", "sagunto", "vilanova-i-la-geltru",
  "torremolinos", "arrecife", "castelldefels", "ferrol", "motril", "eivissa", "san-bartolome-de-tirajana",
  "calvia", "rincon-de-la-victoria", "manacor", "adeje", "denia", "santa-eularia-des-riu", "lloret-de-mar",
  "santa-pola", "llucmajor", "villajoyosa", "vilagarcia-de-arousa", "aguilas", "cambrils", "san-javier",
  "mazarron", "ciutadella-de-menorca", "sitges", "salou", "javea", "vinaros", "mao", "sant-antoni-de-portmany",
  "sueca", "calp", "almunecar", "cullera", "altea", "pilar-de-la-horadada", "alcudia", "nerja", "mogan",
  "los-alcazares", "benicassim", "roses", "guardamar-del-segura", "sanxenxo", "oropesa-del-mar", "peniscola",
  "mojacar"
]);

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function getAllMunicipalities(_env: Env): Promise<MuniRow[]> {
  return liveMunis();
}

export function getSitemapStats(): { totalUrls: number; liveMuniCount: number } {
  const liveMuniCount = liveMunis().length;
  const totalUrls =
    LANGS.length +
    3 * LANGS.length +
    LANGS.length +
    liveMuniCount * 2 * LANGS.length +
    getGuideSitemapEntries().length +
    getDataSitemapEntries().length +
    getHubSitemapEntries().length +
    getSolLandingSitemapEntries().length +
    getCasosSitemapEntries().length +
    getWidgetSitemapEntries().length;
  return { totalUrls, liveMuniCount };
}

export async function renderSitemapXml(env: Env): Promise<string> {
  const munis = await getAllMunicipalities(env);
  const entries: Array<{ url: string; lastmod: string }> = [];
  for (const l of LANGS) entries.push({ url: `https://casaxtruth.eu/${l}/`, lastmod: SITE_LASTMOD });
  for (const key of ["map", "comparator", "mcp"] as const) {
    for (const l of LANGS) entries.push({ url: `https://casaxtruth.eu${routePath(l, key)}`, lastmod: SITE_LASTMOD });
  }
  const newestMuni = munis.reduce((acc, m) => (m.publish_at && m.publish_at > acc ? m.publish_at : acc), SITE_LASTMOD);
  for (const l of LANGS) entries.push({ url: `https://casaxtruth.eu${MUNI_INDEX_PATHS[l]}`, lastmod: newestMuni });
  for (const m of munis) {
    // Las fichas cambiaron de contenido en SITE_LASTMOD: nunca se declara una fecha anterior.
    const lm = m.publish_at && m.publish_at > SITE_LASTMOD ? m.publish_at : SITE_LASTMOD;
    for (const l of LANGS) {
      entries.push({ url: `https://casaxtruth.eu/${l}/${PSEO_SLUGS.flood[l]}/${m.slug}`, lastmod: lm });
      entries.push({ url: `https://casaxtruth.eu/${l}/${PSEO_SLUGS.property[l]}/${m.slug}`, lastmod: lm });
    }
  }
  entries.push(...getGuideSitemapEntries());
  entries.push(...getDataSitemapEntries());
  entries.push(...getHubSitemapEntries());
  entries.push(...getSolLandingSitemapEntries());
  entries.push(...getCasosSitemapEntries());
  entries.push(...getWidgetSitemapEntries());
  const items = entries
    .map((e) => `  <url><loc>${escHtml(e.url)}</loc><lastmod>${escHtml(e.lastmod)}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export function renderRobotsTxt(): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin/\n\nSitemap: https://casaxtruth.eu/sitemap.xml\n`;
}

export async function handlePseoRoute(pathname: string, env: Env): Promise<Response | null> {
  const rawPathname = pathname;
  let lang: Lang = "es";
  let kind: "flood" | "property" = "flood";
  let slug = "";
  let matched = false;

  for (const l of LANGS) {
    for (const k of ["flood", "property"] as const) {
      const prefix = `/${l}/${PSEO_SLUGS[k][l]}/`;
      if (!matched && pathname.startsWith(prefix)) {
        lang = l;
        kind = k;
        slug = pathname.slice(prefix.length).replace(/\/$/, "");
        matched = true;
      }
    }
  }
  if (!matched) return null;

  if (!slug || slug.includes("/")) return null;

  const muni = liveMunis().find((m) => m.slug === slug);
  if (!muni) {
    return new Response(tx(lang, "Municipio no encontrado", "Municipality not found", "Gemeinde nicht gefunden", "Kuntaa ei löytynyt"), { status: 404 });
  }

  const T = <X>(es: X, en: X, de: X, fi: X): X => tx(lang, es, en, de, fi);

  // Canonical and alternate URLs for every language and page type.
  const pageUrls = (k: "flood" | "property"): Record<Lang, string> => ({
    es: `https://casaxtruth.eu/es/${PSEO_SLUGS[k].es}/${muni.slug}`,
    en: `https://casaxtruth.eu/en/${PSEO_SLUGS[k].en}/${muni.slug}`,
    de: `https://casaxtruth.eu/de/${PSEO_SLUGS[k].de}/${muni.slug}`,
    fi: `https://casaxtruth.eu/fi/${PSEO_SLUGS[k].fi}/${muni.slug}`
  });
  const floodUrls = pageUrls("flood");
  const propUrls = pageUrls("property");
  const altUrls = kind === "flood" ? floodUrls : propUrls;
  const canonical = altUrls[lang];

  if (rawPathname.endsWith("/")) {
    return Response.redirect(canonical, 301);
  }

  // Nombres bilingües ("Sagunt/Sagunto", "Calp") contra tablas que los guardan en otro orden ("sagunto/sagunt", "calpe/calp").
  const variants = muniVariants(muni.nombre);
  const provCode = String(muni.ine_code || "").slice(0, 2);
  const isForal = ["01", "20", "31", "48"].includes(provCode);
  const radon = findRadon(variants, provCode);
  const sism = findSism(variants, provCode);
  const cte = provCode ? cteByProvince(provCode) : null;
  const isCoastal = COASTAL_SLUGS.has(muni.slug);
  const isIsland = ISLAND_PROVS.has(muni.provincia);
  const climateZone = climaDeLaZona(muni.lat, muni.lon);
  // Los 8 más cercanos; en islas nunca salta a la península ni a otra comunidad insular.
  const dist = (m: MuniRow) => (m.lat - muni.lat) ** 2 + (m.lon - muni.lon) ** 2;
  const nearby = liveMunis()
    .filter((m) => m.slug !== slug && (!isIsland || m.ccaa === muni.ccaa))
    .sort((a, b) => Number(b.provincia === muni.provincia) - Number(a.provincia === muni.provincia) || dist(a) - dist(b))
    .slice(0, 8);

  const hub = hubFor(muni);
  const radonZone = radon?.zone || 0;
  const abG = sism?.ab_g || 0;
  const sismLevel = sism?.level || "baja";
  const nameLevel =
    (
      {
        es: { baja: "bajo", moderada: "moderado", media: "medio", alta: "alto" },
        de: { baja: "niedrig", moderada: "mäßig", media: "mittel", alta: "hoch" },
        fi: { baja: "matala", moderada: "kohtalainen", media: "keskitaso", alta: "korkea" }
      } as Record<string, Record<string, string>>
    )[lang]?.[sismLevel] || sismLevel;
  // es, de and fi use a decimal comma; en uses a dot.
  const gStr = lang === "en" ? abG.toFixed(2) : abG.toFixed(2).replace(".", ",");
  const n = muni.nombre;
  const prov = muni.provincia;

  const siblingHref = (kind === "flood" ? propUrls : floodUrls)[lang];
  const siblingLabel = T(
    kind === "flood" ? `Ver sol 3D, ruido y riesgos en ${n}` : `Ver mapa de zona inundable en ${n}`,
    kind === "flood" ? `See 3D sun, noise & risks in ${n}` : `See official flood zone map in ${n}`,
    kind === "flood" ? `3D-Sonne, Lärm und Risiken in ${n} ansehen` : `Amtliche Hochwasserkarte für ${n} ansehen`,
    kind === "flood" ? `Katso 3D-aurinko, melu ja riskit: ${n}` : `Katso virallinen tulvakartta: ${n}`
  );

  const placeLabel = n.toLowerCase() === prov.toLowerCase() ? n : `${n} (${prov})`;
  const title = T(
    kind === "flood"
      ? n.length > 22
        ? `Zona inundable en ${n}: mapa`
        : `Zona inundable en ${n}: mapa calle a calle`
      : n.length > 18
        ? `${n}: sol 3D, ruido y riesgos`
        : `Vivienda en ${n}: sol 3D, ruido y riesgos`,
    kind === "flood"
      ? n.length > 25
        ? `Flood map ${n}`
        : `Flood map ${n}: street risk check`
      : n.length > 20
        ? `${n}: 3D sun & risks`
        : `${n} property check: 3D sun hours & risks`,
    kind === "flood"
      ? n.length > 25
        ? `Hochwasserkarte ${n}`
        : `Hochwasserkarte ${n}: Straßen-Check`
      : n.length > 20
        ? `${n}: 3D-Sonne & Risiken`
        : `Immobilien-Check ${n}: 3D-Sonne & Risiken`,
    kind === "flood"
      ? n.length > 20
        ? `Tulvakartta ${n}`
        : `Tulvakartta ${n}: katukohtainen riski`
      : n.length > 20
        ? `${n}: 3D-aurinko ja riskit`
        : `Asuntotarkistus ${n}: 3D-aurinko ja riskit`
  );

  const abGText = abG ? `${gStr} g` : lang === "en" ? "< 0.04 g" : "< 0,04 g";
  const description = T(
    kind === "flood"
      ? `Comprueba gratis y sin registro si una calle en ${placeLabel} está en zona inundable oficial (10, 100 y 500 años) y mira la foto aérea de 1956.`
      : `Consulta gratis y sin registro en ${placeLabel} horas de sol y sombras 3D, ruido, clima, radón y sismicidad (${abGText}) para cualquier calle.`,
    kind === "flood"
      ? `Check free, no sign-up: official Spanish flood zones (10, 100, 500-year & fast flow) and 1956 aerial imagery in ${placeLabel}.`
      : `Check free, no sign-up in ${placeLabel}: 3D winter sun hours, shadows, street noise, climate, radon and seismic rating (${abGText}).`,
    kind === "flood"
      ? `Kostenlos und ohne Registrierung prüfen, ob eine Straße in ${n} im Hochwassergebiet liegt (10, 100, 500 Jahre), plus Luftbild von 1956.`
      : `${n}: kostenlos ohne Registrierung 3D-Sonnenstunden, Schatten, Lärm, Jahresklima, Radon und Erdbebenwert (${abGText}) prüfen.`,
    kind === "flood"
      ? `Tarkista ilmaiseksi ilman rekisteröitymistä, onko katu kunnassa ${n} virallisella tulva-alueella (10, 100, 500 v), plus ilmakuva 1956.`
      : `${n}: tarkista ilmaiseksi 3D-aurinkotunnit, varjot, liikennemelu, ilmasto, radon ja maanjäristysarvo (${abGText}).`
  );

  const h1 = T(
    kind === "flood" ? `Comprueba si una calle en ${n} está en zona inundable` : `Qué comprobar antes de comprar o alquilar vivienda en ${n}`,
    kind === "flood" ? `Check official flood zones by street in ${n}, Spain` : `What to check before buying or renting a home in ${n}`,
    kind === "flood" ? `Liegt eine Straße in ${n} in einem Überschwemmungsgebiet?` : `Was Sie vor Kauf oder Miete in ${n} prüfen sollten`,
    kind === "flood" ? `Onko katu kunnassa ${n} tulva-alueella?` : `Mitä tarkistaa ennen asunnon ostoa tai vuokrausta: ${n}`
  );

  const cadastreClauseEs = isForal
    ? "y los avisos ambientales disponibles (el Catastro foral va aparte)"
    : "altura real de los edificios vecinos en 3D y recorrido del sol por meses";
  const cadastreClauseEn = isForal
    ? "and environmental hazard layers (foral regional cadastre skips 3D geometry)"
    : "real 3D height of neighbouring buildings and monthly sun angles";
  const cadastreClauseDe = isForal
    ? "und die verfügbaren Umwelthinweise (das Kataster der Foralgebiete wird getrennt geführt)"
    : "reale 3D-Höhe der Nachbargebäude und den Sonnenverlauf nach Monaten";
  const cadastreClauseFi = isForal
    ? "ja saatavilla olevat ympäristöhuomautukset (foraalialueiden kiinteistörekisteri on erillinen)"
    : "naapurirakennusten todellinen 3D-korkeus ja auringon kulku kuukausittain";

  const lead = T(
    kind === "flood"
      ? `Escribe una calle de ${n} (${prov}), pega la referencia catastral o marca el tejado en el mapa si el anuncio oculta el número, para comprobar si el agua alcanza la parcela (10, 100 y 500 años) y comparar la foto aérea de 1956.`
      : `Escribe una calle de ${n} (${prov}), pega la referencia catastral o marca el tejado en el mapa si el anuncio oculta el número, para ver horas de sol en invierno, ruido nocturno, clima anual, ${cadastreClauseEs}.`,
    kind === "flood"
      ? `Type a street in ${n} (${prov}), paste the cadastral reference or click the roof on the map if the listing hides the number, to check official flood risk cycles (10, 100 and 500-year) and slide between 1956 and today.`
      : `Type a street in ${n} (${prov}), paste the cadastral reference or click the roof on the map if the listing hides the number, to inspect winter sun hours, night noise, climate comfort and ${cadastreClauseEn}.`,
    kind === "flood"
      ? `Geben Sie eine Straße in ${n} (${prov}) ein, fügen Sie die Katasterreferenz ein oder tippen Sie auf das Dach in der Karte, falls die Anzeige die Hausnummer verbirgt, um Hochwasserrisiken (10, 100 und 500 Jahre) und das Luftbild von 1956 zu prüfen.`
      : `Geben Sie eine Straße in ${n} (${prov}) ein, fügen Sie die Katasterreferenz ein oder tippen Sie auf das Dach in der Karte, um Wintersonne, Nachtlärm, Jahresklima und ${cadastreClauseDe} abzurufen.`,
    kind === "flood"
      ? `Kirjoita katu kunnassa ${n} (${prov}), liitä kiinteistötunnus tai napsauta kattoa kartalla, jos ilmoitus piilottaa numeron, ja tarkista tulva-alueet (10, 100 ja 500 v) sekä vuoden 1956 ilmakuva.`
      : `Kirjoita katu kunnassa ${n} (${prov}), liitä kiinteistötunnus tai napsauta kattoa kartalla, niin näet talviauringon tunnit, yömelun, vuoden ilmaston sekä ${cadastreClauseFi}.`
  );

  const mapCenterUrl = `${routePath(lang, "map")}?lat=${muni.lat.toFixed(5)}&lon=${muni.lon.toFixed(5)}&z=14&muni=${encodeURIComponent(muni.nombre)}`;
  const searchActionUrl = routePath(lang, "property");

  const faqRadonSeismic = {
    "@type": "Question",
    name: T(
      `¿Tiene ${n} riesgo de gas radón o sismicidad oficial?`,
      `What is the official radon and seismic classification for ${n}?`,
      `Gibt es für ${n} amtliche Angaben zu Radon und Erdbebengefährdung?`,
      `Mitä virallisia tietoja kunnasta ${n} on radonista ja maanjäristysvaarasta?`
    ),
    acceptedAnswer: {
      "@type": "Answer",
      text: T(
        `${radonZone === 0 ? `${n} no figura en la lista de radón del Código Técnico de la Edificación, así que la norma no pide protección especial en edificios nuevos.` : `${n} figura en la zona ${radonZone === 2 ? "II" : "I"} de radón del Código Técnico de la Edificación: la norma obliga a proteger frente al radón los edificios nuevos (con más medidas en zona II). El nivel de una vivienda concreta solo se sabe midiendo.`} Su aceleración sísmica básica es de ${abG ? gStr + " g" : "menos de 0,04 g (la norma sismorresistente no se aplica)"}${abG ? " (fracción de la gravedad; la norma sismorresistente se aplica desde 0,04 g y en casi todos los edificios desde 0,08 g)" : ""}.`,
        `${radonZone === 0 ? `${n} is not on the radon list of Spain's Technical Building Code, so the code requires no special protection in new buildings.` : `${n} is on the Zone ${radonZone === 2 ? "II" : "I"} radon list of Spain's Technical Building Code: the code requires new buildings to be protected against radon (with more measures in Zone II). The level in a specific home can only be known by measuring.`} Its basic seismic acceleration is ${abG ? abG.toFixed(2) + " g" : "below 0.04 g (the seismic-resistant construction code does not apply)"}${abG ? " (as a fraction of gravity; the seismic code applies from 0.04 g and to almost all buildings from 0.08 g)" : ""}.`,
        `${radonZone === 0 ? `${n} steht nicht auf der Radon-Liste des spanischen Código Técnico de la Edificación, die Norm verlangt für Neubauten daher keinen besonderen Schutz.` : `${n} steht in Zone ${radonZone === 2 ? "II" : "I"} der Radon-Liste des spanischen Código Técnico de la Edificación: Die Norm verlangt, Neubauten gegen Radon zu schützen (in Zone II mit mehr Maßnahmen). Der Wert einer konkreten Wohnung lässt sich nur durch Messen feststellen.`} Die Basis-Erdbebenbeschleunigung beträgt ${abG ? gStr + " g" : "weniger als 0,04 g (die Erdbebennorm gilt nicht)"}${abG ? " (Bruchteil der Erdbeschleunigung; die Erdbebennorm gilt ab 0,04 g und für fast alle Gebäude ab 0,08 g)" : ""}.`,
        `${radonZone === 0 ? `Kunta ${n} ei ole Espanjan rakennusmääräyskokoelman (Código Técnico de la Edificación) radonluettelossa, joten määräykset eivät vaadi uusilta rakennuksilta erityistä suojausta.` : `Kunta ${n} kuuluu Espanjan rakennusmääräyskokoelman (Código Técnico de la Edificación) radonluettelon vyöhykkeeseen ${radonZone === 2 ? "II" : "I"}: määräykset velvoittavat suojaamaan uudet rakennukset radonilta (vyöhykkeellä II enemmän toimenpiteitä). Yksittäisen asunnon taso selviää vain mittaamalla.`} Perusmaanjäristyskiihtyvyys on ${abG ? gStr + " g" : "alle 0,04 g (maanjäristysnormia ei sovelleta)"}${abG ? " (osuus maan vetovoimakiihtyvyydestä; maanjäristysnormia sovelletaan 0,04 g:stä alkaen ja lähes kaikkiin rakennuksiin 0,08 g:stä alkaen)" : ""}.`
      )
    }
  };

  const headline = floodHeadline(muni, lang);
  const faqFlood = {
    "@type": "Question",
    name: T(
      `¿Cómo saber si una casa en ${n} es inundable?`,
      `How do I check if a property in ${n} is in a Spanish flood zone?`,
      `Wie erkenne ich, ob eine Immobilie in ${n} in einem Überschwemmungsgebiet liegt?`,
      `Miten selvitän, onko asunto kunnassa ${n} tulva-alueella?`
    ),
    acceptedAnswer: {
      "@type": "Answer",
      text: (headline ? `${headline} ` : "") + T(
        `Cruzando la ubicación exacta en ${n} (${prov}) con los ${isCoastal ? "5 niveles oficiales del Ministerio para la Transición Ecológica (paso rápido del agua, 10, 100, 500 años y temporal de costa)" : "4 niveles fluviales oficiales del Ministerio para la Transición Ecológica (paso rápido del agua y crecidas cada 10, 100 y 500 años; al ser municipio de interior no aplica el temporal marino)"}. Puedes comprobar tu calle gratis arriba.`,
        `Enter any street in ${n} (${prov}) above to check ${isCoastal ? "all 5 official Spanish flood levels (fast flow, 10, 100, 500-year floods and extreme coastal surge)" : "Spain's 4 inland fluvial flood levels (fast flow plus 10, 100 and 500-year return zones; coastal surge does not apply inland)"} against Cadastre geometry.`,
        `Gleichen Sie jede Adresse in ${n} (${prov}) oben kostenlos mit den ${isCoastal ? "5 amtlichen spanischen Hochwasserstufen (inklusive Küstensturmflut)" : "4 amtlichen Binnen-Hochwasserstufen (schnelle Strömung sowie 10-, 100- und 500-jährliches Hochwasser; als Binnengemeinde ohne Küstensturmflut)"} ab.`,
        `Vertaa mitä tahansa osoitetta kunnassa ${n} (${prov}) yllä olevalla haulla ${isCoastal ? "kaikkiin viiteen viralliseen tulvatasoon (mukaan lukien rannikon myrskytulva)" : "neljään sisämaan viralliseen tulvatasoon (sisämaakuntana rannikon myrskytulvaa ei sovelleta)"}.`
      )
    }
  };

  const faqTensioned = {
    "@type": "Question",
    name: T(
      `¿Está ${n} declarado zona tensionada de alquiler?`,
      `Is ${n} declared a rent-capped stressed market zone?`,
      `Gehört ${n} zu den angespannten Wohnungsmärkten (zona tensionada)?`,
      `Onko ${n} painealue (zona tensionada)?`
    ),
    acceptedAnswer: {
      "@type": "Answer",
      text: T(
        muni.zona_tensionada === 2
          ? `Solo en parte: en ${n} la declaración de zona de mercado residencial tensionado afecta solo a una parte del municipio. Comprueba en la resolución vigente si tu calle está dentro.`
          : muni.zona_tensionada
          ? `Sí, ${n} figura en la lista oficial de municipios declarados zona de mercado residencial tensionado del Ministerio de Vivienda.`
          : `No, ${n} no figura en la lista de zonas de mercado residencial tensionado publicada por el Ministerio de Vivienda según el último registro oficial cargado en Casa × Truth.`,
        muni.zona_tensionada === 2
          ? `Partially: in ${n}, Spain's stressed residential market (zona tensionada) rent cap applies only to part of the municipality. Check the current official resolution for your street.`
          : muni.zona_tensionada
          ? `Yes, ${n} is listed by Spain's Ministry of Housing as an active rent-capped stressed residential market (zona tensionada).`
          : `No, ${n} is not listed as a rent-capped stressed residential market (zona tensionada) in the latest official Ministry of Housing register loaded in Casa × Truth.`,
        muni.zona_tensionada === 2
          ? `Nur teilweise: In ${n} gilt die Ausweisung als angespannter Wohnungsmarkt nur für einen Teil der Gemeinde. Prüfen Sie in der geltenden Resolution, ob Ihre Straße erfasst ist.`
          : muni.zona_tensionada
          ? `Ja, ${n} steht auf der amtlichen Liste der Gemeinden, die das spanische Wohnungsministerium zum angespannten Wohnungsmarkt (zona tensionada) erklärt hat.`
          : `Nein, ${n} steht nach dem zuletzt in Casa × Truth geladenen amtlichen Stand nicht auf der vom spanischen Wohnungsministerium veröffentlichten Liste der angespannten Wohnungsmärkte (zonas tensionadas).`,
        muni.zona_tensionada === 2
          ? `Vain osittain: kunnassa ${n} painealue koskee vain osaa kunnasta. Tarkista voimassa olevasta päätöksestä, kuuluuko katusi siihen.`
          : muni.zona_tensionada
          ? `Kyllä, kunta ${n} on Espanjan asuntoministeriön virallisella luettelolla kunnista, jotka on julistettu painealueeksi (zona tensionada).`
          : `Ei, kuntaa ${n} ei ole Espanjan asuntoministeriön julkaisemalla painealueiden (zonas tensionadas) luettelossa Casa × Truth -palveluun ladatun viimeisimmän virallisen tilanteen mukaan.`
      )
    }
  };

  // Distinct FAQs per page type to avoid duplicate content between /zona-inundable and /radiografia-vivienda.
  const faqFloodOdds = {
    "@type": "Question",
    name: T(
      `¿Qué significa "inundación cada 100 años" si voy a pedir hipoteca en ${n}?`,
      `What does a 100-year flood zone mean for a mortgage in ${n}?`,
      `Was bedeutet "100-jährliches Hochwasser" für eine Hypothek in ${n}?`,
      `Mitä "tulva kerran 100 vuodessa" tarkoittaa asuntolainan kannalta kunnassa ${n}?`
    ),
    acceptedAnswer: {
      "@type": "Answer",
      text: T(
        `No significa que falten 100 años: es un 1 % de probabilidad cada año, lo que equivale a un 26 % de probabilidad acumulada durante una hipoteca de 30 años. Es el nivel que revisan bancos y aseguradoras; en suelo urbano legal suelen conceder hipoteca, pero el tasador dejará el aviso por escrito en su informe.`,
        `It does not mean once a century from now: it means a 1% chance every year, which equals a 26% cumulative chance during a 30-year mortgage. Banks and insurers check this line closely; mortgages are still granted on legal urban land, though the valuer notes it in the appraisal.`,
        `Es bedeutet nicht einmal erst in 100 Jahren: Es heißt 1 % Wahrscheinlichkeit pro Jahr, also rund 26 % über eine 30-jährige Hypothek. Banken und Versicherer prüfen genau diese Linie; auf legalem Bauland gibt es meist eine Hypothek, der Gutachter vermerkt das Risiko aber im Bericht.`,
        `Se ei tarkoita kerran vuosisadassa tästä eteenpäin: se tarkoittaa 1 % todennäköisyyttä joka vuosi eli noin 26 % kertyvää todennäköisyyttä 30 vuoden asuntolainan aikana. Pankit ja vakuutusyhtiöt katsovat juuri tätä rajaa; laillisella tontilla lainaa yleensä saa, mutta arvioija kirjaa huomautuksen raporttiin.`
      )
    }
  };
  const faqPhoto1956 = {
    "@type": "Question",
    name: T(
      `¿Por qué mirar también la foto aérea de 1956 en ${n}?`,
      `Why check the 1956 aerial photo in ${n}?`,
      `Warum sollte man in ${n} auch das Luftbild von 1956 prüfen?`,
      `Miksi myös vuoden 1956 ilmakuva kannattaa katsoa kunnassa ${n}?`
    ),
    acceptedAnswer: {
      "@type": "Answer",
      text: T(
        `Muchos barrios llanos de España se construyeron sobre antiguos barrancos, ramblas secas o acequias hoy asfaltadas. Deslizar el mapa de 1956 frente al actual permite ver si el agua buscaba naturalmente la calle o la rampa del garaje antes de urbanizar.`,
        `Many flat neighbourhoods in Spain were built over old dry riverbeds, gullies or irrigation channels now under asphalt. Sliding between 1956 and today shows whether water naturally ran along that street or garage ramp before construction.`,
        `Viele flache Viertel in Spanien wurden über alten Trockenflussbetten oder Gräben gebaut, die heute asphaltiert sind. Der Vergleich zwischen 1956 und heute zeigt sofort, ob Wasser dort früher natürlich entlanglief.`,
        `Monet Espanjan tasaiset asuinalueet rakennettiin entisten kuivien uomien tai kastelukanavien päälle. Liukusäädin vuoden 1956 ja nykytilan välillä näyttää, kulkiko vesi luonnostaan katua tai autotallin luiskaa pitkin.`
      )
    }
  };
  const faqSunNoise = {
    "@type": "Question",
    name: T(
      `¿Cómo ver las horas de sol en invierno y el ruido de un piso en ${n}?`,
      `How can I check winter sun hours and night noise for a flat in ${n}?`,
      `Wie prüfe ich Wintersonne und Nachtlärm einer Wohnung in ${n}?`,
      `Miten tarkistan asunnon talviauringon tunnit ja yömelun kunnassa ${n}?`
    ),
    acceptedAnswer: {
      "@type": "Answer",
      text: T(
        `Busca la dirección arriba o pulsa directamente sobre el edificio en el mapa si el portal inmobiliario no muestra el número. Obtendrás gratis y sin registro las horas de sol directo en diciembre y junio según la altura real de los edificios vecinos en 3D y el nivel de ruido oficial en decibelios.`,
        `Search the address above or click the building directly on the map if the listing hides the street number. You get free, no sign-up direct sun hours in December and June using real 3D neighbour heights plus official street noise in decibels.`,
        `Suchen Sie oben nach der Adresse oder klicken Sie das Gebäude direkt auf der Karte an, falls die Hausnummer fehlt. Sie sehen kostenlos und ohne Registrierung die Sonnenstunden im Dezember und Juni anhand der realen 3D-Nachbarhöhen sowie den amtlichen Straßenlärm in Dezibel.`,
        `Hae osoite yltä tai napsauta rakennusta suoraan kartalla, jos ilmoitus piilottaa numeron. Näet ilmaiseksi ja ilman rekisteröitymistä suoran auringonvalon tunnit joulukuussa ja kesäkuussa naapuritalojen todellisilla 3D-korkeuksilla sekä virallisen katumelun desibeleinä.`
      )
    }
  };
  const faqMainEntity =
    kind === "flood"
      ? [faqFlood, faqFloodOdds, faqPhoto1956]
      : [faqSunNoise, faqRadonSeismic, faqTensioned];

  const breadcrumbSecond = {
    name: T("Municipios", "Municipalities", "Gemeinden", "Kunnat"),
    item: `https://casaxtruth.eu${MUNI_INDEX_PATHS[lang]}`,
    href: MUNI_INDEX_PATHS[lang]
  };

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: faqMainEntity
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: T("Inicio", "Home", "Startseite", "Etusivu"), item: `https://casaxtruth.eu/${lang}/` },
          { "@type": "ListItem", position: 2, name: breadcrumbSecond.name, item: breadcrumbSecond.item },
          { "@type": "ListItem", position: 3, name: muni.nombre, item: canonical }
        ]
      }
    ]
  };

  const popText = muni.poblacion
    ? muni.poblacion.toLocaleString(LOCALES[lang])
    : T("No disponible", "Unavailable", "Nicht verfügbar", "Ei saatavilla");
  const ztText = muni.zona_tensionada === 2
    ? T("Alquiler con tope parcial (zona tensionada solo en parte del municipio)", "Partial rent cap (rent-capped in part of the city)", "Teilweise Mietpreisbremse (nur für einen Teil der Gemeinde)", "Osittainen vuokrakatto (painealue vain osassa kuntaa)")
    : muni.zona_tensionada
    ? T("Alquiler regulado (zona tensionada vigente)", "Regulated rent (active rent-capped zone)", "Mietpreisbremse aktiv (angespannter Markt)", "Säännelty vuokra (voimassa oleva painealue)")
    : T("Alquiler sin tope oficial de precios (no declarado zona tensionada)", "No official rent cap (not declared rent-capped)", "Keine Mietpreisbremse (kein angespannter Markt)", "Ei virallista vuokrakattoa (ei julistettu painealueeksi)");

  const nearbyLinks = nearby
    .map((nb) => {
      const href = `/${lang}/${PSEO_SLUGS[kind][lang]}/${nb.slug}`;
      return `<a class="chip" href="${href}">${escHtml(nb.nombre)}</a>`;
    })
    .join("");

  const winterNames: Record<Lang, Record<string, string>> = {
    es: { alpha: "muy suave", A: "muy suave", B: "suave", C: "fresco", D: "frío", E: "muy frío" },
    en: { alpha: "Very mild", A: "Very mild", B: "Mild", C: "Cool", D: "Cold", E: "Very cold" },
    de: { alpha: "sehr mild", A: "sehr mild", B: "mild", C: "kühl", D: "kalt", E: "sehr kalt" },
    fi: { alpha: "hyvin leuto", A: "hyvin leuto", B: "leuto", C: "viileä", D: "kylmä", E: "hyvin kylmä" }
  };
  const summerNames: Record<Lang, Record<string, string>> = {
    es: { "1": "suave", "2": "moderado", "3": "caluroso", "4": "muy caluroso" },
    en: { "1": "mild", "2": "warm", "3": "hot", "4": "very hot" },
    de: { "1": "mild", "2": "mäßig warm", "3": "heiß", "4": "sehr heiß" },
    fi: { "1": "leuto", "2": "lämmin", "3": "kuuma", "4": "erittäin kuuma" }
  };
  const climateValue = cte
    ? (() => {
        const w = winterNames[lang][cte.zona_invierno] || escHtml(cte.zona_invierno);
        const s = summerNames[lang][cte.zona_verano] || escHtml(cte.zona_verano);
        return T(`Invierno ${w} · Verano ${s}`, `${w} winter · ${s} summer`, `Winter ${w} · Sommer ${s}`, `Talvi ${w} · Kesä ${s}`);
      })()
    : "-";
  const climateSub = cte
    ? (() => {
        const mildW = cte.zona_invierno === "alpha" || cte.zona_invierno === "A" || cte.zona_invierno === "B";
        const modW = cte.zona_invierno === "C";
        const hotS = cte.zona_verano === "3" || cte.zona_verano === "4";
        const wText = T(
          mildW ? "Un piso medio aquí gasta poco en calefacción" : modW ? "Un piso medio aquí tiene un gasto moderado en calefacción" : "Un piso medio aquí necesita buena calefacción y aislamiento en invierno",
          mildW ? "A typical home here needs little winter heating" : modW ? "A typical home here has moderate winter heating needs" : "A typical home here needs solid winter heating and insulation",
          mildW ? "Eine typische Wohnung braucht im Winter wenig Heizung" : modW ? "Eine typische Wohnung hat moderaten Heizbedarf" : "Eine typische Wohnung braucht im Winter gute Heizung und Dämmung",
          mildW ? "Tyypillinen asunto tarvitsee talvella vähän lämmitystä" : modW ? "Tyypillisessä asunnossa lämmitystarve on kohtalainen" : "Tyypillinen asunto tarvitsee talvella hyvän lämmityksen ja eristyksen"
        );
        const sText = T(
          hotS ? "pero necesita buena ventilación o aire acondicionado en verano, sobre todo en fachadas oeste con sol de tarde" : "y el verano suele ser llevadero sin gran gasto en aire acondicionado",
          hotS ? "and needs good ventilation or air conditioning in summer, especially on west-facing facades" : "and summers are manageable without heavy air-conditioning use",
          hotS ? "braucht im Sommer aber gute Lüftung oder Klimaanlage, besonders an Westfassaden" : "und der Sommer bleibt meist ohne hohen Kühlbedarf angenehm",
          hotS ? "mutta kesällä tarvitaan hyvää tuuletusta tai ilmastointia erityisesti länsijulkisivuilla" : "ja kesä on yleensä miellyttävä ilman suurta jäähdytystarvetta"
        );
        return T(
          `${wText}, ${sText} (demanda técnica estimada: ${cte.heating_kwh_m2_ref} kWh/m² al año en calefacción y ${cte.cooling_kwh_m2_ref} kWh/m² en frío).`,
          `${wText}, ${sText} (estimated technical demand: ${cte.heating_kwh_m2_ref} kWh/m²/yr heating and ${cte.cooling_kwh_m2_ref} kWh/m²/yr cooling).`,
          `${wText}, ${sText} (technischer Richtwert: ${cte.heating_kwh_m2_ref} kWh/m²/Jahr Heizung und ${cte.cooling_kwh_m2_ref} kWh/m² Kühlung).`,
          `${wText}, ${sText} (tekninen arvio: ${cte.heating_kwh_m2_ref} kWh/m²/v lämmitys ja ${cte.cooling_kwh_m2_ref} kWh/m² jäähdytys).`
        );
      })()
    : "";

  const rentMatch = muni.alquiler_info ? muni.alquiler_info.match(/^(\d+[,.]?\d*)/) : null;
  const rentNum = rentMatch ? parseFloat(rentMatch[1].replace(",", ".")) : null;
  const buy80 = muni.precio_vivienda_m2 ? Math.round((muni.precio_vivienda_m2 * 80) / 100) * 100 : null;
  const rent80 = rentNum ? Math.round(rentNum * 80) : null;
  const buyFormatted = muni.precio_vivienda_m2 ? Math.round(muni.precio_vivienda_m2).toLocaleString(LOCALES[lang]) : null;
  const rentPerM2Str = rentNum !== null ? rentNum.toLocaleString(LOCALES[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : null;

  const radonCardValue =
    radonZone === 0
      ? T("Sin riesgo oficial registrado", "No official radon risk listed", "Kein amtliches Radonrisiko", "Ei virallista radonriskiä")
      : T(
          `Zona con presencia natural de radón (Nivel ${radonZone === 2 ? "II" : "I"})`,
          `Natural radon zone (Level ${radonZone === 2 ? "II" : "I"})`,
          `Gebiet mit natürlichem Radon (Stufe ${radonZone === 2 ? "II" : "I"})`,
          `Luonnollisen radonin alue (taso ${radonZone === 2 ? "II" : "I"})`
        );
  const radonCardSub =
    radonZone === 0
      ? T(
          "Este municipio no está entre las zonas donde el terreno emite gas radón en niveles relevantes. La normativa no exige aislamiento especial en bajos ni sótanos (fuera del listado CTE DB HS 6).",
          "This municipality is not among the Spanish zones with relevant ground radon emissions. No special ground-floor barrier is required (outside CTE DB HS 6 list).",
          "Diese Gemeinde gehört nicht zu den Zonen mit erhöhten Radonemissionen. Für Erdgeschosse und Keller ist keine besondere Abdichtung vorgeschrieben (nicht auf der Liste CTE DB HS 6).",
          "Tämä kunta ei kuulu alueisiin, joissa maaperästä vapautuu merkittävästi radonia. Pohjakerroksiin tai kellareihin ei vaadita erityiseristystä (ei CTE DB HS 6 -luettelossa)."
        )
      : T(
          `El subsuelo de este municipio está en zona de radón natural${radonZone === 2 ? " (nivel alto)" : ""}. En pisos altos apenas influye, pero si vas a comprar o alquilar un bajo, sótano o chalet conviene ventilar a diario y comprobar si tiene aislamiento bajo el suelo (norma CTE DB HS 6).`,
          `This municipality's subsoil is in a natural radon zone${radonZone === 2 ? " (higher level)" : ""}. Upper flats are rarely affected, but for ground floors, basements or houses, ventilate daily and check under-floor sealing (CTE DB HS 6).`,
          `Der Untergrund dieser Gemeinde liegt in einer natürlichen Radonzone${radonZone === 2 ? " (höhere Stufe)" : ""}. In oberen Etagen kaum relevant; bei Erdgeschoss, Keller oder Haus täglich lüften und Bodenabdichtung prüfen (Norm CTE DB HS 6).`,
          `Tämän kunnan maaperä kuuluu luonnollisen radonin alueeseen${radonZone === 2 ? " (korkeampi taso)" : ""}. Yläkerroksissa vaikutus on pieni, mutta pohjakerroksessa, kellarissa tai omakotitalossa kannattaa tuulettaa päivittäin ja tarkistaa lattian eristys (CTE DB HS 6).`
        );

  const sismCardValue = !abG || abG < 0.04
    ? T("Riesgo mínimo (< 0,04 g)", "Minimal risk (< 0.04 g)", "Minimales Risiko (< 0,04 g)", "Vähäinen riski (< 0,04 g)")
    : T(`Nivel ${nameLevel} (${gStr} g)`, `${nameLevel} level (${gStr} g)`, `Stufe ${nameLevel} (${gStr} g)`, `Taso ${nameLevel} (${gStr} g)`);
  const sismCardSub = !abG || abG < 0.04
    ? T(
        "En este municipio el riesgo sísmico es muy bajo y la ley no exige refuerzo antisísmico especial en viviendas (por debajo de 0,04 g, norma NCSE-02).",
        "Seismic hazard is very low here and Spanish code does not require special seismic reinforcement in homes (below 0.04 g, NCSE-02).",
        "Die Erdbebengefährdung ist hier sehr gering; die spanische Norm verlangt keine besonderen Verstärkungen für Wohngebäude (unter 0,04 g, NCSE-02).",
        "Maanjäristysvaara on täällä hyvin pieni eikä rakennusmääräys vaadi asuntoihin erityisvahvistuksia (alle 0,04 g, NCSE-02)."
      )
    : abG >= 0.08
    ? T(
        "En este municipio es obligatorio construir casi todos los edificios con refuerzo antisísmico (la ley lo exige desde 0,04 g y de forma general desde 0,08 g). Fíjate en el año de construcción: si es posterior a 2002, sigue la norma sismorresistente actual.",
        "Almost all buildings here must be built with seismic reinforcement (code applies from 0.04 g and broadly from 0.08 g). Check the build year: post-2002 buildings follow the current seismic code.",
        "Fast alle Gebäude müssen hier erdbebensicher gebaut werden (die Norm gilt ab 0,04 g, ab 0,08 g praktisch immer). Achten Sie aufs Baujahr: Ab 2002 gilt die aktuelle Norm.",
        "Lähes kaikki rakennukset on täällä rakennettava maanjäristysvahvistuksella (normi alkaa 0,04 g:stä ja koskee lähes kaikkia 0,08 g:stä). Tarkista rakennusvuosi: vuoden 2002 jälkeen rakennetut noudattavat nykyistä normia."
      )
    : T(
        "La ley aplica la norma antisísmica desde 0,04 g (y en casi todos los edificios desde 0,08 g). Fíjate en el año de construcción del edificio: si es posterior a 2002, ya se levantó con la norma sismorresistente actual.",
        "Spanish seismic code applies from 0.04 g (and to almost all buildings from 0.08 g). Check the build year: if built after 2002, it follows the current seismic standard.",
        "Die spanische Erdbebennorm gilt ab 0,04 g (und für fast alle Gebäude ab 0,08 g). Achten Sie auf das Baujahr: Nach 2002 gebaute Häuser folgen der aktuellen Norm.",
        "Espanjan maanjäristysnormia sovelletaan 0,04 g:stä alkaen (lähes kaikkiin rakennuksiin 0,08 g:stä). Tarkista rakennusvuosi: vuoden 2002 jälkeen rakennetut noudattavat nykyistä normia."
      );

  const housingSubParts: string[] = [];
  if (buyFormatted && buy80) {
    housingSubParts.push(
      T(
        `<strong>Compra:</strong> ${buyFormatted} €/m² (unos ${buy80.toLocaleString(LOCALES[lang])} € por un piso de 80 m²).`,
        `<strong>Buy:</strong> ${buyFormatted} €/m² (around ${buy80.toLocaleString(LOCALES[lang])} € for an 80 m² flat).`,
        `<strong>Kauf:</strong> ${buyFormatted} €/m² (ca. ${buy80.toLocaleString(LOCALES[lang])} € für 80 m²).`,
        `<strong>Osto:</strong> ${buyFormatted} €/m² (noin ${buy80.toLocaleString(LOCALES[lang])} € / 80 m²).`
      )
    );
  }
  if (rentPerM2Str && rent80) {
    housingSubParts.push(
      T(
        `<strong>${muni.alquiler_provincial ? "Alquiler, media de la provincia" : "Alquiler"}:</strong> ${rentPerM2Str} €/m² al mes (unos ${rent80.toLocaleString(LOCALES[lang])} € al mes por 80 m², según Fotocasa en octubre de 2026).`,
        `<strong>${muni.alquiler_provincial ? "Rent, provincial average" : "Rent"}:</strong> ${rentPerM2Str} €/m²/month (around ${rent80.toLocaleString(LOCALES[lang])} €/month for 80 m², Fotocasa, Oct 2026).`,
        `<strong>${muni.alquiler_provincial ? "Miete, Durchschnitt der Provinz" : "Miete"}:</strong> ${rentPerM2Str} €/m²/Monat (ca. ${rent80.toLocaleString(LOCALES[lang])} €/Monat für 80 m², Fotocasa, Okt. 2026).`,
        `<strong>${muni.alquiler_provincial ? "Vuokra, maakunnan keskiarvo" : "Vuokra"}:</strong> ${rentPerM2Str} €/m²/kk (noin ${rent80.toLocaleString(LOCALES[lang])} €/kk / 80 m², Fotocasa, loka 2026).`
      )
    );
  } else if (muni.alquiler_info) {
    housingSubParts.push(escHtml(muni.alquiler_info));
  }
  housingSubParts.push(
    T(
      `<strong>Regulación y renta:</strong> ${escHtml(ztText)}.${muni.renta_neta_media ? ` Renta neta media por habitante: ${muni.renta_neta_media.toLocaleString(LOCALES[lang])} € al año.` : ""}`,
      `<strong>Regulation &amp; income:</strong> ${escHtml(ztText)}.${muni.renta_neta_media ? ` Average net income per inhabitant: ${muni.renta_neta_media.toLocaleString(LOCALES[lang])} €/year.` : ""}`,
      `<strong>Regulierung &amp; Einkommen:</strong> ${escHtml(ztText)}.${muni.renta_neta_media ? ` Durchschnittliches Nettoeinkommen pro Einwohner: ${muni.renta_neta_media.toLocaleString(LOCALES[lang])} €/Jahr.` : ""}`,
      `<strong>Sääntely &amp; tulot:</strong> ${escHtml(ztText)}.${muni.renta_neta_media ? ` Keskimääräinen nettotulo asukasta kohden: ${muni.renta_neta_media.toLocaleString(LOCALES[lang])} €/v.` : ""}`
    )
  );

  const floodGuideHref =
    lang === "es"
      ? "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable"
      : lang === "en"
        ? "/en/guides/spain-flood-map-explained"
        : lang === "de"
          ? "/de/ratgeber/hochwasserzone-haus-pruefen-spanien"
          : "/fi/oppaat/onko-talo-tulva-alueella-espanja";

  const tempFmt = (c: number) => (lang === "en" ? c.toFixed(1) : c.toFixed(1).replace(".", ","));
  const floodClimateLine = climateZone
    ? T(
        `Según la estación oficial de AEMET más cercana (${climateZone.climateStation.name}, a ${climateZone.climateStation.distanceKm} km y ${climateZone.climateStation.altitudeM} m de altitud), ${n} registra una temperatura media anual de ${tempFmt(climateZone.tempMeanAnnualC)} °C (${tempFmt(climateZone.tempMeanJanC)} °C en enero y ${tempFmt(climateZone.tempMeanJulC)} °C en julio).`,
        `Based on the nearest official AEMET weather station (${climateZone.climateStation.name}, ${climateZone.climateStation.distanceKm} km away at ${climateZone.climateStation.altitudeM} m), ${n} averages ${tempFmt(climateZone.tempMeanAnnualC)} °C annually (${tempFmt(climateZone.tempMeanJanC)} °C in January and ${tempFmt(climateZone.tempMeanJulC)} °C in July).`,
        `Laut der nächsten amtlichen AEMET-Wetterstation (${climateZone.climateStation.name}, ${climateZone.climateStation.distanceKm} km entfernt, ${climateZone.climateStation.altitudeM} m Höhe) liegt das Jahresmittel in ${n} bei ${tempFmt(climateZone.tempMeanAnnualC)} °C (${tempFmt(climateZone.tempMeanJanC)} °C im Januar, ${tempFmt(climateZone.tempMeanJulC)} °C im Juli).`,
        `Lähimmän virallisen AEMET-sääaseman (${climateZone.climateStation.name}, ${climateZone.climateStation.distanceKm} km päässä, ${climateZone.climateStation.altitudeM} m korkeudella) mukaan kunnan ${n} vuoden keskilämpötila on ${tempFmt(climateZone.tempMeanAnnualC)} °C (tammikuu ${tempFmt(climateZone.tempMeanJanC)} °C, heinäkuu ${tempFmt(climateZone.tempMeanJulC)} °C).`
      )
    : "";

  const cardsAndSectionsHtml =
    kind === "flood"
      ? `
      <div class="grid">
        <div class="card">
          <div class="k">${T("Perfil territorial y población", "Territory profile & population", "Gebietsprofil & Einwohner", "Alueprofiili ja asukasluku")}</div>
          <div class="v">${escHtml(popText)}</div>
          <div class="sub">${escHtml(muni.provincia)}, ${escHtml(muni.ccaa)} · ${isCoastal
            ? T("Costa: aplican 5 niveles oficiales", "Coastal: 5 official flood levels apply", "Küste: 5 amtliche Stufen gelten", "Rannikko: 5 virallista tasoa")
            : T("Interior: solo 4 capas fluviales", "Inland: 4 fluvial layers only", "Binnenland: 4 Fluss-Ebenen", "Sisämaa: 4 virtaustasoa")}</div>
        </div>
        <div class="card card-map">
          <div>
            <div class="k">${T("Mapa interactivo de agua y ruido", "Interactive flood & noise map", "Interaktive Hochwasser- & Lärmkarte", "Interaktiivinen tulva- ja melukartta")}</div>
            <div class="v">${T(`Calle a calle en ${n}`, `Street by street in ${n}`, `Straße für Straße in ${n}`, `Katu kerrallaan: ${n}`)}</div>
            <div class="sub">${T("Activa los niveles oficiales de inundación y desliza la foto aérea de 1956 sobre cualquier manzana.", "Toggle official flood contours and slide the 1956 aerial photo over any block.", "Schalten Sie die amtlichen Hochwasserstufen und das Luftbild von 1956 über jedem Block ein.", "Ota käyttöön viralliset tulvatasot ja vuoden 1956 ilmakuva missä tahansa korttelissa.")}</div>
          </div>
          <a class="btn btn-accent card-map-cta" href="${mapCenterUrl}" rel="nofollow">${T("Abrir mapa de inundación →", "Open flood map →", "Hochwasserkarte öffnen →", "Avaa tulvakartta →")}</a>
        </div>
        <div class="card">
          <div>
            <div class="k">${T("Sol 3D, ruido y precios", "3D sun, noise & prices", "3D-Sonne, Lärm & Preise", "3D-aurinko, melu ja hinnat")}</div>
            <div class="v">${T(`Ficha completa de ${n}`, `Full city report: ${n}`, `Vollständiger Check: ${n}`, `Täysi kuntaraportti: ${n}`)}</div>
            <div class="sub">${T("Consulta radón, norma sísmica, clima anual, precios medios por 80 m² y zona tensionada.", "Check radon, seismic code, climate, average 80 m² buy/rent prices and rent caps.", "Prüfen Sie Radon, Erdbebennorm, Klima, 80-m²-Preise und Mietregulierung.", "Tarkista radon, maanjäristysnormi, ilmasto, 80 m² keskihinnat ja vuokrasääntely.")}</div>
          </div>
          <a class="btn card-map-cta" href="${siblingHref}">${T("Ver ficha de vivienda →", "See property report →", "Immobilien-Check ansehen →", "Katso asuntoraportti →")}</a>
        </div>
      </div>

      ${floodLocalHtml(muni, lang, isCoastal, floodGuideHref)}
      <p class="sub" style="margin-bottom:20px;max-width:78ch;">${escHtml(floodClimateLine)}</p>`
      : `
      <div class="grid">
        <div class="card">
          <div class="k">${T("Población municipal", "Population", "Einwohner der Gemeinde", "Kunnan asukasluku")}</div>
          <div class="v">${escHtml(popText)}</div>
          <div class="sub">${escHtml(muni.provincia)}, ${escHtml(muni.ccaa)}</div>
        </div>
        <div class="card">
          <div class="k">${T("Gas radón en el subsuelo", "Ground radon gas", "Radongas im Untergrund", "Maaperän radonkaasu")}</div>
          <div class="v">${escHtml(radonCardValue)}</div>
          <div class="sub">${escHtml(radonCardSub)} · <a href="${lang === "es" ? "/es/datos/radon-municipios-espana" : "/en/data/radon-spain-municipalities"}">${T("Ver ranking por provincia", "See ranking by province", "Ranking nach Provinz ansehen", "Katso maakuntakohtainen sijoitus")}</a></div>
        </div>
        <div class="card">
          <div class="k">${T("Temblores de tierra y estructura", "Seismic ground & structure", "Erdbebenwert & Bausubstanz", "Maanjäristysarvo ja rakenne")}</div>
          <div class="v">${escHtml(sismCardValue)}</div>
          <div class="sub">${escHtml(sismCardSub)}${isLive("2026-12-22") ? ` · <a href="${lang === "es" ? "/es/datos/viviendas-antes-norma-sismica" : "/en/data/homes-built-before-seismic-code"}">${T("Ver ranking por provincia", "See ranking by province", "Ranking nach Provinz ansehen", "Katso maakuntakohtainen sijoitus")}</a>` : ""}</div>
        </div>
        <div class="card">
          <div class="k">${T("Clima y gasto energético", "Climate & energy demand", "Klima & Energiebedarf", "Ilmasto ja energiankulutus")}</div>
          <div class="v">${climateValue}</div>
          <div class="sub">${escHtml(climateSub)}</div>
        </div>
        <div class="card">
          <div class="k">${T("Precios medios de referencia en el municipio", "Reference home & rent prices", "Richtwerte für Kauf und Miete", "Kunnan keskimääräiset hintatiedot")}</div>
          <div class="v">${buyFormatted ? `${buyFormatted} €/m²` : escHtml(ztText)}</div>
          <div class="sub">${housingSubParts.join("<br />")}</div>
        </div>
        <div class="card card-map">
          <div>
            <div class="k">${T("Mapa de inundación y ruido", "Flood & noise map", "Hochwasser- & Lärmkarte", "Tulva- ja melukartta")}</div>
            <div class="v">${T(`Calle a calle en ${n}`, `Street by street in ${n}`, `Straße für Straße in ${n}`, `Katu kerrallaan: ${n}`)}</div>
            <div class="sub">${T("Los 5 niveles oficiales de inundación y el ruido nocturno de tráfico, trenes y aeropuertos.", "Spain's 5 official flood levels plus night noise from roads, rail and airports.", "Die 5 amtlichen Hochwasserstufen sowie Nachtlärm von Straßen, Bahn und Flughäfen.", "5 virallista tulvatasoa sekä yön liikennemelu teistä, junista ja lentokentistä.")}</div>
          </div>
          <a class="btn btn-accent card-map-cta" href="${mapCenterUrl}" rel="nofollow">${T("Abrir mapa de inundación y ruido →", "Open flood & noise map →", "Hochwasser- & Lärmkarte öffnen →", "Avaa tulva- ja melukartta →")}</a>
        </div>
      </div>
      ${propertyLocalHtml(muni, lang, abG, radonZone)}`;

  const langHrefs: Record<Lang, string> = {
    es: `/es/${PSEO_SLUGS[kind].es}/${muni.slug}`,
    en: `/en/${PSEO_SLUGS[kind].en}/${muni.slug}`,
    de: `/de/${PSEO_SLUGS[kind].de}/${muni.slug}`,
    fi: `/fi/${PSEO_SLUGS[kind].fi}/${muni.slug}`
  };

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  ${FAVICON_LINKS}
  ${hreflangLinks(altUrls)}
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(description)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://casaxtruth.eu/og/${muni.slug}-${lang}.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="https://casaxtruth.eu/og/${muni.slug}-${lang}.png" />
  <script type="application/ld+json">${JSON.stringify(schemaGraph).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <style>
    :root { --bg: #FFFFFF; --ink: #0B1220; --muted: #475569; --line: #CBD5E1; --accent: #1446A0; --card: #FFFFFF; --obsidian: #0B1220; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; font-size: 16px; background: var(--bg); color: var(--ink); line-height: 1.58; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 20px 24px; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 14px 0 18px; border-bottom: 1px solid var(--line); flex-wrap: wrap; gap: 12px; }
    .brand { font-family: 'Newsreader', Georgia, serif; font-weight: 600; text-decoration: none; color: var(--ink); letter-spacing: -0.02em; font-size: 1.35rem; }
    .nav { display: flex; gap: 18px; font-size: 0.94rem; flex-wrap: wrap; align-items: center; }
    .nav a { color: var(--muted); text-decoration: none; font-weight: 500; }
    .nav a:hover { color: var(--accent); }
    @media (max-width: 640px) { .nav { gap: 6px 14px; } .nav a { font-size: 0.86rem; } }
    ${LANG_MENU_CSS}
    .breadcrumb { font-size: 0.88rem; color: var(--muted); margin: 18px 0 10px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .breadcrumb a { color: var(--accent); text-decoration: none; }
    h1 { font-family: 'Newsreader', Georgia, serif; font-weight: 500; font-size: clamp(2.1rem, 3.8vw, 3rem); line-height: 1.06; margin: 8px 0 12px; letter-spacing: -0.025em; overflow-wrap: break-word; }
    .lead { font-size: 1.06rem; color: var(--muted); max-width: 72ch; margin: 0 0 24px; }
    .search-box { background: var(--card); border: 1.5px solid var(--obsidian); border-radius: 2px; padding: 8px; display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; }
    .search-box input { flex: 1; min-width: 220px; padding: 12px 14px; border: 0; font-size: 1rem; font-family: inherit; outline: none; }
    .btn { background: var(--obsidian); color: #fff; border: 0; border-radius: 2px; padding: 12px 20px; font-size: 0.95rem; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-block; }
    .btn-accent { background: var(--accent); }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 20px 0 28px; }
    @media (max-width: 900px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
    .card { background: var(--card); border: 1px solid var(--line); border-top: 2px solid var(--obsidian); border-radius: 2px; padding: 18px; display: flex; flex-direction: column; }
    .card-map { background: #F4F7FC; border-top-color: var(--accent); justify-content: space-between; }
    .card-map-cta { margin-top: 12px; align-self: flex-start; padding: 9px 14px; font-size: 0.88rem; }
    .k { font-size: 0.84rem; color: var(--muted); font-weight: 600; }
    .v { font-family: 'Newsreader', Georgia, serif; font-size: 1.55rem; font-weight: 500; color: var(--accent); margin-top: 6px; }
    .sub { font-size: 0.88rem; color: var(--muted); margin-top: 4px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .chip { background: var(--card); border: 1px solid var(--line); padding: 6px 12px; border-radius: 2px; font-size: 0.9rem; color: var(--ink); text-decoration: none; }
    .chip:hover { border-color: var(--accent); color: var(--accent); }
    .faq h2 { font-family: 'Newsreader', Georgia, serif; font-size: 1.5rem; font-weight: 500; margin-top: 32px; }
    .faq details { background: var(--card); border: 1px solid var(--line); border-radius: 2px; padding: 14px 16px; margin-bottom: 10px; }
    .faq summary { font-weight: 600; cursor: pointer; }
    .flood-levels h2 { font-family: 'Newsreader', Georgia, serif; font-size: 1.45rem; font-weight: 500; margin: 24px 0 6px; }
    .table-wrap { width: 100%; overflow-x: auto; margin: 10px 0 24px; }
    .guide-table { width: 100%; border-collapse: collapse; font-size: 0.94rem; min-width: 520px; }
    .guide-table th, .guide-table td { text-align: left; padding: 10px 12px; border: 1px solid var(--line); vertical-align: top; }
    .guide-table th { background: #F8FAFC; color: var(--ink); font-weight: 700; }
    .muni-hero { margin: 0 0 24px; border: 1px solid var(--line); border-radius: 2px; overflow: hidden; background: #F4F7FC; }
    .muni-hero img { width: 100%; height: auto; aspect-ratio: 16 / 9; max-height: 360px; object-fit: cover; display: block; }
    .muni-credit { padding: 7px 12px; font-size: 0.78rem; color: var(--muted); background: #FFFFFF; border-top: 1px solid var(--line); }
    .muni-credit a { color: var(--accent); text-decoration: none; }
    .muni-credit a:hover { text-decoration: underline; }
    footer { margin-top: 44px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 0.88rem; color: var(--muted); }
  </style>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "YOUR_ID"}'></script>
</head>
<body>
  <div class="wrap">
    <header>
      <a class="brand" href="/${lang}/">Casa × Truth</a>
      <nav class="nav">
        <a href="/${lang}/#buscar">${T("Buscar dirección", "Search address", "Adresse suchen", "Hae osoite")}</a>
        <a href="${routePath(lang, "map")}">${T("Mapa", "Map", "Karte", "Kartta")}</a>
        <a href="${routePath(lang, "guides")}">${T("Guías", "Guides", "Ratgeber", "Oppaat")}</a>
        ${renderLangMenu(lang, langHrefs, T("Idioma", "Language", "Sprache", "Kieli"))}
      </nav>
    </header>

    <main>
      <div class="breadcrumb">
        <a href="/${lang}/">${T("Inicio", "Home", "Startseite", "Etusivu")}</a>
        <span>/</span>
        <a href="${breadcrumbSecond.href}">${escHtml(breadcrumbSecond.name)}</a>
        <span>/</span>
        <span>${escHtml(muni.nombre)}</span>
      </div>
      <h1>${escHtml(h1)}</h1>
      <p class="lead">${escHtml(lead)}</p>

      <form class="search-box" action="${searchActionUrl}" method="get">
        <input type="text" name="q" placeholder="${escHtml(T(`Ej. Calle Mayor 10, ${n} o referencia catastral`, `e.g. Calle Mayor 10, ${n} or cadastral ref`, `z. B. Calle Mayor 10, ${n} oder Katasterreferenz`, `esim. Calle Mayor 10, ${n} tai kiinteistötunnus`))}" required />
        <button class="btn btn-accent" type="submit">${T("Comprobar gratis", "Check free", "Kostenlos prüfen", "Tarkista ilmaiseksi")}</button>
        <a class="btn" href="${mapCenterUrl}" rel="nofollow">${T("Marcar tejado en el mapa", "Click roof on map", "Auf Karte wählen", "Valitse kartalta")}</a>
      </form>
      ${(() => {
        const p = MUNI_PHOTOS[muni.slug];
        if (!p) return "";
        const cap =
          p.generated || !p.sourceUrl
            ? T(`Vista urbana ilustrativa de ${n}`, `Illustrative urban view of ${n}`, `Illustrativer Stadtblick: ${n}`, `Havainnollistava kaupunkikuva: ${n}`)
            : `${T("Foto de referencia", "Reference photo", "Referenzfoto", "Viitekuva")} (${escHtml(n)}): ${escHtml(p.author || "")} · <a href="${escHtml(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> (<a href="${escHtml(p.licenseUrl || "#")}" target="_blank" rel="noopener noreferrer">${escHtml(p.license || "")}</a>, WebP)`;
        return `<figure class="muni-hero"><img src="${escHtml(p.file)}" alt="${escHtml(p.alt)}" width="1200" height="675" fetchpriority="high" decoding="async" /><figcaption class="muni-credit">${cap}</figcaption></figure>`;
      })()}

      ${cardsAndSectionsHtml}

      <p class="chips" style="margin: 0 0 24px;">
        ${kind === "property" ? `<a class="chip" href="${siblingHref}">${escHtml(siblingLabel)}</a>` : ""}
        <a class="chip" href="${lang === "es" ? "/es/widget-municipio" : "/en/municipality-widget"}?m=${encodeURIComponent(muni.slug)}" rel="nofollow">${escHtml(T(`Insertar datos de ${n} en tu web`, `Embed ${n} data widget`, `Gemeindedaten für ${n} einbetten`, `Upota kunnan ${n} tiedot`))}</a>
      </p>

      <section class="faq">
        <h2>${T(`Preguntas frecuentes sobre vivienda en ${n}`, `Frequently asked questions about property risks in ${n}`, `Häufige Fragen zu Immobilien in ${n}`, `Usein kysytyt kysymykset asumisesta: ${n}`)}</h2>
        ${faqMainEntity
          .map(
            (q) =>
              `<details open><summary>${escHtml(q.name)}</summary><p>${escHtml(q.acceptedAnswer.text)}</p></details>`
          )
          .join("")}
      </section>

      <section style="margin-top: 28px;">
        <h3>${T("Guías prácticas relacionadas", "Related practical guides", "Passende praktische Ratgeber", "Aiheeseen liittyvät käytännön oppaat")}</h3>
        <div class="chips">
          ${liveGuides()
            .filter((g) => g.lang === lang)
            .map((g) => {
              const s = g.slug.toLowerCase();
              let score = 1;
              const isFlood = /inund|flood|hochwasser|tulva|1956|marea|surge|sturmflut|flujo|flow/.test(s);
              const isNoise = /ruid|calle-es|noise|strasse|laut|katu|melu/.test(s);
              const isSun = /orientacion|sol|sun|sonne|aurinko|north-facing/.test(s);
              const isRadon = /radon/.test(s);
              const isSeism = /sism|seism|erdbeben|maanjar/.test(s);
              const isChecklist = /arras|checklist|anzahlung|varausmaksu|catastro|cadastre/.test(s);
              if (kind === "flood") {
                score = isFlood ? 5 : isChecklist ? 2 : 0;
              } else {
                if (isRadon) score = radonZone >= 1 ? 4 : 0;
                else if (isSeism) score = abG >= 0.04 ? 4 : 0;
                else if (isNoise) score = 3;
                else if (isSun) score = 3;
                else if (isFlood) score = 2.5;
                else if (isChecklist) score = 2;
              }
              return { g, score };
            })
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5)
            .map(({ g }) => `<a class="chip" href="${g.slug}">${escHtml(g.title)}</a>`)
            .join("")}<a class="chip" href="${routePath(lang, "guides")}">${T("Ver todas las guías →", "All practical guides →", "Alle Ratgeber ansehen →", "Kaikki oppaat →")}</a>
        </div>
      </section>

      <section>
        <h3>${T(`Municipios cercanos a ${n}`, `Nearby municipalities around ${n}`, `Gemeinden in der Nähe von ${n}`, `Lähellä sijaitsevat kunnat: ${n}`)}</h3>
        <div class="chips">${nearbyLinks}</div>
        ${lang === "es" && hub ? `<p class="sub" style="margin-top:10px;"><a href="${hub.href}">Comparar todos los municipios ${escHtml(hub.en)}</a></p>` : ""}
      </section>
    </main>

    <footer>
      <p style="margin-bottom: 10px;">
        <a href="${siblingHref}">${escHtml(siblingLabel)}</a> ·
        <a href="${MUNI_INDEX_PATHS[lang]}">${T("Todos los municipios", "All municipalities", "Alle Gemeinden", "Kaikki kunnat")}</a> ·
        <a href="${routePath(lang, "guides")}">${T("Guías prácticas", "Guides", "Praktische Ratgeber", "Käytännön oppaat")}</a> ·
        <a href="${routePath(lang, "comparator")}">${T("Comparador 5 viviendas", "5-home comparator", "Vergleich von 5 Immobilien", "5 asunnon vertailu")}</a> ·
        <a href="${routePath(lang, "mcp")}">${T("API e integración IA para profesionales (MCP)", "AI & API integration for professionals (MCP)", "API & KI-Anbindung für Profis (MCP)", "API ja tekoälyliitäntä ammattilaisille (MCP)")}</a> ·
        <a href="/widget?lang=${lang}">${T("Widget para webs", "Embed widget", "Widget für Websites", "Widget verkkosivuille")}</a> ·
        <a href="${lang === "es" ? "/es/prensa" : "/en/press"}">${T("Prensa y datos abiertos", "Press & open data", "Presse & offene Daten", "Lehdistö ja avoin data")}</a> ·
        <a href="${lang === "es" ? "/es/datos/radon-municipios-espana" : "/en/data/radon-spain-municipalities"}">${T("Ranking de radón", "Radon ranking", "Radon-Ranking", "Radon-luettelo")}</a> ·
        <a href="${legalHref("legal", lang)}">${T("Aviso legal", "Legal notice", "Impressum", "Oikeudellinen huomautus")}</a> ·
        <a href="${legalHref("privacy", lang)}">${T("Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>
      </p>
      <p>${T(
        "Fuentes oficiales: Dirección General del Catastro, Ministerio para la Transición Ecológica (mapas de inundación y ruido), Instituto Geográfico Nacional, AEMET, Código Técnico de la Edificación, Instituto Nacional de Estadística, Ministerio de Vivienda y © OpenStreetMap contributors. Capas y fechas de referencia: radón CTE DB HS 6 (BOE 2019, vigente en 2026), sismicidad NCSE-02, precios de compra y alquiler de octubre de 2026 (Fotocasa), población y renta del INE y zonas tensionadas (2026). Datos orientativos; no sustituyen tasación ni inspección técnica.",
        "Official sources: Spanish Cadastre, Ministry for Ecological Transition (flood and noise maps), National Geographic Institute, AEMET, Spanish Building Code, National Statistics Institute, Ministry of Housing and © OpenStreetMap contributors. Reference dates: radon CTE DB HS 6 (2019, active 2026), seismic code NCSE-02, Oct 2026 buy/rent prices (Fotocasa), INE population/income and rent-capped areas (2026). Informative data only; does not replace an official appraisal or technical inspection.",
        "Amtliche Quellen: Catastro, Ministerium für ökologischen Wandel (Hochwasser- und Lärmkarten), IGN, AEMET, Código Técnico de la Edificación, INE, Wohnungsministerium und © OpenStreetMap contributors. Stand der Ebenen: Radon CTE DB HS 6 (2019, gültig 2026), Erdbebennorm NCSE-02, Kauf- und Mietpreise Oktober 2026 (Fotocasa), INE-Daten und angespannte Märkte (2026). Dient der Orientierung; ersetzt kein Wertgutachten.",
        "Viralliset lähteet: Catastro, ekologisen siirtymän ministeriö (tulva- ja melukartat), IGN, AEMET, Código Técnico de la Edificación, INE, asuntoministeriö ja © OpenStreetMap contributors. Aineistojen ajantasaisuus: radon CTE DB HS 6 (2019, voimassa 2026), maanjäristysnormi NCSE-02, osto- ja vuokrahinnat lokakuu 2026 (Fotocasa), INE-tiedot ja painealueet (2026). Tiedot ovat suuntaa antavia."
      )}</p>
    </footer>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
}

/** Fichas de municipio programadas para hoy (para avisar por IndexNow desde el cron). */
export async function getScheduledMuniUrlsToday(env: Env): Promise<ScheduledUrl[]> {
  const today = todayMadrid();
  const out: ScheduledUrl[] = [];
  for (const { slug } of allMunis.filter((m) => m.publish_at === today)) {
    for (const l of LANGS) {
      out.push({ url: `https://casaxtruth.eu/${l}/${PSEO_SLUGS.flood[l]}/${slug}`, publishAt: today });
      out.push({ url: `https://casaxtruth.eu/${l}/${PSEO_SLUGS.property[l]}/${slug}`, publishAt: today });
    }
  }
  return out;
}
