import React, { useState } from "react";
import type { FacadeOrientation, SimpleGeoJsonCollection } from "../types";
import { tx, type Lang } from "../i18n";
import { facadeSunTiming } from "../humanize";

// Facade names in German and Finnish, keyed by the Spanish side name that the Worker returns.
const SIDE_DE: Record<string, string> = { Norte: "Nord", Noreste: "Nordost", Este: "Ost", Sureste: "Südost", Sur: "Süd", Suroeste: "Südwest", Oeste: "West", Noroeste: "Nordwest" };
const SIDE_FI: Record<string, string> = { Norte: "Pohjoinen", Noreste: "Koillinen", Este: "Itä", Sureste: "Kaakko", Sur: "Etelä", Suroeste: "Lounas", Oeste: "Länsi", Noroeste: "Luode" };

interface CompassSvgProps {
  footprint?: SimpleGeoJsonCollection;
  facades: FacadeOrientation[];
  lang: Lang;
}

export const CompassSvg: React.FC<CompassSvgProps> = ({ footprint, facades, lang }) => {
  const sideName = (f: FacadeOrientation) => tx(lang, f.side, f.sideEn, SIDE_DE[f.side] || f.sideEn, SIDE_FI[f.side] || f.sideEn);
  const [selectedSide, setSelectedSide] = useState<string | null>(facades[0]?.side || null);

  const ring = footprint?.features?.[0]?.geometry?.coordinates?.[0] || [];
  let pathD = "";
  if (ring.length >= 4) {
    const lons = ring.map((p) => p[0]);
    const lats = ring.map((p) => p[1]);
    const minX = Math.min(...lons);
    const maxX = Math.max(...lons);
    const minY = Math.min(...lats);
    const maxY = Math.max(...lats);
    const span = Math.max(maxX - minX, maxY - minY, 1e-6);
    const pad = 28;
    const size = 140 - pad * 2;
    const pts = ring.map(([lon, lat]) => {
      const x = pad + ((lon - minX) / span) * size + (size - ((maxX - minX) / span) * size) / 2;
      const y = pad + ((maxY - lat) / span) * size + (size - ((maxY - minY) / span) * size) / 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    pathD = `M ${pts.join(" L ")} Z`;
  }

  const activeFacade = facades.find((f) => f.side === selectedSide) || facades[0];

  return (
    <div>
      <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <svg width="144" height="144" viewBox="0 0 140 140" role="img" aria-label={tx(lang, "Brújula solar del edificio", "Building solar compass", "Sonnenkompass des Gebäudes", "Rakennuksen aurinkokompassi")}>
          <circle cx="70" cy="70" r="64" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="70" cy="70" r="46" fill="none" stroke="#E2E8F0" strokeDasharray="3 3" />
          <text x="70" y="15" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1446A0">{tx(lang, "N", "N", "N", "P")}</text>
          <text x="70" y="133" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F766E">{tx(lang, "S", "S", "S", "E")}</text>
          <text x="129" y="74" textAnchor="middle" fontSize="10" fill="#475569">{tx(lang, "E", "E", "O", "I")}</text>
          <text x="11" y="74" textAnchor="middle" fontSize="10" fill="#475569">{tx(lang, "O", "W", "W", "L")}</text>
          {pathD ? (
            <path d={pathD} fill="#DBEAFE" fillOpacity="0.72" stroke="#1446A0" strokeWidth="2.2" />
          ) : (
            <rect x="48" y="45" width="44" height="50" rx="3" fill="#DBEAFE" fillOpacity="0.55" stroke="#1446A0" strokeDasharray="3 3" strokeWidth="1.6" />
          )}
        </svg>

        <div style={{ flex: 1, minWidth: 190 }}>
          {facades.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "1rem" }}>
              {facades.slice(0, 4).map((f) => {
                const isSel = activeFacade?.side === f.side;
                return (
                  <button
                    key={f.side}
                    type="button"
                    onClick={() => setSelectedSide(f.side)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "7px 11px",
                      borderRadius: 2,
                      border: isSel ? "1.5px solid #1446A0" : "1px solid #CBD5E1",
                      background: isSel ? "#EFF4FB" : "#FFFFFF",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textAlign: "left"
                    }}
                  >
                    <span>
                      <strong style={{ color: "#0E1726" }}>{sideName(f)}</strong>{" "}
                      <span style={{ color: "#64748B", fontSize: "0.875rem" }}>{f.azimuthDeg}°</span>
                    </span>
                    <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600, color: "#1446A0" }}>{f.lengthMeters} m</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: "0.875rem", color: "#475569" }}>
              {tx(lang, "Sin plano catastral detallado en este territorio; la orientación se calcula sobre la ubicación.", "Detailed polygon unavailable; orientation calculated from coordinates.", "Kein detaillierter Grundriss verfügbar; die Ausrichtung wird anhand der Koordinaten berechnet.", "Tarkkaa kiinteistön pohjakuviota ei ole saatavilla; ilmansuunta lasketaan koordinaattien perusteella.")}
            </p>
          )}
        </div>
      </div>

      {activeFacade && (
        <p style={{ margin: "12px 0 0", fontSize: "1rem", color: "#0B1220", borderLeft: "3px solid #1446A0", paddingLeft: 10 }}>
          <strong>{sideName(activeFacade)}:</strong> {facadeSunTiming(activeFacade.side, lang)}
        </p>
      )}
    </div>
  );
};
