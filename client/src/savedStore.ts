import type { PropertyPayload } from "./types";

export const OPEN_SAVED_KEY = "cxt_open_saved_v1";

export interface SavedItem {
  rc: string;
  address: string;
  municipality: string;
  province: string;
  lat: number;
  lon: number;
  builtYear: number | null;
  floorsAboveGround: number | null;
  footprintM2: number | null;
  dec21Hours: number;
  floodRisk: string;
  floodAlert: boolean;
  radonZone: number;
  seismAbG: number;
  noiseMaxLn: number | null;
  noiseMaxLden?: number | null;
  annualKwhPerKwp: number | null;
  tempMeanAnnualC?: number | null;
  tempMeanJanC?: number | null;
  tempMeanJulC?: number | null;
  alias?: string;
}

export function toSavedItem(p: PropertyPayload): SavedItem {
  return {
    rc: p.rc,
    address: p.address,
    municipality: p.municipality,
    province: p.province,
    lat: p.lat,
    lon: p.lon,
    builtYear: p.building.builtYear ?? null,
    floorsAboveGround: p.building.floorsAboveGround ?? null,
    footprintM2: p.building.footprintM2 ?? null,
    dec21Hours: p.building.sunSummary.dec21Hours,
    floodRisk: p.flood.highestRisk,
    floodAlert: p.flood.hasAlert,
    radonZone: p.radon.zone,
    seismAbG: p.seismicity.abG,
    noiseMaxLn: p.noise.maxLnDb ?? p.noise.maxLdenDb ?? null,
    noiseMaxLden: p.noise.maxLdenDb ?? null,
    annualKwhPerKwp: p.solarAndClimate.annualKwhPerKwp ?? null,
    tempMeanAnnualC: p.solarAndClimate.tempMeanAnnualC ?? null,
    tempMeanJanC: p.solarAndClimate.tempMeanJanC ?? null,
    tempMeanJulC: p.solarAndClimate.tempMeanJulC ?? null
  };
}

function notifySavedChanged() {
  try {
    window.dispatchEvent(new Event("cxt-saved-changed"));
  } catch {
    // ignore
  }
}

export function loadLocalSaved(): SavedItem[] {
  try {
    const raw = localStorage.getItem(OPEN_SAVED_KEY);
    return raw ? (JSON.parse(raw) as SavedItem[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalItem(item: SavedItem): SavedItem[] {
  const prev = loadLocalSaved();
  const existing = prev.find((x) => x.rc === item.rc);
  const merged: SavedItem = existing?.alias && !item.alias ? { ...item, alias: existing.alias } : item;
  const current = prev.filter((x) => x.rc !== item.rc);
  const next = [merged, ...current].slice(0, 5);
  try {
    localStorage.setItem(OPEN_SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  notifySavedChanged();
  return next;
}

export function updateLocalAlias(rc: string, alias: string): SavedItem[] {
  const clean = alias.slice(0, 40);
  const next = loadLocalSaved().map((x) => (x.rc === rc ? { ...x, alias: clean } : x));
  try {
    localStorage.setItem(OPEN_SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  notifySavedChanged();
  return next;
}

export function clearLocalSaved(): void {
  try {
    localStorage.removeItem(OPEN_SAVED_KEY);
  } catch {
    // ignore storage errors
  }
  notifySavedChanged();
}

export function saveLocalProperty(p: PropertyPayload): SavedItem[] {
  return saveLocalItem(toSavedItem(p));
}

export function removeLocalSaved(rc: string): SavedItem[] {
  const next = loadLocalSaved().filter((x) => x.rc !== rc);
  try {
    localStorage.setItem(OPEN_SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  notifySavedChanged();
  return next;
}
