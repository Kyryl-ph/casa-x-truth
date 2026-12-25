// Server-side HTML placed inside <div id="root"> on the home pages. Search engines and AI crawlers
// that do not run JavaScript read this text; React replaces it on mount (createRoot, not hydrate).
// It reuses the client CSS classes (topbar, p2-hero) so the swap to the React page barely moves.
import { routePath, type Lang } from "./langs";
import { liveGuides } from "./guides";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const T: Record<Lang, {
  search: string;
  map: string;
  guides: string;
  mcp: string;
  munis: string;
  radon: string;
  press: string;
  h1: string;
  lead: string;
  points: string[];
  fiCities?: Array<{ href: string; label: string }>;
  fiCitiesTitle?: string;
  guidesTitle: string;
  sources: string;
}> = {
  es: {
    search: "Buscar dirección",
    map: "Mapa",
    guides: "Guías",
    mcp: "API e integración IA para profesionales (MCP)",
    munis: "Todos los municipios",
    radon: "Ranking de radón por provincia",
    press: "Prensa y datos abiertos",
    h1: "Descubre los riesgos ocultos de cualquier vivienda antes de decidir",
    lead: "Escribe una calle en España, pega la referencia catastral o marca el tejado en el mapa si el anuncio oculta el número, y revisa gratis y sin registro cinco puntos clave:",
    points: [
      "Sol real en invierno: cuántas horas de luz directa entran por tus ventanas y a qué hora te tapan el sol los edificios vecinos en 3D.",
      "Riesgo de agua: los 5 niveles oficiales de inundación y la foto aérea de 1956 para detectar antiguas ramblas o acequias bajo la calle.",
      "Ruido exterior: si el mapa oficial de tráfico marca ruido intenso de noche o de día bajo la fachada.",
      "Terreno y edificio: si está en zona oficial de gas radón en bajos y qué norma sísmica tenía el edificio cuando se construyó.",
      "Datos físicos del Catastro: año real de construcción, alturas y superficie del edificio (sin datos de propietarios ni valor fiscal)."
    ],
    guidesTitle: "Guías prácticas antes de comprar o alquilar",
    sources: "Fuentes oficiales: Dirección General del Catastro, Instituto Geográfico Nacional, Ministerio para la Transición Ecológica, Código Técnico de la Edificación, PVGIS y Open-Meteo. Gratis y sin registro."
  },
  en: {
    search: "Search address",
    map: "Map",
    guides: "Guides",
    mcp: "AI & API integration for professionals (MCP)",
    munis: "All municipalities",
    radon: "Radon ranking by province",
    press: "Press and open data",
    h1: "Uncover the hidden risks of any home in Spain before you decide",
    lead: "Type a street in Spain, paste the cadastral reference or click the roof on the map if the listing hides the number, and check five key points free with no sign-up:",
    points: [
      "Real winter sunlight: direct sun hours and when neighbouring 3D buildings shade your windows.",
      "Flood risk: Spain's 5 official flood levels and the 1956 aerial photo to spot old dry riverbeds under the street.",
      "Street noise: whether official traffic noise maps show intense daytime or night noise at the facade.",
      "Ground and structure: official ground radon zone and the seismic building code active when the block was built.",
      "Cadastre physical facts: real build year, floors and surface area (no owner or tax data shown)."
    ],
    guidesTitle: "Practical guides before buying in Spain",
    sources: "Official sources: Spanish Cadastre, National Geographic Institute, Ministry for Ecological Transition, Spanish Building Code, EU PVGIS and Open-Meteo. Free, no sign-up."
  },
  de: {
    search: "Adresse suchen",
    map: "Karte",
    guides: "Ratgeber",
    mcp: "API & KI-Anbindung für Profis (MCP)",
    munis: "Alle Gemeinden",
    radon: "Radon-Ranking nach Provinz (EN)",
    press: "Presse & offene Daten (EN)",
    h1: "Entdecken Sie versteckte Risiken jeder Immobilie vor Ihrer Entscheidung",
    lead: "Geben Sie eine Straße in Spanien ein, fügen Sie die Katasterreferenz ein oder tippen Sie auf das Dach in der Karte, falls die Anzeige keine Hausnummer nennt (kostenlos, ohne Registrierung):",
    points: [
      "Echte Wintersonne: direkte Sonnenstunden und wann Nachbargebäude in 3D Schatten werfen.",
      "Hochwasserrisiko: die 5 amtlichen Hochwasserstufen und das Luftbild von 1956 für frühere Flussbetten.",
      "Straßenlärm: ob amtliche Verkehrslärmkarten Tag- oder Nachtlärm an der Fassade ausweisen.",
      "Baugrund & Baujahr: amtliche Radonzone für Erdgeschosse und die geltende Erdbebennorm beim Bau.",
      "Gebäudedaten aus dem Catastro: echtes Baujahr, Stockwerke und Fläche (ohne Eigentümer- oder Steuerdaten)."
    ],
    guidesTitle: "Praktische Ratgeber vor dem Kauf in Spanien",
    sources: "Amtliche Quellen: Catastro, IGN, Ministerium für ökologischen Wandel, spanische Bauordnung, EU-PVGIS und Open-Meteo. Kostenlos, ohne Registrierung."
  },
  fi: {
    search: "Hae osoite",
    map: "Kartta",
    guides: "Oppaat",
    mcp: "API ja tekoälyliitäntä ammattilaisille (MCP)",
    munis: "Kaikki kunnat",
    radon: "Radon-ranking maakunnittain (EN)",
    press: "Lehdistö ja avoin data (EN)",
    h1: "Selvitä minkä tahansa asunnon piilevät riskit ennen päätöstä",
    lead: "Kirjoita katuosoite Espanjassa, liitä kiinteistötunnus tai napsauta kattoa kartalla, jos ilmoitus piilottaa numeron. Ilmaiseksi ilman rekisteröitymistä:",
    points: [
      "Todellinen talviaurinko: suoran auringon tunnit ja naapurirakennusten 3D-varjot ikkunoissa.",
      "Tulvariski: 5 virallista tulvatasoa sekä vuoden 1956 ilmakuva vanhojen uomien tunnistamiseen.",
      "Katumelu: osoittavatko viralliset liikennemelukartat päivä- tai yömelua julkisivulla.",
      "Maaperä ja rakenne: virallinen radonvyöhyke ja rakennusvuoden mukainen maanjäristysnormi.",
      "Catastron rakennustiedot: todellinen rakennusvuosi, kerrokset ja pinta-ala (ei omistaja- eikä verotustietoja)."
    ],
    fiCitiesTitle: "Suosituimmat kunnat suomalaisille ostajille Espanjassa",
    fiCities: [
      { href: "/fi/asuntotarkistus/fuengirola", label: "Fuengirola (asuntotarkistus)" },
      { href: "/fi/asuntotarkistus/calvia", label: "Calvià (asuntotarkistus)" },
      { href: "/fi/tulvakartta/torrevieja", label: "Torrevieja (tulvakartta)" },
      { href: "/fi/asuntotarkistus/mijas", label: "Mijas (asuntotarkistus)" },
      { href: "/fi/asuntotarkistus/marbella", label: "Marbella (asuntotarkistus)" },
      { href: "/fi/asuntotarkistus/palma", label: "Palma (asuntotarkistus)" }
    ],
    guidesTitle: "Käytännön oppaita ennen asunnon ostoa Espanjassa",
    sources: "Viralliset lähteet: Catastro, IGN, ekologisen siirtymän ministeriö, Espanjan rakennusmääräykset, PVGIS ja Open-Meteo. Ilmaiseksi, ilman rekisteröitymistä."
  }
};

export function renderHomeFallback(lang: Lang): string {
  const t = T[lang];
  const guides = liveGuides().filter((g) => g.lang === lang).slice(0, 9);
  const guidesHub = routePath(lang, "guides");
  const nav = [
    [`/${lang}/#buscar`, t.search],
    [routePath(lang, "map"), t.map],
    [guidesHub, t.guides]
  ]
    .map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`)
    .join("");

  const fiCitiesHtml = t.fiCities
    ? `<h2>${esc(t.fiCitiesTitle || "")}</h2><p>${t.fiCities.map((c) => `<a href="${esc(c.href)}">${esc(c.label)}</a>`).join(" · ")}</p>`
    : "";

  return `<div><header class="topbar topbar-dark"><div class="wrap topbar-inner"><a class="brand" href="/${lang}/"><svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#1446A0"/><path d="M6.5 13.8L13.6 8.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><path d="M25.5 13.8L18.4 8.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="6.6" r="1.5" fill="#38BDF8"/><path d="M7.5 17.8V24.5H24.5V17.8" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 14.5L19.5 21.5M19.5 14.5L12.5 21.5" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round"/></svg><span>Casa × Truth</span></a><nav class="nav">${nav}</nav></div></header>`
    + `<main><section class="p2-hero"><div class="wrap"><div class="p2-hero-top">`
    + `<h1 class="p2-hero-title">${esc(t.h1)}</h1>`
    + `<p class="p2-hero-lead">${esc(t.lead)}</p>`
    + `<ul>${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`
    + `</div></div></section>`
    + `<section class="wrap">${fiCitiesHtml}<h2>${esc(t.guidesTitle)}</h2><ul>`
    + guides.map((g) => `<li><a href="${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")
    + `</ul><p><a href="${esc(guidesHub)}">${esc(t.guides)}</a> · <a href="${esc(lang === "es" ? "/es/municipios" : lang === "en" ? "/en/municipalities" : lang === "de" ? "/de/gemeinden" : "/fi/kunnat")}">${esc(t.munis)}</a> · <a href="${esc(lang === "es" ? "/es/datos/radon-municipios-espana" : "/en/data/radon-spain-municipalities")}">${esc(t.radon)}</a> · <a href="${esc(lang === "es" ? "/es/prensa" : "/en/press")}">${esc(t.press)}</a> · <a href="${esc(routePath(lang, "mcp"))}">${esc(t.mcp)}</a></p>`
    + `<p>${esc(t.sources)}</p></section></main></div>`;
}

const MAP_FB: Record<Lang, { h1: string; lead: string; bullets: string[]; extra: string; ctaHome: string; ctaMunis: string }> = {
  es: {
    h1: "Mapa de ruido y zonas inundables de España, calle a calle",
    lead: "Explora calle a calle antes de comprar o alquilar un piso o una casa. Si un anuncio oculta el número del portal, acerca el mapa hasta ver las parcelas y pulsa directamente sobre el tejado del edificio para abrir su informe 3D completo.",
    bullets: [
      "Los 5 niveles oficiales de inundación (MITECO SNCZI): carril de paso rápido del agua, crecidas frecuentes cada 10 años, importantes cada 100 años, excepcionales cada 500 años y temporal extremo de costa.",
      "Ruido exterior día y noche (SICA): carreteras, calles principales, vías de tren y aeropuertos desde 55 dB.",
      "Foto aérea histórica de 1956 (Vuelo Americano): compárala con la calle actual para ver si el edificio se levantó sobre una antigua rambla, acequia o terreno ganado al agua.",
      "Acceso en un clic al simulador solar 3D: al tocar cualquier edificio sobre el plano abres las horas de sol reales en invierno, la sombra de los bloques vecinos, el gas radón y la norma sísmica."
    ],
    extra: "Todas las capas son gratuitas y sin registro. Datos procedentes de la Dirección General del Catastro, el Instituto Geográfico Nacional, el Ministerio para la Transición Ecológica y el Código Técnico de la Edificación.",
    ctaHome: "Buscar una calle",
    ctaMunis: "Ver municipios con ficha"
  },
  en: {
    h1: "Spain noise map and flood risk map, street by street",
    lead: "Inspect any Spanish street block by block before buying or renting. If a listing hides the street number, zoom in and click directly on the building roof to open its full 3D sun and risk report.",
    bullets: [
      "Spain's 5 official flood levels (MITECO SNCZI): fast water flow channel, 10-year frequent floods, 100-year major floods, 500-year extreme floods and coastal storm surge.",
      "Day and night exterior noise (SICA): roads, main avenues, railways and airports starting from 55 dB.",
      "1956 historical aerial imagery: compare what stood on the plot before urbanization to spot old dry riverbeds or agricultural channels.",
      "One-click 3D building report: tap any footprint to check winter sun hours, neighbour shadows, ground radon zones and seismic codes."
    ],
    extra: "Free and open without sign-up, built on Spanish Cadastre, National Geographic Institute, MITECO and Technical Building Code datasets.",
    ctaHome: "Search an address",
    ctaMunis: "Browse Spanish municipalities"
  },
  de: {
    h1: "Amtliche Hochwasser-, Lärm- und historische Luftbildkarte 1956 für Spanien",
    lead: "Prüfen Sie vor Kauf oder Miete jedes Viertel in Spanien Straße für Straße. Wenn eine Anzeige keine Hausnummer nennt, zoomen Sie heran und tippen Sie direkt auf das Dach, um den 3D-Bericht zu öffnen.",
    bullets: [
      "Die 5 amtlichen Hochwasserstufen (MITECO SNCZI): schnelle Abflussbahn, 10-, 100- und 500-jährliches Hochwasser sowie Küstensturmflut.",
      "Außenlärm bei Tag und Nacht (SICA): Straßenverkehr, Bahnlinien und Flughäfen ab 55 dB.",
      "Historisches Luftbild von 1956: Vergleichen Sie das heutige Viertel mit früheren Bachläufen und unbebautem Boden.",
      "Direkter Klick aufs Dach für die 3D-Sonnensimulation: Wintersonne, Nachbarschatten, Radonzonen und Erdbebennorm."
    ],
    extra: "Kostenlos und ohne Registrierung auf Basis amtlicher Daten von Catastro, IGN, MITECO und der spanischen Bauordnung.",
    ctaHome: "Adresse suchen",
    ctaMunis: "Alle Gemeinden ansehen"
  },
  fi: {
    h1: "Espanjan virallinen tulva-, melu- ja vuoden 1956 ilmakuvakartta",
    lead: "Tutki espanjalaisia katuja kortteli korttelilta ennen asunnon ostoa tai vuokrausta. Jos ilmoitus piilottaa talon numeron, tarkenna kortteliin ja napsauta rakennuksen kattoa avataksesi koko 3D-raportin.",
    bullets: [
      "Espanjan 5 virallista tulvatasoa (MITECO SNCZI): nopean virtauksen uoma, 10, 100 ja 500 vuoden tulvat sekä rannikon myrskytulva.",
      "Päivä- ja yömelu ulkona (SICA): liikenneväylät, rautatiet ja lentokentät 55 dB alkaen.",
      "Vuoden 1956 historiallinen ilmakuva: vertaa nykyistä korttelia vanhoihin kuiviin uomiin ja maankäyttöön.",
      "Yhdellä klikkauksella 3D-aurinko- ja riskiraportti: talviauringon tunnit, naapuritalojen varjot, radonvyöhyke ja maanjäristysnormi."
    ],
    extra: "Maksuton ja ilman rekisteröitymistä, perustuu Espanjan kiinteistörekisterin (Catastro), IGN:n, MITECOn ja rakennusmääräysten tietoihin.",
    ctaHome: "Hae osoite",
    ctaMunis: "Selaa kuntia"
  }
};

export function renderMapFallback(lang: Lang): string {
  const m = MAP_FB[lang];
  const t = T[lang];
  const guidesHub = routePath(lang, "guides");
  const nav = [
    [`/${lang}/#buscar`, t.search],
    [routePath(lang, "map"), t.map],
    [guidesHub, t.guides]
  ]
    .map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`)
    .join("");
  return `<div><header class="topbar topbar-dark"><div class="wrap topbar-inner"><a class="brand" href="/${lang}/"><span>Casa × Truth</span></a><nav class="nav">${nav}</nav></div></header>`
    + `<main class="wrap" style="padding:28px 20px;"><h1>${esc(m.h1)}</h1><p>${esc(m.lead)}</p>`
    + `<ul>${m.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
    + `<p>${esc(m.extra)}</p>`
    + `<p><a href="/${lang}/">${esc(m.ctaHome)}</a> · <a href="${esc(MUNI_INDEX_PATHS_FB[lang])}">${esc(m.ctaMunis)}</a> · <a href="${esc(guidesHub)}">${esc(t.guides)}</a></p>`
    + `</main></div>`;
}

const MUNI_INDEX_PATHS_FB: Record<Lang, string> = {
  es: "/es/municipios",
  en: "/en/municipalities",
  de: "/de/gemeinden",
  fi: "/fi/kunnat"
};

const MCP_FB: Record<Lang, { h1: string; lead: string; bullets: string[]; extra: string; ctaHome: string; ctaMunis: string; ctaLlms: string }> = {
  es: {
    h1: "API e integración IA para profesionales (MCP)",
    lead: "Conecta gratis Claude, ChatGPT o cualquier cliente compatible al servidor MCP público en https://casaxtruth.eu/mcp, sin clave técnica ni registro, para consultar datos oficiales de viviendas y municipios en España.",
    bullets: [
      "Horas de sol y sombras en 3D en diciembre y junio usando las alturas reales de los edificios vecinos.",
      "Los 5 niveles oficiales de inundabilidad (MITECO SNCZI): flujo preferente, 10, 100, 500 años y marea costera.",
      "Ruido exterior oficial día y noche (SICA), temperatura media (AEMET) y calidad del aire.",
      "Zona oficial de gas radón y aceleración sísmica básica (Código Técnico de la Edificación).",
      "Datos físicos del Catastro (año de construcción, alturas y superficie) y resumen por municipio."
    ],
    extra: "Endpoint público HTTP Streamable: https://casaxtruth.eu/mcp. Datos sin información de propietarios ni valor fiscal.",
    ctaHome: "Buscar una calle",
    ctaMunis: "Ver municipios con ficha",
    ctaLlms: "Índice llms.txt"
  },
  en: {
    h1: "Public AI & API integration for professionals (MCP)",
    lead: "Connect Claude, ChatGPT or any MCP-compatible client free to https://casaxtruth.eu/mcp, with no API key or sign-up, to query official property and municipality data across Spain.",
    bullets: [
      "3D winter and summer sun hours and neighbour building shadows using real building heights.",
      "Spain's 5 official flood risk levels (MITECO SNCZI): preferential flow, 10, 100, 500-year and coastal surge.",
      "Official day and night street noise maps (SICA), average climate (AEMET) and air quality.",
      "Official ground radon zone and basic seismic acceleration (Spanish Technical Building Code).",
      "Cadastre physical building facts (build year, floors and surface area) and municipality summaries."
    ],
    extra: "Public Streamable HTTP endpoint: https://casaxtruth.eu/mcp. Physical and environmental facts only, no owner or tax data.",
    ctaHome: "Search an address",
    ctaMunis: "Browse Spanish municipalities",
    ctaLlms: "llms.txt index"
  },
  de: {
    h1: "Öffentliche KI- und API-Anbindung für Profis (MCP)",
    lead: "Verbinden Sie Claude, ChatGPT oder jeden MCP-Client kostenlos mit https://casaxtruth.eu/mcp, ganz ohne API-Schlüssel oder Registrierung, für amtliche Immobilien- und Gemeindedaten in Spanien.",
    bullets: [
      "3D-Sonnenstunden im Winter und Sommer sowie Schatten durch reale Höhen der Nachbargebäude.",
      "Die 5 amtlichen Hochwasserstufen (MITECO SNCZI): bevorzugte Abflussbahn, 10, 100, 500 Jahre und Küstensturmflut.",
      "Amtliche Lärmkarten bei Tag und Nacht (SICA), Durchschnittsklima (AEMET) und Luftqualität.",
      "Amtliche Radonzone und Erdbebenbeschleunigung laut spanischer Bauordnung (CTE).",
      "Physische Gebäudedaten aus dem Catastro (Baujahr, Geschosse und Fläche) sowie Gemeindeübersichten."
    ],
    extra: "Öffentlicher Streamable-HTTP-Endpunkt: https://casaxtruth.eu/mcp. Nur Bau- und Umweltdaten, keine Eigentümer- oder Steuerdaten.",
    ctaHome: "Adresse suchen",
    ctaMunis: "Alle Gemeinden ansehen",
    ctaLlms: "llms.txt-Verzeichnis"
  },
  fi: {
    h1: "Julkinen tekoäly- ja API-liitäntä ammattilaisille (MCP)",
    lead: "Yhdistä Claude, ChatGPT tai muu MCP-yhteensopiva sovellus ilmaiseksi osoitteeseen https://casaxtruth.eu/mcp ilman API-avainta tai rekisteröitymistä Espanjan virallisten asunto- ja kuntatietojen hakemiseksi.",
    bullets: [
      "Talven ja kesän 3D-aurinkotunnit ja varjot naapuritalojen todellisilla korkeuksilla.",
      "Espanjan 5 virallista tulvatasoa (MITECO SNCZI): nopea virtaus, 10, 100 ja 500 vuotta sekä myrskytulva.",
      "Viralliset päivä- ja yömelukartat (SICA), keskilämpötila (AEMET) ja ilmanlaatu.",
      "Virallinen radonvyöhyke ja perusmaanjäristyskiihtyvyys Espanjan rakennusmääräysten mukaan.",
      "Catastron fyysiset rakennustiedot (rakennusvuosi, kerrokset ja pinta-ala) sekä kuntayhteenvedot."
    ],
    extra: "Julkinen Streamable HTTP -päätepiste: https://casaxtruth.eu/mcp. Vain rakennus- ja ympäristötiedot, ei omistaja- tai verotietoja.",
    ctaHome: "Hae osoite",
    ctaMunis: "Selaa kuntia",
    ctaLlms: "llms.txt-hakemisto"
  }
};

export function renderMcpFallback(lang: Lang): string {
  const m = MCP_FB[lang];
  const t = T[lang];
  const guidesHub = routePath(lang, "guides");
  const nav = [
    [`/${lang}/#buscar`, t.search],
    [routePath(lang, "map"), t.map],
    [guidesHub, t.guides]
  ]
    .map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`)
    .join("");
  return `<div><header class="topbar topbar-dark"><div class="wrap topbar-inner"><a class="brand" href="/${lang}/"><span>Casa × Truth</span></a><nav class="nav">${nav}</nav></div></header>`
    + `<main class="wrap" style="padding:28px 20px;"><h1>${esc(m.h1)}</h1><p>${esc(m.lead)}</p>`
    + `<ul>${m.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
    + `<p>${esc(m.extra)}</p>`
    + `<p><a href="/${lang}/">${esc(m.ctaHome)}</a> · <a href="${esc(MUNI_INDEX_PATHS_FB[lang])}">${esc(m.ctaMunis)}</a> · <a href="${esc(guidesHub)}">${esc(t.guides)}</a> · <a href="/llms.txt">${esc(m.ctaLlms)}</a></p>`
    + `</main></div>`;
}
