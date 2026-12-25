import type { FacadeOrientation } from "./types";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

/**
 * Solar azimuth (deg clockwise from North, 0=N, 90=E, 180=S, 270=W) and elevation (deg)
 * for a given date/local solar-ish Spain civil time (UTC+1 winter, UTC+2 Apr-Oct).
 */
export function computeSolarPosition(lat: number, lon: number, month1to12: number, hourFloat: number) {
  const dayOfYear = [0, 15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][month1to12] || 172;
  const isDst = month1to12 >= 4 && month1to12 <= 10;
  const tzOffsetHours = lon < -12 ? (isDst ? 1 : 0) : (isDst ? 2 : 1); // Canarias vs Peninsula/Baleares
  const utcHour = hourFloat - tzOffsetHours;

  // Fractional year gamma (radians)
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (utcHour - 12) / 24);
  const eqtime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const trueSolarTime = ((utcHour * 60 + eqtime + 4 * lon) % 1440 + 1440) % 1440;
  const hourAngleDeg = trueSolarTime / 4 - 180;
  const ha = hourAngleDeg * RAD;
  const latRad = lat * RAD;

  const cosZenith = Math.max(-1, Math.min(1, Math.sin(latRad) * Math.sin(decl) + Math.cos(latRad) * Math.cos(decl) * Math.cos(ha)));
  const zenith = Math.acos(cosZenith);
  const elevationDeg = 90 - zenith * DEG;

  let azimuthDeg = 0;
  if (Math.sin(zenith) > 1e-5) {
    const cosAz = (Math.sin(latRad) * cosZenith - Math.sin(decl)) / (Math.cos(latRad) * Math.sin(zenith));
    const clamped = Math.max(-1, Math.min(1, cosAz));
    const azFromSouth = Math.acos(clamped) * DEG;
    azimuthDeg = hourAngleDeg > 0 ? (azFromSouth + 180) % 360 : (540 - azFromSouth) % 360;
  }
  return {
    azimuthDeg: Math.round(azimuthDeg * 10) / 10,
    elevationDeg: Math.round(elevationDeg * 10) / 10,
    isDay: elevationDeg > 0.5
  };
}

export function daylightHoursForDayOfYear(lat: number, dayOfYear: number): number {
  const decl = 23.44 * RAD * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const cosH0 = -Math.tan(lat * RAD) * Math.tan(decl);
  if (cosH0 <= -1) return 24;
  if (cosH0 >= 1) return 0;
  const h0 = Math.acos(cosH0) * DEG;
  return Math.round(((2 * h0) / 15) * 10) / 10;
}

export function computeSunSummary(lat: number) {
  return {
    dec21Hours: daylightHoursForDayOfYear(lat, 355),
    jun21Hours: daylightHoursForDayOfYear(lat, 172),
    equinoxHours: daylightHoursForDayOfYear(lat, 80)
  };
}

function compassLabel(deg: number): { es: FacadeOrientation["side"]; en: string } {
  const dirs: Array<{ es: FacadeOrientation["side"]; en: string }> = [
    { es: "Norte", en: "North" },
    { es: "Noreste", en: "Northeast" },
    { es: "Este", en: "East" },
    { es: "Sureste", en: "Southeast" },
    { es: "Sur", en: "South" },
    { es: "Suroeste", en: "Southwest" },
    { es: "Oeste", en: "West" },
    { es: "Noroeste", en: "Northwest" }
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function haversineMeters(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const dLat = (lat2 - lat1) * RAD;
  const dLon = (lon2 - lon1) * RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function polygonAreaM2(ring: number[][]): number {
  if (ring.length < 3) return 0;
  const avgLat = ring.reduce((acc, p) => acc + p[1], 0) / ring.length;
  const mPerDegLat = 111132.92;
  const mPerDegLon = 111412.84 * Math.cos(avgLat * RAD);
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const x1 = ring[i][0] * mPerDegLon;
    const y1 = ring[i][1] * mPerDegLat;
    const x2 = ring[i + 1][0] * mPerDegLon;
    const y2 = ring[i + 1][1] * mPerDegLat;
    area += x1 * y2 - x2 * y1;
  }
  return Math.round(Math.abs(area) / 2);
}

/**
 * Compute building facade orientations from exterior ring ([lon, lat][]).
 */
export function computeFacadeOrientations(ring: number[][]): FacadeOrientation[] {
  if (ring.length < 4) return [];
  // Ensure closed ring & determine signed area for outward normal
  const avgLat = ring.reduce((acc, p) => acc + p[1], 0) / ring.length;
  const mLat = 111132.92;
  const mLon = 111412.84 * Math.cos(avgLat * RAD);
  let signedArea = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    signedArea += (ring[i][0] * mLon) * (ring[i + 1][1] * mLat) - (ring[i + 1][0] * mLon) * (ring[i][1] * mLat);
  }
  const isCCW = signedArea > 0;

  const buckets = new Map<FacadeOrientation["side"], { sideEn: string; len: number; sinSum: number; cosSum: number }>();
  for (let i = 0; i < ring.length - 1; i++) {
    const [lon1, lat1] = ring[i];
    const [lon2, lat2] = ring[i + 1];
    const len = haversineMeters(lon1, lat1, lon2, lat2);
    if (len < 2.2) continue; // skip tiny chamfer edges
    const dx = (lon2 - lon1) * mLon;
    const dy = (lat2 - lat1) * mLat;
    // Outward normal: if CCW, right-hand normal (dy, -dx); if CW, left-hand (-dy, dx)
    const nx = isCCW ? dy : -dy;
    const ny = isCCW ? -dx : dx;
    const azDeg = ((Math.atan2(nx, ny) * DEG) + 360) % 360;
    const azRad = (azDeg * Math.PI) / 180;
    const lbl = compassLabel(azDeg);
    const prev = buckets.get(lbl.es);
    if (prev) {
      prev.sinSum += Math.sin(azRad) * len;
      prev.cosSum += Math.cos(azRad) * len;
      prev.len += len;
    } else {
      buckets.set(lbl.es, {
        sideEn: lbl.en,
        len,
        sinSum: Math.sin(azRad) * len,
        cosSum: Math.cos(azRad) * len
      });
    }
  }
  return [...buckets.entries()]
    .map(([side, v]) => {
      const meanAz = ((Math.atan2(v.sinSum, v.cosSum) * 180) / Math.PI + 360) % 360;
      return {
        side,
        sideEn: v.sideEn,
        azimuthDeg: Math.round(meanAz),
        lengthMeters: Math.round(v.len * 10) / 10
      };
    })
    .sort((a, b) => b.lengthMeters - a.lengthMeters);
}
