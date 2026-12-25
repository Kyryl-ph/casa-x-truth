import React, { useMemo, useState } from "react";
import type { PropertyPayload } from "../types";
import { tx, LOCALES } from "../i18n";
import type { Lang } from "../i18n";
import {
  cleanProvinceName,
  computeMonthlyDaylightHours,
  fmtDec,
  getFloodTierHelp,
  getSubsoilAirDetail,
  humanizeAirQuality,
  humanizeFloodPeriod,
  humanizeNoiseLevel,
  humanizeRadon,
  humanizeSeismic
} from "../humanize";

type MonthRow = { month: number; nameEs: string; nameEn: string; shortEs: string; shortEn: string };
const MONTH_NAME_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONTH_SHORT_DE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONTH_NAME_FI = ["Tammikuu", "Helmikuu", "Maaliskuu", "Huhtikuu", "Toukokuu", "Kesäkuu", "Heinäkuu", "Elokuu", "Syyskuu", "Lokakuu", "Marraskuu", "Joulukuu"];
const MONTH_SHORT_FI = ["Tammi", "Helmi", "Maalis", "Huhti", "Touko", "Kesä", "Heinä", "Elo", "Syys", "Loka", "Marras", "Joulu"];
const monthName = (lang: Lang, r: MonthRow): string => tx(lang, r.nameEs, r.nameEn, MONTH_NAME_DE[r.month - 1], MONTH_NAME_FI[r.month - 1]);
const monthShort = (lang: Lang, r: MonthRow): string => tx(lang, r.shortEs, r.shortEn, MONTH_SHORT_DE[r.month - 1], MONTH_SHORT_FI[r.month - 1]);

interface DaylightAnnualChartProps {
  lat: number;
  provinceName?: string;
  provinceAvgLat?: number;
  municipalityName?: string;
  selectedMonth: number;
  onSelectMonth: (m: number) => void;
  lang: Lang;
}

export const DaylightAnnualChart: React.FC<DaylightAnnualChartProps> = ({
  lat,
  provinceName,
  provinceAvgLat,
  municipalityName,
  selectedMonth,
  onSelectMonth,
  lang
}) => {
  const rows = useMemo(() => computeMonthlyDaylightHours(lat), [lat]);
  const spainRows = useMemo(() => computeMonthlyDaylightHours(40.42), []);
  const provRows = useMemo(() => computeMonthlyDaylightHours(provinceAvgLat || lat), [provinceAvgLat, lat]);

  const active = rows[selectedMonth - 1] || rows[11];
  const spainActive = spainRows[selectedMonth - 1] || spainRows[11];
  const provActive = provRows[selectedMonth - 1] || provRows[11];
  const annualTotal = Math.round(rows.reduce((s, r) => s + r.daylightHours * 30.4, 0));
  const annualTotalFmt = new Intl.NumberFormat(LOCALES[lang], { useGrouping: true }).format(annualTotal);
  const cleanProv = cleanProvinceName(provinceName);

  const width = 600;
  const height = 175;
  const padX = 38;
  const padTop = 18;
  const padBottom = 28;
  const barW = (width - padX * 2) / 12;

  const spainLineY = height - padBottom - (Math.max(0.1, (spainActive.daylightHours - 6) / 11) * (height - padTop - padBottom));
  const isWinterLow = active.month === 11 || active.month === 12 || active.month === 1 || active.month === 2;
  const diffMinVsSpain = Math.round((active.daylightHours - spainActive.daylightHours) * 60);
  const diffLabel =
    Math.abs(diffMinVsSpain) <= 1
      ? tx(lang, "igual que la media de España", "same as Spain avg", "wie der Spanien-Durchschnitt", "sama kuin Espanjan keskiarvo")
      : tx(
          lang,
          `${diffMinVsSpain > 0 ? "+" : ""}${diffMinVsSpain} min frente a España`,
          `${diffMinVsSpain > 0 ? "+" : ""}${diffMinVsSpain} min vs Spain avg`,
          `${diffMinVsSpain > 0 ? "+" : ""}${diffMinVsSpain} Min. gegenüber Spanien`,
          `${diffMinVsSpain > 0 ? "+" : ""}${diffMinVsSpain} min verrattuna Espanjaan`
        );

  const inChartLine1 = tx(
    lang,
    `${active.nameEs}: ${fmtDec(active.daylightHours, lang, 1)} h de claridad (${diffLabel})`,
    `${active.nameEn}: ${active.daylightHours} h daylight (${diffLabel})`,
    `${monthName(lang, active)}: ${fmtDec(active.daylightHours, lang, 1)} Std. Tageslicht (${diffLabel})`,
    `${monthName(lang, active)}: ${fmtDec(active.daylightHours, lang, 1)} h päivänvaloa (${diffLabel})`
  );
  const inChartLine2 = isWinterLow
    ? tx(
        lang,
        `El sol sube solo ${fmtDec(active.middayElevationDeg, lang, 1)}° al mediodía: revisa sombras de edificios vecinos.`,
        `Midday sun stays at ${active.middayElevationDeg}°: check neighboring building shadows.`,
        `Die Mittagssonne steigt nur auf ${fmtDec(active.middayElevationDeg, lang, 1)}°: Verschattung durch Nachbargebäude prüfen.`,
        `Aurinko nousee keskipäivällä vain ${fmtDec(active.middayElevationDeg, lang, 1)}° korkeuteen: tarkista naapurirakennusten varjot.`
      )
    : tx(
        lang,
        `El sol alcanza ${fmtDec(active.middayElevationDeg, lang, 1)}° de altura máxima sobre el horizonte.`,
        `Midday sun reaches ${active.middayElevationDeg}° elevation above the horizon.`,
        `Die Sonne erreicht mittags eine maximale Höhe von ${fmtDec(active.middayElevationDeg, lang, 1)}° über dem Horizont.`,
        `Aurinko nousee korkeimmillaan ${fmtDec(active.middayElevationDeg, lang, 1)}° horisontin yläpuolelle.`
      );

  return (
    <div className="visual-panel" style={{ borderTop: "2px solid #0B1220" }}>
      <div className="visual-panel-head">
        <div>
          <div className="title-with-tag">
          <h3 style={{ margin: 0, fontSize: "1.3rem" }}>
            {tx(lang, "Horas de luz, mes a mes", "Daylight hours, month by month", "Tageslichtstunden, Monat für Monat", "Päivänvalon tunnit kuukausittain")}
          </h3>
          <span className="src-tag src-calculo">{tx(lang, "Cálculo astronómico", "Astronomical calculation", "Astronomische Berechnung", "Tähtitieteellinen laskelma")}</span>
          </div>
          <p className="hint">{tx(lang, "Pulsa un mes y la maqueta 3D se pone en ese mes", "Tap a month and the 3D model moves to it", "Tippen Sie auf einen Monat, dann springt das 3D-Modell zu diesem Monat", "Napauta kuukautta, niin 3D-malli siirtyy siihen kuukauteen")}</p>
        </div>
        <div className="telemetry-note">
          {monthName(lang, active)}: {fmtDec(active.daylightHours, lang, 1)} h ({fmtDec(active.middayElevationDeg, lang, 1)}°)
        </div>
      </div>

      <div style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", borderLeft: "3px solid #1446A0", borderRadius: 2, padding: "8px 12px", marginBottom: 10 }}>
        <div style={{ fontSize: "1rem", fontWeight: 700, color: "#0B1220" }}>{inChartLine1}</div>
        <div style={{ fontSize: "0.875rem", color: "#1446A0", marginTop: 2 }}>{inChartLine2}</div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img" aria-label={tx(lang, "Gráfica mensual de horas de luz comparada con España", "Monthly daylight chart", "Monatsdiagramm der Tageslichtstunden im Vergleich zu Spanien", "Kuukausikaavio päivänvalon tunneista verrattuna Espanjaan")}>
        {[8, 12, 16].map((hMark) => {
          const yPos = height - padBottom - ((hMark - 6) / 11) * (height - padTop - padBottom);
          return (
            <g key={hMark}>
              <line x1={padX} y1={yPos} x2={width - padX} y2={yPos} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={4} y={yPos + 4} fontSize="11" fill="#475569">{hMark}h</text>
            </g>
          );
        })}

        {/* Dashed reference line for selected month in Spain center (Madrid 40.4N) */}
        <line x1={padX} y1={spainLineY} x2={width - padX} y2={spainLineY} stroke="#0F766E" strokeWidth="1.5" strokeDasharray="5 3" />

        {rows.map((r, i) => {
          const isSel = r.month === selectedMonth;
          const x = padX + i * barW + 4;
          const bw = Math.max(16, barW - 8);
          const ratio = Math.max(0.1, (r.daylightHours - 6) / 11);
          const bh = ratio * (height - padTop - padBottom);
          const y = height - padBottom - bh;
          return (
            <g key={r.month} onClick={() => onSelectMonth(r.month)} style={{ cursor: "pointer" }}>
              <rect x={x} y={y} width={bw} height={bh} rx={1} fill={isSel ? "#1446A0" : "#CBD5E1"} />
              {isSel && (
                <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1446A0">
                  {fmtDec(r.daylightHours, lang, 1)} h
                </text>
              )}
              <text
                x={x + bw / 2}
                y={height - 8}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSel ? "700" : "500"}
                fill={isSel ? "#0B1220" : "#475569"}
              >
                {monthShort(lang, r)}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", alignItems: "center", fontSize: "0.875rem", color: "#475569", marginTop: 6 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#0B1220", fontWeight: 600 }}>
          <span style={{ width: 10, height: 10, background: "#1446A0", display: "inline-block" }} />
          {tx(
            lang,
            `Esta ubicación (${active.shortEs}): ${fmtDec(active.daylightHours, lang, 1)} h`,
            `Selected (${active.shortEn}): ${active.daylightHours} h`,
            `Dieser Standort (${monthShort(lang, active)}): ${fmtDec(active.daylightHours, lang, 1)} h`,
            `Tämä sijainti (${monthShort(lang, active)}): ${fmtDec(active.daylightHours, lang, 1)} h`
          )}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#0F766E", fontWeight: 600 }}>
          <span style={{ width: 14, borderTop: "2px dashed #0F766E", display: "inline-block" }} />
          {tx(
            lang,
            `Media España (${active.shortEs}): ${fmtDec(spainActive.daylightHours, lang, 1)} h`,
            `Spain avg (${active.shortEn}): ${spainActive.daylightHours} h`,
            `Spanien-Durchschnitt (${monthShort(lang, active)}): ${fmtDec(spainActive.daylightHours, lang, 1)} h`,
            `Espanjan keskiarvo (${monthShort(lang, active)}): ${fmtDec(spainActive.daylightHours, lang, 1)} h`
          )}
        </span>
      </div>

      {/* Clean comparison strip against zone/province & Spain (hide province when identical latitude) */}
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #E2E8F0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12, fontSize: "1rem" }}>
        <div>
          <div style={{ color: "#475569", fontSize: "0.875rem" }}>{municipalityName || tx(lang, "Tu ubicación", "Your address", "Ihre Adresse", "Osoitteesi")} ({monthName(lang, active)})</div>
          <div style={{ fontWeight: 700, color: "#1446A0" }}>{fmtDec(active.daylightHours, lang, 1)} h / {tx(lang, "día", "day", "Tag", "päivä")} · ~{annualTotalFmt} {tx(lang, "h/año", "h/yr", "h/Jahr", "h/vuosi")}</div>
        </div>
        {(Math.abs(provActive.daylightHours - active.daylightHours) >= 0.1 || Math.abs(provActive.middayElevationDeg - active.middayElevationDeg) >= 0.5) && (
          <div>
            <div style={{ color: "#475569", fontSize: "0.875rem" }}>{cleanProv ? tx(lang, `Media de ${cleanProv}`, `${cleanProv} average`, `Durchschnitt ${cleanProv}`, `Keskiarvo: ${cleanProv}`) : tx(lang, "Media de tu provincia", "Province average", "Durchschnitt Ihrer Provinz", "Provinssin keskiarvo")}</div>
            <div style={{ fontWeight: 600, color: "#0B1220" }}>{fmtDec(provActive.daylightHours, lang, 1)} h / {tx(lang, "día", "day", "Tag", "päivä")} · {fmtDec(provActive.middayElevationDeg, lang, 1)}°</div>
          </div>
        )}
        <div>
          <div style={{ color: "#475569", fontSize: "0.875rem" }}>{tx(lang, "Media de España (40,4° N)", "Spain average (40.4° N)", "Spanien-Durchschnitt (40,4° N)", "Espanjan keskiarvo (40,4° N)")}</div>
          <div style={{ fontWeight: 600, color: "#0F766E" }}>{fmtDec(spainActive.daylightHours, lang, 1)} h / {tx(lang, "día", "day", "Tag", "päivä")} · {fmtDec(spainActive.middayElevationDeg, lang, 1)}°</div>
        </div>
      </div>
      <p style={{ margin: "8px 0 0", fontSize: "1rem", color: "#475569" }}>
        {tx(
          lang,
          "Estas barras muestran las horas totales del cielo por latitud; en la maqueta 3D de arriba ves cuántas de esas horas te llegan de verdad sin que te tapen los edificios vecinos.",
          "Bars show total astronomical daylight by latitude; use the 3D simulator above to see how much direct sun clears surrounding buildings.",
          "Die Balken zeigen die gesamten astronomischen Tageslichtstunden je nach Breitengrad. Im 3D-Modell oben sehen Sie, wie viele dieser Stunden tatsächlich bei Ihnen ankommen, ohne von Nachbargebäuden verschattet zu werden.",
          "Palkit näyttävät taivaan kokonaisvalotunnit leveysasteen mukaan. Yllä olevasta 3D-mallista näet, kuinka monta näistä tunneista todella yltää luoksesi naapurirakennusten varjostamatta."
        )}
      </p>
    </div>
  );
};

interface SolarYieldChartProps {
  monthlyKwh?: number[];
  annualKwhPerKwp?: number;
  estimatedAnnualKwh?: number;
  recommendedKwp?: number;
  spainSolarAvgKwh?: number;
  climateZoneText: string;
  tempText?: string;
  selectedMonth?: number;
  onSelectMonth?: (m: number) => void;
  lang: Lang;
}

export const SolarYieldChart: React.FC<SolarYieldChartProps> = ({
  monthlyKwh,
  annualKwhPerKwp,
  estimatedAnnualKwh,
  recommendedKwp,
  spainSolarAvgKwh = 1520,
  climateZoneText,
  tempText,
  selectedMonth,
  onSelectMonth,
  lang
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const values = monthlyKwh && monthlyKwh.length === 12 ? monthlyKwh : [98, 108, 134, 145, 162, 174, 186, 170, 144, 122, 101, 90];
  const maxVal = Math.max(...values, 180);
  const labels = tx(
    lang,
    ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    MONTH_SHORT_DE,
    MONTH_SHORT_FI
  );

  const kwhPerKw = annualKwhPerKwp || 1450;
  const pctVsSpain = Math.round(((kwhPerKw - spainSolarAvgKwh) / spainSolarAvgKwh) * 100);
  const pctTextEs = pctVsSpain >= 0 ? `+${pctVsSpain} % sobre la media de España` : `${pctVsSpain} % respecto a la media de España`;

  const width = 560;
  const height = 165;
  const padX = 24;
  const padTop = 18;
  const padBottom = 26;
  const barW = (width - padX * 2) / 12;

  const annotationText = tx(
    lang,
    `${kwhPerKw.toLocaleString(LOCALES[lang])} kWh/año por kW (${pctTextEs}, media nacional ${spainSolarAvgKwh.toLocaleString(LOCALES[lang])})`,
    `${kwhPerKw.toLocaleString(LOCALES[lang])} kWh/kWp/yr (${pctVsSpain >= 0 ? `+${pctVsSpain}%` : `${pctVsSpain}%`} vs Spain avg)`,
    `${kwhPerKw.toLocaleString(LOCALES[lang])} kWh/Jahr je kW (${pctVsSpain >= 0 ? "+" : ""}${pctVsSpain} % gegenüber dem Spanien-Durchschnitt, Landesdurchschnitt ${spainSolarAvgKwh.toLocaleString(LOCALES[lang])})`,
    `${kwhPerKw.toLocaleString(LOCALES[lang])} kWh/vuosi per kW (${pctVsSpain >= 0 ? "+" : ""}${pctVsSpain} % verrattuna Espanjan keskiarvoon, valtakunnallinen keskiarvo ${spainSolarAvgKwh.toLocaleString(LOCALES[lang])})`
  );

  const maxIdx = values.indexOf(Math.max(...values));

  return (
    <div className="visual-panel">
      <div style={{ marginBottom: 6 }}><span className="src-tag src-calculo">{tx(lang, "Cálculo solar europeo (PVGIS)", "EU solar calculation (PVGIS)", "Europäische Solarberechnung (PVGIS)", "Euroopan aurinkolaskelma (PVGIS)")}</span></div>
      <div className="visual-panel-head">
        <h3 style={{ margin: 0, fontSize: "1.22rem" }}>
          {annualKwhPerKwp
            ? tx(
                lang,
                `Placas solares: ${annualKwhPerKwp.toLocaleString(LOCALES[lang])} kWh al año por kW instalado`,
                `Solar panels: ${annualKwhPerKwp.toLocaleString(LOCALES[lang])} kWh per year per kW installed`,
                `Solaranlage: ${annualKwhPerKwp.toLocaleString(LOCALES[lang])} kWh pro Jahr je installiertem kW`,
                `Aurinkopaneelit: ${annualKwhPerKwp.toLocaleString(LOCALES[lang])} kWh vuodessa asennettua kilowattia kohti`
              )
            : tx(lang, "Producción solar mensual estimada", "Monthly solar output profile", "Geschätzte monatliche Solarerzeugung", "Arvioitu kuukausittainen aurinkosähkön tuotanto")}
        </h3>
        <div className="telemetry-note">
          {hoverIdx !== null
            ? `${labels[hoverIdx]}: ${values[hoverIdx]} kWh`
            : estimatedAnnualKwh && recommendedKwp
              ? tx(
                  lang,
                  `Aprox. ${estimatedAnnualKwh.toLocaleString(LOCALES[lang])} kWh/año (tejado entero · ${fmtDec(recommendedKwp, lang, 1)} kW)`,
                  `Approx. ${estimatedAnnualKwh.toLocaleString(LOCALES[lang])} kWh/yr (full roof · ${recommendedKwp} kW)`,
                  `Ca. ${estimatedAnnualKwh.toLocaleString(LOCALES[lang])} kWh/Jahr (gesamtes Dach · ${fmtDec(recommendedKwp, lang, 1)} kW)`,
                  `Noin ${estimatedAnnualKwh.toLocaleString(LOCALES[lang])} kWh/vuosi (koko katto · ${fmtDec(recommendedKwp, lang, 1)} kW)`
                )
              : climateZoneText}
        </div>
      </div>

      <div style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", borderLeft: "3px solid #0F766E", borderRadius: 2, padding: "7px 11px", marginBottom: 8, fontSize: "0.875rem", fontWeight: 600, color: "#0F766E" }}>
        {annotationText}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img" aria-label={tx(lang, "Producción solar por meses", "Monthly solar generation", "Monatliche Solarerzeugung", "Kuukausittainen aurinkosähkön tuotanto")}>
        {values.map((v, i) => {
          const x = padX + i * barW + 4;
          const bw = Math.max(15, barW - 8);
          const bh = Math.max(12, (v / maxVal) * (height - padTop - padBottom));
          const y = height - padBottom - bh;
          const active = hoverIdx === i || selectedMonth === i + 1;
          const showLabel = active || i === maxIdx;
          return (
            <g
              key={i}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => onSelectMonth?.(i + 1)}
              style={{ cursor: "pointer" }}
            >
              <rect x={x} y={y} width={bw} height={bh} rx={1} fill={active ? "#1446A0" : "#0F766E"} opacity={active ? 1 : 0.85} />
              {showLabel && (
                <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="10.2" fill={active ? "#1446A0" : "#0F766E"} fontWeight="700">
                  {v}
                </text>
              )}
              <text x={x + bw / 2} y={height - 7} textAnchor="middle" fontSize="10.5" fontWeight={active ? "700" : "500"} fill={active ? "#0B1220" : "#475569"}>
                {labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
      <p style={{ margin: "8px 0 0", fontSize: "1rem", color: "#475569" }}>
        {tx(lang, `Clima habitual de la zona: ${climateZoneText}.`, `Local climate pattern: ${climateZoneText}.`, `Üblicher Klimatyp der Gegend: ${climateZoneText}.`, `Alueen tavallinen ilmasto: ${climateZoneText}.`)}
      </p>
      {tempText ? <p style={{ margin: "6px 0 0", fontSize: "1rem", color: "#475569" }}>{tempText}</p> : null}
    </div>
  );
};

interface FloodElevationDiagramProps {
  property: PropertyPayload;
  lang: Lang;
  onQuickToggleWater?: () => void;
  mapHref?: string;
  onOpenMap?: (path: string) => void;
}

const FLOOD_SCENARIOS: Record<
  string,
  {
    waterTopY: number;
    waterHeightLabelEs: string;
    waterHeightLabelEn: string;
    waterHeightLabelDe: string;
    waterHeightLabelFi: string;
    meaningEs: string;
    meaningEn: string;
    meaningDe: string;
    meaningFi: string;
    isFastFlow?: boolean;
    isCoastal?: boolean;
  }
> = {
  MarinaT500: {
    waterTopY: 146,
    waterHeightLabelEs: "Ejemplo: oleaje de ~0,8 m a pie de calle",
    waterHeightLabelEn: "Example: ~0.8 m coastal surge at street level",
    waterHeightLabelDe: "Beispiel: Wellengang von ca. 0,8 m auf Straßenniveau",
    waterHeightLabelFi: "Esimerkki: noin 0,8 m aallokko kadun tasolla",
    meaningEs: "Simula hasta dónde llegaría un temporal marítimo extraordinario cada 500 años entrando desde el mar hacia la planta baja.",
    meaningEn: "Shows extreme 500-year coastal storm surge pushing onto street level.",
    meaningDe: "Zeigt, wie weit eine außergewöhnliche Küstensturmflut (alle 500 Jahre) vom Meer her bis ins Erdgeschoss vordringen könnte.",
    meaningFi: "Näyttää, kuinka pitkälle poikkeuksellinen rannikon myrskytulva (kerran 500 vuodessa) voisi ulottua merestä pohjakerrokseen.",
    isCoastal: true
  },
  T500: {
    waterTopY: 118,
    waterHeightLabelEs: "Ejemplo: nivel de agua de ~2,0 m, por encima de una persona",
    waterHeightLabelEn: "Example: ~2.0 m of water, above standing height",
    waterHeightLabelDe: "Beispiel: ca. 2,0 m Wasserstand, über Körpergröße",
    waterHeightLabelFi: "Esimerkki: noin 2,0 m vesikerros, ihmisen pituutta korkeampi",
    meaningEs: "Crecida máxima extraordinaria cada 500 años (~6 % de probabilidad durante una hipoteca de 30 años): llena el garaje y puede rebasar 1,75 m en la acera.",
    meaningEn: "Rare 500-year extreme river surge (~6% chance in a 30-year mortgage) filling basement garages and exceeding 1.75 m street depth.",
    meaningDe: "Außergewöhnliches Höchsthochwasser alle 500 Jahre (rund 6 % Wahrscheinlichkeit während einer 30-jährigen Hypothek): füllt die Tiefgarage und kann auf dem Gehweg mehr als 1,75 m erreichen.",
    meaningFi: "Poikkeuksellinen huipputulva kerran 500 vuodessa (noin 6 %:n todennäköisyys 30 vuoden asuntolainan aikana): täyttää maanalaisen autohallin ja voi nousta jalkakäytävällä yli 1,75 metriin."
  },
  T100: {
    waterTopY: 138,
    waterHeightLabelEs: "Ejemplo: ~1,2 m, cubre garaje y media planta baja",
    waterHeightLabelEn: "Example: ~1.2 m, basement and half the ground floor",
    waterHeightLabelDe: "Beispiel: ca. 1,2 m, Garage und halbes Erdgeschoss unter Wasser",
    waterHeightLabelFi: "Esimerkki: noin 1,2 m, autohalli ja puoli pohjakerrosta veden alla",
    meaningEs: "Es la referencia que miran bancos, tasadores y seguros: en zona afectada anega sótanos y sube hasta la cintura en planta baja.",
    meaningEn: "Key benchmark for Spanish mortgages and insurers: fills basement and reaches waist depth on ground level.",
    meaningDe: "Das ist der Richtwert, den Banken, Gutachter und Versicherer heranziehen: In einem betroffenen Gebiet laufen Keller voll, im Erdgeschoss steht das Wasser bis zur Hüfte.",
    meaningFi: "Tämä on viitearvo, jota pankit, arvioitsijat ja vakuutusyhtiöt tarkastelevat: vaikutusalueella kellarit täyttyvät ja pohjakerroksessa vesi yltää vyötärölle."
  },
  T10: {
    waterTopY: 155,
    waterHeightLabelEs: "Ejemplo: ~0,5 m, entra por la rampa del garaje",
    waterHeightLabelEn: "Example: ~0.5 m, enters the garage ramp",
    waterHeightLabelDe: "Beispiel: ca. 0,5 m, Wasser dringt über die Garagenrampe ein",
    waterHeightLabelFi: "Esimerkki: noin 0,5 m, vesi tulee sisään autohallin rampista",
    meaningEs: "Lluvia o riada estadística cada 10 años: medio metro de agua en la calzada basta para inundar trasteros y garajes por la rampa.",
    meaningEn: "Recurring 10-year water depth of ~0.5 m spilling into underground parking ramps.",
    meaningDe: "Statistisches Hochwasser alle 10 Jahre: Ein halber Meter Wasser auf der Fahrbahn reicht, um Abstellräume und Garagen über die Rampe zu fluten.",
    meaningFi: "Tilastollinen tulva kerran 10 vuodessa: puoli metriä vettä ajoradalla riittää tulvimaan varastotilat ja autohallit rampin kautta."
  },
  ZFP: {
    waterTopY: 130,
    waterHeightLabelEs: "Ejemplo: ~1,5 m con corriente fuerte",
    waterHeightLabelEn: "Example: ~1.5 m with strong current",
    waterHeightLabelDe: "Beispiel: ca. 1,5 m mit starker Strömung",
    waterHeightLabelFi: "Esimerkki: noin 1,5 m voimakkaalla virtauksella",
    meaningEs: "La zona más seria: además de la altura (~1,5 m orientativos), el agua baja con velocidad capaz de arrastrar coches y dañar muros.",
    meaningEn: "Main high-velocity water channel capable of sweeping vehicles and damaging lower walls.",
    meaningDe: "Die ernsteste Zone: Neben der Höhe (ca. 1,5 m als Richtwert) strömt das Wasser so schnell, dass es Autos mitreißen und Mauern beschädigen kann.",
    meaningFi: "Vakavin vyöhyke: korkeuden (noin 1,5 m suuntaa antavasti) lisäksi vesi virtaa niin nopeasti, että se voi kuljettaa autoja mukanaan ja vaurioittaa muureja.",
    isFastFlow: true
  }
};

export const FloodElevationDiagram: React.FC<FloodElevationDiagramProps> = ({ property, lang, onQuickToggleWater, mapHref, onOpenMap }) => {
  const hitPeriods = new Set(property.flood.matches.map((m) => m.period));
  const hasAnyHit = property.flood.hasAlert;

  const tiers = [
    { id: "T10", labelEs: "Inundación frecuente", subEs: "cada 10 años", labelEn: "Frequent flood", subEn: "10-year cycle", shortEs: "10 años", shortEn: "10-year", labelDe: "Häufiges Hochwasser", subDe: "alle 10 Jahre", shortDe: "10 Jahre", labelFi: "Yleinen tulva", subFi: "kerran 10 vuodessa", shortFi: "10 v" },
    { id: "T100", labelEs: "Inundación importante", subEs: "cada 100 años", labelEn: "Major flood", subEn: "100-year cycle", shortEs: "100 años", shortEn: "100-year", labelDe: "Großes Hochwasser", subDe: "alle 100 Jahre", shortDe: "100 Jahre", labelFi: "Suuri tulva", subFi: "kerran 100 vuodessa", shortFi: "100 v" },
    { id: "T500", labelEs: "Inundación excepcional", subEs: "cada 500 años", labelEn: "Exceptional flood", subEn: "500-year cycle", shortEs: "500 años", shortEn: "500-year", labelDe: "Außergewöhnliches Hochwasser", subDe: "alle 500 Jahre", shortDe: "500 Jahre", labelFi: "Poikkeuksellinen tulva", subFi: "kerran 500 vuodessa", shortFi: "500 v" },
    { id: "ZFP", labelEs: "Paso rápido del agua", subEs: "corriente fuerte", labelEn: "Fast water flow", subEn: "main channel", shortEs: "paso rápido", shortEn: "fast flow", labelDe: "Abflusszone mit schneller Strömung", subDe: "starke Strömung", shortDe: "schnelle Strömung", labelFi: "Nopean virtauksen vyöhyke", subFi: "voimakas virtaus", shortFi: "nopea virtaus" },
    { id: "MarinaT500", labelEs: "Marea extrema costera", subEs: "cada 500 años", labelEn: "Extreme coastal surge", subEn: "500-year cycle", shortEs: "costa", shortEn: "coast", labelDe: "Extreme Küstensturmflut", subDe: "alle 500 Jahre", shortDe: "Küste", labelFi: "Äärimmäinen rannikon myrskytulva", subFi: "kerran 500 vuodessa", shortFi: "rannikko" }
  ];
  type Tier = (typeof tiers)[number];
  const tierLabel = (t: Tier) => tx(lang, t.labelEs, t.labelEn, t.labelDe, t.labelFi);
  const tierSub = (t: Tier) => tx(lang, t.subEs, t.subEn, t.subDe, t.subFi);
  const tierShort = (t: Tier) => tx(lang, t.shortEs, t.shortEn, t.shortDe, t.shortFi);
  // German keeps its capitals (nouns); the other languages lowercase mid-sentence.
  const lc = (s: string) => tx(lang, s.toLowerCase(), s.toLowerCase(), s, s.toLowerCase());
  // Con aviso bloqueado no sabemos qué zona es: se enseña la lista completa.
  const showAllTiers = Boolean(property.locked && hasAnyHit && property.flood.matches.length === 0);
  const cleanTiers = tiers.filter((t) => !hitPeriods.has(t.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500"));
  // Probabilidad de al menos una crecida en 30 años: 1 menos (1 menos 1/T) elevado a 30 (96, 26 y 6 de cada 100)
  const mortgageT = hitPeriods.has("T10") ? 10 : hitPeriods.has("T100") ? 100 : hitPeriods.has("T500") || hitPeriods.has("MarinaT500") ? 500 : null;
  const mortgagePct = mortgageT ? Math.round((1 - Math.pow(1 - 1 / mortgageT, 30)) * 100) : 0;

  // El dibujo arranca sin agua; solo hay agua si el usuario pide verla. El aviso oficial no depende del dibujo.
  const initialTier: string | null = null;
  const hitLabel = tiers.filter((t) => hitPeriods.has(t.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500")).map((t) => lc(tierLabel(t))).join(", ") || tx(lang, "zona inundable", "flood zone", "Überschwemmungsgebiet", "tulva-alue");
  const [previewTier, setPreviewTier] = useState<string | null>(initialTier);
  const [animKey, setAnimKey] = useState(1);
  const [openTierInfo, setOpenTierInfo] = useState<string | null>(null);

  const showWater = previewTier !== null;
  const sc = FLOOD_SCENARIOS[previewTier || "T100"] || FLOOD_SCENARIOS.T100;
  const activeTierMeta = tiers.find((t) => t.id === previewTier) || tiers[1];
  const activeTierHelp = getFloodTierHelp(previewTier || "T100", property, lang);
  const isThisTierHit = showWater && hitPeriods.has(previewTier as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500");
  const isExample = showWater && !isThisTierHit;
  const garageWaterTopY = 204;

  const dryButHit = !showWater && hasAnyHit;
  const bannerFill = dryButHit ? "#FEF2F2" : !showWater ? "#F0FDFA" : isThisTierHit ? "#FEF2F2" : "#F1F5F9";
  const bannerStroke = dryButHit ? "#B91C1C" : !showWater ? "#0F766E" : isThisTierHit ? "#B91C1C" : "#64748B";
  const bannerText = dryButHit
    ? tx(lang, `Dato oficial: tu parcela está en ${hitLabel}`, `Official: plot inside ${hitLabel}`, `Amtliche Daten: Ihr Grundstück ist betroffen: ${hitLabel}`, `Virallinen tieto: tonttisi on alueella: ${hitLabel}`)
    : !showWater
    ? tx(lang, "Sin agua: tu parcela está fuera de las 5 zonas oficiales", "Dry: your plot is outside all 5 official zones", "Kein Wasser: Ihr Grundstück liegt außerhalb aller 5 amtlichen Zonen", "Ei vettä: tonttisi on kaikkien 5 virallisen vyöhykkeen ulkopuolella")
    : isThisTierHit
      ? tx(lang, `Dato oficial: tu parcela está en ${lc(activeTierMeta.labelEs)}`, `Official: plot inside ${lc(activeTierMeta.labelEn)}`, `Amtliche Daten: Ihr Grundstück ist betroffen: ${lc(activeTierMeta.labelDe)}`, `Virallinen tieto: tonttisi on alueella: ${lc(activeTierMeta.labelFi)}`)
      : tx(lang, `EJEMPLO: así sería si estuviera en ${lc(activeTierMeta.labelEs)}`, `EXAMPLE: what it would look like inside ${lc(activeTierMeta.labelEn)}`, `BEISPIEL: So sähe es bei diesem Szenario aus: ${lc(activeTierMeta.labelDe)}`, `ESIMERKKI: näin olisi, jos tontti olisi alueella: ${lc(activeTierMeta.labelFi)}`);

  return (
    <div className="visual-panel" style={{ borderTop: hasAnyHit ? "2px solid #B91C1C" : "2px solid #0F766E" }}>
      <div className="visual-panel-head">
        <div>
          <div className="title-with-tag">
            <h3 style={{ margin: 0, fontSize: "1.3rem" }}>
              {hasAnyHit
                ? tx(lang, "Esta parcela entra en un mapa oficial de inundación", "This plot overlaps an official flood zone", "Dieses Grundstück ist in einer amtlichen Hochwasserkarte erfasst", "Tämä tontti on virallisella tulvakartalla")
                : tx(lang, "Fuera de las 5 zonas oficiales de inundación", "Outside all 5 official flood zones", "Außerhalb aller 5 amtlichen Hochwasserzonen", "Kaikkien 5 virallisen tulvavyöhykkeen ulkopuolella")}
            </h3>
            <span className="src-tag src-oficial">{tx(lang, "Dato oficial", "Official data", "Amtliche Daten", "Virallinen tieto")}</span>
          </div>
        </div>
        {onQuickToggleWater && (
          <button type="button" className="btn btn-outline btn-sm" onClick={onQuickToggleWater}>
            {tx(lang, "Ejemplo de agua en el 3D", "Example water in 3D", "Wasserbeispiel im 3D-Modell", "Vesiesimerkki 3D-mallissa")}
          </button>
        )}
      </div>

      <div className="flood-visual-split">
        <div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
            {isThisTierHit && <span className="src-tag src-ejemplo">{tx(lang, "Altura del agua: ejemplo", "Water depth: example", "Wasserhöhe: Beispiel", "Veden korkeus: esimerkki")}</span>}
            {isExample && <span className="src-tag src-ejemplo">{tx(lang, "Ejemplo, no es tu caso", "Example, not your case", "Beispiel, nicht Ihr Fall", "Esimerkki, ei sinun tilanteesi")}</span>}
          </div>
          <div className={`example-frame ${showWater ? "" : "is-real"}`} style={{ padding: 4 }}>
          <svg
            key={`${previewTier}-${animKey}`}
            viewBox="0 0 340 232"
            className="flood-house-svg"
            role="img"
            aria-label={tx(lang, "Corte del edificio frente al agua", "Building cross-section against water", "Gebäudeschnitt gegenüber dem Wasser", "Rakennuksen leikkaus ja vesi")}
          >
            <rect x="0" y="0" width="340" height="166" fill="#FFFFFF" fillOpacity={isExample ? 0.6 : 1} />
            <rect x="0" y="166" width="340" height="66" fill="#CBD5E1" />

            <rect x="8" y="6" width="324" height="24" rx="2" fill={bannerFill} stroke={bannerStroke} strokeWidth="1" strokeDasharray={isExample ? "4 3" : undefined} />
            <text x="170" y="22" textAnchor="middle" fontSize={bannerText.length > 56 ? Math.max(7.5, (10 * 56) / bannerText.length) : 10} fontWeight="700" fill={bannerStroke} {...(bannerText.length > 64 ? { textLength: 314, lengthAdjust: "spacingAndGlyphs" } : {})}>
              {bannerText}
            </text>

            <rect x="106" y="170" width="132" height="36" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.6" />
            <text x="112" y="182" fontSize="8.5" fontWeight="700" fill="#475569">{tx(lang, "Sótano / Garaje", "Basement", "Keller / Garage", "Kellari / autotalli")}</text>
            <rect x="172" y="191" width="44" height="10" rx="2" fill="#334155" />
            <path d="M180 191 L186 184 L204 184 L210 191 Z" fill="#475569" />
            <circle cx="182" cy="202" r="3.5" fill="#0B1220" />
            <circle cx="206" cy="202" r="3.5" fill="#0B1220" />

            <circle cx="52" cy="133" r="4" fill="#0B1220" />
            <line x1="52" y1="137" x2="52" y2="154" stroke="#0B1220" strokeWidth="2.4" />
            <line x1="52" y1="142" x2="45" y2="150" stroke="#0B1220" strokeWidth="2" />
            <line x1="52" y1="142" x2="59" y2="150" stroke="#0B1220" strokeWidth="2" />
            <line x1="52" y1="154" x2="47" y2="165" stroke="#0B1220" strokeWidth="2.2" />
            <line x1="52" y1="154" x2="57" y2="165" stroke="#0B1220" strokeWidth="2.2" />
            <rect x="8" y="128" width="34" height="13" rx="2" fill="#FFFFFF" fillOpacity="0.92" stroke="#CBD5E1" strokeWidth="0.6" />
            <text x="25" y="138" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#0B1220">{fmtDec(1.75, lang, 2)} m</text>

            <rect x="106" y="48" width="132" height="118" fill="#FFFFFF" stroke="#0B1220" strokeWidth="2" />
            <rect x="100" y="40" width="144" height="9" fill="#1446A0" />
            <line x1="106" y1="88" x2="238" y2="88" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="106" y1="128" x2="238" y2="128" stroke="#CBD5E1" strokeWidth="1" />
            {[58, 98, 136].map((wy, rowIdx) => (
              <g key={wy}>
                <rect x="113" y={wy} width="22" height="18" fill="#EFF4FB" stroke="#1446A0" strokeWidth="1.2" />
                <rect x="148" y={wy} width="22" height="18" fill="#EFF4FB" stroke="#1446A0" strokeWidth="1.2" />
                <rect x="183" y={wy} width="22" height="18" fill="#EFF4FB" stroke="#1446A0" strokeWidth="1.2" />
                <text x="234" y={wy + 13} textAnchor="end" fontSize="8.5" fontWeight="700" fill="#475569">
                  {rowIdx === 0 ? tx(lang, "2.ª", "2nd", "2. OG", "2. krs") : rowIdx === 1 ? tx(lang, "1.ª", "1st", "1. OG", "1. krs") : tx(lang, "Bajo", "Grnd", "EG", "Pohja")}
                </text>
              </g>
            ))}

            {showWater && (
              <g className="flood-water-rise">
                <rect
                  x="107"
                  y={sc.waterTopY <= 165 ? 172 : 184}
                  width="130"
                  height={sc.waterTopY <= 165 ? garageWaterTopY - 172 : garageWaterTopY - 184}
                  fill={isThisTierHit ? "#0284C7" : "#7DD3FC"}
                  fillOpacity="0.45"
                />
                <g className="flood-wave-motion">
                  <rect
                    x="-20"
                    y={sc.waterTopY}
                    width="380"
                    height={166 - sc.waterTopY}
                    fill={isThisTierHit ? "#0284C7" : "#7DD3FC"}
                    fillOpacity={isThisTierHit ? "0.42" : "0.32"}
                  />
                  <path
                    d={`M-20 ${sc.waterTopY} Q 10 ${sc.waterTopY - 6} 40 ${sc.waterTopY} T 100 ${sc.waterTopY} T 160 ${sc.waterTopY} T 220 ${sc.waterTopY} T 280 ${sc.waterTopY} T 340 ${sc.waterTopY} T 380 ${sc.waterTopY}`}
                    fill="none"
                    stroke={isThisTierHit ? "#0369A1" : "#64748B"}
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                </g>

                {sc.isFastFlow && (
                  <g className="flood-flow-arrow">
                    {[142, 155].map((ay) => (
                      <g key={ay}>
                        <line x1="20" y1={ay} x2="62" y2={ay} stroke="#0369A1" strokeWidth="2.2" />
                        <polygon points={`62,${ay - 4} 70,${ay} 62,${ay + 4}`} fill="#0369A1" />
                        <line x1="250" y1={ay} x2="292" y2={ay} stroke="#0369A1" strokeWidth="2.2" />
                        <polygon points={`292,${ay - 4} 300,${ay} 292,${ay + 4}`} fill="#0369A1" />
                      </g>
                    ))}
                  </g>
                )}
              </g>
            )}

            <line x1="264" y1="115" x2="264" y2="166" stroke="#0B1220" strokeWidth="1.2" />
            {[
              { y: 166, t: "0 m" },
              { y: 155, t: `${fmtDec(0.5, lang, 1)} m` },
              { y: 138, t: `${fmtDec(1.2, lang, 1)} m` },
              { y: 118, t: `${fmtDec(2, lang, 1)} m` }
            ].map((tk) => (
              <g key={tk.t}>
                <line x1="260" y1={tk.y} x2="268" y2={tk.y} stroke="#0B1220" strokeWidth="1.2" />
                <rect x="271" y={tk.y - 6} width="32" height="11" rx="1" fill="#FFFFFF" fillOpacity="0.9" />
                <text x="273" y={tk.y + 3} fontSize="8.8" fill="#0B1220" fontWeight="700">{tk.t}</text>
              </g>
            ))}

            <text x="170" y="224" textAnchor="middle" fontSize="8.4" fontWeight="600" lengthAdjust="spacingAndGlyphs" {...{ ref: (el: SVGTextElement | null) => { if (el) { el.removeAttribute("textLength"); if (el.getComputedTextLength() > 326) el.setAttribute("textLength", "326"); } } }} fill={dryButHit ? "#B91C1C" : !showWater ? "#0F766E" : isThisTierHit ? "#B91C1C" : "#475569"}>
              {dryButHit
                ? tx(lang, "Pulsa 'Ver' en tu zona para imaginar una altura de agua", "Press 'View' on your zone to picture a water depth", "Bei Ihrer Zone 'Ansehen' tippen: Wasserhöhe als Beispiel", "Napauta oman vyöhykkeesi kohdalla 'Näytä': vesisyvyys esimerkkinä")
                : !showWater
                ? tx(lang, "Pulsa 'Ver ejemplo' en un nivel para imaginarlo", "Press 'See example' on a level to picture it", "Stufe wählen und 'Beispiel ansehen' tippen", "Valitse taso ja napauta 'Näytä esimerkki'")
                : tx(lang, sc.waterHeightLabelEs, sc.waterHeightLabelEn, sc.waterHeightLabelDe, sc.waterHeightLabelFi)}
            </text>
          </svg>
          </div>
          <p style={{ margin: "8px 0 0", fontSize: "1rem", color: "#0B1220", borderLeft: "3px solid #1446A0", paddingLeft: 10 }}>
            {showWater
              ? isThisTierHit
                ? tx(
                    lang,
                    "La zona es dato oficial. La altura del dibujo es un ejemplo: el mapa marca la zona, no cuánta agua llega a tu portal.",
                    "The zone is official data. The depth in the drawing is an example: the map marks the zone, not how much water reaches your door.",
                    "Die Zone stammt aus amtlichen Daten. Die Höhe in der Zeichnung ist ein Beispiel: Die Karte markiert die Zone, nicht wie viel Wasser bis zu Ihrer Haustür gelangt.",
                    "Vyöhyke on virallista tietoa. Piirroksen vesisyvyys on esimerkki: kartta osoittaa vyöhykkeen, ei sitä, kuinka paljon vettä pääsee ovellesi."
                  )
                : tx(lang, sc.meaningEs, sc.meaningEn, sc.meaningDe, sc.meaningFi)
              : hasAnyHit
                ? tx(
                    lang,
                    "El Ministerio dibuja esta parcela dentro de una zona inundable. Es una probabilidad estadística de la zona; el mapa no dice cuánta agua llegaría a tu portal.",
                    "The Ministry maps this plot inside a flood zone. It is a statistical probability for the zone; the map does not say how much water would reach your door.",
                    "Das Ministerium verzeichnet dieses Grundstück in einem Überschwemmungsgebiet. Das ist eine statistische Wahrscheinlichkeit für die Zone; die Karte sagt nicht, wie viel Wasser bis zu Ihrer Haustür gelangen würde.",
                    "Ministeriö on merkinnyt tämän tontin tulva-alueelle. Kyse on vyöhykkeen tilastollisesta todennäköisyydestä; kartta ei kerro, kuinka paljon vettä pääsisi ovellesi."
                  )
              : tx(
                  lang,
                  "Ojo en la visita: barrancos pequeños y alcantarillado local no salen en este mapa oficial; revisa la pendiente del garaje y los desagües.",
                  "Check on site: small gullies and local street drains are not mapped here; inspect garage ramp slope and drains.",
                  "Vor Ort prüfen: Kleine Gräben und Straßenabflüsse fehlen auf der amtlichen Karte; prüfen Sie Tiefgaragengefälle und Abflüsse.",
                  "Tarkista paikan päällä: pienet uomat ja paikalliset viemärit eivät näy tällä kartalla; katso autotallin luiskan kaato."
                )}{" "}
            <a href={activeTierHelp.guideHref} style={{ color: "#1446A0", fontWeight: 700, textDecoration: "underline", marginLeft: 4 }}>
              {showWater || hasAnyHit ? getFloodTierHelp(previewTier || property.flood.matches[0]?.period || "T100", property, lang).guideLabel : tx(lang, "Cómo leer los 5 mapas de agua", "How to read the 5 flood maps", "So lesen Sie die 5 Hochwasserkarten", "Näin luet 5 tulvakarttaa")} →
            </a>
          </p>
        </div>

        <div className="flood-tiers-list">
          {tiers.filter((tier) => showAllTiers || hitPeriods.has(tier.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500")).map((tier) => {
            const active = hitPeriods.has(tier.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500");
            const isLockedAlert = Boolean(property.locked && hasAnyHit && property.flood.matches.length === 0);
            const isViewing = previewTier === tier.id;
            const isInfoOpen = openTierInfo === tier.id;
            const tierHelp = getFloodTierHelp(tier.id, property, lang);
            return (
              <div
                key={tier.id}
                className={`flood-tier-card ${active || isLockedAlert ? "is-hit" : ""}`}
                style={{ borderColor: isViewing ? "#1446A0" : undefined, borderWidth: isViewing ? 1.5 : 1 }}
              >
                <div className="flood-tier-row-inner">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: "1rem" }}>{tierLabel(tier)}</div>
                    <div style={{ fontSize: "0.875rem", color: "#475569" }}>{tierSub(tier)}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <span className={`badge ${active ? "badge-high" : isLockedAlert ? "badge-medium" : "badge-ok"}`}>
                      {active
                        ? tx(lang, "Afecta", "Affected", "Betroffen", "Koskee")
                        : isLockedAlert
                          ? tx(lang, "Desbloquear detalle", "Unlock details", "Details freischalten", "Avaa tiedot")
                          : tx(lang, "Limpio", "Clear", "Ohne Hinweis", "Ei huomautusta")}
                    </span>
                    <button
                      type="button"
                      className={`help-q-btn ${isInfoOpen ? "active" : ""}`}
                      aria-expanded={isInfoOpen}
                      aria-label={tx(lang, `Explicar ${tier.labelEs}`, `Explain ${tier.labelEn}`, `${tier.labelDe} erklären`, `Selitä: ${tier.labelFi}`)}
                      title={tx(lang, "Explicación breve y artículo completo", "Short explanation & full guide", "Kurze Erklärung und vollständiger Ratgeber", "Lyhyt selitys ja koko opas")}
                      onClick={() => setOpenTierInfo(isInfoOpen ? null : tier.id)}
                    >
                      ?
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${isViewing ? "btn-cobalt" : "btn-outline"}`}
                      onClick={() => {
                        if (isViewing) {
                          setPreviewTier(null);
                          return;
                        }
                        setPreviewTier(tier.id);
                        setAnimKey((k) => k + 1);
                      }}
                    >
                      {isViewing
                        ? tx(lang, "Quitar", "Hide", "Ausblenden", "Piilota")
                        : active
                          ? tx(lang, "Ver", "View", "Ansehen", "Näytä")
                          : tx(lang, "Ver ejemplo", "See example", "Beispiel ansehen", "Näytä esimerkki")}
                    </button>
                  </div>
                </div>

                {isInfoOpen && (
                  <div className="tier-mini-drawer">
                    <p style={{ margin: "0 0 4px", fontSize: "0.875rem", color: "#0B1220" }}>{tierHelp.shortExplain}</p>
                    <p style={{ margin: "0 0 6px", fontSize: "0.875rem", color: "#475569" }}>{tierHelp.cityCompare}</p>
                    <a href={tierHelp.guideHref} className="guide-inline-link">
                      {tierHelp.guideLabel} →
                    </a>
                  </div>
                )}
              </div>
            );
          })}
          {mortgageT && (
            <div className="mortgage-grid-card">
              <div className="title-with-tag">
                <strong style={{ fontSize: "1rem" }}>{tx(lang, "100 hipotecas de 30 años", "100 thirty-year mortgages", "100 Hypotheken mit 30 Jahren Laufzeit", "100 asuntolainaa, 30 vuotta")}</strong>
                <span className="src-tag src-calculo">{tx(lang, "Cálculo", "Calculation", "Berechnung", "Laskelma")}</span>
              </div>
              <div className="mortgage-grid-body">
                <svg viewBox="0 0 170 170" width="150" height="150" role="img" aria-label={tx(lang, `${mortgagePct} de 100`, `${mortgagePct} of 100`, `${mortgagePct} von 100`, `${mortgagePct} / 100`)}>
                  {Array.from({ length: 100 }, (_, k) => (
                    <rect key={k} x={(k % 10) * 17} y={Math.floor(k / 10) * 17} width="14" height="14" rx="1" fill={k < mortgagePct ? "#1446A0" : "#E2E8F0"} />
                  ))}
                </svg>
                <p style={{ margin: 0, fontSize: "1rem", color: "#0B1220" }}>
                  {tx(
                    lang,
                    `De cada 100 hipotecas de 30 años en una zona así, unas ${mortgagePct} coinciden con al menos una crecida de este tipo.`,
                    `Out of 100 thirty-year mortgages in a zone like this, about ${mortgagePct} coincide with at least one flood of this kind.`,
                    `Von 100 Hypotheken mit 30 Jahren Laufzeit in einer solchen Zone fallen etwa ${mortgagePct} zeitlich mit mindestens einem Hochwasser dieser Art zusammen.`,
                    `Sadasta 30 vuoden asuntolainasta tällaisella alueella noin ${mortgagePct} osuu ajallisesti yhteen vähintään yhden tämäntyyppisen tulvan kanssa.`
                  )}
                  <span className="hint" style={{ display: "block", marginTop: 6 }}>
                    {tx(
                      lang,
                      `Probabilidad estadística de una crecida de cada ${mortgageT} años; no es una predicción para tu casa.`,
                      `Statistical odds of a ${mortgageT}-year flood; not a prediction for your home.`,
                      `Statistische Wahrscheinlichkeit eines Hochwassers alle ${mortgageT} Jahre; keine Prognose für Ihr Haus.`,
                      `Tilastollinen todennäköisyys tulvalle, joka toistuu kerran ${mortgageT} vuodessa; ei ennuste sinun kodillesi.`
                    )}
                  </span>
                </p>
              </div>
            </div>
          )}
          {!showAllTiers && cleanTiers.length > 0 && (
            <div className="flood-tier-card flood-clean-row">
              <div style={{ fontWeight: 700, fontSize: "1rem", color: "#0F766E" }}>
                {cleanTiers.length === tiers.length
                  ? tx(lang, "Ninguno de los 5 mapas oficiales toca la parcela", "None of the 5 official maps touches this plot", "Keine der 5 amtlichen Karten berührt das Grundstück", "Mikään 5 virallisesta kartasta ei kata tonttia")
                  : tx(lang, `Los otros ${cleanTiers.length} mapas no tocan la parcela`, `The other ${cleanTiers.length} maps do not touch this plot`, `Die anderen ${cleanTiers.length} Karten berühren das Grundstück nicht`, `Muut ${cleanTiers.length} karttaa eivät kata tonttia`)}
              </div>
              <div className="flood-clean-links">
                <span>{tx(lang, "Ver ejemplo:", "See example:", "Beispiel ansehen:", "Näytä esimerkki:")}</span>
                {cleanTiers.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    className={`chip chip-sm ${previewTier === tier.id ? "btn-primary" : ""}`}
                    onClick={() => {
                      if (previewTier === tier.id) { setPreviewTier(null); return; }
                      setPreviewTier(tier.id);
                      setAnimKey((k) => k + 1);
                    }}
                  >
                    {tierShort(tier)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {mapHref && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: "0.875rem", color: "#475569" }}>
            {tx(lang, "¿Quieres ver hasta dónde llega la mancha en tu barrio?", "Want to see where the flood zone reaches nearby?", "Möchten Sie sehen, wie weit die Karte im Viertel reicht?", "Haluatko nähdä, minne tulvakartta ulottuu lähikaduilla?")}
          </span>
          <a
            href={mapHref}
            onClick={(e) => {
              if (onOpenMap) {
                e.preventDefault();
                onOpenMap(mapHref);
              }
            }}
            style={{ color: "#1446A0", fontWeight: 600, fontSize: "0.9rem", textDecoration: "none" }}
          >
            {tx(lang, "Ver qué calles vecinas entran en el mapa →", "See which neighbouring streets fall in the map →", "Nachbarstraßen auf der Karte ansehen →", "Katso naapurikadut kartalta →")}
          </a>
        </div>
      )}
    </div>
  );
};

interface NoiseSpectrumMeterProps {
  maxLdenDb?: number;
  maxLnDb?: number;
  whoNightDb?: number;
  cityAvgDb?: number;
  lang: Lang;
  mapHref?: string;
  onOpenMap?: (path: string) => void;
}

const CartoonNoiseCat: React.FC<{ db: number; lang: Lang; caption?: string }> = ({ db, lang, caption: captionOverride }) => {
  const mood: "sleep" | "calm" | "tense" | "angry" = db < 45 ? "sleep" : db < 55 ? "calm" : db < 65 ? "tense" : "angry";
  const caption = captionOverride ??
    (mood === "sleep"
      ? tx(lang, "Duerme tranquilo", "Sleeps soundly", "Schläft ruhig", "Nukkuu rauhassa")
      : mood === "calm"
        ? tx(lang, "Descansa cómodo", "Rests comfortably", "Ruht entspannt", "Lepää mukavasti")
        : mood === "tense"
          ? tx(lang, "Inquieto con el tráfico", "Alert to traffic", "Unruhig wegen des Verkehrs", "Levoton liikenteen takia")
          : tx(lang, "Harto del ruido exterior", "Covering ears in protest", "Genervt vom Außenlärm", "Kyllästynyt ulkomeluun"));

  return (
    <div className="cat-box">
      <svg viewBox="0 0 150 118" width="150" height="118" role="img" aria-label={caption}>
        <rect x="0" y="0" width="150" height="118" fill="#F8FAFC" />
        {/* Cushion / ground */}
        <ellipse cx="75" cy="102" rx="52" ry="8" fill="#E2E8F0" />

        {mood === "sleep" && (
          <g>
            {/* Sleeping curled cat body */}
            <ellipse cx="76" cy="84" rx="34" ry="18" fill="#475569" stroke="#0B1220" strokeWidth="2" />
            <path d="M98 90 Q124 88 118 74" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            {/* Head */}
            <circle cx="54" cy="70" r="19" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            <polygon points="38,58 36,41 50,53" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            <polygon points="60,52 72,41 72,58" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            {/* Closed happy sleeping eyes */}
            <path d="M44 69 Q48 73 52 69" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M58 69 Q62 73 66 69" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <polygon points="53,74 57,74 55,77" fill="#FDA4AF" />
            <path d="M51 79 Q55 82 59 79" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
            {/* Zzz bubbles */}
            <text x="86" y="48" fontSize="13" fontWeight="700" fill="#15803D">z</text>
            <text x="98" y="36" fontSize="15" fontWeight="700" fill="#15803D">Z</text>
            <text x="113" y="24" fontSize="17" fontWeight="700" fill="#15803D">Z</text>
          </g>
        )}

        {mood === "calm" && (
          <g>
            {/* Calm resting cat at 50 dB */}
            <ellipse cx="78" cy="84" rx="32" ry="17" fill="#475569" stroke="#0B1220" strokeWidth="2" />
            <path d="M104 88 Q122 86 118 68" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            <circle cx="56" cy="64" r="20" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            <polygon points="39,52 38,34 52,46" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            <polygon points="62,46 74,34 74,52" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            {/* Calm half-open relaxed eyes */}
            <circle cx="48" cy="63" r="3.4" fill="#FFFFFF" />
            <circle cx="64" cy="63" r="3.4" fill="#FFFFFF" />
            <line x1="43" y1="60" x2="53" y2="60" stroke="#0B1220" strokeWidth="2" />
            <line x1="59" y1="60" x2="69" y2="60" stroke="#0B1220" strokeWidth="2" />
            <circle cx="48" cy="64" r="1.5" fill="#0B1220" />
            <circle cx="64" cy="64" r="1.5" fill="#0B1220" />
            <polygon points="54,69 58,69 56,72" fill="#FDA4AF" />
            <line x1="34" y1="66" x2="43" y2="67" stroke="#CBD5E1" strokeWidth="1.4" />
            <line x1="69" y1="67" x2="78" y2="66" stroke="#CBD5E1" strokeWidth="1.4" />
          </g>
        )}

        {mood === "tense" && (
          <g>
            {/* Alert wide-eyed sitting cat */}
            <path d="M52 100 L56 68 L94 68 L98 100 Z" fill="#475569" stroke="#0B1220" strokeWidth="2" />
            <path d="M96 94 Q124 80 116 54" fill="none" stroke="#334155" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="75" cy="52" r="22" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            <polygon points="56,39 50,17 69,32" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            <polygon points="81,32 100,17 94,39" fill="#64748B" stroke="#0B1220" strokeWidth="2" />
            {/* Wide startled eyes */}
            <circle cx="66" cy="51" r="5" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.4" />
            <circle cx="84" cy="51" r="5" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.4" />
            <circle cx="66" cy="51" r="2.2" fill="#0B1220" />
            <circle cx="84" cy="51" r="2.2" fill="#0B1220" />
            <polygon points="73,58 77,58 75,61" fill="#FDA4AF" />
            <path d="M70 64 L75 62 L80 64" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
            {/* Sound waves outside */}
            <path d="M24 36 Q18 46 24 56" fill="none" stroke="#1446A0" strokeWidth="2" />
            <path d="M126 36 Q132 46 126 56" fill="none" stroke="#1446A0" strokeWidth="2" />
          </g>
        )}

        {mood === "angry" && (
          <g>
            {/* Angry cartoon cat with furrowed eyebrows & paws pressed on ears */}
            <path d="M48 100 L54 66 L96 66 L102 100 Z" fill="#334155" stroke="#0B1220" strokeWidth="2" />
            <path d="M98 92 Q128 82 122 50" fill="none" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <circle cx="75" cy="50" r="22" fill="#475569" stroke="#0B1220" strokeWidth="2" />
            <polygon points="56,37 50,15 69,30" fill="#475569" stroke="#0B1220" strokeWidth="2" />
            <polygon points="81,30 100,15 94,37" fill="#475569" stroke="#0B1220" strokeWidth="2" />
            {/* Angry furrowed eyebrows */}
            <line x1="59" y1="41" x2="71" y2="47" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <line x1="91" y1="41" x2="79" y2="47" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="66" cy="50" r="3.6" fill="#FEE2E2" />
            <circle cx="84" cy="50" r="3.6" fill="#FEE2E2" />
            <circle cx="66" cy="50" r="1.8" fill="#0B1220" />
            <circle cx="84" cy="50" r="1.8" fill="#0B1220" />
            {/* Grumpy mouth */}
            <path d="M68 62 Q75 56 82 62" fill="none" stroke="#FCA5A5" strokeWidth="2.2" strokeLinecap="round" />
            {/* Raised front paws covering ears */}
            <ellipse cx="52" cy="36" rx="8" ry="12" transform="rotate(-18 52 36)" fill="#FFFFFF" stroke="#0B1220" strokeWidth="2" />
            <ellipse cx="98" cy="36" rx="8" ry="12" transform="rotate(18 98 36)" fill="#FFFFFF" stroke="#0B1220" strokeWidth="2" />
            {/* Red noise bursts */}
            <path d="M22 24 Q14 36 22 48" fill="none" stroke="#B91C1C" strokeWidth="2.4" />
            <path d="M30 28 Q24 36 30 44" fill="none" stroke="#B91C1C" strokeWidth="2" />
            <path d="M128 24 Q136 36 128 48" fill="none" stroke="#B91C1C" strokeWidth="2.4" />
            <path d="M120 28 Q126 36 120 44" fill="none" stroke="#B91C1C" strokeWidth="2" />
          </g>
        )}
      </svg>
      <div style={{ fontSize: "0.875rem", fontWeight: 700, color: mood === "angry" ? "#B91C1C" : mood === "tense" ? "#1446A0" : "#0F766E" }}>
        {caption}
      </div>
    </div>
  );
};

export const NoiseSpectrumMeter: React.FC<NoiseSpectrumMeterProps> = ({
  maxLdenDb,
  maxLnDb,
  whoNightDb = 45,
  cityAvgDb = 58,
  lang,
  mapHref,
  onOpenMap
}) => {
  const measured = maxLnDb ?? maxLdenDb ?? null;
  const [simDb, setSimDb] = useState<number | null>(null);
  const hasFigure = simDb !== null || measured !== null;
  const displayDb = simDb ?? measured ?? 50;

  const info = humanizeNoiseLevel(simDb ?? maxLnDb ?? maxLdenDb, lang);
  const clampedDb = Math.max(30, Math.min(80, displayDb));
  const pct = ((clampedDb - 30) / 50) * 100;

  return (
    <div className={`visual-panel ${simDb !== null ? "example-frame" : ""}`} style={{ borderTop: "2px solid #0B1220" }}>
      <div className="visual-panel-head">
        <div>
          <div className="title-with-tag">
          <h3 style={{ margin: 0, fontSize: "1.3rem" }}>
            {simDb !== null
              ? tx(lang, `Ejemplo: así sonaría a ${simDb} dB`, `Example: what ${simDb} dB sounds like`, `Beispiel: So klingen ${simDb} dB`, `Esimerkki: tältä kuulostaa ${simDb} dB`)
              : maxLnDb || maxLdenDb
                ? tx(
                    lang,
                    `${maxLnDb ?? maxLdenDb} dB ${maxLnDb ? "de noche" : "de día"} en fachada`,
                    `${maxLnDb ?? maxLdenDb} dB ${maxLnDb ? "night" : "daytime"} noise`,
                    `${maxLnDb ?? maxLdenDb} dB ${maxLnDb ? "nachts" : "tagsüber"} an der Fassade`,
                    `${maxLnDb ?? maxLdenDb} dB ${maxLnDb ? "yöllä" : "päivällä"} julkisivulla`
                  )
                : info.label}
          </h3>
            {simDb !== null
              ? <span className="src-tag src-ejemplo">{measured !== null
                  ? tx(lang, `Ejemplo · tu calle: ${measured} dB`, `Example · your street: ${measured} dB`, `Beispiel · Ihre Straße: ${measured} dB`, `Esimerkki · katusi: ${measured} dB`)
                  : tx(lang, "Ejemplo · tu calle: menos de 55 dB", "Example · your street: below 55 dB", "Beispiel · Ihre Straße: weniger als 55 dB", "Esimerkki · katusi: alle 55 dB")}</span>
              : <span className="src-tag src-oficial">{tx(lang, "Dato oficial", "Official data", "Amtliche Daten", "Virallinen tieto")}</span>}
          </div>
          {maxLdenDb && maxLnDb && simDb === null && (
            <p style={{ margin: "3px 0 0", fontSize: "1rem", color: "#475569" }}>
              {tx(lang, `Durante el día marca ${maxLdenDb} dB y de noche baja a ${maxLnDb} dB.`, `Daytime ${maxLdenDb} dB / Nighttime ${maxLnDb} dB.`, `Tagsüber liegt der Wert bei ${maxLdenDb} dB, nachts sinkt er auf ${maxLnDb} dB.`, `Päivällä lukema on ${maxLdenDb} dB ja yöllä se laskee arvoon ${maxLnDb} dB.`)}
            </p>
          )}
        </div>
        <span className={`badge ${info.level === "loud" ? "badge-high" : info.level === "moderate" ? "badge-medium" : "badge-ok"}`}>
          {!hasFigure
            ? "< 55 dB"
            : info.level === "loud"
              ? tx(lang, "Ruido alto", "Loud", "Laut", "Kova melu")
              : info.level === "moderate"
                ? tx(lang, "Moderado", "Moderate", "Mäßig", "Kohtalainen")
                : tx(lang, "Tranquilo", "Quiet", "Ruhig", "Hiljainen")}
        </span>
      </div>

      <div className="cat-noise-grid" style={{ marginTop: 10 }}>
        <div>
          {/* dB Labels ABOVE the green-to-red bar as requested */}
          <div className="noise-scale-labels">
            <span>35 dB</span>
            <span>45 dB</span>
            <span>55 dB</span>
            <span>65 dB</span>
            <span>75+ dB</span>
          </div>
          <div className="noise-scale-track">
            {hasFigure
              ? <div className="noise-scale-marker" style={{ left: `${pct}%` }} title={`${displayDb} dB`} />
              : <div className="noise-scale-band" title={tx(lang, "Por debajo de 55 dB", "Below 55 dB", "Unter 55 dB", "Alle 55 dB")} />}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", marginTop: 6 }}>
            <span style={{ color: "#15803D", fontWeight: 600 }}>{tx(lang, "Silencio", "Quiet", "Stille", "Hiljaisuus")}</span>
            <span style={{ color: "#B91C1C", fontWeight: 600 }}>{tx(lang, "Avenida ruidosa", "Busy road", "Laute Hauptstraße", "Meluisa valtakatu")}</span>
          </div>
          <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "#475569", marginTop: 3 }}>
            {tx(lang, `Límite saludable noche (OMS): ${whoNightDb} dB`, `WHO night limit: ${whoNightDb} dB`, `Gesundheitsgrenze nachts (WHO): ${whoNightDb} dB`, `Terveellinen yöraja (WHO): ${whoNightDb} dB`)}
          </div>

          <p style={{ margin: "12px 0 10px", fontSize: "1rem", color: "#0B1220", borderLeft: "3px solid #1446A0", paddingLeft: 10 }}>
            {info.analogy}. {tx(lang, `La media urbana en avenidas suele rondar los ${cityAvgDb} dB.`, `Typical city street averages ${cityAvgDb} dB.`, `Der städtische Durchschnitt an Hauptstraßen liegt meist bei etwa ${cityAvgDb} dB.`, `Kaupunkien valtakatujen keskiarvo on yleensä noin ${cityAvgDb} dB.`)}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: "0.875rem", color: "#475569", whiteSpace: "nowrap" }}>{tx(lang, "Comparar con otros niveles (ejemplo):", "Compare with other levels (example):", "Mit anderen Pegeln vergleichen (Beispiel):", "Vertaa muihin tasoihin (esimerkki):")}</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[38, 50, 60, 72].map((testVal) => (
                <button
                  key={testVal}
                  type="button"
                  className={`chip chip-sm ${simDb === testVal ? "btn-primary" : ""}`}
                  onClick={() => setSimDb(testVal)}
                >
                  {testVal} dB
                </button>
              ))}
            </div>
            {simDb !== null && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSimDb(null)}>
                {tx(lang, "Volver al dato de tu calle", "Back to your street", "Zurück zum Wert Ihrer Straße", "Takaisin katusi arvoon")}
              </button>
            )}
          </div>
        </div>

        <CartoonNoiseCat
          db={displayDb}
          lang={lang}
          caption={hasFigure ? undefined : tx(lang, "Sin foco de ruido en el mapa", "No noise source on the map", "Keine Lärmquelle auf der Karte", "Ei melulähdettä kartalla")}
        />
      </div>
      {mapHref && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: "0.875rem", color: "#475569" }}>
            {tx(lang, "¿Quieres comprobar el ruido nocturno de las avenidas cercanas?", "Want to check night noise on nearby avenues?", "Nachtlärm auf umliegenden Straßen prüfen?", "Haluatko tarkistaa lähikatujen yömelun?")}
          </span>
          <a
            href={mapHref}
            onClick={(e) => {
              if (onOpenMap) {
                e.preventDefault();
                onOpenMap(mapHref);
              }
            }}
            style={{ color: "#1446A0", fontWeight: 600, fontSize: "0.9rem", textDecoration: "none" }}
          >
            {tx(lang, "Ver por dónde pasa el ruido en las calles vecinas →", "See street noise across neighbouring blocks →", "Lärmverlauf in den Nachbarstraßen ansehen →", "Katso melun kulku naapurikaduilla kartalta →")}
          </a>
        </div>
      )}
    </div>
  );
};

interface SubsoilAndAirGaugesProps {
  property: PropertyPayload;
  lang: Lang;
}

export const SubsoilAndAirGauges: React.FC<SubsoilAndAirGaugesProps> = ({
  property,
  lang
}) => {
  const [openKey, setOpenKey] = useState<"radon" | "seismicity" | "air" | null>(null);
  const radonZone = property.radon.zone;
  const abG = property.seismicity.abG;
  const airQualityAqi = property.solarAndClimate.airQualityAqi;
  const benchmarks = property.benchmarks;

  const rInfo = humanizeRadon(radonZone, lang);
  const sInfo = humanizeSeismic(abG, lang);
  const aInfo = humanizeAirQuality(airQualityAqi, lang);
  const muni = property.municipality || cleanProvinceName(property.province) || tx(lang, "tu municipio", "your city", "Ihre Gemeinde", "kuntasi");
  const prov = cleanProvinceName(property.province) || tx(lang, "tu provincia", "your province", "Ihre Provinz", "provinssisi");
  const pAvgSeism = fmtDec(benchmarks?.provinceAvgSeismG ?? 0.05, lang, 2);
  const pMaxSeism = fmtDec(benchmarks?.provinceMaxSeismG ?? 0.07, lang, 2);
  const spAvgSeism = fmtDec(benchmarks?.spainAvgSeismG ?? 0.07, lang, 2);
  const cityAqi = benchmarks?.cityAvgAqi ?? 35;

  const rDetail = getSubsoilAirDetail("radon", property, lang);
  const sDetail = getSubsoilAirDetail("seismicity", property, lang);
  const aDetail = getSubsoilAirDetail("air", property, lang);

  return (
    <div className="card" style={{ borderTop: "2px solid #0B1220" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <div className="title-with-tag">
        <h3 style={{ fontSize: "1.3rem", margin: 0 }}>
          {tx(lang, "Radón, sismo y aire", "Radon, seismic and air", "Radon, Erdbeben und Luft", "Radon, maanjäristykset ja ilma")}
        </h3>
        <span className="src-tag src-oficial">{tx(lang, "Dato oficial", "Official data", "Amtliche Daten", "Virallinen tieto")}</span>
        </div>
        <span className="hint" style={{ margin: 0 }}>
          {tx(lang, "Pulsa ? para ver qué mirar en la visita", "Tap ? to see what to check on the visit", "Tippen Sie auf ?, um zu sehen, worauf Sie bei der Besichtigung achten sollten", "Napauta ?, niin näet mitä katselmuksessa kannattaa tarkistaa")}
        </span>
      </div>

      <div className="alert-list">
        <div className="alert-item" style={{ padding: "14px 0" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ flex: "1 1 300px" }}>
              <div style={{ fontWeight: 700, color: "#0B1220" }}>
                {tx(
                  lang,
                  "Zona de potencial de radón (no medido en la vivienda)",
                  "Radon potential zone (not measured in the home)",
                  "Radonpotenzial-Zone (nicht in der Wohnung gemessen)",
                  "Radonpotentiaalin vyöhyke (ei mitattu asunnossa)"
                )}
              </div>
              <div style={{ color: "#475569", fontSize: "1rem", marginTop: 3 }}>{rInfo.detail}</div>
              <div className="compare-pill">
                {tx(
                  lang,
                  `En la provincia de ${prov}: ${benchmarks?.provinceRadonTotal ?? 0} municipios en Zona I o II (${benchmarks?.provinceRadonZone2 ?? 0} en Zona II). ${muni}: ${radonZone === 0 ? "fuera de lista" : radonZone === 2 ? "Zona II" : "Zona I"}.`,
                  `${prov} province: ${benchmarks?.provinceRadonTotal ?? 0} municipalities in Zone I or II (${benchmarks?.provinceRadonZone2 ?? 0} in Zone II). ${muni}: ${radonZone === 0 ? "not listed" : radonZone === 2 ? "Zone II" : "Zone I"}.`,
                  `Provinz ${prov}: ${benchmarks?.provinceRadonTotal ?? 0} Gemeinden in Zone I oder II (${benchmarks?.provinceRadonZone2 ?? 0} in Zone II). ${muni}: ${radonZone === 0 ? "nicht auf der Liste" : radonZone === 2 ? "Zone II" : "Zone I"}.`,
                  `Maakunta ${prov}: ${benchmarks?.provinceRadonTotal ?? 0} kuntaa vyöhykkeellä I tai II (${benchmarks?.provinceRadonZone2 ?? 0} vyöhykkeellä II). ${muni}: ${radonZone === 0 ? "ei listalla" : radonZone === 2 ? "vyöhyke II" : "vyöhyke I"}.`
                )}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "'Newsreader', serif", fontSize: "1.3rem", color: "#1446A0" }}>{rInfo.title}</div>
                <div className="meter-bars" aria-hidden="true" style={{ maxWidth: 140, marginLeft: "auto" }}>
                  <span className={`meter-bar ${radonZone >= 0 ? "active-ok" : ""}`} />
                  <span className={`meter-bar ${radonZone >= 1 ? "active-mid" : ""}`} />
                  <span className={`meter-bar ${radonZone >= 2 ? "active-high" : ""}`} />
                </div>
              </div>
              <button
                type="button"
                className={`help-q-btn ${openKey === "radon" ? "active" : ""}`}
                aria-expanded={openKey === "radon"}
                aria-label={tx(lang, "Explicar gas radón", "Explain ground radon", "Radon erklären", "Selitä radon")}
                onClick={() => setOpenKey(openKey === "radon" ? null : "radon")}
              >
                ?
              </button>
            </div>
          </div>
          {openKey === "radon" && (
            <div className="tier-mini-drawer" style={{ marginTop: 10 }}>
              <p style={{ margin: "0 0 4px", fontSize: "1rem", color: "#0B1220" }}>{rDetail.shortExplain}</p>
              <p style={{ margin: "0 0 4px", fontSize: "0.875rem", color: "#475569" }}>{rDetail.cityCompare}</p>
              <p style={{ margin: "0 0 8px", fontSize: "0.875rem", color: "#0F766E", fontWeight: 600 }}>{rDetail.visitTip}</p>
              <a href={rDetail.guideHref} className="guide-inline-link">{rDetail.guideLabel} →</a>
            </div>
          )}
        </div>

        <div className="alert-item" style={{ padding: "14px 0" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ flex: "1 1 300px" }}>
              <div style={{ fontWeight: 700, color: "#0B1220" }}>{tx(lang, "Riesgo sísmico del terreno (en fracción de la gravedad g)", "Seismic ground acceleration (g)", "Erdbebengefährdung des Baugrunds (als Bruchteil der Erdbeschleunigung g)", "Maaperän maanjäristysvaara (osuutena putoamiskiihtyvyydestä g)")}</div>
              <div style={{ color: "#475569", fontSize: "1rem", marginTop: 3 }}>{sInfo.detail}</div>
              <div className="compare-pill">
                {tx(
                  lang,
                  `Comparativa ${prov}: media ${pAvgSeism} g (máx. ${pMaxSeism} g) · Media España: ${spAvgSeism} g${abG >= 0.04 && property.building.builtYear ? (property.building.builtYear > 2002 ? ` · Construido en ${property.building.builtYear} (posterior a la norma NCSE-02)` : property.building.builtYear === 2002 ? " · Construido en 2002 (año en que entró la norma NCSE-02)" : ` · Construido en ${property.building.builtYear} (anterior a la norma NCSE-02 de 2002)`) : ""}`,
                  `${prov} avg: ${pAvgSeism} g (max ${pMaxSeism} g) · Spain avg: ${spAvgSeism} g${abG >= 0.04 && property.building.builtYear ? (property.building.builtYear > 2002 ? ` · Built in ${property.building.builtYear} (post-2002 NCSE-02 code)` : property.building.builtYear === 2002 ? " · Built in 2002 (NCSE-02 adoption year)" : ` · Built in ${property.building.builtYear} (pre-2002 NCSE-02 code)`) : ""}`,
                  `Vergleich ${prov}: Durchschnitt ${pAvgSeism} g (max. ${pMaxSeism} g) · Spanien: ${spAvgSeism} g${abG >= 0.04 && property.building.builtYear ? ` · Baujahr ${property.building.builtYear} (NCSE-02-Norm ab 2002)` : ""}`,
                  `Vertailu ${prov}: keskiarvo ${pAvgSeism} g (enintään ${pMaxSeism} g) · Espanja: ${spAvgSeism} g${abG >= 0.04 && property.building.builtYear ? ` · Rakennusvuosi ${property.building.builtYear} (NCSE-02 vuodelta 2002)` : ""}`
                )}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "'Newsreader', serif", fontSize: "1.3rem", color: "#1446A0" }}>{sInfo.label}</div>
                <svg viewBox="0 0 180 28" width="150" height="24" aria-hidden="true" style={{ marginTop: 4 }}>
                  <path
                    d={
                      abG >= 0.12
                        ? "M0 14 L24 14 L34 3 L44 25 L54 2 L64 26 L74 8 L86 20 L180 14"
                        : abG >= 0.06
                          ? "M0 14 L32 14 L44 8 L56 20 L68 10 L80 18 L180 14"
                          : "M0 14 L42 14 L52 11 L62 17 L72 13 L180 14"
                    }
                    fill="none"
                    stroke={abG >= 0.12 ? "#B91C1C" : abG >= 0.08 ? "#1446A0" : "#0F766E"}
                    strokeWidth="2.2"
                  />
                </svg>
              </div>
              <button
                type="button"
                className={`help-q-btn ${openKey === "seismicity" ? "active" : ""}`}
                aria-expanded={openKey === "seismicity"}
                aria-label={tx(lang, "Explicar riesgo sísmico del terreno", "Explain seismic ground risk", "Erdbebengefährdung des Baugrunds erklären", "Selitä maaperän maanjäristysvaara")}
                onClick={() => setOpenKey(openKey === "seismicity" ? null : "seismicity")}
              >
                ?
              </button>
            </div>
          </div>
          {openKey === "seismicity" && (
            <div className="tier-mini-drawer" style={{ marginTop: 10 }}>
              <p style={{ margin: "0 0 4px", fontSize: "1rem", color: "#0B1220" }}>{sDetail.shortExplain}</p>
              <p style={{ margin: "0 0 4px", fontSize: "0.875rem", color: "#475569" }}>{sDetail.cityCompare}</p>
              <p style={{ margin: "0 0 8px", fontSize: "0.875rem", color: "#0F766E", fontWeight: 600 }}>{sDetail.visitTip}</p>
              <a href={sDetail.guideHref} className="guide-inline-link">{sDetail.guideLabel} →</a>
            </div>
          )}
        </div>

        <div className="alert-item" style={{ padding: "14px 0", borderBottom: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ flex: "1 1 300px" }}>
              <div style={{ fontWeight: 700, color: "#0B1220" }}>{tx(lang, "Calidad del aire hoy (índice europeo)", "Today's Air Quality Index", "Luftqualität heute (Europäischer Index)", "Ilmanlaatu tänään (Euroopan indeksi)")}</div>
              <div style={{ color: "#475569", fontSize: "1rem", marginTop: 3 }}>{aInfo.detail}</div>
              <div className="compare-pill">
                {airQualityAqi
                  ? airQualityAqi <= cityAqi
                    ? tx(
                        lang,
                        `${cityAqi - airQualityAqi} puntos mejor que la media urbana española (~${cityAqi}/100) hoy en ${muni}`,
                        `${airQualityAqi}/100 today in ${muni} vs ~${cityAqi}/100 city average`,
                        `${cityAqi - airQualityAqi} Punkte besser als der spanische Stadtdurchschnitt (~${cityAqi}/100) heute in ${muni}`,
                        `${cityAqi - airQualityAqi} pistettä parempi kuin Espanjan kaupunkien keskiarvo (~${cityAqi}/100), ${muni} tänään`
                      )
                    : tx(
                        lang,
                        `${airQualityAqi - cityAqi} puntos peor que la media urbana (~${cityAqi}/100) hoy en ${muni}`,
                        `${airQualityAqi}/100 today in ${muni} vs ~${cityAqi}/100 city average`,
                        `${airQualityAqi - cityAqi} Punkte schlechter als der Stadtdurchschnitt (~${cityAqi}/100) heute in ${muni}`,
                        `${airQualityAqi - cityAqi} pistettä huonompi kuin kaupunkien keskiarvo (~${cityAqi}/100), ${muni} tänään`
                      )
                  : tx(lang, `Media urbana española de referencia: ~${cityAqi}/100`, `Typical urban average: ~${cityAqi}/100`, `Spanischer Stadtdurchschnitt als Referenz: ~${cityAqi}/100`, `Espanjan kaupunkien keskiarvo viitteenä: ~${cityAqi}/100`)}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
              <div style={{ textAlign: "right", minWidth: 155 }}>
                <div style={{ fontFamily: "'Newsreader', serif", fontSize: "1.3rem", color: "#1446A0" }}>{aInfo.label}</div>
                {airQualityAqi && (
                  <>
                    <div style={{ fontSize: "0.875rem", color: "#0F766E", fontWeight: 700 }}>{airQualityAqi} / 100</div>
                    <div className="air-scale-track" aria-hidden="true">
                      <div className="air-scale-marker" style={{ left: `${Math.max(4, Math.min(96, airQualityAqi))}%` }} />
                    </div>
                  </>
                )}
              </div>
              <button
                type="button"
                className={`help-q-btn ${openKey === "air" ? "active" : ""}`}
                aria-expanded={openKey === "air"}
                aria-label={tx(lang, "Explicar calidad del aire", "Explain air quality", "Luftqualität erklären", "Selitä ilmanlaatu")}
                onClick={() => setOpenKey(openKey === "air" ? null : "air")}
              >
                ?
              </button>
            </div>
          </div>
          {openKey === "air" && (
            <div className="tier-mini-drawer" style={{ marginTop: 10 }}>
              <p style={{ margin: "0 0 4px", fontSize: "1rem", color: "#0B1220" }}>{aDetail.shortExplain}</p>
              <p style={{ margin: "0 0 4px", fontSize: "0.875rem", color: "#475569" }}>{aDetail.cityCompare}</p>
              <p style={{ margin: "0 0 8px", fontSize: "0.875rem", color: "#0F766E", fontWeight: 600 }}>{aDetail.visitTip}</p>
              <a href={aDetail.guideHref} className="guide-inline-link">{aDetail.guideLabel} →</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const WaterNoiseComparisonChart: React.FC<{ property: PropertyPayload; lang: Lang }> = ({ property, lang }) => {
  const muni = property.municipality || property.province || tx(lang, "tu ciudad", "your city", "Ihre Stadt", "kaupunkisi");
  const hitPeriods = new Set(property.flood.matches.map((m) => m.period));
  const layers = [
    { id: "ZFP", shortEs: "Paso rápido", shortEn: "Fast flow", shortDe: "Schnelle Strömung", shortFi: "Nopea virtaus" },
    { id: "T10", shortEs: "Cada 10 años", shortEn: "10-year", shortDe: "Alle 10 Jahre", shortFi: "10 vuoden välein" },
    { id: "T100", shortEs: "Cada 100 años", shortEn: "100-year", shortDe: "Alle 100 Jahre", shortFi: "100 vuoden välein" },
    { id: "T500", shortEs: "Cada 500 años", shortEn: "500-year", shortDe: "Alle 500 Jahre", shortFi: "500 vuoden välein" },
    { id: "MarinaT500", shortEs: "Marea 500", shortEn: "Coast 500", shortDe: "Sturmflut 500", shortFi: "Myrskytulva 500" }
  ];
  const hitCount = layers.filter((l) => hitPeriods.has(l.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500")).length;

  const streetDb = property.noise.maxLnDb ?? property.noise.maxLdenDb;
  const streetPlotDb = streetDb ?? 42;
  const whoDb = property.benchmarks?.whoNightNoiseDb ?? 45;
  const cityAvgDb = property.benchmarks?.cityAvgNoiseDb ?? 58;
  const maxAxis = 80;
  const toW = (db: number) => Math.max(8, Math.min(100, Math.round((db / maxAxis) * 100)));

  return (
    <div className="wn-chart-grid">
      <div className="wn-chart-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: "1rem", fontWeight: 700, color: "#0B1220" }}>
            {tx(lang, "Capas oficiales de agua activas", "Official flood layers active", "Aktive amtliche Wasserebenen", "Aktiiviset viralliset vesitasot")}
          </span>
          <span className={`badge ${hitCount > 0 ? "badge-high" : "badge-ok"}`}>
            {hitCount === 0
              ? tx(lang, "5 / 5 limpio", "5 / 5 clear", "5 / 5 ohne Hinweis", "5 / 5 ei huomautusta")
              : `${hitCount} / 5 ${tx(lang, "afectadas", "flagged", "betroffen", "huomautuksella")}`}
          </span>
        </div>
        <div className="wn-flood-grid">
          {layers.map((l) => {
            const isHit = hitPeriods.has(l.id as "ZFP" | "T10" | "T100" | "T500" | "MarinaT500");
            return (
              <div
                key={l.id}
                style={{
                  border: `1px solid ${isHit ? "#B91C1C" : "#0F766E"}`,
                  background: isHit ? "#FEF2F2" : "#ECFDF5",
                  borderRadius: 2,
                  padding: "6px 4px",
                  textAlign: "center"
                }}
              >
                <div style={{ fontSize: "0.75rem", fontWeight: 700, color: isHit ? "#B91C1C" : "#0F766E" }}>
                  {isHit ? tx(lang, "AFECTA", "HIT", "HINWEIS", "HUOM.") : "OK"}
                </div>
                <div style={{ fontSize: "0.73rem", color: "#334155", marginTop: 2, lineHeight: 1.2 }}>
                  {tx(lang, l.shortEs, l.shortEn, l.shortDe, l.shortFi)}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: "0.8rem", color: "#475569", marginTop: 8 }}>
          {hitCount === 0
            ? tx(
                lang,
                `Comparativa ${muni}: parcela seca frente a cauces y costa cartografiados.`,
                `Vs ${muni}: plot sits outside all 5 mapped water zones.`,
                `Vergleich ${muni}: Grundstück liegt außerhalb der kartierten Flüsse und Küstenzonen.`,
                `Vertailu ${muni}: tontti on kartoitettujen vesistöjen ja rannikon ulkopuolella.`
              )
            : tx(
                lang,
                `Comparativa ${muni}: revisa los escenarios marcados arriba en la maqueta.`,
                `Vs ${muni}: inspect flagged layers above.`,
                `Vergleich ${muni}: Prüfen Sie die oben im Modell markierten Szenarien.`,
                `Vertailu ${muni}: tarkista mallissa yllä merkityt skenaariot.`
              )}
        </div>
      </div>

      <div className="wn-chart-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: "1rem", fontWeight: 700, color: "#0B1220" }}>
            {tx(lang, `Ruido exterior frente a ${muni}`, `Street noise vs ${muni}`, `Außenlärm im Vergleich zu ${muni}`, `Ulkomelu verrattuna: ${muni}`)}
          </span>
          <span className="telemetry-note" style={{ fontSize: "0.76rem", padding: "2px 7px" }}>
            {streetDb ? `${streetDb} dB` : tx(lang, "< 55 dB (tranquila)", "< 55 dB (quiet)", "< 55 dB (ruhig)", "< 55 dB (hiljainen)")}
          </span>
        </div>

        <div className="wn-bar-list">
          <div className="wn-bar-row">
            <span className="wn-bar-label">{tx(lang, "Tu calle", "This street", "Ihre Straße", "Katusi")}</span>
            <div className="wn-bar-track">
              <div
                className="wn-bar-fill"
                style={{
                  width: `${toW(streetPlotDb)}%`,
                  background: streetPlotDb >= 60 ? "#B91C1C" : streetPlotDb >= 50 ? "#1446A0" : "#0F766E"
                }}
              />
            </div>
            <span className="wn-bar-val">{streetDb ? `${streetDb} dB` : "< 55 dB"}</span>
          </div>

          <div className="wn-bar-row">
            <span className="wn-bar-label">{tx(lang, "Límite OMS", "WHO night", "WHO-Grenze", "WHO-raja")}</span>
            <div className="wn-bar-track">
              <div className="wn-bar-fill" style={{ width: `${toW(whoDb)}%`, background: "#0F766E" }} />
            </div>
            <span className="wn-bar-val">{whoDb} dB</span>
          </div>

          <div className="wn-bar-row">
            <span className="wn-bar-label">{tx(lang, "Avenida típica (referencia)", "Typical avenue (reference)", "Typische Hauptstraße (Referenz)", "Tyypillinen valtakatu (viite)")}</span>
            <div className="wn-bar-track">
              <div className="wn-bar-fill" style={{ width: `${toW(cityAvgDb)}%`, background: "#64748B" }} />
            </div>
            <span className="wn-bar-val">{cityAvgDb} dB</span>
          </div>
        </div>
        <div style={{ fontSize: "0.78rem", color: "#475569", marginTop: 6 }}>
          {streetDb
            ? streetDb <= cityAvgDb
              ? tx(
                  lang,
                  `${cityAvgDb - streetDb} dB más silenciosa que una avenida media de ${muni}.`,
                  `Compared vs ${muni} avenue average (${cityAvgDb} dB).`,
                  `${cityAvgDb - streetDb} dB leiser als eine durchschnittliche Hauptstraße in ${muni}.`,
                  `${cityAvgDb - streetDb} dB hiljaisempi kuin keskimääräinen valtakatu (${muni}).`
                )
              : tx(
                  lang,
                  `${streetDb - cityAvgDb} dB más ruidosa que una avenida media de ${muni}.`,
                  `Compared vs ${muni} avenue average (${cityAvgDb} dB).`,
                  `${streetDb - cityAvgDb} dB lauter als eine durchschnittliche Hauptstraße in ${muni}.`,
                  `${streetDb - cityAvgDb} dB meluisampi kuin keskimääräinen valtakatu (${muni}).`
                )
            : tx(
                lang,
                "La calle queda fuera de las zonas de 55 dB o más del mapa oficial; el mapa no da la cifra exacta (la barra es orientativa).",
                "The street is outside the official 55 dB+ contours; the map gives no exact figure (the bar is indicative).",
                "Die Straße liegt außerhalb der Lärmzonen ab 55 dB der amtlichen Karte; die Karte nennt keinen genauen Wert (der Balken ist ein Richtwert).",
                "Katu on virallisen kartan 55 dB:n ja sitä kovempien melualueiden ulkopuolella; kartta ei anna tarkkaa lukua (palkki on suuntaa antava)."
              )}
        </div>
      </div>
    </div>
  );
};
