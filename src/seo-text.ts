// Page titles and meta descriptions for German and Finnish. Spanish and English keep living
// where they always did (client/src/App.tsx and src/index.ts), so their text is unchanged.
import type { Lang } from "./langs";

export type SeoKey = "home" | "mcp" | "widget" | "map" | "comparator" | "property";

export const SEO_DE_FI: Record<"de" | "fi", Record<SeoKey, { title: string; desc: string }>> = {
  de: {
    home: {
      title: "3D-Sonne, Schatten, Hochwasser & Lärm in Spanien | Casa × Truth",
      desc: "Kostenlos und ohne Registrierung: prüfen Sie 3D-Sonnenstunden, Nachbarschatten, Hochwasserzonen, Lärm, Radon, Erdbebenwert und Kataster in Spanien."
    },
    mcp: {
      title: "API & KI-Anbindung für Profis (MCP) in Spanien",
      desc: "Kostenloser öffentlicher KI-Zugang (MCP) ohne API-Schlüssel zu Katasterdaten, Überschwemmungsgebieten, Verkehrslärm, Radon und Erdbebenzonen in Spanien."
    },
    widget: {
      title: "Widget für Immobilien & Hochwasser in Spanien",
      desc: "Kostenloses Suchfeld und Prüfsiegel für Immobilienblogs und Redaktionen: amtliche Hochwasserzonen und Besonnung in Spanien prüfen."
    },
    map: {
      title: "Karte für Hochwasser und Nachtlärm in Spanien",
      desc: "Kostenlos und ohne Registrierung: amtliche Hochwasser- und Nachtlärmkarten in Spanien einblenden und jedes Gebäude in 3D mit Sonnenstunden öffnen."
    },
    comparator: {
      title: "Vergleich von bis zu 5 Immobilien in Spanien",
      desc: "Bis zu fünf Immobilien in Spanien nebeneinander vergleichen: Hochwasser, Wintersonne, Straßenlärm, Radon und Erdbebenzone."
    },
    property: {
      title: "3D-Sonnenstunden, Schatten, Hochwasser & Lärm je Straße",
      desc: "Kostenlos und ohne Registrierung prüfen, wie Nachbarhäuser im Winter Schatten werfen, plus Hochwasserzonen, Lärm, Luftbild von 1956 und Kataster."
    }
  },
  fi: {
    home: {
      title: "3D-aurinko, varjot, tulvat ja melu Espanjassa | Casa × Truth",
      desc: "Tarkista ilmaiseksi ja ilman rekisteröitymistä Espanjan asuntojen 3D-aurinkotunnit, varjot, tulva-alueet, melu, radon, maanjäristysarvo ja Catastro."
    },
    mcp: {
      title: "API ja tekoälyliitäntä ammattilaisille (MCP) Espanjassa",
      desc: "Ilmainen julkinen MCP-liitäntä ilman API-avainta: Espanjan kiinteistötiedot, tulva-alueet, melu, radon ja maanjäristysvyöhykkeet."
    },
    widget: {
      title: "Upotettava asunto- ja tulvawidget Espanjaan",
      desc: "Ilmainen hakukenttä ja tarkistusmerkki kiinteistöblogeille ja toimituksille: tarkista Espanjan tulva-alueet ja aurinko."
    },
    map: {
      title: "Tulva- ja yömelukartta Espanjassa",
      desc: "Selaa ilmaiseksi ja ilman rekisteröitymistä Espanjan virallisia tulva- ja yömelukarttoja, valitse rakennus ja avaa 3D-aurinkotunnit."
    },
    comparator: {
      title: "Viiden asunnon vertailu Espanjassa",
      desc: "Vertaile jopa viittä espanjalaista asuntoa rinnakkain: tulvavaara, talviaurinko, katumelu, radon ja maanjäristysvyöhyke."
    },
    property: {
      title: "3D-aurinkotunnit, varjot, tulva ja melu kaduittain",
      desc: "Tarkista ilmaiseksi ja ilman rekisteröitymistä naapuritalojen talvivarjot, tulva-alueet, melu, vuoden 1956 ilmakuva ja rakennustiedot."
    }
  }
};

// Titles and descriptions for Spanish and English. Shared by the Worker and the client so the
// client never overwrites the server text with a different one after loading.
export const SEO_ES_EN: Record<"es" | "en", Record<SeoKey, { title: string; desc: string }>> = {
  es: {
    home: {
      title: "Horas de sol 3D, sombras, inundación y ruido | Casa × Truth",
      desc: "Comprueba gratis y sin registro las horas de sol y sombras en 3D, zonas inundables, ruido, radón, sismicidad y Catastro de cualquier calle en España."
    },
    mcp: {
      title: "API e integración IA para profesionales (MCP)",
      desc: "Conecta gratis a Claude o ChatGPT sin clave técnica para consultar Catastro, zonas inundables, ruido, radón y sismicidad en España."
    },
    widget: {
      title: "Widget gratuito e insignia de verificación",
      desc: "Buscador gratuito e insignia verificada para webs y blogs inmobiliarios con consulta oficial de inundabilidad y sol 3D."
    },
    map: {
      title: "Mapa de ruido y zonas inundables de España, calle a calle",
      desc: "Explora gratis y sin registro el mapa oficial de ruido (MITECO SICA) y zonas inundables en España. Pulsa cualquier edificio para ver sus horas de sol en 3D."
    },
    comparator: {
      title: "Comparador de hasta 5 viviendas en España",
      desc: "Compara hasta cinco viviendas en España lado a lado por riesgo de inundación, horas de sol en invierno, ruido, radón y sismicidad."
    },
    property: {
      title: "Horas de sol 3D, sombras, inundación y ruido por calle",
      desc: "Consulta gratis y sin registro las horas de sol en invierno, sombras vecinas en 3D, zonas inundables, ruido, foto de 1956 y datos del Catastro."
    }
  },
  en: {
    home: {
      title: "3D Sun Hours, Shade, Flood & Noise in Spain | Casa × Truth",
      desc: "Check any address in Spain free, with no sign-up: 3D winter sun hours, neighbour shadows, official flood zones, traffic noise, radon and Cadastre."
    },
    mcp: {
      title: "AI & API Integration for Professionals (MCP) Spain",
      desc: "Free public AI connector (MCP) without an API key to query Spanish Cadastre geometry, flood zones, traffic noise, radon and seismic records."
    },
    widget: {
      title: "Embeddable Spain Property & Flood Widget",
      desc: "Free embeddable search box and verification badge for property blogs and local newsrooms to check Spanish flood zones and sunlight."
    },
    map: {
      title: "Spain Noise Map & Flood Risk Map, Street by Street",
      desc: "Explore Spain's official street noise map (SICA) and flood zones free, with no sign-up. Click any building to inspect 3D winter sun hours."
    },
    comparator: {
      title: "5-Home Risk Comparator in Spain",
      desc: "Compare up to five shortlisted Spanish homes side by side across flood risk, winter daylight, street noise, radon and seismic zone."
    },
    property: {
      title: "3D Sun Hours, Flood & Noise Check by Street in Spain",
      desc: "Check 3D winter sun hours, neighbour shadows, official flood layers, street decibels, 1956 aerial imagery and Cadastre records free, no sign-up."
    }
  }
};

/** Title and description of a page in any of the four languages. */
export function seoFor(lang: Lang, key: SeoKey): { title: string; desc: string } {
  if (lang === "de" || lang === "fi") return SEO_DE_FI[lang][key];
  return SEO_ES_EN[lang][key];
}

export function seoDeFi(lang: Lang, key: SeoKey): { title: string; desc: string } | null {
  if (lang === "de" || lang === "fi") return SEO_DE_FI[lang][key];
  return null;
}
