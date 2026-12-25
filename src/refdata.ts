// Tablas oficiales que casi nunca cambian, incluidas en el propio Worker.
// Antes se leían de D1 y cada ficha recorría miles de filas: el 11/12/2026, con un pico de visitas,
// se agotó el límite diario gratis y se cayó media web.
// Se regeneran con: node scripts/export-ref-data.mjs
import MUNIS from "./data/ref/municipios.json";
import RADON from "./data/ref/radon.json";
import SISMICIDAD from "./data/ref/sismicidad.json";
import CTE from "./data/ref/cte.json";
import ALQUILER_PROVINCIAL from "./data/ref/alquiler-provincial.json";
import { todayMadrid } from "./schedule";

const alquilerProvincial = new Set(ALQUILER_PROVINCIAL as string[]);

export interface MuniRow {
  slug: string;
  ine_code: string;
  nombre: string;
  provincia: string;
  ccaa: string;
  lat: number;
  lon: number;
  poblacion: number | null;
  renta_neta_media: number | null;
  paro_pct: number | null;
  zona_tensionada: number;
  precio_vivienda_m2: number | null;
  alquiler_info: string | null;
  /** true: Fotocasa no da el municipio y la cifra de alquiler es la media de la provincia. */
  alquiler_provincial?: boolean;
  irav_pct: number | null;
  destacado_inundacion: number;
  destacado_extranjero: number;
  fuente_nota: string | null;
  updated_at: string | null;
  publish_at?: string | null;
}

export interface RadonRow {
  muni_norm: string;
  prov_norm: string;
  municipio: string;
  provincia: string;
  zone: number;
}

export interface SismRow {
  muni_norm: string;
  prov_norm: string;
  municipio: string;
  provincia: string;
  ab_g: number;
  level: string;
}

export interface CteRow {
  provincia_code: string;
  provincia: string;
  zona_invierno: string;
  zona_verano: string;
  heating_kwh_m2_ref: number;
  cooling_kwh_m2_ref: number;
}

/** Ordenados por población, de mayor a menor. Incluye los que aún no están publicados. */
export const allMunis = (MUNIS as unknown as MuniRow[]).map((m) => {
  const provincial = alquilerProvincial.has(m.slug);
  return {
    ...m,
    // La fuente a veces da el importe medio de la compraventa completa en lugar del precio por m²: se descarta.
    precio_vivienda_m2: m.precio_vivienda_m2 && m.precio_vivienda_m2 > 15000 ? null : m.precio_vivienda_m2,
    alquiler_provincial: provincial,
    alquiler_info: provincial && m.alquiler_info ? m.alquiler_info.replace("al mes (", "al mes de media en la provincia (") : m.alquiler_info
  };
});

const radonRows: RadonRow[] = (RADON as unknown as Array<[string, string, string, string, number]>).map(
  ([muni_norm, prov_norm, municipio, provincia, zone]) => ({ muni_norm, prov_norm, municipio, provincia, zone })
);
const sismRows: SismRow[] = (SISMICIDAD as unknown as Array<[string, string, string, string, number, string]>).map(
  ([muni_norm, prov_norm, municipio, provincia, ab_g, level]) => ({ muni_norm, prov_norm, municipio, provincia, ab_g, level })
);

function indexByName<T extends { muni_norm: string }>(rows: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const r of rows) {
    const list = map.get(r.muni_norm);
    if (list) list.push(r);
    else map.set(r.muni_norm, [r]);
  }
  return map;
}
const radonByName = indexByName(radonRows);
const sismByName = indexByName(sismRows);

/** Municipios publicados: sin publish_at o con fecha ya alcanzada (hora de Madrid). */
export function liveMunis(): MuniRow[] {
  const today = todayMadrid();
  return allMunis.filter((m) => !m.publish_at || m.publish_at <= today);
}

function normPlain(s: string): string {
  return s
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const PROV_CODES: Record<string, string> = {
  alava: "01", araba: "01", albacete: "02", alicante: "03", almeria: "04", avila: "05", badajoz: "06", "illes balears": "07", "islas baleares": "07", barcelona: "08",
  burgos: "09", caceres: "10", cadiz: "11", castellon: "12", "ciudad real": "13", cordoba: "14", "a coruna": "15", "la coruna": "15", cuenca: "16", girona: "17", gerona: "17",
  granada: "18", guadalajara: "19", guipuzcoa: "20", huelva: "21", huesca: "22", jaen: "23", leon: "24", lleida: "25", lerida: "25", "la rioja": "26", lugo: "27", madrid: "28",
  malaga: "29", murcia: "30", navarra: "31", ourense: "32", orense: "32", asturias: "33", palencia: "34", "las palmas": "35", pontevedra: "36", salamanca: "37",
  "santa cruz de tenerife": "38", cantabria: "39", segovia: "40", sevilla: "41", soria: "42", tarragona: "43", teruel: "44", toledo: "45", valencia: "46", valladolid: "47",
  vizcaya: "48", zamora: "49", zaragoza: "50", ceuta: "51", melilla: "52"
};
/** Hay municipios con el mismo nombre en dos provincias (Torrent): la provincia decide. */
const sameProv = (r: { prov_norm: string }, code?: string): boolean => {
  const c = PROV_CODES[r.prov_norm.split("/")[0].trim()];
  return !code || !c || c === code;
};
/** Nombres oficiales de hoy que el BOE de 2002 escribe de otra forma. */
const OLD_NAMES: Record<string, string> = {
  palma: "palma de mallorca",
  donostia: "donosita san sebastian", // errata del propio BOE
  "san sebastian": "donosita san sebastian",
  mao: "mahon",
  "mao-mahon": "mahon",
  "santa eularia des riu": "santa eulalia del rio"
};
const withOldNames = (names: string[]): string[] => [
  ...new Set(names.flatMap((n) => [n, ...(n.includes("-") ? [n.replace(/-/g, " ")] : []), ...(OLD_NAMES[n] ? [OLD_NAMES[n]] : [])]))
];

export const radonExact = (names: string[]): RadonRow[] => {
  const exact = names.flatMap((n) => radonByName.get(n) || []);
  if (exact.length) return exact;
  return radonRows.filter((r) => names.some((v) => r.muni_norm.startsWith(`${v}/`) || r.muni_norm.endsWith(`/${v}`)));
};
export const sismExact = (today: string[]): SismRow[] => {
  const names = withOldNames(today);
  const exact = names.flatMap((n) => sismByName.get(n) || []);
  if (exact.length) return exact;
  return sismRows.filter((r) => names.some((v) => r.muni_norm.startsWith(`${v}/`) || r.muni_norm.endsWith(`/${v}`)));
};

export { sameProv };

/** Primera coincidencia exacta y, si no la hay, nombre bilingüe ("sagunto/sagunt"). */
function findByVariants<T extends { muni_norm: string; prov_norm: string }>(rows: T[], index: Map<string, T[]>, variants: string[], code?: string): T | undefined {
  for (const v of variants) {
    const hit = index.get(v)?.find((r) => sameProv(r, code));
    if (hit) return hit;
  }
  return rows.find((r) => sameProv(r, code) && variants.some((v) => r.muni_norm.startsWith(`${v}/`) || r.muni_norm.endsWith(`/${v}`)));
}
/** `code`: dos primeras cifras del código INE. */
export const findRadon = (variants: string[], code?: string) => findByVariants(radonRows, radonByName, variants, code);
export const findSism = (variants: string[], code?: string) => findByVariants(sismRows, sismByName, withOldNames(variants), code);

export const cteByProvince = (code: string): CteRow | null =>
  (CTE as unknown as CteRow[]).find((c) => c.provincia_code === code) || null;

/** Medias de la provincia, con el nombre normalizado como prefijo ("" vale para toda España). */
export function provinceBench(provBase: string) {
  const sism = sismRows.filter((r) => r.prov_norm.startsWith(provBase));
  const radon = radonRows.filter((r) => r.prov_norm.startsWith(provBase));
  const lats = allMunis.filter((m) => normPlain(m.provincia).startsWith(provBase));
  return {
    avgG: sism.length ? sism.reduce((a, r) => a + r.ab_g, 0) / sism.length : null,
    maxG: sism.length ? sism.reduce((a, r) => Math.max(a, r.ab_g), 0) : null,
    radonTotal: radon.length,
    radonZone2: radon.filter((r) => r.zone === 2).length,
    avgLat: lats.length ? lats.reduce((a, m) => a + m.lat, 0) / lats.length : null
  };
}

/** Municipios en las listas oficiales de radón y de norma sísmica (0,04 g o más) para un grupo de provincias. */
export function regionStats(radonProv: string[], sismProv: string[]) {
  const radon = radonRows.filter((r) => radonProv.includes(r.prov_norm));
  return {
    radonTotal: radon.length,
    radonZone2: radon.filter((r) => r.zone === 2).length,
    sismTotal: sismRows.filter((r) => sismProv.includes(r.prov_norm) && r.ab_g >= 0.04).length
  };
}

interface MuniDict {
  exact: Set<string>;
  entries: Array<{ norm: string; official: string }>;
}
let muniDictCache: MuniDict | null = null;

function getMuniDict(): MuniDict {
  if (muniDictCache) return muniDictCache;
  const exact = new Set<string>();
  const seen = new Map<string, string>();
  const addName = (official: string) => {
    const clean = official.trim();
    if (!clean) return;
    const addVariant = (variant: string) => {
      const n = normPlain(variant).replace(/\s+/g, " ");
      if (n.length < 4) return;
      exact.add(n);
      if (!seen.has(n)) seen.set(n, clean);
    };
    addVariant(clean);
    if (clean.includes("/")) {
      for (const part of clean.split("/")) addVariant(part);
    }
  };
  for (const m of allMunis) addName(m.nombre);
  for (const r of radonRows) addName(r.municipio);
  for (const s of sismRows) addName(s.municipio);
  muniDictCache = {
    exact,
    entries: [...seen.entries()].map(([norm, official]) => ({ norm, official }))
  };
  return muniDictCache;
}

function levBounded(a: string, b: string, max: number): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  if (a === b) return 0;
  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[lb];
}

/** Corrige erratas de 1 o 2 letras en nombres de municipio conocidos; null si ya es exacto o no hay coincidencia clara. */
export function fuzzyFindMunicipality(query: string): string | null {
  const qNorm = normPlain(query).replace(/\s+/g, " ");
  if (qNorm.length < 5) return null;
  const dict = getMuniDict();
  if (dict.exact.has(qNorm)) return null;
  const maxD = qNorm.length >= 10 ? 2 : 1;
  let bestOfficial: string | null = null;
  let bestDist = maxD + 1;
  for (const e of dict.entries) {
    if (Math.abs(e.norm.length - qNorm.length) > maxD) continue;
    const d = levBounded(qNorm, e.norm, Math.min(maxD, bestDist - 1));
    if (d < bestDist) {
      bestDist = d;
      bestOfficial = e.official;
      if (d === 1 && qNorm.length < 10) break;
    }
  }
  return bestOfficial;
}
