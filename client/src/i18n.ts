import type { Lang } from "../../src/langs";

export type { Lang, RouteKey } from "../../src/langs";
export { LANGS, LANG_LABEL, LANG_SHORT, LOCALES, ROUTE_SLUGS, PSEO_SLUGS, routeSlug, routePath, detectRoute, isLang, langFromPath, tx, tr, fmtNum } from "../../src/langs";

export const TEXT: Record<Lang, {
  brand: string;
  navMap: string;
  navComp: string;
  navGuides: string;
  navMcp: string;
  navWidget: string;
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  searchPlaceholder: string;
  searchBtn: string;
  demosLabel: string;
  trialNote: string;
}> = {
  es: {
    brand: "Casa × Truth",
    navMap: "Mapa de riesgos",
    navComp: "Comparador",
    navGuides: "Guías",
    navMcp: "API e integración IA para profesionales (MCP)",
    navWidget: "Widget",
    heroEyebrow: "Mapas oficiales de España gratis y sin registro",
    heroTitle: "Lo que el anuncio del piso no te enseña",
    heroLead:
      "Escribe cualquier dirección en España para explorar su modelo 3D con el recorrido del sol, escenarios claros de agua e inundabilidad, ruido de tráfico, radón y datos reales del edificio.",
    searchPlaceholder: "Calle, número y ciudad",
    searchBtn: "Explorar edificio 3D",
    demosLabel: "Ejemplos",
    trialNote: "Gratis sin registro: informe visual, foto aérea de 1956, comparador de 5 viviendas y dossier PDF."
  },
  en: {
    brand: "Casa × Truth",
    navMap: "Risk map",
    navComp: "Comparator",
    navGuides: "Guides",
    navMcp: "AI & API integration for professionals (MCP)",
    navWidget: "Widget",
    heroEyebrow: "Official Spanish property maps free, no sign-up",
    heroTitle: "What the property listing does not show you",
    heroLead:
      "Enter any address in Spain to inspect its interactive 3D sun model, plain-language flood scenarios, street traffic noise, ground radon and official building geometry.",
    searchPlaceholder: "Street, number and city in Spain",
    searchBtn: "Explore 3D report",
    demosLabel: "Examples",
    trialNote: "Free without a card: visual dossier, 1956 aerial timeline, 5-home comparator and executive PDF."
  },
  de: {
    brand: "Casa × Truth",
    navMap: "Risikokarte",
    navComp: "Vergleich",
    navGuides: "Ratgeber",
    navMcp: "API & KI-Anbindung für Profis (MCP)",
    navWidget: "Widget",
    heroEyebrow: "Amtliche Kartendaten zu Spanien kostenlos",
    heroTitle: "Was das Immobilienangebot Ihnen nicht zeigt",
    heroLead:
      "Geben Sie eine beliebige Adresse in Spanien ein und sehen Sie das 3D-Modell mit Sonnenverlauf, verständlichen Hochwasserszenarien, Verkehrslärm, Radon und echten Gebäudedaten.",
    searchPlaceholder: "Straße, Hausnummer und Ort in Spanien",
    searchBtn: "3D-Gebäude ansehen",
    demosLabel: "Beispiele",
    trialNote: "Kostenlos und ohne Karte: visuelle Auswertung, Luftbild von 1956, Vergleich von 5 Objekten und PDF-Dossier."
  },
  fi: {
    brand: "Casa × Truth",
    navMap: "Riskikartta",
    navComp: "Vertailu",
    navGuides: "Oppaat",
    navMcp: "API ja tekoälyliitäntä ammattilaisille (MCP)",
    navWidget: "Widget",
    heroEyebrow: "Espanjan viralliset kartat ilmaiseksi",
    heroTitle: "Mitä asuntoilmoitus ei sinulle näytä",
    heroLead:
      "Kirjoita mikä tahansa osoite Espanjassa ja tutustu rakennuksen 3D-malliin, auringon kulkuun, selkeisiin tulvaskenaarioihin, liikennemeluun, radoniin ja rakennuksen todellisiin tietoihin.",
    searchPlaceholder: "Katu, numero ja kaupunki Espanjassa",
    searchBtn: "Tutki rakennusta 3D:nä",
    demosLabel: "Esimerkkejä",
    trialNote: "Ilmainen ilman rekisteröitymistä: visuaalinen selvitys, ilmakuva vuodelta 1956, viiden asunnon vertailu ja PDF-raportti."
  }
};
