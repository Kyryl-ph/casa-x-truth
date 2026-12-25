import type { SimpleGeoJsonCollection } from "./types";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export function computeSolarPosition(lat: number, lon: number, month1to12: number, hourFloat: number) {
  const dayOfYear = [0, 15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][month1to12] || 172;
  const isDst = month1to12 >= 4 && month1to12 <= 10;
  const tzOffsetHours = lon < -12 ? (isDst ? 1 : 0) : (isDst ? 2 : 1);
  const utcHour = hourFloat - tzOffsetHours;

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
    isDay: elevationDeg > 1
  };
}

/**
 * Project a building's shadow polygon onto the ground given solar azimuth & elevation.
 */
export function buildShadowGeoJson(
  parts: SimpleGeoJsonCollection | undefined,
  lat: number,
  azimuthDeg: number,
  elevationDeg: number
): SimpleGeoJsonCollection {
  if (!parts || parts.features.length === 0 || elevationDeg <= 1) {
    return { type: "FeatureCollection", features: [] };
  }
  const elevClamped = Math.max(8, elevationDeg); // cap ultra-long sunset shadows at 8 deg
  const shadowDirRad = ((azimuthDeg + 180) % 360) * RAD;
  const mPerDegLat = 111132.92;
  const mPerDegLon = 111412.84 * Math.cos(lat * RAD);

  const features = parts.features.map((f) => {
    const h = Number(f.properties.height || 9);
    const lenM = Math.min(95, h / Math.tan(elevClamped * RAD));
    const dxLon = (Math.sin(shadowDirRad) * lenM) / mPerDegLon;
    const dyLat = (Math.cos(shadowDirRad) * lenM) / mPerDegLat;
    const ring = f.geometry.coordinates[0] || [];
    const shifted = ring.map(([lon, la]) => [lon + dxLon, la + dyLat]);
    return {
      type: "Feature" as const,
      properties: { role: "shadow" },
      geometry: { type: "Polygon" as const, coordinates: [shifted] }
    };
  });
  return { type: "FeatureCollection", features };
}

export interface TimelineSlot {
  hour: number;
  state: "night" | "shaded" | "sun";
}

export function computeNeighborShadowTimeline(
  lat: number,
  lon: number,
  month1to12: number,
  targetMidHeightM: number,
  neighbors: SimpleGeoJsonCollection | undefined
): { slots: TimelineSlot[]; sunHours: number; shadedHours: number } {
  const mPerDegLat = 111132.92;
  const mPerDegLon = 111412.84 * Math.cos(lat * RAD);

  // Precompute neighbor centroids + heights relative to target
  const nBoxes = (neighbors?.features || []).map((f) => {
    const ring = f.geometry.coordinates[0] || [];
    const h = Number(f.properties?.height || 12);
    let sx = 0;
    let sz = 0;
    const len = Math.max(1, ring.length - 1);
    for (let i = 0; i < len; i++) {
      sx += (ring[i][0] - lon) * mPerDegLon;
      sz += -((ring[i][1] - lat) * mPerDegLat); // +Z = South
    }
    const cx = sx / len;
    const cz = sz / len;
    return { cx, cz, dist: Math.hypot(cx, cz), h };
  });

  const slots: TimelineSlot[] = [];
  let sunSteps = 0;
  let shadedSteps = 0;

  for (let h = 7.0; h <= 21.0; h += 0.5) {
    const sp = computeSolarPosition(lat, lon, month1to12, h);
    if (!sp.isDay || sp.elevationDeg <= 2) {
      slots.push({ hour: h, state: "night" });
      continue;
    }

    const azRad = sp.azimuthDeg * RAD;
    const dirX = Math.sin(azRad);
    const dirZ = -Math.cos(azRad);
    const tanEl = Math.tan(sp.elevationDeg * RAD);

    let isShaded = false;
    for (const nb of nBoxes) {
      if (nb.dist < 8 || nb.dist > 160) continue;
      // Projection of neighbor along ray toward the sun
      const along = nb.cx * dirX + nb.cz * dirZ;
      if (along <= 6) continue;
      const perp = Math.abs(nb.cx * dirZ - nb.cz * dirX);
      if (perp > 18) continue;
      const shadowReachM = (nb.h - targetMidHeightM) / Math.max(0.06, tanEl);
      if (shadowReachM >= along - 8) {
        isShaded = true;
        break;
      }
    }

    if (isShaded) {
      slots.push({ hour: h, state: "shaded" });
      shadedSteps++;
    } else {
      slots.push({ hour: h, state: "sun" });
      sunSteps++;
    }
  }

  return {
    slots,
    sunHours: Math.round(sunSteps * 0.5 * 10) / 10,
    shadedHours: Math.round(shadedSteps * 0.5 * 10) / 10
  };
}
