import { jsPDF } from "jspdf";
import type { PropertyPayload } from "./types";
import { LOCALES, tx, type Lang } from "./i18n";
import {
  cleanProvinceName,
  computeMonthlyDaylightHours,
  facadeSunTiming,
  formatAlertSummaryItem,
  humanizeAirQuality,
  humanizeClimateZone,
  humanizeFloodPeriod,
  humanizeNoiseLevel,
  humanizeRadon,
  humanizeSeismic
} from "./humanize";

const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_DE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONTHS_FI = ["Tammi", "Helmi", "Maalis", "Huhti", "Touko", "Kesä", "Heinä", "Elo", "Syys", "Loka", "Marras", "Joulu"];

// Spanish facade side (as stored in the payload) to German / Finnish names.
const FACADE_DE: Record<string, string> = { Norte: "Nord", Noreste: "Nordost", Este: "Ost", Sureste: "Südost", Sur: "Süd", Suroeste: "Südwest", Oeste: "West", Noroeste: "Nordwest" };
const FACADE_FI: Record<string, string> = { Norte: "Pohjoinen", Noreste: "Koillinen", Este: "Itä", Sureste: "Kaakko", Sur: "Etelä", Suroeste: "Lounas", Oeste: "Länsi", Noroeste: "Luode" };

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number, lang: Lang) {
  doc.setDrawColor(220, 226, 236);
  doc.line(14, 280, 196, 280);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  const footLeft = tx(
    lang,
    "Casa x Truth (casaxtruth.eu) | Orientativo (datos públicos). No sustituye informe técnico, tasación ni nota simple.",
    "Casa x Truth (casaxtruth.eu) | Informative (public records). Not a survey, valuation or Land Registry extract.",
    "Casa x Truth (casaxtruth.eu) | Orientierend (amtliche Daten). Ersetzt weder Gutachten noch Grundbuchauszug.",
    "Casa x Truth (casaxtruth.eu) | Suuntaa antava (julkiset tiedot). Ei korvaa kuntotarkastusta, arviota eikä rekisteriotetta."
  );
  doc.text(footLeft, 14, 285);
  doc.text(`${tx(lang, "Página", "Page", "Seite", "Sivu")} ${pageNum} / ${totalPages}`, 196, 285, { align: "right" });
}

export function buildPropertyPdf(property: PropertyPayload, lang: Lang, mapCanvas?: HTMLCanvasElement | null): { doc: jsPDF; filename: string } {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  // Decimal comma for German and Finnish; Spanish and English keep their previous output.
  const dn = (n: number | string) => (lang === "de" || lang === "fi" ? String(n).replace(".", ",") : String(n));

  // ===================== PAGE 1: ARCHITECTURAL COVER, 3D MODEL & SCORECARD =====================
  doc.setFillColor(11, 18, 32); // Obsidian #0B1220
  doc.rect(0, 0, 210, 42, "F");
  doc.setFillColor(20, 70, 160); // Cobalt strip
  doc.rect(0, 40.5, 210, 1.5, "F");

  // Vector Architectural Prism Mark
  doc.setDrawColor(56, 189, 248);
  doc.setLineWidth(0.7);
  doc.rect(14, 10, 10, 10, "S");
  doc.line(19, 10, 19, 20);
  doc.line(14, 14, 19, 17);
  doc.line(24, 14, 19, 17);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("Casa x Truth", 28, 16.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(125, 211, 252);
  doc.text(tx(lang, "INFORME INFORMATIVO DE VIVIENDA", "INFORMATIVE PROPERTY SUMMARY", "INFORMATIVER IMMOBILIENBERICHT", "SUUNTAA ANTAVA ASUNTORAPORTTI"), 28, 22);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(255, 255, 255);
  const addrTrunc = property.address.length > 68 ? property.address.slice(0, 66) + "..." : property.address;
  doc.text(addrTrunc, 14, 31);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const cleanProv = cleanProvinceName(property.province);
  doc.text(
    `${property.municipality}${cleanProv && cleanProv.toLowerCase() !== property.municipality.toLowerCase() ? ` (${cleanProv})` : ""}  |  ${tx(lang, "Referencia catastral", "Cadastre ID", "Katasterreferenz", "Kiinteistötunnus")}: ${property.rc}  |  ${new Date().toISOString().slice(0, 10)}`,
    14,
    36.8
  );

  let y = 49;
  if (mapCanvas) {
    try {
      const imgData = mapCanvas.toDataURL("image/png");
      doc.setDrawColor(220, 226, 236);
      doc.setFillColor(237, 242, 247);
      doc.roundedRect(14, y, 182, 82, 2, 2, "FD");
      doc.addImage(imgData, "PNG", 15, y + 1, 180, 80);
      y += 89;
    } catch {
      y += 4;
    }
  }

  // 4 Architectural KPI Boxes (Zero acronyms, full clear labels + city/Spain comparisons)
  const spBuilt = property.benchmarks?.spainAvgBuiltYear ?? 1978;
  const decDiffMin = Math.round((property.building.sunSummary.dec21Hours - 9.2) * 60);
  const kpis = [
    {
      k: tx(lang, "AÑO DE CONSTRUCCIÓN", "YEAR BUILT", "BAUJAHR", "RAKENNUSVUOSI"),
      v: String(property.building.builtYear || "-"),
      sub: property.building.builtYear
        ? tx(
            lang,
            property.building.builtYear >= spBuilt
              ? `+${property.building.builtYear - spBuilt} años vs media (${spBuilt})`
              : `-${spBuilt - property.building.builtYear} años vs media (${spBuilt})`,
            `Vs Spain avg (${spBuilt})`,
            `${property.building.builtYear >= spBuilt ? "+" : "-"}${Math.abs(property.building.builtYear - spBuilt)} J. ggü. Schnitt (${spBuilt})`,
            `${property.building.builtYear >= spBuilt ? "+" : "-"}${Math.abs(property.building.builtYear - spBuilt)} v. vs. keskiarvo (${spBuilt})`
          )
        : tx(lang, "Uso residencial", "Residential", "Wohnnutzung", "Asuinkäyttö")
    },
    {
      k: tx(lang, "PLANTAS Y VIVIENDAS", "FLOORS & UNITS", "GESCHOSSE UND WOHNUNGEN", "KERROKSET JA ASUNNOT"),
      v: `${property.building.floorsAboveGround || "-"} ${tx(lang, "plantas", "floors", "Geschosse", "kerrosta")}`,
      sub: property.building.dwellings ? `${property.building.dwellings} ${tx(lang, "viviendas", "units", "Wohnungen", "asuntoa")} (${property.municipality || ""})` : tx(lang, "Sobre rasante", "Above ground", "Oberirdisch", "Maanpäällä")
    },
    {
      k: tx(lang, "SUPERFICIE PARCELA", "PLOT FOOTPRINT", "GRUNDFLÄCHE", "POHJAPINTA-ALA"),
      v: property.building.footprintM2 ? `${property.building.footprintM2.toLocaleString(LOCALES[lang])} m²` : "-",
      sub: property.building.builtAreaM2
        ? `${property.building.builtAreaM2.toLocaleString(LOCALES[lang])} ${tx(lang, "m² construidos · media ~350 m²", "m² built · avg ~350 m²", "m² Fläche · Schnitt ~350 m²", "m² rakennettu · ka. ~350 m²")}`
        : tx(lang, "Media parcela ~350 m²", "Urban avg ~350 m²", "Schnitt Grundstück ~350 m²", "Tontin keskiarvo ~350 m²")
    },
    {
      k: tx(lang, "LUZ NATURAL DIC / JUN", "DAYLIGHT DEC / JUN", "TAGESLICHT DEZ / JUN", "PÄIVÄNVALO JOULU / KESÄ"),
      v: `${dn(property.building.sunSummary.dec21Hours)}h / ${dn(property.building.sunSummary.jun21Hours)}h`,
      sub: tx(
        lang,
        Math.abs(decDiffMin) <= 2 ? "Igual que media España" : `${decDiffMin > 0 ? "+" : ""}${decDiffMin} min dic vs España`,
        Math.abs(decDiffMin) <= 2 ? "Matches Spain 9.2h avg" : `${decDiffMin > 0 ? "+" : ""}${decDiffMin}m Dec vs Spain`,
        Math.abs(decDiffMin) <= 2 ? "Wie Spanien-Schnitt" : `${decDiffMin > 0 ? "+" : ""}${decDiffMin} Min. Dez ggü. Spanien`,
        Math.abs(decDiffMin) <= 2 ? "Sama kuin Espanjan ka." : `${decDiffMin > 0 ? "+" : ""}${decDiffMin} min jouluk. vs. Espanja`
      )
    }
  ];

  const boxW = 43.25;
  kpis.forEach((kp, idx) => {
    const bx = 14 + idx * (boxW + 3);
    doc.setFillColor(246, 247, 249);
    doc.setDrawColor(220, 226, 236);
    doc.roundedRect(bx, y, boxW, 24, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    doc.text(kp.k, bx + 3, y + 6);
    doc.setFontSize(12);
    doc.setTextColor(14, 23, 38);
    doc.text(kp.v, bx + 3, y + 14.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(71, 85, 105);
    doc.text(doc.splitTextToSize(kp.sub, boxW - 5).slice(0, 1), bx + 3, y + 20.5);
  });

  y += 30;

  // Scorecard Table with explicit category + city comparison
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(14, 23, 38);
  doc.text(tx(lang, "Resumen visual de alertas e indicadores (comparado con tu ciudad)", "Visual Alerts & City Benchmark Scorecard", "Visuelle Hinweise und Kennwerte (im Vergleich zu Ihrer Stadt)", "Visuaaliset huomautukset ja tunnusluvut (verrattuna kaupunkiisi)"), 14, y);
  y += 4.5;

  property.alertsSummary.forEach((a) => {
    const rich = formatAlertSummaryItem(a.key, property, lang);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220, 226, 236);
    doc.roundedRect(14, y, 182, 15.5, 1.5, 1.5, "FD");

    const badgeColor: [number, number, number] =
      a.severity === "high"
        ? [185, 28, 28]
        : a.severity === "medium"
          ? [55, 48, 163]
          : a.severity === "unknown"
            ? [100, 116, 139]
            : [15, 118, 110];
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.roundedRect(17, y + 4.4, 22, 6.2, 1.5, 1.5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    const bTxt =
      a.severity === "high"
        ? tx(lang, "ALERTA", "FLAGGED", "HINWEIS", "HUOMAUTUS")
        : a.severity === "medium"
          ? tx(lang, "ATENCIÓN", "NOTICE", "BEACHTEN", "HUOMIOITAVA")
          : a.severity === "unknown"
            ? tx(lang, "SIN DATO", "NO DATA", "KEINE ANG.", "EI TIETOA")
            : tx(lang, "LIMPIO", "CLEAR", "OHNE HINWEIS", "EI HUOMIOITA");
    doc.text(bTxt, 28, y + 8.7, { align: "center" });

    doc.setTextColor(14, 23, 38);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.7);
    const text1Full = `${rich.category}: ${rich.headline}`;
    const split1 = doc.splitTextToSize(text1Full, 148);
    const line1 = split1.length > 1 ? split1[0].slice(0, Math.max(20, split1[0].length - 3)) + "..." : split1[0];
    doc.text(line1, 43, y + 6.4);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    const split2 = doc.splitTextToSize(rich.cityComparison, 148);
    const line2 = split2.length > 1 ? split2[0].slice(0, Math.max(20, split2[0].length - 3)) + "..." : split2[0];
    doc.text(line2, 43, y + 12.1);

    y += 17.5;
  });

  drawFooter(doc, 1, 3, lang);

  // ===================== PAGE 2: FOOTPRINT COMPASS, 12M DAYLIGHT & SOLAR YIELD CHARTS =====================
  doc.addPage();
  doc.setFillColor(11, 18, 32);
  doc.rect(0, 0, 210, 18, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(tx(lang, "2. Orientación solar, luz mensual y rendimiento térmico", "2. Facade Orientation, Monthly Daylight & Solar Output", "2. Sonnenausrichtung, Tageslicht pro Monat und Solarertrag", "2. Auringon suunta, päivänvalo kuukausittain ja aurinkotuotto"), 14, 11.5);

  let y2 = 28;
  // Vector Footprint Compass (Left column)
  doc.setFillColor(246, 247, 249);
  doc.setDrawColor(220, 226, 236);
  doc.roundedRect(14, y2, 62, 62, 2, 2, "FD");
  const cx = 45;
  const cy = y2 + 31;
  doc.setDrawColor(203, 213, 225);
  doc.circle(cx, cy, 24, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(20, 70, 160);
  doc.text(tx(lang, "N", "N", "N", "P"), cx, y2 + 9, { align: "center" });
  doc.setTextColor(15, 118, 110);
  doc.text(tx(lang, "S", "S", "S", "E"), cx, y2 + 57, { align: "center" });
  doc.setTextColor(71, 85, 105);
  doc.text(tx(lang, "E", "E", "O", "I"), cx + 25.5, cy + 1.5);
  doc.text(tx(lang, "O", "W", "W", "L"), cx - 27.5, cy + 1.5);

  const ring = property.building.footprintGeoJson?.features?.[0]?.geometry?.coordinates?.[0] || [];
  if (ring.length >= 4) {
    const cosLat = Math.cos((property.lat * Math.PI) / 180);
    const lons = ring.map((p) => p[0] * cosLat);
    const lats = ring.map((p) => p[1]);
    const minX = Math.min(...lons);
    const maxX = Math.max(...lons);
    const minY = Math.min(...lats);
    const maxY = Math.max(...lats);
    const span = Math.max(maxX - minX, maxY - minY, 1e-6);
    const scale = 32 / span;
    const pts = ring.map(([lo, la]) => [
      cx + (lo * cosLat - (minX + maxX) / 2) * scale,
      cy - (la - (minY + maxY) / 2) * scale
    ]);
    doc.setDrawColor(20, 70, 160);
    doc.setFillColor(219, 234, 254);
    doc.setLineWidth(0.7);
    const deltas: number[][] = [];
    for (let i = 1; i < pts.length; i++) {
      deltas.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
    }
    doc.lines(deltas, pts[0][0], pts[0][1], [1, 1], "FD", true);
  } else {
    doc.setFillColor(219, 234, 254);
    doc.setDrawColor(20, 70, 160);
    doc.rect(cx - 10, cy - 12, 20, 24, "FD");
  }

  // Facade orientation table (Right column)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(14, 23, 38);
  doc.text(tx(lang, "Fachadas principales y horario de sol", "Primary Facades & Sun Timing", "Hauptfassaden und Sonnenzeiten", "Pääjulkisivut ja auringonpaiste"), 82, y2 + 5);

  let fy = y2 + 12;
  if (property.building.facades.length > 0) {
    property.building.facades.slice(0, 4).forEach((f) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(20, 70, 160);
      doc.text(`${tx(lang, f.side as string, f.sideEn, FACADE_DE[f.side] ?? f.sideEn, FACADE_FI[f.side] ?? f.sideEn)} (${f.azimuthDeg}° · ${dn(f.lengthMeters)} m)`, 82, fy);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(facadeSunTiming(f.side, lang), 82, fy + 4.5);
      fy += 12.5;
    });
  } else {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(tx(lang, "Cálculo astronómico directo por coordenadas del edificio.", "Astronomical sunlight calculated from building coordinates.", "Berechnung des Sonnenstands anhand der Gebäudekoordinaten.", "Laskelma: auringon kulku rakennuksen koordinaateista."), 82, fy);
  }

  // 12-Month Daylight Chart (Vector Bar Chart)
  y2 = 104;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(14, 23, 38);
  doc.text(tx(lang, "Horas de luz natural mes a mes (del amanecer al atardecer)", "Month-by-Month Natural Daylight Hours", "Tageslichtstunden pro Monat (von Sonnenaufgang bis Sonnenuntergang)", "Päivänvalon tunnit kuukausittain (auringonnoususta laskuun)"), 14, y2);
  y2 += 6;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 226, 236);
  doc.roundedRect(14, y2, 182, 64, 2, 2, "FD");

  const daylightRows = computeMonthlyDaylightHours(property.lat);
  const spainDaylightRows = computeMonthlyDaylightHours(40.42);
  const chartBaseY = y2 + 48;
  daylightRows.forEach((d, idx) => {
    const xBar = 20 + idx * 14.3;
    const hBar = Math.max(4, ((d.daylightHours - 6) / 11) * 34);
    doc.setFillColor(idx === 11 || idx === 5 ? 20 : 148, idx === 11 || idx === 5 ? 70 : 163, idx === 11 || idx === 5 ? 160 : 184);
    doc.roundedRect(xBar, chartBaseY - hBar, 9.5, hBar, 1, 1, "F");
    const hSp = Math.max(4, ((spainDaylightRows[idx].daylightHours - 6) / 11) * 34);
    doc.setDrawColor(15, 118, 110);
    doc.setLineWidth(0.5);
    doc.line(xBar - 0.5, chartBaseY - hSp, xBar + 10, chartBaseY - hSp);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.setTextColor(14, 23, 38);
    doc.text(`${dn(d.daylightHours)}h`, xBar + 4.7, chartBaseY - hBar - 2, { align: "center" });
    doc.setTextColor(71, 85, 105);
    doc.text(tx(lang, MONTHS_ES, MONTHS_EN, MONTHS_DE, MONTHS_FI)[idx], xBar + 4.7, chartBaseY + 5.5, { align: "center" });
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(15, 118, 110);
  doc.text(
    tx(
      lang,
      `Línea verde: media de España (${spainDaylightRows[11].daylightHours} h dic / ${spainDaylightRows[5].daylightHours} h jun) frente a ${property.municipality || "tu ciudad"}.`,
      `Green tick: Spain average (${spainDaylightRows[11].daylightHours}h Dec / ${spainDaylightRows[5].daylightHours}h Jun) vs ${property.municipality || "city"}.`,
      `Grüne Linie: Spanien-Schnitt (${dn(spainDaylightRows[11].daylightHours)} h Dez / ${dn(spainDaylightRows[5].daylightHours)} h Jun) im Vergleich zu ${property.municipality || "Ihrer Stadt"}.`,
      `Vihreä viiva: Espanjan keskiarvo (${dn(spainDaylightRows[11].daylightHours)} h jouluk. / ${dn(spainDaylightRows[5].daylightHours)} h kesäk.) vs. ${property.municipality || "kaupunkisi"}.`
    ),
    18,
    y2 + 60.5
  );

  // 12-Month Solar Yield Vector Bar Chart
  y2 = 180;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(14, 23, 38);
  const climateHuman = humanizeClimateZone(property.solarAndClimate.cteWinterZone, property.solarAndClimate.cteSummerZone, lang);
  doc.text(tx(lang, "Potencial solar fotovoltaico y confort climático anual", "Monthly Solar Yield & Annual Thermal Climate", "Photovoltaik-Potenzial und Klimakomfort im Jahresverlauf", "Aurinkosähkön potentiaali ja ilmastomukavuus vuoden aikana"), 14, y2);
  y2 += 6;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 226, 236);
  doc.roundedRect(14, y2, 182, 68, 2, 2, "FD");

  const pvVals = property.solarAndClimate.monthlyKwhPerKwp?.length === 12
    ? property.solarAndClimate.monthlyKwhPerKwp
    : [98, 108, 134, 145, 162, 174, 186, 170, 144, 122, 101, 90];
  const pvMax = Math.max(...pvVals, 180);
  const pvBaseY = y2 + 48;

  pvVals.forEach((v, idx) => {
    const xBar = 20 + idx * 14.3;
    const hBar = Math.max(4, (v / pvMax) * 34);
    doc.setFillColor(15, 118, 110);
    doc.roundedRect(xBar, pvBaseY - hBar, 9.5, hBar, 1, 1, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(14, 23, 38);
    doc.text(String(v), xBar + 4.7, pvBaseY - hBar - 2, { align: "center" });
    doc.setTextColor(71, 85, 105);
    doc.text(tx(lang, MONTHS_ES, MONTHS_EN, MONTHS_DE, MONTHS_FI)[idx], xBar + 4.7, pvBaseY + 5.5, { align: "center" });
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  const spSolar = property.benchmarks?.spainSolarAvgKwh ?? 1520;
  const kwhKwp = property.solarAndClimate.annualKwhPerKwp;
  const solarDiffPct = kwhKwp ? Math.round(((kwhKwp - spSolar) / spSolar) * 100) : null;
  const kwhTxt = kwhKwp ? kwhKwp.toLocaleString(LOCALES[lang]) : "";
  const solarSigned = solarDiffPct !== null ? `${solarDiffPct >= 0 ? "+" : ""}${solarDiffPct}` : "";
  const solarAnnualTxt = kwhKwp
    ? tx(
        lang,
        `${kwhTxt} kWh/kW (${solarDiffPct !== null ? `${solarSigned}% vs España ${spSolar}` : ""})`,
        `${kwhTxt} kWh/kW (${solarDiffPct !== null ? `${solarSigned}% vs España ${spSolar}` : ""})`,
        `${kwhTxt} kWh/kW (${solarDiffPct !== null ? `${solarSigned} % ggü. Spanien ${spSolar}` : ""})`,
        `${kwhTxt} kWh/kW (${solarDiffPct !== null ? `${solarSigned} % vs. Espanja ${spSolar}` : ""})`
      )
    : "-";
  const climateLine = `${tx(lang, "Confort", "Comfort", "Klimakomfort", "Ilmastomukavuus")}: ${climateHuman}  |  ${tx(lang, "Solar", "Solar", "Solar", "Aurinko")}: ${solarAnnualTxt}`;
  doc.text(doc.splitTextToSize(climateLine, 174).slice(0, 1), 18, y2 + 62);

  drawFooter(doc, 2, 3, lang);

  // ===================== PAGE 3: WATER REACH, NOISE RULER, SUBSOIL & ACTION CHECKLIST =====================
  doc.addPage();
  doc.setFillColor(11, 18, 32);
  doc.rect(0, 0, 210, 18, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(tx(lang, "3. Agua, ruido, subsuelo y guía práctica antes de reservar", "3. Water Risk, Noise, Ground Conditions & Buyer Checklist", "3. Wasser, Lärm, Untergrund und praktische Hinweise vor der Reservierung", "3. Vesi, melu, maaperä ja käytännön vinkit ennen varausta"), 14, 11.5);

  let y3 = 25;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(14, 23, 38);
  const muni = property.municipality || cleanProvinceName(property.province) || tx(lang, "tu ciudad", "city", "Ihre Stadt", "kaupunkisi");
  const prov = cleanProvinceName(property.province) || tx(lang, "tu provincia", "province", "Ihre Provinz", "maakuntasi");
  doc.text(tx(lang, `Escenarios de agua frente a ${muni} (5 mapas oficiales)`, `Flood Scenarios vs ${muni}`, `Hochwasserszenarien für ${muni} (5 amtliche Karten)`, `Tulvaskenaariot: ${muni} (5 virallista karttaa)`), 14, y3);
  y3 += 4.5;

  const hitSet = new Set(property.flood.matches.map((m) => m.period));
  const floodRows = [
    { id: "ZFP", nameEs: "Paso rápido de corriente de agua", nameEn: "Fast water flow channel", nameDe: "Abflusszone mit schneller Strömung", nameFi: "Nopean virtauksen vyöhyke" },
    { id: "T10", nameEs: "Inundación frecuente (cada 10 años)", nameEn: "Frequent flood (10-yr cycle)", nameDe: "Häufiges Hochwasser (alle 10 Jahre)", nameFi: "Yleinen tulva (kerran 10 vuodessa)" },
    { id: "T100", nameEs: "Inundación importante (cada 100 años)", nameEn: "Major flood (100-yr cycle)", nameDe: "Großes Hochwasser (alle 100 Jahre)", nameFi: "Suuri tulva (kerran 100 vuodessa)" },
    { id: "T500", nameEs: "Inundación excepcional (cada 500 años)", nameEn: "Extreme flood (500-yr cycle)", nameDe: "Außergewöhnliches Hochwasser (alle 500 Jahre)", nameFi: "Poikkeuksellinen tulva (kerran 500 vuodessa)" },
    { id: "MarinaT500", nameEs: "Marea extrema costera (cada 500 años)", nameEn: "Coastal storm surge (500-yr)", nameDe: "Extreme Küstensturmflut (alle 500 Jahre)", nameFi: "Äärimmäinen rannikon myrskytulva (kerran 500 vuodessa)" }
  ];

  floodRows.forEach((fr) => {
    const isHit = hitSet.has(fr.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500");
    doc.setFillColor(isHit ? 254 : 246, isHit ? 242 : 247, isHit ? 242 : 249);
    doc.setDrawColor(isHit ? 185 : 220, isHit ? 28 : 226, isHit ? 28 : 236);
    doc.roundedRect(14, y3, 182, 8.8, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(isHit ? 185 : 15, isHit ? 28 : 118, isHit ? 28 : 110);
    doc.text(isHit ? tx(lang, "AFECTA", "FLAGGED", "IM GEBIET", "ALUEELLA") : tx(lang, "LIMPIO", "CLEAR", "OHNE HINWEIS", "EI HUOMIOITA"), 18, y3 + 5.8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(14, 23, 38);
    const matchInfo = property.flood.matches.find((m) => m.period === fr.id);
    const rawArea = matchInfo?.riverOrArea || "";
    const areaShort = rawArea.length > 30 ? rawArea.slice(0, 28) + "..." : rawArea;
    const suffix = areaShort ? ` (${areaShort})` : "";
    doc.text(`${tx(lang, fr.nameEs, fr.nameEn, fr.nameDe, fr.nameFi)}${suffix}`, 44, y3 + 5.8);
    y3 += 10.4;
  });

  // Noise Decibel Scale Ruler with city average marker
  y3 += 4;
  const noiseMeasured = property.noise.maxLnDb ?? property.noise.maxLdenDb;
  const noiseDesc = humanizeNoiseLevel(noiseMeasured, lang);
  const cityAvgNoise = property.benchmarks?.cityAvgNoiseDb ?? 58;
  const whoNoise = property.benchmarks?.whoNightNoiseDb ?? 45;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(14, 23, 38);
  const noiseHead = `${tx(lang, `Ruido exterior vs media avenidas ${muni} (${cityAvgNoise} dB)`, `Street noise vs ${muni} (${cityAvgNoise} dB)`, `Außenlärm vs. Durchschnitt Hauptstraßen, ${muni} (${cityAvgNoise} dB)`, `Ulkomelu vs. pääkatujen keskiarvo, ${muni} (${cityAvgNoise} dB)`)}: ${noiseDesc.label}`;
  doc.text(doc.splitTextToSize(noiseHead, 182).slice(0, 1), 14, y3);
  y3 += 4.5;

  const segColors: [number, number, number][] = [
    [15, 118, 110],
    [2, 132, 199],
    [20, 70, 160],
    [55, 48, 163],
    [185, 28, 28]
  ];
  segColors.forEach((c, idx) => {
    doc.setFillColor(c[0], c[1], c[2]);
    doc.rect(14 + idx * 36.4, y3, 36.4, 5, "F");
  });
  const pinDb = Math.max(30, Math.min(80, noiseMeasured || 42));
  const pinX = 14 + ((pinDb - 30) / 50) * 182;
  const cityX = 14 + ((cityAvgNoise - 30) / 50) * 182;
  doc.setDrawColor(11, 18, 32);
  doc.setLineWidth(0.6);
  doc.line(cityX, y3 - 1.5, cityX, y3 + 6.5);
  doc.setFillColor(11, 18, 32);
  doc.circle(pinX, y3 + 2.5, 2.8, "F");

  y3 += 9.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.9);
  doc.setTextColor(71, 85, 105);
  const scaleLegend = tx(
    lang,
    `35 dB Silencio | ${whoNoise} dB Ideal noche (OMS) | ${cityAvgNoise} dB Media avenidas ${muni} (línea vertical) | 70+ dB Muy ruidoso`,
    `35 dB Quiet | ${whoNoise} dB WHO night | ${cityAvgNoise} dB ${muni} avenue avg (tick) | 70+ dB Loud`,
    `35 dB Ruhig | ${whoNoise} dB WHO nachts | ${cityAvgNoise} dB Schnitt Hauptstraßen ${muni} (Strich) | 70+ dB Sehr laut`,
    `35 dB Hiljaista | ${whoNoise} dB WHO yöllä | ${cityAvgNoise} dB pääkatujen ka. ${muni} (viiva) | 70+ dB Erittäin kovaa`
  );
  doc.text(doc.splitTextToSize(scaleLegend, 182).slice(0, 1), 14, y3);
  const noiseDiff = noiseMeasured ? cityAvgNoise - noiseMeasured : cityAvgNoise - 42;
  const noiseCompareLine = tx(
    lang,
    `${noiseDesc.analogy}. (${noiseDiff >= 0 ? `${noiseDiff} dB más tranquila` : `${Math.abs(noiseDiff)} dB más ruidosa`} que la media urbana de ${muni}).`,
    `${noiseDesc.analogy}. (${noiseDiff >= 0 ? `${noiseDiff} dB calmer` : `${Math.abs(noiseDiff)} dB louder`} than ${muni} avenue average).`,
    `${noiseDesc.analogy}. (${noiseDiff >= 0 ? `${noiseDiff} dB ruhiger` : `${Math.abs(noiseDiff)} dB lauter`} als der städtische Durchschnitt in ${muni}).`,
    `${noiseDesc.analogy}. (${noiseDiff >= 0 ? `${noiseDiff} dB hiljaisempi` : `${Math.abs(noiseDiff)} dB äänekkäämpi`} kuin kaupungin keskiarvo, ${muni}).`
  );
  doc.text(doc.splitTextToSize(noiseCompareLine, 182).slice(0, 1), 14, y3 + 4.5);

  // Radon, Seismicity & Air Quality 3-column benchmark cards
  y3 += 10.5;
  const rHuman = humanizeRadon(property.radon.zone, lang);
  const sHuman = humanizeSeismic(property.seismicity.abG, lang);
  const aHuman = humanizeAirQuality(property.solarAndClimate.airQualityAqi, lang);
  const pAvgSeism = (property.benchmarks?.provinceAvgSeismG ?? 0.05).toFixed(2).replace(".", ",");
  const cityAqi = property.benchmarks?.cityAvgAqi ?? 35;

  const colW = 58.6;
  const gap = 3;
  [
    {
      k: tx(lang, "POTENCIAL RADÓN (NO MEDIDO)", "RADON POTENTIAL (UNMEASURED)", "RADONPOTENZIAL (NICHT GEMESSEN)", "RADONPOTENTIAALI (EI MITATTU)"),
      v: rHuman.title,
      cmp: tx(
        lang,
        `${prov}: ${property.benchmarks?.provinceRadonTotal ?? 0} municipios con aviso`,
        `${prov}: ${property.benchmarks?.provinceRadonTotal ?? 0} zones`,
        `${prov}: ${property.benchmarks?.provinceRadonTotal ?? 0} Gemeinden mit Hinweis`,
        `${prov}: ${property.benchmarks?.provinceRadonTotal ?? 0} kuntaa, joissa huomautus`
      )
    },
    {
      k: tx(lang, "RIESGO SÍSMICO", "SEISMIC RISK", "ERDBEBENGEFÄHRDUNG", "MAANJÄRISTYSVAARA"),
      v: sHuman.label,
      cmp: tx(
        lang,
        `Media ${prov}: ${pAvgSeism} g | España: 0,07 g`,
        `${prov} avg ${pAvgSeism} g | Spain 0.07 g`,
        `Schnitt ${prov}: ${pAvgSeism} g | Spanien: 0,07 g`,
        `Keskiarvo ${prov}: ${pAvgSeism} g | Espanja: 0,07 g`
      )
    },
    {
      k: tx(lang, "CALIDAD DEL AIRE", "AIR QUALITY", "LUFTQUALITÄT", "ILMANLAATU"),
      v: property.solarAndClimate.airQualityAqi ? `${property.solarAndClimate.airQualityAqi}/100 · ${aHuman.label}` : aHuman.label,
      cmp: tx(
        lang,
        `Media urbana España: ~${cityAqi}/100 (0 puro)`,
        `City avg ~${cityAqi}/100 (0 cleanest)`,
        `Städtischer Schnitt Spanien: ~${cityAqi}/100 (0 = am saubersten)`,
        `Kaupunkien ka. Espanjassa: ~${cityAqi}/100 (0 = puhtain)`
      )
    }
  ].forEach((card, idx) => {
    const cx3 = 14 + idx * (colW + gap);
    doc.setFillColor(246, 247, 249);
    doc.setDrawColor(220, 226, 236);
    doc.roundedRect(cx3, y3, colW, 29, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(20, 70, 160);
    doc.text(card.k, cx3 + 3, y3 + 5.8);
    doc.setTextColor(14, 23, 38);
    doc.setFontSize(8.4);
    doc.text(doc.splitTextToSize(card.v, colW - 6).slice(0, 2), cx3 + 3, y3 + 11.4);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    doc.text(doc.splitTextToSize(card.cmp, colW - 6).slice(0, 2), cx3 + 3, y3 + 20.8);
  });

  // Tailored Buyer Action Checklist (dynamic height to prevent bottom overflow)
  y3 += 33.5;
  const tips: string[] = [];
  if (property.flood.hasAlert) {
    tips.push(
      tx(
        lang,
        "* Parcela en zona de agua: pide las últimas actas de la comunidad para ver derramas de bombas o impermeabilización en garaje y consulta prima de seguro de hogar.",
        "* Flood zone overlap: ask HOA minutes about basement waterproofing and verify home insurance coverage.",
        "* Das Grundstück liegt im Überschwemmungsgebiet: Fragen Sie nach den letzten Protokollen der Eigentümergemeinschaft (Umlagen für Pumpen oder Abdichtung der Tiefgarage) und erkundigen Sie sich nach der Prämie der Wohnungsversicherung.",
        "* Tontti on tulva-alueella: pyydä omistajayhteisön (comunidad) viimeisimmät kokouspöytäkirjat pumppujen tai autohallin vedeneristyksen erillismaksujen (derrama) varalta ja tarkista kotivakuutuksen hinta."
      )
    );
  } else {
    tips.push(
      tx(
        lang,
        "* Agua e historial: revisa también la foto aérea de 1956 en Casa x Truth por si existían acequias o escorrentías locales menores.",
        "* Flood & history: still review the 1956 aerial photo for minor local drainage paths.",
        "* Wasser und Vorgeschichte: Sehen Sie sich auch das Luftbild von 1956 auf Casa x Truth an, falls es dort Bewässerungsgräben (acequias) oder kleinere lokale Abflussrinnen gab.",
        "* Vesi ja historia: katso myös Casa x Truthin ilmakuva vuodelta 1956, jos alueella oli kastelukanavia (acequia) tai pieniä paikallisia valumareittejä."
      )
    );
  }
  if ((noiseMeasured || 0) >= 58) {
    tips.push(
      tx(
        lang,
        `* Ruido exterior (${noiseMeasured} dB): revisa el cierre real de las ventanas de dormitorios y visita el edificio entre semana a última hora de la tarde.`,
        `* Exterior noise (${noiseMeasured} dB): test bedroom window soundproofing in person at rush hour.`,
        `* Außenlärm (${noiseMeasured} dB): Prüfen Sie, wie gut die Schlafzimmerfenster tatsächlich schließen, und besichtigen Sie das Gebäude werktags am späten Nachmittag.`,
        `* Ulkomelu (${noiseMeasured} dB): tarkista makuuhuoneen ikkunoiden todellinen tiiviys ja käy katsomassa rakennus arkena iltapäivän lopussa.`
      )
    );
  }
  tips.push(
    tx(
      lang,
      "* Registro y comunidad: solicita Nota Simple actualizada en el Registro de la Propiedad y certificado de deudas con el administrador.",
      "* Title & HOA: request an updated official Nota Simple land registry extract and HOA clearance certificate.",
      "* Grundbuch und Eigentümergemeinschaft: Fordern Sie einen aktuellen Grundbuchauszug (Nota Simple, Registro de la Propiedad) und eine Bescheinigung der Hausverwaltung über offene Verbindlichkeiten an.",
      "* Rekisteri ja omistajayhteisö: pyydä ajantasainen Nota Simple (ote kiinteistörekisteristä, Registro de la Propiedad) ja isännöitsijältä todistus maksamattomista veloista."
    )
  );
  tips.push(
    tx(
      lang,
      "* Sol real en vivienda concreta: en pisos bajos comprueba la altura de los bloques de enfrente en la calle respecto a tu orientación.",
      "* Apartment-level light: on lower floors, check facing street building heights against your balcony facade.",
      "* Tatsächliche Sonne in der Wohnung: Prüfen Sie in unteren Geschossen die Höhe der gegenüberliegenden Gebäude im Verhältnis zu Ihrer Ausrichtung.",
      "* Todellinen auringonvalo asunnossa: tarkista alakerrassa vastapäisten rakennusten korkeus suhteessa asunnon ilmansuuntaan."
    )
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.1);
  const renderedTips = tips.slice(0, 4).map((tip) => doc.splitTextToSize(tip, 172) as string[]);
  const neededTipH = renderedTips.reduce((acc, lines) => acc + lines.length * 4.1 + 2.0, 0);
  const boxH = Math.min(276 - y3, Math.max(50, 16 + neededTipH));

  doc.setFillColor(235, 242, 254);
  doc.setDrawColor(20, 70, 160);
  doc.roundedRect(14, y3, 182, boxH, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.2);
  doc.setTextColor(20, 70, 160);
  doc.text(tx(lang, "Checklist práctico antes de firmar arras o reserva", "Practical Pre-Purchase Checklist", "Praktische Checkliste vor Anzahlungsvertrag (arras) oder Reservierung", "Käytännön tarkistuslista ennen varausmaksusopimusta (arras) tai varausta"), 19, y3 + 7.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.1);
  doc.setTextColor(14, 23, 38);
  let ty = y3 + 14.5;
  renderedTips.forEach((lines) => {
    if (ty + lines.length * 4.1 <= y3 + boxH - 2) {
      doc.text(lines, 19, ty);
      ty += lines.length * 4.1 + 2.0;
    }
  });

  drawFooter(doc, 3, 3, lang);
  return { doc, filename: `casaxtruth-${property.rc || tx(lang, "vivienda", "vivienda", "immobilie", "asunto")}.pdf` };
}

export function downloadPropertyPdf(property: PropertyPayload, lang: Lang, mapCanvas?: HTMLCanvasElement | null) {
  const { doc, filename } = buildPropertyPdf(property, lang, mapCanvas);
  doc.save(filename);
}
