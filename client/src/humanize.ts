import { guideUrl } from "../../src/guide-slugs";
import type { PropertyPayload } from "./types";
import { LOCALES, tx, type Lang } from "./i18n";

export function cleanProvinceName(prov: string | undefined): string {
  if (!prov) return "";
  const first = prov.split("/")[0].trim();
  return first || prov;
}

export interface MonthlyDaylightPoint {
  month: number;
  shortEs: string;
  shortEn: string;
  shortDe: string;
  shortFi: string;
  nameEs: string;
  nameEn: string;
  nameDe: string;
  nameFi: string;
  daylightHours: number;
  middayElevationDeg: number;
}

const MONTH_SHORT_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MONTH_SHORT_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_SHORT_DE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONTH_SHORT_FI = ["Tammi", "Helmi", "Maalis", "Huhti", "Touko", "Kesä", "Heinä", "Elo", "Syys", "Loka", "Marras", "Joulu"];
const MONTH_NAME_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const MONTH_NAME_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_NAME_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONTH_NAME_FI = ["Tammikuu", "Helmikuu", "Maaliskuu", "Huhtikuu", "Toukokuu", "Kesäkuu", "Heinäkuu", "Elokuu", "Syyskuu", "Lokakuu", "Marraskuu", "Joulukuu"];
const REP_DAYS = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349];

export function computeMonthlyDaylightHours(lat: number): MonthlyDaylightPoint[] {
  const rad = Math.PI / 180;
  const latR = lat * rad;
  return REP_DAYS.map((day, idx) => {
    const declDeg = 23.44 * Math.sin(((360 / 365) * (day - 81)) * rad);
    const declR = declDeg * rad;
    const cosH = Math.max(-1, Math.min(1, -Math.tan(latR) * Math.tan(declR)));
    const daylightHours = Math.round(((2 * Math.acos(cosH)) / (15 * rad)) * 10) / 10;
    const middayElevationDeg = Math.round((90 - Math.abs(lat - declDeg)) * 10) / 10;
    return {
      month: idx + 1,
      shortEs: MONTH_SHORT_ES[idx],
      shortEn: MONTH_SHORT_EN[idx],
      shortDe: MONTH_SHORT_DE[idx],
      shortFi: MONTH_SHORT_FI[idx],
      nameEs: MONTH_NAME_ES[idx],
      nameEn: MONTH_NAME_EN[idx],
      nameDe: MONTH_NAME_DE[idx],
      nameFi: MONTH_NAME_FI[idx],
      daylightHours,
      middayElevationDeg
    };
  });
}

/** Short month label of a daylight point in the given language. */
export function monthShort(p: MonthlyDaylightPoint, lang: Lang): string {
  return tx(lang, p.shortEs, p.shortEn, p.shortDe, p.shortFi);
}

/** Full month name of a daylight point in the given language. */
export function monthName(p: MonthlyDaylightPoint, lang: Lang): string {
  return tx(lang, p.nameEs, p.nameEn, p.nameDe, p.nameFi);
}

export function fmtDec(n: number, lang: Lang, decimals = 1): string {
  return n.toLocaleString(LOCALES[lang], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function humanizeFloodPeriod(period: string, lang: Lang): { title: string; detail: string; levelIdx: number } {
  switch (period) {
    case "ZFP":
      return {
        title: tx(
          lang,
          "Zona de paso rápido del agua",
          "Preferential Water Flow Zone",
          "Abflusszone mit schneller Strömung",
          "Nopean virtauksen vyöhyke"
        ),
        detail: tx(
          lang,
          "Por aquí circula la corriente principal en una crecida; riesgo alto para personas, coches y planta baja.",
          "Primary fast current channel during heavy floods; highest hazard for structures.",
          "Hier verläuft bei Hochwasser die Hauptströmung; die Gefährdung für Personen, Fahrzeuge und das Erdgeschoss ist am höchsten.",
          "Tulvan aikana pääasiallinen virtaus kulkee tätä kautta; vaara ihmisille, autoille ja pohjakerrokselle on suurin."
        ),
        levelIdx: 4
      };
    case "T10":
      return {
        title: tx(
          lang,
          "Inundación frecuente (cada 10 años)",
          "Frequent Flood Zone (10-year cycle)",
          "Häufiges Hochwasser (alle 10 Jahre)",
          "Yleinen tulva (kerran 10 vuodessa)"
        ),
        detail: tx(
          lang,
          "Probabilidad estadística de lluvia o crecida fuerte cada década: el agua puede entrar en rampas de garaje.",
          "Statistical chance of water reaching this area roughly once every decade.",
          "Statistisch tritt etwa einmal pro Jahrzehnt ein starker Regen oder ein Hochwasser auf: Wasser kann in Garagenrampen eindringen.",
          "Tilastollisesti voimakas sade tai tulva toistuu noin kerran vuosikymmenessä: vettä voi päästä autotallin ramppiin."
        ),
        levelIdx: 3
      };
    case "T100":
      return {
        title: tx(
          lang,
          "Inundación importante (cada 100 años)",
          "Major Flood Zone (100-year cycle)",
          "Großes Hochwasser (alle 100 Jahre)",
          "Suuri tulva (kerran 100 vuodessa)"
        ),
        detail: tx(
          lang,
          "Referencia clave de aseguradoras e hipotecas: en zona afectada suele cubrir el garaje y alcanzar la planta baja.",
          "Benchmark layer reviewed in Spanish mortgage valuations and home insurance.",
          "Wichtige Bezugsgröße für Versicherungen und Hypotheken: Im betroffenen Gebiet steht meist die Garage unter Wasser, und das Erdgeschoss kann erreicht werden.",
          "Vakuutusyhtiöiden ja asuntolainojen keskeinen vertailutaso: vaikutusalueella vesi peittää yleensä autotallin ja voi ulottua pohjakerrokseen."
        ),
        levelIdx: 2
      };
    case "MarinaT500":
      return {
        title: tx(
          lang,
          "Marea extrema costera (cada 500 años)",
          "Extreme Coastal Surge (500-year cycle)",
          "Extreme Küstensturmflut (alle 500 Jahre)",
          "Äärimmäinen rannikon myrskytulva (kerran 500 vuodessa)"
        ),
        detail: tx(
          lang,
          "Alcance máximo estimado por subida excepcional del nivel del mar o temporal marítimo en zonas de costa.",
          "Projected inland reach during an extreme coastal storm surge.",
          "Geschätzte maximale Reichweite bei außergewöhnlichem Meeresspiegelanstieg oder Sturmflut in Küstengebieten.",
          "Arvioitu suurin ulottuvuus, kun merenpinta nousee poikkeuksellisesti tai rannikolla on myrskytulva."
        ),
        levelIdx: 0
      };
    default:
      return {
        title: tx(
          lang,
          "Inundación excepcional (cada 500 años)",
          "Extreme Flood Zone (500-year cycle)",
          "Außergewöhnliches Hochwasser (alle 500 Jahre)",
          "Poikkeuksellinen tulva (kerran 500 vuodessa)"
        ),
        detail: tx(
          lang,
          "Crecida extraordinaria de máxima extensión histórica registrada en el cauce.",
          "Rare exceptional flooding extent worth checking for garages and ground floors.",
          "Außergewöhnliches Hochwasser mit der größten bisher im Flussbett verzeichneten Ausdehnung.",
          "Poikkeuksellinen tulva, jonka laajuus vastaa uomassa tähän mennessä kirjattua suurinta."
        ),
        levelIdx: 1
      };
  }
}

/** Flood title for use inside a sentence: lowercased (es, en, fi), but German nouns keep their capital. */
function floodTitleInline(period: string, lang: Lang): string {
  const title = humanizeFloodPeriod(period, lang).title;
  return lang === "de" ? title : title.toLowerCase();
}

export function humanizeNoiseLevel(db: number | undefined, lang: Lang): { label: string; analogy: string; level: "quiet" | "moderate" | "loud" } {
  if (!db) {
    return {
      label: tx(lang, "Fuera de grandes vías (< 55 dB)", "Clear of major roads (< 55 dB)", "Abseits großer Straßen (< 55 dB)", "Poissa pääväyliltä (< 55 dB)"),
      analogy: tx(
        lang,
        "El mapa oficial mide grandes ejes desde 55 dB; en calles pequeñas comprueba en persona bares o tráfico local.",
        "Official maps track major corridors from 55 dB up; on quiet side streets check bars or local traffic in person.",
        "Die amtliche Karte misst Hauptverkehrsachsen ab 55 dB; in Nebenstraßen prüfen Sie Lokale oder Anliegerverkehr vor Ort.",
        "Virallinen kartta mittaa pääväyliä 55 dB alkaen; pienillä kaduilla tarkista baarit ja paikallisliikenne paikan päällä."
      ),
      level: "quiet"
    };
  }
  if (db < 50) {
    return {
      label: `${db} dB`,
      analogy: tx(
        lang,
        "Calle tranquila. Se puede dormir con la ventana abierta sin molestias de tráfico.",
        "Quiet street. You can sleep with the window open without traffic disturbance.",
        "Ruhige Straße. Schlafen bei offenem Fenster ohne Verkehrslärm möglich.",
        "Rauhallinen katu. Voit nukkua ikkuna auki ilman liikenteen häiriötä."
      ),
      level: "quiet"
    };
  }
  if (db < 60) {
    return {
      label: `${db} dB`,
      analogy: tx(
        lang,
        "Ruido moderado. Con ventanas abiertas o carpintería antigua se oye el paso de coches y puede cortar el sueño.",
        "Moderate noise. With windows open or older frames, passing traffic is audible and can disturb sleep.",
        "Mäßiger Lärm. Bei offenem Fenster oder alten Rahmen ist Verkehr zu hören und kann den Schlaf stören.",
        "Kohtalainen melu. Avoimella ikkunalla tai vanhoilla puitteilla liikenne kuuluu ja voi katkoa unta."
      ),
      level: "moderate"
    };
  }
  return {
    label: `${db} dB`,
    analogy: tx(
      lang,
      "Calle ruidosa. Necesitarás ventanas con buen cierre aislante y doble cristal para descansar bien.",
      "Noisy street. You will need well-sealed double glazing to rest well.",
      "Laute Straße. Für ruhigen Schlaf brauchen Sie dicht schließende Schallschutz- oder Doppelglasfenster.",
      "Meluisa katu. Hyvään lepoon tarvitaan tiiviit ja kaksinkertaiset ikkunat."
    ),
    level: "loud"
  };
}

export function humanizeRadon(zone: number, lang: Lang): { title: string; detail: string } {
  if (zone === 2) {
    return {
      title: tx(lang, "Zona II de radón", "Radon Zone II", "Radon-Zone II", "Radonin vyöhyke II"),
      detail: tx(
        lang,
        "Figura en la zona II de la lista de radón del Código Técnico: la norma obliga a proteger los edificios nuevos (y algunas reformas) con más medidas que en zona I. El nivel de una vivienda concreta solo se sabe midiendo.",
        "On Zone II of the Building Code radon list: the code requires new buildings (and some renovations) to be protected, with more measures than in Zone I. The level in a specific home can only be known by measuring.",
        "In Zone II der Radon-Liste des Código Técnico: Die Norm verlangt Schutzmaßnahmen für Neubauten (und einige Sanierungen), mit mehr Maßnahmen als in Zone I. Der Wert einer konkreten Wohnung lässt sich nur durch Messen feststellen.",
        "Kuuluu Código Técnico -määräyksen radonluettelon vyöhykkeeseen II: määräykset velvoittavat suojaamaan uudet rakennukset (ja osan saneerauksista) enemmillä toimenpiteillä kuin vyöhykkeellä I. Yksittäisen asunnon taso selviää vain mittaamalla."
      )
    };
  }
  if (zone === 1) {
    return {
      title: tx(lang, "Zona I de radón", "Radon Zone I", "Radon-Zone I", "Radonin vyöhyke I"),
      detail: tx(
        lang,
        "Figura en la zona I de la lista de radón del Código Técnico: la norma obliga a proteger los edificios nuevos (y algunas reformas). El nivel de una vivienda concreta solo se sabe midiendo.",
        "On Zone I of the Building Code radon list: the code requires new buildings (and some renovations) to be protected. The level in a specific home can only be known by measuring.",
        "In Zone I der Radon-Liste des Código Técnico: Die Norm verlangt Schutzmaßnahmen für Neubauten (und einige Sanierungen). Der Wert einer konkreten Wohnung lässt sich nur durch Messen feststellen.",
        "Kuuluu Código Técnico -määräyksen radonluettelon vyöhykkeeseen I: määräykset velvoittavat suojaamaan uudet rakennukset (ja osan saneerauksista). Yksittäisen asunnon taso selviää vain mittaamalla."
      )
    };
  }
  return {
    title: tx(lang, "Fuera de la lista de radón", "Not on the radon list", "Nicht auf der Radon-Liste", "Ei radonluettelossa"),
    detail: tx(
      lang,
      "El municipio no figura en la lista de radón del Código Técnico: la norma no pide protección especial en edificios nuevos. Eso no dice el nivel de una vivienda concreta, que solo se sabe midiendo.",
      "The municipality is not on the Building Code radon list: the code requires no special protection in new buildings. That does not say the level in a specific home, which can only be known by measuring.",
      "Die Gemeinde steht nicht auf der Radon-Liste des Código Técnico: Die Norm verlangt für Neubauten keinen besonderen Schutz. Der Wert einer konkreten Wohnung lässt sich nur durch Messen feststellen.",
      "Kunta ei ole Código Técnico -määräyksen radonluettelossa: määräykset eivät vaadi uusilta rakennuksilta erityistä suojausta. Yksittäisen asunnon taso selviää vain mittaamalla."
    )
  };
}

export function humanizeSeismic(abG: number, lang: Lang): { label: string; detail: string } {
  const val = fmtDec(abG, lang, 2);
  if (abG >= 0.12) {
    return {
      label: tx(
        lang,
        `Riesgo sísmico alto (${val} g)`,
        `High seismic zone (${val} g)`,
        `Hohe Erdbebengefährdung (${val} g)`,
        `Korkea maanjäristysvaara (${val} g)`
      ),
      detail: tx(
        lang,
        "Aceleración alta en fracción de la gravedad g (comparable a comarcas de Granada o Murcia): la norma sismorresistente se aplica siempre.",
        "Comparable to Southern Spain high-activity areas; check post-2002 structural compliance.",
        "Hohe Beschleunigung als Bruchteil der Erdbeschleunigung g (vergleichbar mit Gegenden bei Granada oder Murcia): Die Erdbebennorm gilt immer.",
        "Korkea kiihtyvyys maan putoamiskiihtyvyyden g osana (verrattavissa Granadan tai Murcian seutuihin): maanjäristysnormia sovelletaan aina."
      )
    };
  }
  if (abG >= 0.08) {
    return {
      label: tx(
        lang,
        `Riesgo sísmico moderado (${val} g)`,
        `Moderate seismic zone (${val} g)`,
        `Mäßige Erdbebengefährdung (${val} g)`,
        `Kohtalainen maanjäristysvaara (${val} g)`
      ),
      detail: tx(
        lang,
        "Aceleración media en fracción de la gravedad g: desde 0,08 g la norma sismorresistente se aplica siempre.",
        "From 0.08 g Spain's seismic-resistant construction code always applies.",
        "Mittlere Beschleunigung als Bruchteil der Erdbeschleunigung g: Ab 0,08 g gilt die Erdbebennorm immer.",
        "Keskitasoinen kiihtyvyys maan putoamiskiihtyvyyden g osana: 0,08 g:stä alkaen maanjäristysnormia sovelletaan aina."
      )
    };
  }
  if (abG >= 0.04) {
    return {
      label: tx(
        lang,
        `Riesgo sísmico moderado (${val} g)`,
        `Moderate seismic zone (${val} g)`,
        `Mäßige Erdbebengefährdung (${val} g)`,
        `Kohtalainen maanjäristysvaara (${val} g)`
      ),
      detail: tx(
        lang,
        "Aceleración moderada (entre 0,04 y 0,08 g: la norma sismorresistente se aplica desde 0,04 g, con exenciones en edificios corrientes), habitual en el arco mediterráneo.",
        "Moderate ground acceleration (0.04 to 0.08 g: Spain's seismic code applies from 0.04 g, with exemptions for ordinary blocks).",
        "Mäßige Beschleunigung (0,04 bis 0,08 g: Die Erdbebennorm gilt ab 0,04 g mit Ausnahmen für einfache Wohngebäude), üblich im Mittelmeerraum.",
        "Kohtalainen kiihtyvyys (0,04-0,08 g: maanjäristysnormia sovelletaan 0,04 g:stä alkaen poikkeuksin tavallisille taloille)."
      )
    };
  }
  return {
    label: tx(
      lang,
      "Riesgo sísmico mínimo (< 0,04 g)",
      "Minimal seismic risk (< 0.04 g)",
      "Minimale Erdbebengefährdung (< 0,04 g)",
      "Minimaalinen maanjäristysvaara (< 0,04 g)"
    ),
    detail: tx(
      lang,
      "Suelo muy estable: aceleración por debajo de 0,04 g, como en casi todo el centro y norte peninsular.",
      "Very stable ground acceleration below 0.04 g threshold.",
      "Sehr stabiler Untergrund: Beschleunigung unter 0,04 g, wie in fast ganz Zentral- und Nordspanien.",
      "Hyvin vakaa maaperä: kiihtyvyys alle 0,04 g, kuten lähes koko Espanjan keski- ja pohjoisosassa."
    )
  };
}

export function humanizeAirQuality(eaqi: number | undefined, lang: Lang): { label: string; detail: string } {
  if (!eaqi) {
    return {
      label: tx(lang, "Sin lectura ahora mismo", "Reading temporarily unavailable", "Derzeit kein Messwert", "Ei lukemaa juuri nyt"),
      detail: tx(lang, "Estación atmosférica en espera", "Live air reading unavailable", "Messstation derzeit nicht verfügbar", "Mittausasema ei ole käytettävissä")
    };
  }
  if (eaqi <= 25) {
    return {
      label: tx(lang, "Aire hoy (en tiempo real): muy limpio", "Air today (live): very clean", "Luft heute (Echtzeit): sehr sauber", "Ilma tänään (reaaliaika): hyvin puhdas"),
      detail: tx(
        lang,
        `${eaqi} sobre 100 ahora mismo (cuanto más cerca de 0, más puro)`,
        `${eaqi} / 100 right now (closer to 0 means cleaner air)`,
        `${eaqi} von 100 aktuell (je näher an 0, desto reiner die Luft)`,
        `${eaqi} / 100 juuri nyt (mitä lähempänä nollaa, sitä puhtaampaa)`
      )
    };
  }
  if (eaqi <= 50) {
    return {
      label: tx(lang, "Aire hoy (en tiempo real): bueno", "Air today (live): good", "Luft heute (Echtzeit): gut", "Ilma tänään (reaaliaika): hyvä"),
      detail: tx(
        lang,
        `${eaqi} sobre 100 ahora mismo (escala europea: 0 es puro, por encima de 60 empeora)`,
        `${eaqi} / 100 right now (0 cleanest, >60 elevated pollution)`,
        `${eaqi} von 100 aktuell (europäische Skala: 0 ist am reinsten, über 60 belastet)`,
        `${eaqi} / 100 juuri nyt (Euroopan asteikko: 0 on puhtain, yli 60 heikkenee)`
      )
    };
  }
  if (eaqi <= 65) {
    return {
      label: tx(lang, "Aire hoy (en tiempo real): moderado", "Air today (live): moderate", "Luft heute (Echtzeit): mäßig", "Ilma tänään (reaaliaika): kohtalainen"),
      detail: tx(
        lang,
        `${eaqi} sobre 100 ahora mismo (tráfico urbano apreciable; 0 es puro y >60 contaminado)`,
        `${eaqi} / 100 right now (urban emissions noticeable)`,
        `${eaqi} von 100 aktuell (spürbarer Stadtverkehr; 0 ist rein, über 60 belastet)`,
        `${eaqi} / 100 juuri nyt (kaupunkiliikenne havaittavissa; 0 puhdas, >60 huono)`
      )
    };
  }
  return {
    label: tx(lang, "Aire hoy (en tiempo real): contaminación elevada", "Air today (live): elevated pollution", "Luft heute (Echtzeit): erhöhte Belastung", "Ilma tänään (reaaliaika): saastetta koholla"),
    detail: tx(
      lang,
      `${eaqi} sobre 100 (nivel alto en escala europea: 0 es puro y >60 contaminado)`,
      `${eaqi} / 100 (high pollution level)`,
      `${eaqi} von 100 (hoher Wert auf der europäischen Skala: 0 ist rein, über 60 belastet)`,
      `${eaqi} / 100 (korkea taso Euroopan asteikolla: 0 on puhdasta, yli 60 saastunutta)`
    )
  };
}

export function getAlertHelp(
  key: string,
  property: PropertyPayload,
  lang: Lang
): { meaning: string; benchmark: string; visitTip: string } {
  const b = property.benchmarks;
  const provName =
    property.province || tx(lang, "tu provincia", "your province", "Ihre Provinz", "provinssisi");
  const muniName =
    property.municipality || tx(lang, "tu ciudad", "your city", "Ihre Stadt", "kaupunkisi");

  switch (key) {
    case "flood":
      return {
        meaning: (() => {
          const zones = property.flood.matches.map((m) => floodTitleInline(m.period, lang));
          if (!property.flood.hasAlert)
            return tx(
              lang,
              "Ninguno de los 5 mapas oficiales (ríos, ramblas y costa) toca esta parcela.",
              "None of the 5 official maps (rivers, ravines and coast) touches this plot.",
              "Keine der 5 amtlichen Karten (Flüsse, Trockenbetten und Küste) erfasst dieses Grundstück.",
              "Mikään viidestä virallisesta kartasta (joet, kuivat uomat ja rannikko) ei kata tätä tonttia."
            );
          const list = zones.length
            ? zones.join(", ")
            : tx(lang, "una zona inundable oficial", "an official flood zone", "ein amtliches Überschwemmungsgebiet", "virallinen tulva-alue");
          return tx(
            lang,
            `El Ministerio dibuja esta parcela dentro de: ${list}. Es una probabilidad estadística de la zona, no una medición de agua en tu portal.`,
            `The Ministry maps this plot inside: ${list}. It is a statistical probability for the zone, not a water measurement at your door.`,
            `Das Ministerium führt dieses Grundstück in folgender Zone: ${list}. Das ist eine statistische Wahrscheinlichkeit für das Gebiet, keine Wassermessung an Ihrer Haustür.`,
            `Ministeriön kartassa tontti kuuluu seuraavaan: ${list}. Kyse on alueen tilastollisesta todennäköisyydestä, ei vedenkorkeuden mittauksesta oven edessä.`
          );
        })(),
        benchmark: tx(
          lang,
          property.flood.hasAlert
            ? `Afecta a esta parcela de ${muniName}. Cada parcela se mira por separado: la de al lado puede quedar fuera.`
            : `Esta parcela está fuera de los 5 niveles oficiales de inundación en ${muniName} y ${provName}.`,
          property.flood.hasAlert
            ? `It applies to this plot in ${muniName}. Each plot is checked separately: the next one may fall outside.`
            : `Clear of all 5 official flood contours in ${muniName}.`,
          property.flood.hasAlert
            ? `Betrifft dieses Grundstück in ${muniName}. Jedes Grundstück wird einzeln geprüft: Das Nachbargrundstück kann außerhalb liegen.`
            : `Dieses Grundstück liegt in ${muniName} und ${provName} außerhalb aller 5 amtlichen Hochwasserflächen.`,
          property.flood.hasAlert
            ? `Koskee tätä tonttia kunnassa ${muniName}. Jokainen tontti tarkistetaan erikseen: naapuritontti voi jäädä alueen ulkopuolelle.`
            : `Tämä tontti on kaikkien 5 virallisen tulva-alueen ulkopuolella: ${muniName}, ${provName}.`
        ),
        visitTip: tx(
          lang,
          "En garajes o plantas bajas revisa marcas de humedad en muros, bombas de achique y si la rampa tiene barrera de contención.",
          "For basements or ground floors inspect damp marks, sump pumps and ramp drainage.",
          "Achten Sie in Garagen und Erdgeschossen auf Feuchtigkeitsflecken an den Wänden, Entwässerungspumpen und darauf, ob die Rampe eine Schutzschwelle hat.",
          "Tarkista autotalleissa ja pohjakerroksissa seinien kosteusjäljet, pumput ja se, onko rampissa estereunus."
        )
      };
    case "noise": {
      if (property.noise.status.status !== "ok") {
        return {
          meaning: tx(lang, "Consulta del mapa acústico oficial temporalmente no disponible.", "Official street noise map query temporarily unavailable.", "Amtliche Lärmkarte vorübergehend nicht erreichbar.", "Virallinen melukartta tilapäisesti poissa käytöstä."),
          benchmark: tx(lang, "Sin dato actual de ruido exterior.", "No street noise reading right now.", "Aktuell keine Lärmdaten verfügbar.", "Melutiedot eivät ole nyt saatavilla."),
          visitTip: tx(lang, "Vuelve a intentarlo en unos minutos o abre la ventana en la visita.", "Try again in a few minutes or open a window during your visit.", "Versuchen Sie es später erneut oder öffnen Sie vor Ort das Fenster.", "Yritä myöhemmin uudelleen tai avaa ikkuna katselmuksessa.")
        };
      }
      const nNight = property.noise.maxLnDb;
      const nDay = property.noise.maxLdenDb;
      const whoNight = b?.whoNightNoiseDb ?? 45;
      const cityAvg = b?.cityAvgNoiseDb ?? 58;
      return {
        meaning: tx(
          lang,
          "Mide los decibelios (dB) medios que soporta la acera por tráfico rodado, tren o vías cercanas según el mapa acústico oficial.",
          "Measures outdoor decibel levels (dB) along this street from road traffic, rail and arterial noise maps.",
          "Gibt den durchschnittlichen Pegel in Dezibel (dB) auf dem Gehweg an, verursacht durch Straßenverkehr, Bahn oder nahe Verkehrswege, laut amtlicher Lärmkarte.",
          "Kertoo jalkakäytävän keskimääräisen melutason desibeleinä (dB), jonka aiheuttavat katuliikenne, juna tai läheiset väylät virallisen melukartan mukaan."
        ),
        benchmark: tx(
          lang,
          nNight
            ? `Noche en esta calle: ${nNight} dB${nDay ? ` (día ${nDay} dB)` : ""}. La Organización Mundial de la Salud (OMS) sitúa el descanso óptimo nocturno en ${whoNight} dB y la media urbana habitual ronda ${cityAvg} dB.`
            : `Por debajo del umbral urbano cartografiado (55 dB), más silenciosa que la media de avenidas españolas (~${cityAvg} dB).`,
          `WHO comfortable night target is ${whoNight} dB; typical Spanish urban avenues sit around ${cityAvg} dB.`,
          nNight
            ? `Nachts in dieser Straße: ${nNight} dB${nDay ? ` (tagsüber ${nDay} dB)` : ""}. Die Weltgesundheitsorganisation (WHO) nennt ${whoNight} dB als Richtwert für ungestörten Nachtschlaf; der übliche Stadtdurchschnitt liegt bei etwa ${cityAvg} dB.`
            : `Unter dem kartierten städtischen Schwellenwert (55 dB) und damit ruhiger als der Durchschnitt spanischer Hauptstraßen (ca. ${cityAvg} dB).`,
          nNight
            ? `Yöllä tällä kadulla: ${nNight} dB${nDay ? ` (päivällä ${nDay} dB)` : ""}. Maailman terveysjärjestö WHO pitää ${whoNight} dB:ä yöunen suositusarvona, ja tavanomainen kaupunkikeskiarvo on noin ${cityAvg} dB.`
            : `Alle kartoitetun kaupunkiraja-arvon (55 dB) eli hiljaisempi kuin Espanjan pääkatujen keskiarvo (noin ${cityAvg} dB).`
        ),
        visitTip: tx(
          lang,
          "Si supera 55 dB de noche, abre la ventana unos segundos durante la visita y revisa si los dormitorios dan a patio interior o tienen doble vidrio.",
          "Above 55 dB at night, open windows during viewing and check bedroom courtyard orientation or double glazing.",
          "Liegt der Nachtwert über 55 dB, öffnen Sie bei der Besichtigung kurz das Fenster und prüfen Sie, ob die Schlafzimmer zum Innenhof liegen oder Doppelverglasung haben.",
          "Jos yöarvo ylittää 55 dB, avaa katsomisen aikana ikkuna hetkeksi ja tarkista, onko makuuhuoneet sisäpihan puolella tai onko niissä kaksinkertaiset ikkunat."
        )
      };
    }
    case "radon": {
      if (property.radon.status.status === "unavailable") {
        return {
          meaning: tx(lang, "Municipio no identificado para consultar la lista oficial de radón del CTE.", "Municipality unavailable to check the official Building Code radon list.", "Gemeinde nicht erkannt für den Abgleich mit der Radon-Liste.", "Kuntaa ei tunnistettu radonluettelon tarkistukseen."),
          benchmark: tx(lang, "Sin municipio no se puede asignar zona de radón.", "Cannot assign radon zone without municipality.", "Ohne Gemeinde keine Radon-Zone bestimmbar.", "Ilman kuntaa radonvyöhykettä ei voi määrittää."),
          visitTip: tx(lang, "En plantas bajas o chalés, verifica el municipio por dirección completa.", "For ground floors or houses, look up by full street address.", "Bei Erdgeschossen oder Häusern nach vollständiger Adresse suchen.", "Pohjakerroksessa tai talossa hae täydellisellä katuosoitteella.")
        };
      }
      const z = property.radon.zone;
      const provTot = b?.provinceRadonTotal ?? 0;
      const provZ2 = b?.provinceRadonZone2 ?? 0;
      const spTot = b?.spainRadonTotal ?? 4049;
      const spTotStr = spTot.toLocaleString(LOCALES[lang]);
      return {
        meaning: tx(
          lang,
          "El radón es un gas natural que emana de ciertos suelos (sobre todo graníticos) y puede colarse por grietas en sótanos y plantas bajas sin ventilar.",
          "Radon is a natural soil gas found mostly over granitic ground that can accumulate in unventilated basements and ground floors.",
          "Radon ist ein natürliches Gas, das aus bestimmten Böden (vor allem Granit) aufsteigt und durch Risse in unbelüfteten Kellern und Erdgeschossen eindringen kann.",
          "Radon on luonnonkaasu, joka nousee tietyistä maalajeista (erityisesti graniittisesta maasta) ja voi päästä sisään halkeamien kautta tuulettamattomissa kellareissa ja pohjakerroksissa."
        ),
        benchmark: tx(
          lang,
          `En ${provName} figuran ${provTot} municipios en la lista de radón del Código Técnico (${provZ2} en zona II), frente a ${spTotStr} en toda España. Aquí: ${z === 0 ? "fuera de la lista" : z === 2 ? "zona II" : "zona I"}.`,
          `In ${provName}, ${provTot} municipalities are on the Building Code radon list (${provZ2} in Zone II) vs ${spTotStr} across Spain. This municipality: ${z === 0 ? "not on the list" : z === 2 ? "Zone II" : "Zone I"}.`,
          `In ${provName} stehen ${provTot} Gemeinden auf der Radon-Liste des Código Técnico (${provZ2} in Zone II), in ganz Spanien ${spTotStr}. Diese Gemeinde: ${z === 0 ? "nicht auf der Liste" : z === 2 ? "Zone II" : "Zone I"}.`,
          `Alueella ${provName} Código Técnico -määräyksen radonluettelossa on ${provTot} kuntaa (${provZ2} vyöhykkeellä II), koko Espanjassa ${spTotStr}. Tämä kunta: ${z === 0 ? "ei luettelossa" : z === 2 ? "vyöhyke II" : "vyöhyke I"}.`
        ),
        visitTip: tx(
          lang,
          "El radón se acumula sobre todo en sótanos y plantas bajas; en pisos altos suele diluirse. Si compras un bajo o un chalé, lo fiable es medirlo al menos 3 meses (CSN).",
          "Radon builds up mostly in basements and ground floors; in upper floors it usually dilutes. If you buy a ground-floor home or a house, the reliable way is to measure for at least 3 months (CSN).",
          "Radon sammelt sich vor allem in Kellern und Erdgeschossen; in oberen Stockwerken verdünnt es sich meist. Bei einer Erdgeschosswohnung oder einem Haus ist eine Messung über mindestens 3 Monate (CSN) der verlässliche Weg.",
          "Radon kertyy lähinnä kellareihin ja pohjakerroksiin; ylemmissä kerroksissa se yleensä laimenee. Pohjakerroksen asunnossa tai talossa luotettava tapa on mitata vähintään 3 kuukautta (CSN)."
        )
      };
    }
    case "seismicity": {
      if (property.seismicity.status.status === "unavailable") {
        return {
          meaning: tx(lang, "Municipio no identificado para consultar la aceleración sísmica oficial NCSE-02.", "Municipality unavailable to look up NCSE-02 seismic acceleration.", "Gemeinde nicht erkannt für die NCSE-02-Abfrage.", "Kuntaa ei tunnistettu NCSE-02-arvon hakua varten."),
          benchmark: tx(lang, "Sin municipio no se puede asignar valor sísmico.", "Cannot assign seismic acceleration without municipality.", "Ohne Gemeinde kein Erdbebenwert bestimmbar.", "Ilman kuntaa maanjäristysarvoa ei voi määrittää."),
          visitTip: tx(lang, "Busca por dirección completa para identificar el municipio.", "Search by full street address to identify the municipality.", "Suchen Sie nach der vollständigen Adresse.", "Hae täydellisellä osoitteella kunnan tunnistamiseksi.")
        };
      }
      const g = property.seismicity.abG;
      const gStr = fmtDec(g, lang, 2);
      const pAvg = fmtDec(b?.provinceAvgSeismG ?? 0.06, lang, 2);
      const pMax = fmtDec(b?.provinceMaxSeismG ?? 0.07, lang, 2);
      const esAvg = fmtDec(b?.spainAvgSeismG ?? 0.07, lang, 2);
      return {
        meaning: tx(
          lang,
          "Representa cuánta fuerza lateral máxima empujaría al suelo en un terremoto probable según el mapa sísmico oficial de España. Cuanto menor es la cifra (en g, fracción de la gravedad), menos sufre el edificio.",
          "Shows expected peak horizontal ground shaking (in g, fraction of Earth gravity) under Spain's official seismic building code.",
          "Zeigt, wie stark der Boden bei einem wahrscheinlichen Erdbeben maximal seitlich beschleunigt würde, laut der amtlichen Erdbebenkarte Spaniens. Je kleiner der Wert (in g, Bruchteil der Erdbeschleunigung), desto weniger wird das Gebäude beansprucht.",
          "Näyttää, kuinka suuri sivuttainen maksimivoima maahan kohdistuisi todennäköisessä maanjäristyksessä Espanjan virallisen maanjäristyskartan mukaan. Mitä pienempi luku (g, osa putoamiskiihtyvyydestä), sitä vähemmän rakennus rasittuu."
        ),
        benchmark: tx(
          lang,
          `Tu municipio marca ${gStr} g. La media de ${provName} es ${pAvg} g (máximo provincial ${pMax} g) y la media de municipios con norma sísmica en España es ${esAvg} g. La norma sismorresistente se aplica desde 0,04 g y siempre desde 0,08 g.`,
          `Your address reads ${gStr} g vs ${provName} average ${pAvg} g (Spain avg ${esAvg} g).`,
          `Ihre Gemeinde liegt bei ${gStr} g. Der Durchschnitt von ${provName} beträgt ${pAvg} g (Höchstwert der Provinz ${pMax} g), der Durchschnitt der Gemeinden mit Erdbebennorm in Spanien ${esAvg} g. Die Erdbebennorm gilt ab 0,04 g und immer ab 0,08 g.`,
          `Kuntasi arvo on ${gStr} g. Provinssin ${provName} keskiarvo on ${pAvg} g (provinssin enimmäisarvo ${pMax} g) ja maanjäristysmääräysten piirissä olevien Espanjan kuntien keskiarvo ${esAvg} g. Maanjäristysnormia sovelletaan 0,04 g:stä alkaen ja aina 0,08 g:stä alkaen.`
        ),
        visitTip: tx(
          lang,
          "Si la cifra supera 0,08 g, mira el año de construcción: los edificios levantados después de 2002 ya integran pilares y armados sismorresistentes modernos.",
          "Above 0.08 g the seismic code always applies; buildings built after 2002 follow the modern standard.",
          "Liegt der Wert über 0,08 g, prüfen Sie das Baujahr: Gebäude, die nach 2002 errichtet wurden, haben bereits moderne erdbebensichere Stützen und Bewehrung.",
          "Jos arvo ylittää 0,08 g, katso rakennusvuosi: vuoden 2002 jälkeen rakennetuissa taloissa on jo nykyaikaiset maanjäristyksen kestävät pilarit ja raudoitukset."
        )
      };
    }
    default: {
      const aqi = property.solarAndClimate.airQualityAqi;
      return {
        meaning: tx(
          lang,
          "Índice europeo de calidad del aire medido hoy en esta coordenada (partículas finas en suspensión PM2,5 y dióxido de nitrógeno). Al revés que una nota escolar, 0 es aire puro y por encima de 60 indica contaminación alta.",
          "Live European Air Quality Index (fine particles PM2.5 and nitrogen dioxide). Lower is cleaner: 0 is cleanest air and >60 means elevated pollution.",
          "Europäischer Luftqualitätsindex, heute an diesem Standort gemessen (Feinstaub PM2,5 und Stickstoffdioxid). Anders als bei Schulnoten ist 0 reine Luft, und Werte über 60 bedeuten eine hohe Belastung.",
          "Euroopan ilmanlaatuindeksi, joka on mitattu tänään tässä sijainnissa (pienhiukkaset PM2,5 ja typpidioksidi). Toisin kuin koulun arvosanoissa, 0 on puhdasta ilmaa ja yli 60 tarkoittaa korkeaa pitoisuutta."
        ),
        benchmark: tx(
          lang,
          aqi
            ? `Lectura de hoy en ${muniName}: ${aqi} sobre 100 (por debajo de 25 es aire limpio, entre 26 y 50 bueno, entre 51 y 65 moderado y más de 65 malo).`
            : `Lectura atmosférica en tiempo real para ${muniName} en escala europea (0 puro a 100 contaminado).`,
          aqi
            ? `Today in ${muniName}: ${aqi}/100 (0–25 very clean, 26–50 good, 51–65 moderate, >65 elevated pollution).`
            : `Live European index (0 cleanest to 100 polluted).`,
          aqi
            ? `Messwert von heute in ${muniName}: ${aqi} von 100 (bis 25 saubere Luft, 26 bis 50 gut, 51 bis 65 mäßig, über 65 schlecht).`
            : `Aktueller Luftmesswert für ${muniName} auf der europäischen Skala (0 rein bis 100 belastet).`,
          aqi
            ? `Tämän päivän lukema kunnassa ${muniName}: ${aqi} / 100 (alle 25 puhdasta ilmaa, 26-50 hyvä, 51-65 tyydyttävä, yli 65 huono).`
            : `Reaaliaikainen ilmanlaatulukema kunnalle ${muniName} Euroopan asteikolla (0 puhdas, 100 saastunut).`
        ),
        visitTip: tx(
          lang,
          "Si el piso da a una avenida muy transitada, la ventilación cruzada hacia patio interior reduce mucho el polvo y humos dentro de casa.",
          "On busy avenues, cross-ventilation toward an interior courtyard noticeably improves indoor air.",
          "Liegt die Wohnung an einer stark befahrenen Straße, verringert Querlüften zum Innenhof Staub und Abgase in der Wohnung deutlich.",
          "Jos asunto on vilkkaan pääkadun varrella, läpivedolla sisäpihan puolelle vähennetään selvästi pölyä ja pakokaasuja sisäilmassa."
        )
      };
    }
  }
}

/** Temperatura media de la zona (normales de AEMET, estación más cercana). Vacío si no hay estación representativa. */
export function humanizeTempNormals(
  sc: {
    tempMeanAnnualC?: number;
    tempMeanJanC?: number;
    tempMeanJulC?: number;
    climateStation?: { name: string; distanceKm: number; altitudeM: number };
  },
  lang: Lang
): string {
  const { tempMeanAnnualC: a, tempMeanJanC: j, tempMeanJulC: l, climateStation: st } = sc;
  if (a == null || j == null || l == null || !st) return "";
  const name = st.name
    .toLowerCase()
    .replace(/(^|[\s,\-/(])([a-zà-ÿ])/g, (_m, p, c) => p + c.toUpperCase());
  const f = (n: number) => `${fmtDec(n, lang, 1)} °C`;
  return tx(
    lang,
    `Temperatura media anual: ${f(a)} (enero ${f(j)}, julio ${f(l)}). Estación de AEMET más cercana: ${name}, a ${st.distanceKm} km. Fuente: AEMET.`,
    `Average annual temperature: ${f(a)} (January ${f(j)}, July ${f(l)}). Nearest AEMET weather station: ${name}, ${st.distanceKm} km away. Source: AEMET.`,
    `Durchschnittstemperatur im Jahr: ${f(a)} (Januar ${f(j)}, Juli ${f(l)}). Nächste AEMET-Wetterstation: ${name}, ${st.distanceKm} km entfernt. Quelle: AEMET.`,
    `Vuoden keskilämpötila: ${f(a)} (tammikuu ${f(j)}, heinäkuu ${f(l)}). Lähin AEMETin sääasema: ${name}, ${st.distanceKm} km päässä. Lähde: AEMET.`
  );
}

export function humanizeClimateZone(winter: string | undefined, summer: string | undefined, lang: Lang): string {
  if (!winter)
    return tx(
      lang,
      "Clima estándar de la provincia",
      "Standard local climate",
      "Für die Provinz übliches Klima",
      "Alueen tavanomainen ilmasto"
    );
  const winterMapEs: Record<string, string> = {
    alpha: "Invierno muy suave",
    A: "Invierno muy suave",
    B: "Invierno suave",
    C: "Invierno fresco",
    D: "Invierno frío",
    E: "Invierno muy frío"
  };
  const winterMapEn: Record<string, string> = {
    alpha: "Very mild winter",
    A: "Very mild winter",
    B: "Mild winter",
    C: "Cool winter",
    D: "Cold winter",
    E: "Very cold winter"
  };
  const winterMapDe: Record<string, string> = {
    alpha: "Sehr milder Winter",
    A: "Sehr milder Winter",
    B: "Milder Winter",
    C: "Kühler Winter",
    D: "Kalter Winter",
    E: "Sehr kalter Winter"
  };
  const winterMapFi: Record<string, string> = {
    alpha: "Hyvin leuto talvi",
    A: "Hyvin leuto talvi",
    B: "Leuto talvi",
    C: "Viileä talvi",
    D: "Kylmä talvi",
    E: "Hyvin kylmä talvi"
  };
  const summerMapEs: Record<string, string> = {
    "1": "verano suave",
    "2": "verano moderado",
    "3": "verano caluroso",
    "4": "verano muy caluroso"
  };
  const summerMapEn: Record<string, string> = {
    "1": "mild summer",
    "2": "warm summer",
    "3": "hot summer",
    "4": "very hot summer"
  };
  const summerMapDe: Record<string, string> = {
    "1": "milder Sommer",
    "2": "mäßig warmer Sommer",
    "3": "heißer Sommer",
    "4": "sehr heißer Sommer"
  };
  const summerMapFi: Record<string, string> = {
    "1": "leuto kesä",
    "2": "lämmin kesä",
    "3": "kuuma kesä",
    "4": "erittäin kuuma kesä"
  };
  const wText = tx(lang, winterMapEs, winterMapEn, winterMapDe, winterMapFi)[winter] || winter;
  const sText = summer ? tx(lang, summerMapEs, summerMapEn, summerMapDe, summerMapFi)[summer] || summer : "";
  // The English joiner stays " y " exactly as before (existing behaviour).
  const joiner = tx(lang, " y ", " y ", " und ", " ja ");
  return sText ? `${wText}${joiner}${sText}` : wText;
}

export function facadeSunTiming(sideEnOrEs: string, lang: Lang): string {
  const s = sideEnOrEs.toLowerCase();
  if (s.includes("sur") || s.includes("south") || s.includes("süd") || s.includes("etelä")) {
    return tx(
      lang,
      "Sol directo casi todo el día, muy valorado en invierno",
      "Direct sun most of the day, ideal in winter",
      "Fast den ganzen Tag direkte Sonne, im Winter sehr geschätzt",
      "Suoraa aurinkoa lähes koko päivän, talvella erittäin arvostettua"
    );
  }
  if (
    (s.includes("este") && !s.includes("oeste")) ||
    (s.includes("east") && !s.includes("west")) ||
    (s.includes("ost") && !s.includes("west")) ||
    (s.includes("itä") && !s.includes("länsi"))
  ) {
    return tx(
      lang,
      "Sol directo por la mañana; fresco por la tarde",
      "Bright morning sun; shaded in the afternoon",
      "Vormittags direkte Sonne, nachmittags Schatten",
      "Aamulla suoraa aurinkoa, iltapäivällä varjoisaa"
    );
  }
  if (s.includes("oeste") || s.includes("west") || s.includes("länsi")) {
    return tx(
      lang,
      "Sol directo por la tarde (atención al calor en verano)",
      "Afternoon direct sun (warm in summer)",
      "Nachmittags direkte Sonne (im Sommer kann es heiß werden)",
      "Iltapäivällä suoraa aurinkoa (kesällä voi olla kuuma)"
    );
  }
  if (s.includes("norte") || s.includes("north") || s.includes("nord") || s.includes("pohjoi")) {
    return tx(
      lang,
      "Luz suave y constante, sin sol directo ni exceso de calor",
      "Steady indirect light without direct glare",
      "Gleichmäßiges, weiches Licht ohne direkte Sonne und ohne Hitze",
      "Tasaista, pehmeää valoa ilman suoraa aurinkoa tai liiallista kuumuutta"
    );
  }
  return tx(
    lang,
    "Luz natural variable según la estación",
    "Seasonal natural daylight exposure",
    "Tageslicht je nach Jahreszeit unterschiedlich",
    "Päivänvalo vaihtelee vuodenajan mukaan"
  );
}

export interface AlertSummaryRich {
  category: string;
  headline: string;
  anchorValue: string;
  cityComparison: string;
  guideHref: string;
  guideLabel: string;
}

// The guides exist in es and en only for now: de and fi readers get the English guide URL.
function guideHref(lang: Lang, es: string, en: string): string {
  return guideUrl(lang, es, en);
}

export function formatAlertSummaryItem(key: string, property: PropertyPayload, lang: Lang): AlertSummaryRich {
  const muni =
    property.municipality ||
    cleanProvinceName(property.province) ||
    tx(lang, "tu ciudad", "your city", "Ihre Stadt", "kaupunkisi");
  const prov =
    cleanProvinceName(property.province) || tx(lang, "tu provincia", "your province", "Ihre Provinz", "provinssisi");
  const b = property.benchmarks;

  switch (key) {
    case "flood": {
      if (property.flood.status.status !== "ok") {
        return {
          category: tx(lang, "Inundaciones (mapas oficiales)", "Flood risk (official maps)", "Hochwasser (amtliche Karten)", "Tulvat (viralliset kartat)"),
          anchorValue: "-",
          headline: tx(lang, "Servidor oficial temporalmente no disponible", "Official server temporarily unavailable", "Amtlicher Server vorübergehend nicht erreichbar", "Virallinen palvelin tilapäisesti poissa käytöstä"),
          cityComparison: tx(lang, `No se pudo comprobar en ${muni} ahora mismo.`, `Could not check ${muni} just now.`, `Konnte in ${muni} gerade nicht geprüft werden.`, `Tarkistus kohteessa ${muni} epäonnistui juuri nyt.`),
          guideHref: guideHref(lang, "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", "/en/guides/spain-flood-map-explained"),
          guideLabel: tx(lang, "Leer guía completa de inundaciones", "Read complete flood guide", "Vollständigen Hochwasser-Ratgeber lesen", "Lue koko tulvaopas")
        };
      }
      const hit = property.flood.hasAlert;
      const hitCount = property.flood.matches.length;
      const listEs = property.flood.matches.map((m) => humanizeFloodPeriod(m.period, "es").title.toLowerCase()).join(", ");
      const listEn = property.flood.matches.map((m) => humanizeFloodPeriod(m.period, "en").title.toLowerCase()).join(", ");
      const listDe = property.flood.matches.map((m) => humanizeFloodPeriod(m.period, "de").title).join(", ");
      const listFi = property.flood.matches.map((m) => humanizeFloodPeriod(m.period, "fi").title.toLowerCase()).join(", ");
      return {
        category: tx(
          lang,
          "Inundaciones (mapas oficiales)",
          "Flood risk (official maps)",
          "Hochwasser (amtliche Karten)",
          "Tulvat (viralliset kartat)"
        ),
        anchorValue: tx(lang, `${hitCount}/5 zonas`, `${hitCount}/5 zones`, `${hitCount}/5 Zonen`, `${hitCount}/5 vyöhykettä`),
        headline: tx(
          lang,
          hit ? `Dentro de zona inundable${listEs ? `: ${listEs}` : ""}` : "Fuera de los 5 mapas oficiales (ríos, ramblas y costa)",
          hit
            ? `Overlaps official flood zone${listEn ? `: ${listEn}` : ""}`
            : "Clear of all 5 official river, ravine & coastal flood maps",
          hit
            ? `Innerhalb eines Überschwemmungsgebiets${listDe ? `: ${listDe}` : ""}`
            : "Außerhalb aller 5 amtlichen Karten (Flüsse, Trockenbetten und Küste)",
          hit
            ? `Tulva-alueen sisällä${listFi ? `: ${listFi}` : ""}`
            : "Kaikkien 5 virallisen kartan ulkopuolella (joet, kuivat uomat ja rannikko)"
        ),
        cityComparison: tx(
          lang,
          hit
            ? `Afecta a esta parcela de ${muni}. En la visita mira garaje, rampa y planta baja.`
            : `${muni}: fuera de las zonas dibujadas. Si hay un barranco o un río cerca, pregunta en el ayuntamiento: el mapa no lo cubre todo.`,
          hit
            ? `Overlaps this plot in ${muni}. During the visit check the garage, ramp and ground floor.`
            : `${muni}: outside the mapped zones. If there is a gully or river nearby, ask the town hall: the map does not cover everything.`,
          hit
            ? `Betrifft dieses Grundstück in ${muni}. Achten Sie bei der Besichtigung auf Garage, Rampe und Erdgeschoss.`
            : `${muni}: außerhalb der kartierten Zonen. Liegt ein Trockental oder Fluss in der Nähe, fragen Sie bei der Gemeinde nach: Die Karte deckt nicht alles ab.`,
          hit
            ? `Koskee tätä tonttia kunnassa ${muni}. Tarkista katsomisen yhteydessä autotalli, ramppi ja pohjakerros.`
            : `${muni}: kartoitettujen alueiden ulkopuolella. Jos lähellä on kuiva uoma tai joki, kysy kunnasta: kartta ei kata kaikkea.`
        ),
        guideHref: guideHref(lang, "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", "/en/guides/spain-flood-map-explained"),
        guideLabel: tx(
          lang,
          "Leer guía completa de inundaciones",
          "Read complete flood guide",
          "Vollständigen Hochwasser-Ratgeber lesen",
          "Lue koko tulvaopas"
        )
      };
    }
    case "noise": {
      if (property.noise.status.status !== "ok") {
        return {
          category: tx(lang, "Ruido exterior en calle", "Street traffic noise", "Straßenlärm außen", "Kadun ulkomelu"),
          anchorValue: "-",
          headline: tx(lang, "Servidor oficial temporalmente no disponible", "Official server temporarily unavailable", "Amtlicher Server vorübergehend nicht erreichbar", "Virallinen palvelin tilapäisesti poissa käytöstä"),
          cityComparison: tx(lang, `No se pudo consultar el ruido en ${muni} ahora mismo.`, `Could not query noise in ${muni} just now.`, `Lärmdaten für ${muni} gerade nicht verfügbar.`, `Melutiedot kunnalle ${muni} eivät ole nyt saatavilla.`),
          guideHref: guideHref(lang, "/es/guias/como-saber-si-una-calle-es-ruidosa", "/en/guides/buying-property-spain-checklist"),
          guideLabel: tx(lang, "Leer guía de ruido y ventanas", "Read street noise guide", "Ratgeber zu Lärm und Fenstern lesen", "Lue meluopas ja ikkunat")
        };
      }
      const nNight = property.noise.maxLnDb;
      const nDay = property.noise.maxLdenDb;
      const mainDb = nNight ?? nDay;
      const effNightDb = nNight ?? (nDay ? Math.max(30, nDay - 10) : undefined);
      const noiseHuman = effNightDb ? humanizeNoiseLevel(effNightDb, lang).analogy : "";
      const cityAvg = b?.cityAvgNoiseDb ?? 58;
      const whoNight = b?.whoNightNoiseDb ?? 45;
      const diffCity = mainDb ? cityAvg - mainDb : null;
      return {
        category: tx(lang, "Ruido exterior en calle", "Street traffic noise", "Straßenlärm außen", "Kadun ulkomelu"),
        anchorValue: mainDb ? `${mainDb} dB` : "< 55 dB",
        headline: tx(
          lang,
          mainDb
            ? `${nDay ? `${nDay} dB día` : ""}${nDay && nNight ? " · " : ""}${nNight ? `${nNight} dB noche` : ""} · ${noiseHuman}`
            : "Fuera de grandes vías ruidosas (< 55 dB en mapa oficial)",
          mainDb
            ? `${nDay ? `${nDay} dB day` : ""}${nDay && nNight ? " · " : ""}${nNight ? `${nNight} dB night` : ""} · ${noiseHuman}`
            : "Clear of major noisy roads (< 55 dB official noise contour)",
          mainDb
            ? `${nDay ? `${nDay} dB tagsüber` : ""}${nDay && nNight ? " · " : ""}${nNight ? `${nNight} dB nachts` : ""} · ${noiseHuman}`
            : "Abseits großer Lärmachsen (< 55 dB in amtlicher Karte)",
          mainDb
            ? `${nDay ? `${nDay} dB päivällä` : ""}${nDay && nNight ? " · " : ""}${nNight ? `${nNight} dB yöllä` : ""} · ${noiseHuman}`
            : "Poissa suurilta meluväyliltä (< 55 dB virallisella kartalla)"
        ),
        cityComparison: tx(
          lang,
          mainDb
            ? diffCity && diffCity > 0
              ? `${diffCity} dB más tranquila que una avenida media de ${muni} (~${cityAvg} dB; descanso sano ≤ ${whoNight} dB).`
              : `${Math.abs(diffCity || 0)} dB por encima de una avenida media de ${muni} (~${cityAvg} dB; ideal noche ≤ ${whoNight} dB).`
            : `Más silenciosa que una avenida habitual de ${muni} (~${cityAvg} dB) y por debajo del umbral de molestias.`,
          mainDb
            ? `Compared with ${muni} avenue average (~${cityAvg} dB) and ${whoNight} dB WHO night comfort line.`
            : `Quieter than typical avenues in ${muni} (~${cityAvg} dB).`,
          mainDb
            ? diffCity && diffCity > 0
              ? `${diffCity} dB ruhiger als eine durchschnittliche Hauptstraße in ${muni} (ca. ${cityAvg} dB; erholsamer Schlaf bei ≤ ${whoNight} dB).`
              : `${Math.abs(diffCity || 0)} dB über einer durchschnittlichen Hauptstraße in ${muni} (ca. ${cityAvg} dB; nachts ideal ≤ ${whoNight} dB).`
            : `Ruhiger als eine übliche Hauptstraße in ${muni} (ca. ${cityAvg} dB) und unter der Belästigungsschwelle.`,
          mainDb
            ? diffCity && diffCity > 0
              ? `${diffCity} dB hiljaisempi kuin keskimääräinen pääkatu kunnassa ${muni} (noin ${cityAvg} dB; terveellinen lepo ≤ ${whoNight} dB).`
              : `${Math.abs(diffCity || 0)} dB keskimääräistä pääkatua kovempi kunnassa ${muni} (noin ${cityAvg} dB; yöllä ihanteellinen ≤ ${whoNight} dB).`
            : `Hiljaisempi kuin tavallinen pääkatu kunnassa ${muni} (noin ${cityAvg} dB) ja häiriörajan alapuolella.`
        ),
        guideHref: guideHref(lang, "/es/guias/como-saber-si-una-calle-es-ruidosa", "/en/guides/buying-property-spain-checklist"),
        guideLabel: tx(
          lang,
          "Leer guía de ruido y ventanas",
          "Read street noise guide",
          "Ratgeber zu Lärm und Fenstern lesen",
          "Lue meluopas ja ikkunat"
        )
      };
    }
    case "radon": {
      if (property.radon.status.status === "unavailable") {
        return {
          category: tx(lang, "Zona de potencial de radón", "Radon potential zone", "Radonpotenzial-Zone", "Radonpotentiaalin vyöhyke"),
          anchorValue: "-",
          headline: tx(lang, "Municipio no identificado", "Municipality unavailable", "Gemeinde nicht erkannt", "Kuntaa ei tunnistettu"),
          cityComparison: tx(lang, "Sin nombre de municipio no podemos cruzar la lista oficial del CTE.", "Without a municipality name we cannot match the CTE list.", "Ohne Gemeindenamen ist kein Abgleich mit der CTE-Liste möglich.", "Ilman kunnan nimeä luetteloa ei voi tarkistaa."),
          guideHref: guideHref(lang, "/es/guias/mapa-gas-radon-espana-viviendas", "/en/guides/buying-property-spain-checklist"),
          guideLabel: tx(lang, "Leer guía completa de radón", "Read ground radon guide", "Vollständigen Radon-Ratgeber lesen", "Lue koko radonopas")
        };
      }
      const z = property.radon.zone;
      const provTot = b?.provinceRadonTotal ?? 0;
      const provZ2 = b?.provinceRadonZone2 ?? 0;
      return {
        category: tx(
          lang,
          "Zona de potencial de radón (no medido en la vivienda)",
          "Radon potential zone (not measured in the home)",
          "Radonpotenzial-Zone (nicht in der Wohnung gemessen)",
          "Radonpotentiaalin vyöhyke (ei mitattu asunnossa)"
        ),
        anchorValue: z === 0 ? tx(lang, "Fuera de la lista", "Not on the list", "Nicht auf der Liste", "Ei listalla") : tx(lang, `Zona ${z === 2 ? "II" : "I"}`, `Zone ${z === 2 ? "II" : "I"}`, `Zone ${z === 2 ? "II" : "I"}`, `Vyöhyke ${z === 2 ? "II" : "I"}`),
        headline:
          z === 0
            ? tx(lang, "Fuera de la lista · no medido en la vivienda", "Not on the list · not measured in the home", "Nicht auf der Liste · nicht in der Wohnung gemessen", "Ei listalla · ei mitattu asunnossa")
            : tx(
                lang,
                `Zona ${z === 2 ? "II" : "I"} de potencial · no medido en la vivienda`,
                `Zone ${z === 2 ? "II" : "I"} potential · not measured in the home`,
                `Potenzial-Zone ${z === 2 ? "II" : "I"} · nicht in der Wohnung gemessen`,
                `Potentiaalivyöhyke ${z === 2 ? "II" : "I"} · ei mitattu asunnossa`
              ),
        cityComparison: tx(
          lang,
          z === 0
            ? `${muni} no figura en la lista de radón del Código Técnico (en ${prov} figuran ${provTot} municipios, ${provZ2} en zona II).`
            : `${muni} figura en la zona ${z === 2 ? "II" : "I"} de la lista de radón; en ${prov} figuran ${provTot} municipios (${provZ2} en zona II) de 4.049 en España.`,
          z === 0 ? `${muni} is not on the Building Code radon list (${prov} lists ${provTot} municipalities, ${provZ2} in Zone II).` : `${muni} is on Zone ${z === 2 ? "II" : "I"} of the radon list; ${prov} lists ${provTot} municipalities (${provZ2} in Zone II).`,
          z === 0
            ? `${muni} steht nicht auf der Radon-Liste des Código Técnico (in ${prov} stehen ${provTot} Gemeinden darauf, ${provZ2} in Zone II).`
            : `${muni} steht in Zone ${z === 2 ? "II" : "I"} der Radon-Liste; in ${prov} stehen ${provTot} Gemeinden darauf (${provZ2} in Zone II), in ganz Spanien 4.049.`,
          z === 0
            ? `${muni} ei ole Código Técnico -määräyksen radonluettelossa (alueella ${prov} luettelossa on ${provTot} kuntaa, ${provZ2} vyöhykkeellä II).`
            : `${muni} kuuluu radonluettelon vyöhykkeeseen ${z === 2 ? "II" : "I"}; alueella ${prov} luettelossa on ${provTot} kuntaa (${provZ2} vyöhykkeellä II), koko Espanjassa 4 049.`
        ),
        guideHref: guideHref(lang, "/es/guias/mapa-gas-radon-espana-viviendas", "/en/guides/buying-property-spain-checklist"),
        guideLabel: tx(
          lang,
          "Leer guía completa de radón",
          "Read ground radon guide",
          "Vollständigen Radon-Ratgeber lesen",
          "Lue koko radonopas"
        )
      };
    }
    case "seismicity": {
      if (property.seismicity.status.status === "unavailable") {
        return {
          category: tx(lang, "Riesgo sísmico del terreno", "Seismic ground risk", "Erdbebengefährdung des Bodens", "Maaperän maanjäristysvaara"),
          anchorValue: "-",
          headline: tx(lang, "Municipio no identificado", "Municipality unavailable", "Gemeinde nicht erkannt", "Kuntaa ei tunnistettu"),
          cityComparison: tx(lang, "Sin nombre de municipio no podemos consultar la tabla oficial NCSE-02.", "Without a municipality name we cannot query NCSE-02.", "Ohne Gemeindenamen ist keine NCSE-02-Abfrage möglich.", "Ilman kunnan nimeä NCSE-02-taulukkoa ei voi hakea."),
          guideHref: guideHref(lang, "/es/guias/riesgo-sismico-terreno-viviendas-espana", "/en/guides/seismic-risk-ground-spain-homes"),
          guideLabel: tx(lang, "Leer guía completa sísmica", "Read seismic risk guide", "Vollständigen Erdbeben-Ratgeber lesen", "Lue koko maanjäristysopas")
        };
      }
      const g = property.seismicity.abG;
      const gStr = fmtDec(g, lang, 2);
      const pAvg = fmtDec(b?.provinceAvgSeismG ?? 0.05, lang, 2);
      const spAvg = fmtDec(b?.spainAvgSeismG ?? 0.07, lang, 2);
      return {
        category: tx(lang, "Riesgo sísmico del terreno", "Seismic ground risk", "Erdbebengefährdung des Bodens", "Maaperän maanjäristysvaara"),
        anchorValue: g >= 0.04 ? `${gStr} g` : tx(lang, "< 0,04 g", "< 0.04 g", "< 0,04 g", "< 0,04 g"),
        headline:
          g >= 0.12
            ? tx(
                lang,
                `Alto · norma sísmica siempre aplicable (${gStr} g)`,
                `High · seismic code always applies (${gStr} g)`,
                `Hoch · Erdbebennorm gilt immer (${gStr} g)`,
                `Korkea · maanjäristysnormia sovelletaan aina (${gStr} g)`
              )
            : g >= 0.08
              ? tx(
                  lang,
                  `Moderado · norma sísmica siempre aplicable (${gStr} g)`,
                  `Moderate · active seismic code (${gStr} g)`,
                  `Mäßig · Erdbebennorm gilt (${gStr} g)`,
                  `Kohtalainen · maanjäristysnormi voimassa (${gStr} g)`
                )
              : g >= 0.04
                ? tx(
                    lang,
                    `Moderado · norma sismorresistente desde 0,04 g (${gStr} g)`,
                    `Moderate · seismic code from 0.04 g (${gStr} g)`,
                    `Mäßig · Erdbebennorm ab 0,04 g (${gStr} g)`,
                    `Kohtalainen · maanjäristysnormi 0,04 g alkaen (${gStr} g)`
                  )
                : tx(
                    lang,
                    "Por debajo del umbral de la norma (< 0,04 g)",
                    "Below the code's threshold (< 0.04 g)",
                    "Unter dem Schwellenwert der Norm (< 0,04 g)",
                    "Alle normin kynnysarvon (< 0,04 g)"
                  ),
        cityComparison: tx(
          lang,
          `Media en ${prov}: ${pAvg} g · Media sísmica España: ${spAvg} g (g mide la aceleración del suelo; la norma se aplica desde 0,04 g).`,
          `${prov} average: ${pAvg} g · Spain seismic benchmark: ${spAvg} g (the code applies from 0.04 g).`,
          `Durchschnitt in ${prov}: ${pAvg} g · Erdbebendurchschnitt Spanien: ${spAvg} g (g misst die Bodenbeschleunigung; die Norm gilt ab 0,04 g).`,
          `Keskiarvo alueella ${prov}: ${pAvg} g · Espanjan maanjäristyskeskiarvo: ${spAvg} g (g mittaa maan kiihtyvyyttä; normia sovelletaan 0,04 g:stä alkaen).`
        ),
        guideHref: guideHref(lang, "/es/guias/riesgo-sismico-terreno-viviendas-espana", "/en/guides/seismic-risk-ground-spain-homes"),
        guideLabel: tx(
          lang,
          "Leer guía completa sísmica",
          "Read seismic risk guide",
          "Vollständigen Erdbeben-Ratgeber lesen",
          "Lue koko maanjäristysopas"
        )
      };
    }
    default: {
      const aqi = property.solarAndClimate.airQualityAqi;
      const aInfo = humanizeAirQuality(aqi, lang);
      const cityAqi = b?.cityAvgAqi ?? 35;
      return {
        category: tx(lang, "Calidad del aire hoy", "Today's air quality", "Luftqualität heute", "Ilmanlaatu tänään"),
        anchorValue: aqi ? `${aqi} / 100` : "-",
        headline: aqi
          ? tx(
              lang,
              `${aqi} sobre 100 · ${aInfo.label} (0 es puro y 100 contaminado)`,
              `${aqi} / 100 · ${aInfo.label} (0 cleanest to 100 polluted)`,
              `${aqi} von 100 · ${aInfo.label} (0 ist rein, 100 belastet)`,
              `${aqi} / 100 · ${aInfo.label} (0 on puhdas, 100 saastunut)`
            )
          : aInfo.label,
        cityComparison: aqi
          ? tx(
              lang,
              aqi <= cityAqi
                ? `${cityAqi - aqi} puntos mejor que la media urbana española (~${cityAqi}/100) hoy en ${muni}.`
                : `${aqi - cityAqi} puntos por encima de la media urbana española (~${cityAqi}/100) hoy en ${muni}.`,
              `Today in ${muni} vs typical Spanish urban average (~${cityAqi}/100).`,
              aqi <= cityAqi
                ? `${cityAqi - aqi} Punkte besser als der spanische Stadtdurchschnitt (ca. ${cityAqi}/100), heute in ${muni}.`
                : `${aqi - cityAqi} Punkte über dem spanischen Stadtdurchschnitt (ca. ${cityAqi}/100), heute in ${muni}.`,
              aqi <= cityAqi
                ? `${cityAqi - aqi} pistettä parempi kuin Espanjan kaupunkien keskiarvo (noin ${cityAqi}/100) tänään kunnassa ${muni}.`
                : `${aqi - cityAqi} pistettä yli Espanjan kaupunkien keskiarvon (noin ${cityAqi}/100) tänään kunnassa ${muni}.`
            )
          : tx(
              lang,
              `Referencia urbana habitual en España: ~${cityAqi}/100.`,
              `Typical Spanish city average: ~${cityAqi}/100.`,
              `Üblicher Stadtwert in Spanien: ca. ${cityAqi}/100.`,
              `Tavanomainen kaupunkitaso Espanjassa: noin ${cityAqi}/100.`
            ),
        guideHref: guideHref(lang, "/es/guias/calidad-del-aire-viviendas-indice-europeo", "/en/guides/air-quality-index-spain-homes"),
        guideLabel: tx(
          lang,
          "Leer guía de calidad del aire",
          "Read air quality guide",
          "Luftqualitäts-Ratgeber lesen",
          "Lue ilmanlaatuopas"
        )
      };
    }
  }
}

export interface FloodTierHelp {
  shortExplain: string;
  cityCompare: string;
  guideHref: string;
  guideLabel: string;
}

export function getFloodTierHelp(tierId: string, property: PropertyPayload, lang: Lang): FloodTierHelp {
  const muni =
    property.municipality ||
    cleanProvinceName(property.province) ||
    tx(lang, "tu municipio", "your city", "Ihre Gemeinde", "kuntasi");
  const prov =
    cleanProvinceName(property.province) || tx(lang, "tu provincia", "your province", "Ihre Provinz", "provinssisi");
  const hit = property.flood.matches.some((m) => m.period === tierId);

  switch (tierId) {
    case "MarinaT500":
      return {
        shortExplain: tx(
          lang,
          "Oleaje y subida excepcional del nivel del mar (0,2 % al año). Afecta sobre todo a sótanos y locales en paseos marítimos.",
          "Extreme coastal storm surge (0.2% annual chance), hitting seafront basement garages first.",
          "Wellengang und außergewöhnlicher Anstieg des Meeresspiegels (0,2 % pro Jahr). Betrifft vor allem Keller und Gewerberäume an Strandpromenaden.",
          "Aallokko ja poikkeuksellinen merenpinnan nousu (0,2 % vuodessa). Koskee erityisesti rantakatujen kellareita ja liiketiloja."
        ),
        cityCompare: tx(
          lang,
          hit
            ? `Esta parcela de ${muni} sí entra en línea de temporal costero; revisa altura del portal y bombas.`
            : `Limpio en ${muni}: esta parcela está por encima o tierra adentro respecto al alcance marino.`,
          hit ? `Plot overlaps coastal surge reach in ${muni}.` : `Clear of coastal surge in ${muni}.`,
          hit
            ? `Dieses Grundstück in ${muni} liegt im Bereich der Küstensturmflut; prüfen Sie die Höhe des Hauseingangs und die Pumpen.`
            : `Ohne Hinweis in ${muni}: Dieses Grundstück liegt höher oder weiter landeinwärts als die Reichweite des Meeres.`,
          hit
            ? `Tämä tontti kunnassa ${muni} on rannikon myrskytulvan ulottuvuudella; tarkista sisäänkäynnin korkeus ja pumput.`
            : `Ei huomautusta kunnassa ${muni}: tämä kiinteistö on merenpinnan ulottuvuutta korkeammalla tai kauempana sisämaassa.`
        ),
        guideHref: guideHref(lang, "/es/guias/marea-extrema-costera-500-anos", "/en/guides/extreme-coastal-surge-500-years"),
        guideLabel: tx(
          lang,
          "Leer artículo: marea extrema costera",
          "Read full coastal surge guide",
          "Artikel lesen: Extreme Küstensturmflut",
          "Lue artikkeli: rannikon myrskytulva"
        )
      };
    case "T500":
      return {
        shortExplain: tx(
          lang,
          "Crecida extraordinaria de máxima extensión histórica (aprox. 6 % de probabilidad durante una hipoteca de 30 años).",
          "Extreme 500-year flood extent (~6% cumulative chance during a 30-year mortgage).",
          "Außergewöhnliches Hochwasser mit der größten historischen Ausdehnung (ca. 6 % Wahrscheinlichkeit während einer Hypothek von 30 Jahren).",
          "Poikkeuksellinen tulva, jonka laajuus on historian suurin (noin 6 % todennäköisyys 30 vuoden asuntolainan aikana)."
        ),
        cityCompare: tx(
          lang,
          hit
            ? `En ${muni} esta parcela pisa la llanura histórica máxima de ${prov}.`
            : `Fuera de la máxima crecida histórica en ${muni}, incluso en escenarios excepcionales de ${prov}.`,
          hit ? `Inside 500-year plain in ${muni}.` : `Outside 500-year plain in ${muni}.`,
          hit
            ? `In ${muni} liegt dieses Grundstück in der größten historischen Überschwemmungsebene von ${prov}.`
            : `Außerhalb des größten historischen Hochwassers in ${muni}, auch bei außergewöhnlichen Szenarien in ${prov}.`,
          hit
            ? `Kunnassa ${muni} tämä tontti on alueen ${prov} suurimman historiallisen tulvatasangon sisällä.`
            : `Suurimman historiallisen tulvan ulkopuolella kunnassa ${muni}, myös poikkeuksellisissa tilanteissa alueella ${prov}.`
        ),
        guideHref: guideHref(lang, "/es/guias/inundacion-excepcional-500-anos", "/en/guides/exceptional-flood-500-years"),
        guideLabel: tx(
          lang,
          "Leer artículo: inundación cada 500 años",
          "Read full 500-year flood guide",
          "Artikel lesen: Hochwasser alle 500 Jahre",
          "Lue artikkeli: tulva kerran 500 vuodessa"
        )
      };
    case "T100":
      return {
        shortExplain: tx(
          lang,
          "Referencia oficial de bancos, seguros y urbanismo (~26 % de probabilidad durante 30 años de hipoteca). En zona afectada cubre sótanos.",
          "Primary bank and insurance benchmark (~26% chance over a 30-year mortgage).",
          "Amtliche Bezugsgröße für Banken, Versicherungen und Stadtplanung (ca. 26 % Wahrscheinlichkeit während 30 Jahren Hypothek). Im betroffenen Gebiet stehen Keller unter Wasser.",
          "Pankkien, vakuutusyhtiöiden ja kaavoituksen virallinen vertailutaso (noin 26 % todennäköisyys 30 vuoden asuntolainan aikana). Vaikutusalueella vesi peittää kellarit."
        ),
        cityCompare: tx(
          lang,
          hit
            ? `Parcela marcada en ${muni}: los tasadores en ${prov} suelen anotarlo en el informe hipotecario.`
            : `Limpio en ${muni}: sin la mancha de 100 años que sí afecta a cauces bajos de ${prov}.`,
          hit ? `Flagged in 100-year zone in ${muni}.` : `Clear of 100-year zone in ${muni}.`,
          hit
            ? `Grundstück in ${muni} eingetragen: Gutachter in ${prov} vermerken das üblicherweise im Hypothekengutachten.`
            : `Ohne Hinweis in ${muni}: nicht in der 100-Jahre-Fläche, die tiefer liegende Flussbetten in ${prov} betrifft.`,
          hit
            ? `Tontti on merkitty kunnassa ${muni}: arvioijat alueella ${prov} kirjaavat tämän yleensä asuntolainan arvioraporttiin.`
            : `Ei huomautusta kunnassa ${muni}: ei 100 vuoden tulva-alueella, joka koskee alueen ${prov} matalia uomia.`
        ),
        guideHref: guideHref(lang, "/es/guias/inundacion-importante-100-anos", "/en/guides/major-flood-100-years"),
        guideLabel: tx(
          lang,
          "Leer artículo: inundación cada 100 años",
          "Read full 100-year flood guide",
          "Artikel lesen: Hochwasser alle 100 Jahre",
          "Lue artikkeli: tulva kerran 100 vuodessa"
        )
      };
    case "T10":
      return {
        shortExplain: tx(
          lang,
          "Avenida frecuente de alta probabilidad (~96 % de verlo en 30 años). Medio metro en la acera basta para inundar garajes.",
          "High-probability recurring water (~96% chance in 30 years); 0.5 m enters garage ramps.",
          "Häufiges Hochwasser mit hoher Wahrscheinlichkeit (ca. 96 % innerhalb von 30 Jahren). Ein halber Meter auf dem Gehweg reicht, um Garagen zu fluten.",
          "Usein toistuva tulva, jonka todennäköisyys on suuri (noin 96 % 30 vuoden aikana). Puoli metriä vettä jalkakäytävällä riittää tulvittamaan autotallit."
        ),
        cityCompare: tx(
          lang,
          hit
            ? `Aviso serio en ${muni}: la mayoría del casco urbano de ${prov} queda fuera de esta capa frecuente.`
            : `Limpio en ${muni}: fuera de los márgenes recurrentes cada 10 años de ${prov}.`,
          hit ? `Inside recurring 10-year water path in ${muni}.` : `Clear of 10-year path in ${muni}.`,
          hit
            ? `Deutlicher Hinweis in ${muni}: Der Großteil der Stadtgebiete in ${prov} liegt außerhalb dieser Fläche für häufiges Hochwasser.`
            : `Ohne Hinweis in ${muni}: außerhalb der Bereiche in ${prov}, die alle 10 Jahre überflutet werden.`,
          hit
            ? `Selvä huomautus kunnassa ${muni}: suurin osa alueen ${prov} kaupunkialueista on tämän yleisen tulvan ulkopuolella.`
            : `Ei huomautusta kunnassa ${muni}: kerran 10 vuodessa toistuvien tulva-alueiden ulkopuolella alueella ${prov}.`
        ),
        guideHref: guideHref(lang, "/es/guias/inundacion-frecuente-10-anos", "/en/guides/frequent-flood-10-years"),
        guideLabel: tx(
          lang,
          "Leer artículo: inundación cada 10 años",
          "Read full 10-year flood guide",
          "Artikel lesen: Hochwasser alle 10 Jahre",
          "Lue artikkeli: tulva kerran 10 vuodessa"
        )
      };
    default:
      return {
        shortExplain: tx(
          lang,
          "Corriente principal con mucha velocidad y empuje de agua. Es la capa con mayores límites legales para ampliar o hacer sótanos.",
          "High-velocity main current channel with the strictest municipal building rules.",
          "Hauptströmung mit hoher Geschwindigkeit und starkem Wasserdruck. Für diese Zone gelten die strengsten rechtlichen Grenzen für Erweiterungen und Keller.",
          "Pääasiallinen virtaus, jossa vesi liikkuu nopeasti ja voimakkaasti. Tällä vyöhykkeellä on tiukimmat lailliset rajoitukset laajennuksille ja kellareille."
        ),
        cityCompare: tx(
          lang,
          hit
            ? `Dentro del paso rápido en ${muni}: consulta urbanismo municipal antes de dar señal.`
            : `Limpio en ${muni}: lejos del canal de corriente rápida de los ríos o barrancos de ${prov}.`,
          hit ? `Inside fast flow channel in ${muni}.` : `Clear of fast flow channel in ${muni}.`,
          hit
            ? `In ${muni} innerhalb der Abflusszone mit schneller Strömung: Fragen Sie vor einer Anzahlung beim städtischen Bauamt nach.`
            : `Ohne Hinweis in ${muni}: weit entfernt vom schnellen Strömungskanal der Flüsse oder Schluchten in ${prov}.`,
          hit
            ? `Nopean virtauksen vyöhykkeen sisällä kunnassa ${muni}: kysy kunnan kaavoituksesta ennen varausmaksun maksamista.`
            : `Ei huomautusta kunnassa ${muni}: kaukana alueen ${prov} jokien tai rotkojen nopean virtauksen uomasta.`
        ),
        guideHref: guideHref(lang, "/es/guias/paso-rapido-del-agua-flujo-preferente", "/en/guides/fast-water-flow-preferential-zone"),
        guideLabel: tx(
          lang,
          "Leer artículo: paso rápido del agua",
          "Read fast flow zone guide",
          "Artikel lesen: Abflusszone mit schneller Strömung",
          "Lue artikkeli: nopean virtauksen vyöhyke"
        )
      };
  }
}

export function getSubsoilAirDetail(
  kind: "radon" | "seismicity" | "air",
  property: PropertyPayload,
  lang: Lang
): { shortExplain: string; cityCompare: string; visitTip: string; guideHref: string; guideLabel: string } {
  const muni =
    property.municipality ||
    cleanProvinceName(property.province) ||
    tx(lang, "tu municipio", "your city", "Ihre Gemeinde", "kuntasi");
  const prov =
    cleanProvinceName(property.province) || tx(lang, "tu provincia", "your province", "Ihre Provinz", "provinssisi");
  const b = property.benchmarks;

  if (kind === "radon") {
    const z = property.radon.zone;
    const provTot = b?.provinceRadonTotal ?? 0;
    const provZ2 = b?.provinceRadonZone2 ?? 0;
    return {
      shortExplain: tx(
        lang,
        "Gas natural procedente de rocas del subsuelo. Se diluye rápido en pisos altos, pero conviene vigilar ventilación en bajos y sótanos.",
        "Natural underground rock gas; minimal in upper apartments, relevant in unventilated basements.",
        "Natürliches Gas aus dem Gestein im Untergrund. In oberen Stockwerken verdünnt es sich schnell, in Erdgeschossen und Kellern sollte man die Lüftung im Blick behalten.",
        "Kallioperästä peräisin oleva luonnonkaasu. Se laimenee nopeasti ylemmissä kerroksissa, mutta pohjakerroksissa ja kellareissa ilmanvaihtoa kannattaa seurata."
      ),
      cityCompare: tx(
        lang,
        z === 0 ? `${muni} no figura en la lista de radón del Código Técnico. En ${prov} figuran ${provTot} municipios (${provZ2} en zona II) frente a 4.049 en España.` : `${muni} figura en la zona ${z === 2 ? "II" : "I"} de la lista de radón. En ${prov} figuran ${provTot} municipios (${provZ2} en zona II) frente a 4.049 en España.`,
        z === 0 ? `${muni} is not on the Building Code radon list; ${prov} has ${provTot} listed municipalities.` : `${muni} is on Zone ${z === 2 ? "II" : "I"} of the radon list; ${prov} has ${provTot} listed municipalities.`,
        z === 0 ? `${muni} steht nicht auf der Radon-Liste des Código Técnico. In ${prov} stehen ${provTot} Gemeinden darauf (${provZ2} in Zone II), in ganz Spanien 4.049.` : `${muni} steht in Zone ${z === 2 ? "II" : "I"} der Radon-Liste. In ${prov} stehen ${provTot} Gemeinden darauf (${provZ2} in Zone II), in ganz Spanien 4.049.`,
        z === 0 ? `${muni} ei ole Código Técnico -määräyksen radonluettelossa. Alueella ${prov} luettelossa on ${provTot} kuntaa (${provZ2} vyöhykkeellä II), koko Espanjassa 4 049.` : `${muni} kuuluu radonluettelon vyöhykkeeseen ${z === 2 ? "II" : "I"}. Alueella ${prov} luettelossa on ${provTot} kuntaa (${provZ2} vyöhykkeellä II), koko Espanjassa 4 049.`
      ),
      visitTip: tx(
        lang,
        "Si compras planta baja o chalé, pregunta si existe cámara de aire ventilada bajo el suelo.",
        "For ground floors or villas, ask whether a ventilated sub-floor crawl space exists.",
        "Fragen Sie beim Kauf einer Erdgeschosswohnung oder eines Hauses, ob es unter dem Boden einen belüfteten Hohlraum gibt.",
        "Jos ostat pohjakerroksen asunnon tai talon, kysy, onko lattian alla tuuletettu ryömintätila."
      ),
      guideHref: guideHref(lang, "/es/guias/mapa-gas-radon-espana-viviendas", "/en/guides/buying-property-spain-checklist"),
      guideLabel: tx(
        lang,
        "Leer artículo completo: gas radón",
        "Read full radon guide",
        "Vollständigen Artikel lesen: Radongas",
        "Lue koko artikkeli: radonkaasu"
      )
    };
  }

  if (kind === "seismicity") {
    const g = property.seismicity.abG;
    const gStr = fmtDec(g, lang, 2);
    const pAvg = fmtDec(b?.provinceAvgSeismG ?? 0.05, lang, 2);
    const pMax = fmtDec(b?.provinceMaxSeismG ?? 0.07, lang, 2);
    const spAvg = fmtDec(b?.spainAvgSeismG ?? 0.07, lang, 2);
    return {
      shortExplain: tx(
        lang,
        "Empuje lateral probable en un terremoto expresado en fracción de la gravedad (g). La norma sismorresistente se aplica desde 0,04 g; por debajo de 0,08 g exime a muchos edificios de viviendas corrientes y desde 0,08 g se aplica siempre.",
        "Expected sideways ground force in fraction of gravity (g). The seismic code applies from 0.04 g; below 0.08 g it exempts many ordinary residential buildings, and from 0.08 g it always applies.",
        "Wahrscheinliche seitliche Bodenbeschleunigung bei einem Erdbeben, als Bruchteil der Erdbeschleunigung (g). Die Erdbebennorm gilt ab 0,04 g; unter 0,08 g nimmt sie viele normale Wohngebäude aus, ab 0,08 g gilt sie immer.",
        "Todennäköinen sivuttainen maavoima maanjäristyksessä ilmaistuna osana putoamiskiihtyvyyttä (g). Maanjäristysnormia sovelletaan 0,04 g:stä alkaen; alle 0,08 g se vapauttaa monet tavalliset asuinrakennukset ja 0,08 g:stä alkaen sitä sovelletaan aina."
      ),
      cityCompare: tx(
        lang,
        `${muni} marca ${gStr} g frente a ${pAvg} g de media en ${prov} (máx. ${pMax} g) y ${spAvg} g de media sísmica en España.`,
        `${muni}: ${gStr} g vs ${prov} avg ${pAvg} g (Spain seismic avg ${spAvg} g).`,
        `${muni} liegt bei ${gStr} g, der Durchschnitt in ${prov} bei ${pAvg} g (max. ${pMax} g) und der Erdbebendurchschnitt in Spanien bei ${spAvg} g.`,
        `${muni}: ${gStr} g, kun keskiarvo alueella ${prov} on ${pAvg} g (enintään ${pMax} g) ja Espanjan maanjäristyskeskiarvo ${spAvg} g.`
      ),
      visitTip: tx(
        lang,
        "Si supera 0,08 g, fíjate si el año del edificio es posterior a 2002 (norma moderna) o pide la ITE en fincas antiguas.",
        "Above 0.08 g, check if built after 2002 or review the building inspection report.",
        "Liegt der Wert über 0,08 g, prüfen Sie, ob das Gebäude nach 2002 gebaut wurde (moderne Norm), oder verlangen Sie bei älteren Häusern die ITE (technische Gebäudeinspektion).",
        "Jos arvo ylittää 0,08 g, tarkista, onko rakennus valmistunut vuoden 2002 jälkeen (nykyaikainen normi), tai pyydä vanhoissa taloissa ITE-tarkastusraportti (rakennuksen kuntotarkastus)."
      ),
      guideHref: guideHref(lang, "/es/guias/riesgo-sismico-terreno-viviendas-espana", "/en/guides/seismic-risk-ground-spain-homes"),
      guideLabel: tx(
        lang,
        "Leer artículo completo: riesgo sísmico",
        "Read full seismic guide",
        "Vollständigen Artikel lesen: Erdbebengefährdung",
        "Lue koko artikkeli: maanjäristysvaara"
      )
    };
  }

  const aqi = property.solarAndClimate.airQualityAqi;
  const cityAqi = b?.cityAvgAqi ?? 35;
  return {
    shortExplain: tx(
      lang,
      "Índice europeo en directo (partículas PM2,5 y dióxido de nitrógeno). Al revés que una nota escolar: 0 es aire puro y más de 60 es aire cargado.",
      "Live European index (PM2.5 and NO2). Lower is cleaner: 0 is pure air, >60 is polluted.",
      "Europäischer Index in Echtzeit (Feinstaub PM2,5 und Stickstoffdioxid). Anders als bei Schulnoten ist 0 reine Luft, und über 60 ist die Luft belastet.",
      "Euroopan ilmanlaatuindeksi reaaliajassa (pienhiukkaset PM2,5 ja typpidioksidi). Toisin kuin koulun arvosanoissa, 0 on puhdasta ilmaa ja yli 60 on saastunutta."
    ),
    cityCompare: aqi
      ? tx(
          lang,
          `Hoy en ${muni}: ${aqi}/100 frente a la media habitual en ciudad española (~${cityAqi}/100).`,
          `Today in ${muni}: ${aqi}/100 vs typical Spanish city average (~${cityAqi}/100).`,
          `Heute in ${muni}: ${aqi}/100 gegenüber dem üblichen Wert spanischer Städte (ca. ${cityAqi}/100).`,
          `Tänään kunnassa ${muni}: ${aqi}/100, kun Espanjan kaupunkien tavanomainen taso on noin ${cityAqi}/100.`
        )
      : tx(
          lang,
          `Media habitual en ciudad española: ~${cityAqi}/100.`,
          `Typical Spanish city average: ~${cityAqi}/100.`,
          `Üblicher Wert spanischer Städte: ca. ${cityAqi}/100.`,
          `Espanjan kaupunkien tavanomainen taso: noin ${cityAqi}/100.`
        ),
    visitTip: tx(
      lang,
      "Si da a avenida transitada, prioriza piso pasante con ventanas a patio de manzana para ventilar limpio.",
      "On busy avenues, check if bedrooms face an interior courtyard for cleaner cross-ventilation.",
      "Liegt die Wohnung an einer stark befahrenen Straße, bevorzugen Sie eine durchgehende Wohnung mit Fenstern zum Innenhof, um sauber zu lüften.",
      "Jos asunto on vilkkaan pääkadun varrella, valitse läpitalon asunto, jonka ikkunat avautuvat korttelin sisäpihalle, jotta ilma on puhdasta."
    ),
    guideHref: guideHref(lang, "/es/guias/calidad-del-aire-viviendas-indice-europeo", "/en/guides/air-quality-index-spain-homes"),
    guideLabel: tx(
      lang,
      "Leer artículo completo: calidad del aire",
      "Read full air quality guide",
      "Vollständigen Artikel lesen: Luftqualität",
      "Lue koko artikkeli: ilmanlaatu"
    )
  };
}

// Catastro da la dirección en mayúsculas: solo para mostrar, no para enlaces ni PDF.
const LOWER_WORDS = new Set(["de", "del", "la", "las", "los", "el", "y", "i", "d'", "en", "a"]);
export function titleCaseAddress(addr: string): string {
  if (!addr) return addr;
  return addr
    .split(/(\s+)/)
    .map((w, idx) => {
      // Solo se tocan las palabras escritas enteras en mayúsculas
      if (!/[A-ZÁÉÍÓÚÜÑÀÈÒÇ]{2,}/.test(w) || w !== w.toUpperCase()) return w;
      const low = w.toLowerCase();
      if (idx > 0 && LOWER_WORDS.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join("");
}
