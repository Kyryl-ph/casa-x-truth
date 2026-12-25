// Temperatura media de la zona a partir de las normales climatologicas de AEMET (estaciones con los 12 meses).
// Datos precalculados en src/data/ref/clima.json con scripts/aemet-normales.mjs y scripts/build-clima.mjs.
// Cero llamadas en directo. Fuente: AEMET. Informacion elaborada utilizando, entre otras, la obtenida de la Agencia Estatal de Meteorologia.
import CLIMA from "./data/ref/clima.json";

interface Estacion {
  id: string;
  n: string;
  p: string;
  lat: number;
  lon: number;
  alt: number;
  ann: number;
  ene: number;
  jul: number;
}

const ESTACIONES = CLIMA as unknown as Estacion[];

/** Distancia maxima a la estacion y diferencia maxima de altitud para que la media sea representativa. */
export const MAX_DIST_KM = 35;
export const MAX_DALT_M = 200;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export interface ClimaZona {
  tempMeanAnnualC: number;
  tempMeanJanC: number;
  tempMeanJulC: number;
  climateStation: { name: string; distanceKm: number; altitudeM: number };
}

/**
 * Estacion de AEMET mas cercana con normales completas. Devuelve null si esta demasiado lejos
 * o a una altitud muy distinta (la temperatura baja unos 0,65 grados por cada 100 m): mejor no dar dato que darlo malo.
 */
export function climaDeLaZona(lat: number, lon: number, elevationM?: number): ClimaZona | null {
  let best: Estacion | null = null;
  let bestD = Infinity;
  for (const e of ESTACIONES) {
    // descarte rapido por cajas de latitud para no calcular todas las distancias
    if (Math.abs(e.lat - lat) > 0.5) continue;
    const d = haversineKm(lat, lon, e.lat, e.lon);
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  if (!best || bestD > MAX_DIST_KM) return null;
  if (typeof elevationM === "number" && Math.abs(best.alt - elevationM) > MAX_DALT_M) return null;
  return {
    tempMeanAnnualC: best.ann,
    tempMeanJanC: best.ene,
    tempMeanJulC: best.jul,
    climateStation: { name: best.n, distanceKm: Math.round(bestD), altitudeM: best.alt }
  };
}
