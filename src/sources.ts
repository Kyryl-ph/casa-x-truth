import { MAX_AGE_DAYS, packPayload, unpackPayload } from "./cache-pack";
import { trackedFetch } from "./api-usage";
import { climaDeLaZona } from "./clima";
import { allMunis, cteByProvince, fuzzyFindMunicipality, provinceBench, radonExact, sameProv, sismExact } from "./refdata";
import { VectorTile } from "@mapbox/vector-tile";
import Protobuf from "pbf";
import type { Env, FacadeOrientation, FloodMatch, NoiseMatch, PropertyPayload, SimpleGeoJsonCollection, SimpleGeoJsonFeature } from "./types";
import { computeFacadeOrientations, computeSunSummary, polygonAreaM2 } from "./solar";
import { classifyInput, inSpain, plusCodeToPoint } from "./geocode-input";
import { catastroFind, catStreetLabel, type CatastroMatch } from "./address-catastro";
import { nearbyAddresses } from "./nearby";

const FORAL_PREFIXES = ["01", "20", "31", "48"];
const FORAL_NAMES: Record<string, string> = {
  "01": "Álava / Araba",
  "20": "Gipuzkoa",
  "31": "Navarra",
  "48": "Bizkaia"
};

export function normText(s: string): string {
  return s
    .trim()
    .replace(/\.$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function muniVariants(muni: string): string[] {
  const n = normText(muni);
  const out = new Set<string>([n]);
  const parts = n.split("/").map((p) => p.trim()).filter(Boolean);
  for (const p of parts) {
    out.add(p);
  }
  if (parts.length === 2) {
    out.add(`${parts[0]}/${parts[1]}`);
    out.add(`${parts[1]}/${parts[0]}`);
  }
  for (const art of ["el ", "la ", "los ", "las ", "a ", "o ", "os ", "as ", "l'", "s'"]) {
    if (n.startsWith(art)) {
      const base = n.slice(art.length).trim();
      out.add(`${base}, ${art.trim()}`);
      out.add(base);
    }
    const suffix = `, ${art.trim()}`;
    if (n.endsWith(suffix)) {
      const base = n.slice(0, -suffix.length).trim();
      out.add(`${art.trim()} ${base}`);
      out.add(base);
    }
  }
  return [...out];
}

export async function geocodeCandidates(q: string): Promise<AddressSuggestion[]> {
  if (/https?:\/\//i.test(q)) return [];
  const list = await ccCandidates(q);
  if (list.length > 0) return list.map(toSuggestion);
  const trimmed = q.trim();
  if (trimmed.length >= 8 && /\s/.test(trimmed)) {
    const locRes = await resolveViaLocalityMuni(trimmed, parseAddressQuery(trimmed));
    if (locRes?.cands.length) return locRes.cands.map(toSuggestion);
  }
  return [];
}

const CC_BASE = "https://www.cartociudad.es/geocoder/api/geocoder";
type CcRaw = Record<string, unknown>;

export interface AddressSuggestion {
  id: string;
  type: string;
  label: string;
  muni: string;
  province: string;
  postalCode: string;
  isForal: boolean;
  /** Metros hasta el punto del enlace (solo en la lista de confirmar casa). */
  distM?: number;
}

export interface ResolvedGeo {
  address: string;
  lat: number;
  lon: number;
  muni: string;
  muniCode: string;
  province: string;
  provinceCode: string;
  postalCode: string;
  isForal: boolean;
  rc?: string;
}

/** La dirección no está tal cual en el callejero oficial. Lleva sugerencias oficiales para elegir. */
export class AddressNotFoundError extends Error {
  code = "address_not_found" as const;
  constructor(
    public suggestions: AddressSuggestion[],
    public officialStreet?: string,
    public near?: { lat: number; lon: number; zoom: number; label: string }
  ) {
    super(
      "No encontramos esa dirección tal cual en el callejero oficial (CartoCiudad)." +
        (officialStreet ? ` En esa zona la vía figura oficialmente como ${officialStreet}.` : "") +
        (suggestions.length
          ? ` Direcciones oficiales parecidas: ${suggestions.map((s) => s.label).join("; ")}.`
          : " Prueba con el nombre oficial de la calle, pega un enlace de Google Maps o marca el punto en el mapa.")
    );
  }
}

/**
 * El enlace de Google Maps solo trae la dirección que calcula Google, no el punto.
 * Esa dirección a veces es la de al lado: se pide confirmar entre las casas oficiales cercanas.
 */
export class LinkConfirmError extends Error {
  code = "link_confirm" as const;
  constructor(
    public googleText: string,
    public suggestions: AddressSuggestion[],
    public near: { lat: number; lon: number; zoom: number; label: string }
  ) {
    super(`El enlace solo trae la dirección que calcula Google (${googleText}). Elige tu casa entre las cercanas.`);
  }
}

export class GeocoderUnavailableError extends Error {
  code = "geocoder_unavailable" as const;
  constructor(msg?: string) {
    super(msg || "El callejero oficial (CartoCiudad) no responde ahora mismo. Inténtalo de nuevo en unos minutos.");
  }
}

function provinceCodeOf(d: CcRaw): string {
  return String(d.provinceCode || String(d.muniCode || "").slice(0, 2) || String(d.postalCode || "").slice(0, 2) || "").padStart(2, "0");
}

function hasRealCoords(d: CcRaw): boolean {
  return inSpain(Number(d.lat), Number(d.lng));
}

function toSuggestion(d: CcRaw): AddressSuggestion {
  const pCode = provinceCodeOf(d);
  return {
    id: String(d.id || ""),
    type: String(d.type || ""),
    label: String(d.address || ""),
    muni: String(d.muni || ""),
    province: String(d.province || ""),
    postalCode: String(d.postalCode || ""),
    isForal: FORAL_PREFIXES.includes(pCode)
  };
}

function toGeo(d: CcRaw, fallbackAddress: string, useParts: boolean): ResolvedGeo {
  const pCode = provinceCodeOf(d);
  const parts = useParts ? [d.tip_via, d.address, d.portalNumber].filter((x) => x !== null && x !== undefined && x !== "").join(" ").trim() : "";
  return {
    address: parts || String(d.address || fallbackAddress),
    lat: Number(d.lat),
    lon: Number(d.lng),
    muni: String(d.muni || d.poblacion || ""),
    muniCode: String(d.muniCode || ""),
    province: String(d.province || ""),
    provinceCode: pCode,
    postalCode: String(d.postalCode || ""),
    isForal: FORAL_PREFIXES.includes(pCode),
    rc: d.refCatastral ? String(d.refCatastral).trim().toUpperCase().slice(0, 14) : undefined
  };
}

function sanitizeForCc(q: string): string {
  return q
    .replace(/["\\[\]{}()*?~^!;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function ccCandidates(q: string, limit = 8): Promise<CcRaw[]> {
  const clean = sanitizeForCc(q);
  if (clean.length < 2) return [];
  const url = `${CC_BASE}/candidates?q=${encodeURIComponent(clean)}&limit=${limit}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    let r: Response;
    try {
      r = await trackedFetch(url, {
        headers: { "User-Agent": "CasaXTruth/1.0" },
        signal: AbortSignal.timeout(5000)
      });
    } catch {
      if (attempt === 0) {
        await new Promise((res) => setTimeout(res, 250));
        continue;
      }
      throw new GeocoderUnavailableError();
    }
    if (r.ok) {
      const list = await r.json().catch(() => []);
      return Array.isArray(list) ? (list as CcRaw[]) : [];
    }
    await r.body?.cancel().catch(() => {});
    if (r.status >= 500 && attempt === 0) {
      await new Promise((res) => setTimeout(res, 250));
      continue;
    }
    throw new GeocoderUnavailableError();
  }
  throw new GeocoderUnavailableError();
}

/** findJsonp devuelve callback({...}) si encuentra y callback([]) si no. */
async function ccFind(id: string, type: string): Promise<CcRaw | null> {
  const url = `${CC_BASE}/findJsonp?id=${encodeURIComponent(id)}&type=${encodeURIComponent(type)}`;
  let r: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      r = await trackedFetch(url, {
        headers: { "User-Agent": "CasaXTruth/1.0" },
        signal: AbortSignal.timeout(5000)
      });
    } catch {
      if (attempt === 0) {
        await new Promise((res) => setTimeout(res, 250));
        continue;
      }
      throw new GeocoderUnavailableError();
    }
    if (r.ok) break;
    await r.body?.cancel().catch(() => {});
    if (r.status >= 500 && attempt === 0) {
      await new Promise((res) => setTimeout(res, 250));
      continue;
    }
    throw new GeocoderUnavailableError();
  }
  if (!r || !r.ok) throw new GeocoderUnavailableError();
  const m = (await r.text()).match(/callback\(([\s\S]*)\)\s*;?\s*$/);
  if (!m) return null;
  try {
    const d = JSON.parse(m[1]);
    if (Array.isArray(d)) return (d[0] as CcRaw) || null;
    return d && typeof d === "object" ? (d as CcRaw) : null;
  } catch {
    return null;
  }
}

const LOCALITY_STOPWORDS = new Set(["espana", "spain", "spanien", "espanja", "bajo", "piso", "puerta", "esc", "escalera", "san", "santa", "los", "las", "del", "dels", "les"]);
// Lo que va detrás de estas palabras es piso, puerta o escalera, no el número del portal.
const FLOOR_MARKERS = new Set([
  "piso", "planta", "pl", "escalera", "esc", "puerta", "pta",
  "izq", "izda", "izquierda", "dcha", "dch", "der", "derecha",
  "bajo", "atico", "at", "acc", "acceso", "entlo", "entresuelo",
  "portal", "bloque", "blq", "fase", "edificio", "edif", "ed",
  "casa", "chalet", "vivienda", "local", "nave"
]);
const NUMBER_WORDS = new Set(["s/n", "sn", "bis", "ter", "num", "no", "n"]);

interface ParsedQuery {
  clean: string;
  number?: number;
  postal?: string;
  locality: string[];
  restSegments: string[];
  tokens: string[];
  withoutNumbers: string;
  /** Solo el nombre de la vía, sin número ni localidad. */
  street: string;
}

const isNum = (t: string) => /^\d{1,4}[a-z]?$/.test(t);

/** Quita de cada parte de la dirección el piso, la puerta y la escalera ("3º B", "2°A", "3-2", "1ro2da", "at1"), y deja el resto. */
function addressSegments(norm: string): string[][] {
  return norm.split(",").map((seg, si) => {
    const words = seg.split(/\s+/).filter(Boolean);
    const out: string[] = [];
    let skipping = false;
    let hasSeenDigit = false;
    words.forEach((w, i) => {
      const cleanW = w.replace(/[^a-z0-9]/g, "");
      const isMarker =
        ((hasSeenDigit || si > 0) && FLOOR_MARKERS.has(cleanW)) ||
        /\d+[ºª°][a-z0-9]*/.test(w) ||
        /^\d+(?:ro|do|to|er|da|ta|ra)(?:\d+(?:da|ra|ta|ro|do|to))?$/.test(cleanW) ||
        /^[123]o$/.test(cleanW) ||
        /^\d{1,2}-\d{1,2}[a-z]?$/.test(w) ||
        /^at\d+$/.test(cleanW);
      if (/\d/.test(w)) hasSeenDigit = true;
      if (isMarker) {
        skipping = true;
        return;
      }
      // Tras un piso o puerta se saltan letras y números sueltos ("B", "2", "izq"); una palabra normal vuelve a contar.
      if (skipping && (w.length <= 2 || /^\d+[a-z]?$/.test(w))) return;
      skipping = false;
      out.push(w);
    });
    return out;
  });
}

const NUM_WORDS: Record<string, number> = {
  uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
  trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21,
  veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28,
  veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100
};

const NUMBER_WORD_PROTECT_PREV = new Set(["el", "la", "los", "las", "de", "del", "calle", "plaza", "avenida", "paseo", "camino", "ronda", "san", "santa"]);
const NUMBER_WORD_PROTECT_NEXT = new Set([
  "de", "del", "cantos", "caminos", "coronas", "palmas", "aguas", "fuentes",
  "torres", "cruces", "picos", "molinos", "reinas", "reyes", "hermanos", "hermanas", "mares"
]);

const STREET_PREFIX_STRICT = new Set([
  "calle", "carrer", "rua", "kalea", "avenida", "avinguda", "hiribidea", "etorbidea",
  "plaza", "praza", "placa", "paseo", "passeig", "camino", "cami", "camin",
  "carretera", "ronda", "pasaje", "passatge", "travesia", "travessera",
  "rambla", "carril", "baixada", "bajada", "estrada"
]);

// Provincias que la gente añade al final ("..., Gondomar, Pontevedra") y que hacen fallar a CartoCiudad.
const PROVINCE_WORDS = new Set([
  "a coruna", "la coruna", "coruna", "alava", "araba", "albacete", "alicante", "alacant", "almeria", "asturias", "avila", "badajoz",
  "baleares", "illes balears", "islas baleares", "barcelona", "bizkaia", "vizcaya", "burgos", "caceres", "cadiz", "cantabria",
  "castellon", "castello", "ciudad real", "cordoba", "cuenca", "gipuzkoa", "guipuzcoa", "girona", "gerona", "granada",
  "guadalajara", "huelva", "huesca", "jaen", "la rioja", "rioja", "las palmas", "leon", "lleida", "lerida", "lugo", "madrid",
  "malaga", "murcia", "navarra", "ourense", "orense", "palencia", "pontevedra", "salamanca", "santa cruz de tenerife", "tenerife",
  "segovia", "sevilla", "soria", "tarragona", "teruel", "toledo", "valencia", "valladolid", "zamora", "zaragoza", "espana", "spain"
]);

/** Limpia la forma de escribir: "c/", "c.", "Av.", "n4", "nº", "2°A", números en letra, puntos separadores, letras pegadas al número. */
function preNormalize(s: string): string {
  let t = ` ${s} `;
  t = t.replace(/["“”«»]/g, " ");
  t = t.replace(/(\d)\s*°/g, "$1º");
  t = t.replace(/([\s,])c\s*\/\s*/g, "$1calle ");
  t = t.replace(/([\s,])c\.\s*/g, "$1calle ");
  t = t.replace(/([\s,])av(?:da?)?\.\s*/g, "$1avenida ");
  t = t.replace(/([\s,])carr\.\s*/g, "$1carretera ");
  t = t.replace(/([\s,])(?:pza|pl)\.\s*/g, "$1plaza ");
  t = t.replace(/([\s,])p[º°]\.?\s*/g, "$1paseo ");
  t = t.replace(/([\s,])dr\.\s*/g, "$1doctor ");
  t = t.replace(/([\s,])c\.?p\.?\s*(?=\d{5}(?=[\s,]|$))/g, "$1");
  t = t.replace(/(\d+)\.\s+/g, "$1, ");
  t = t.replace(/\.\s+(?=numero|num|nro|n[º°])/g, " ");
  t = t.replace(/(?<=[a-z0-9])\.(?=[a-z0-9])/g, " ");
  t = t.replace(/([\s,])acc(?:eso)?\s+[a-z](?=[\s,]|$)/g, "$1");
  t = t.replace(/([\s,])(?:numero|num|nro|no)\.?\s+([a-z]+)(?:\s+y\s+([a-z]+))?(?=[\s,])/g, (m, pre: string, a: string, b?: string) => {
    const va = NUM_WORDS[a];
    if (va === undefined) return m;
    const vb = b !== undefined ? NUM_WORDS[b] : 0;
    if (vb === undefined) return `${pre}${va} y ${b}`;
    return `${pre}${va + vb}`;
  });
  t = t.replace(/([\s,])(?:(?:numero|num|nro|no)\.?\s+|n\s*[º°]\s*\.?\s*|n\.?\s*)(?=\d)/g, "$1");
  t = t.replace(/(\d+)[-+](?=[\s,]|$)/g, "$1");
  t = t.replace(/(\d{1,4})\/\d{1,4}(?=[\s,]|$)/g, "$1");
  t = t.replace(/([a-z]{3,})(\d{1,4})(?=[\s,]|$)/g, "$1 $2");
  t = t.replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").replace(/^[\s,]+|[\s,]+$/g, "").trim();

  // Números escritos en letra sin la palabra "número" (p. ej. "Calle sinesio Delgado tres Madrid"), protegiendo nombres de vía.
  const segs = t.split(", ").map((seg) => {
    if (/\d/.test(seg)) return seg;
    const ws = seg.split(" ").filter(Boolean);
    for (let i = 2; i < ws.length; i++) {
      if (NUMBER_WORD_PROTECT_PREV.has(ws[i - 1])) continue;
      const va = NUM_WORDS[ws[i]];
      if (va === undefined) continue;
      let consumed = 1;
      let val = va;
      if (ws[i + 1] === "y" && ws[i + 2] && NUM_WORDS[ws[i + 2]] !== undefined && va >= 30) {
        val += NUM_WORDS[ws[i + 2]];
        consumed = 3;
      }
      const next = ws[i + consumed];
      if (!next || !NUMBER_WORD_PROTECT_NEXT.has(next)) {
        ws.splice(i, consumed, String(val));
        break;
      }
    }
    return ws.join(" ");
  });
  return segs.join(", ");
}

/** Tras el número del portal: piso, puerta o letra ("7b", "1C", "B8", "b-8", "izq", "at1", "3-2"). */
const isFloorish = (w: string) =>
  /^\d{1,3}[a-z]?$/.test(w) ||
  /^[a-z]$/.test(w) ||
  /^[a-z]-?\d{1,2}$/.test(w) ||
  /^\d+[ºª°][a-z0-9]*$/.test(w) ||
  /^\d{1,2}-\d{1,2}[a-z]?$/.test(w) ||
  /^at\d+$/.test(w) ||
  FLOOR_MARKERS.has(w) ||
  w === "bis";

export function parseAddressQuery(q: string): ParsedQuery {
  const norm = preNormalize(normText(q));
  const tokens = norm.split(/[\s,]+/).filter(Boolean);
  const postal = tokens.find((t) => /^\d{5}$/.test(t));
  // CartoCiudad escribe "Lloma Llarga (Paterna)" y "València/Valencia": se queda el municipio.
  const segs = addressSegments(norm).map((ws) => {
    const joined = ws.join(" ");
    const paren = joined.match(/\(([^)]+)\)/);
    const leadingNum = joined.match(/^(\d{1,4}[a-z]?)\s+/)?.[1];
    const base = paren ? (leadingNum ? `${leadingNum} ${paren[1]}` : paren[1]) : joined;
    const slash = /^[a-z' -]{3,}\/[a-z' -]{3,}(\s+\d+[a-z]?)?$/.test(base) ? base.replace(/^[^/]+\//, "") : base;
    return slash.split(/\s+/).filter((w) => w && !/^\d{5}$/.test(w));
  });

  // ", Pueblo" (lo que deja el buscador al elegir un pueblo): no hay calle, todo es localidad.
  if (/^\s*,/.test(q)) segs.unshift([]);
  // Prefijo de polígono, isla o negocio antes de la calle ("Polígono Industrial X, Calle Y, 7...").
  if (segs.length >= 3 && segs[0].length > 0 && !segs[0].some(isNum) && !STREET_PREFIX_STRICT.has(segs[0][0]) && STREET_PREFIX_STRICT.has(segs[1][0])) {
    segs.shift();
  }

  const notNameNum = (words: string[], k: number) => isNum(words[k]) && !["de", "del", "d'"].includes(words[k + 1] || "");
  let street: string[] = segs[0] || [];
  let rest: string[][] = segs.slice(1);
  let number: number | undefined;

  if (street.length === 1 && isNum(street[0]) && rest.length >= 1) {
    // Número delante de la calle: "5, Calle Mayor, Madrid"
    number = parseInt(street[0], 10);
    street = rest[0] || [];
    rest = rest.slice(1);
  } else {
    const i = street.findIndex((_w, k) => notNameNum(street, k));
    if (i >= 0) {
      number = parseInt(street[i], 10);
      // Lo que va detrás del número sin coma: primero piso o puerta, luego la localidad ("Mayor 5 Madrid").
      const after = street.slice(i + 1);
      let j = 0;
      while (j < after.length && isFloorish(after[j])) j++;
      const tail = after.slice(j);
      street = i > 0 ? street.slice(0, i) : tail.splice(0);
      if (tail.length) rest = [tail, ...rest];
    } else {
      // Número en otra parte: "Mayor, 5, 28013 Madrid" o "Calle Mayor, Madrid 5"
      for (let k = 0; k < rest.length; k++) {
        const idx = rest[k].findIndex((_w, x) => notNameNum(rest[k], x));
        if (idx >= 0) {
          number = parseInt(rest[k][idx], 10);
          rest[k] = rest[k].filter((_w, x) => x !== idx && !(x > idx && isFloorish(rest[k][x])));
          break;
        }
      }
    }
  }
  rest = rest.filter((ws) => ws.length > 0);
  // Quitar "ciudad" final si va detrás de un municipio ("Murcia ciudad" -> "Murcia").
  for (const ws of rest) {
    if (ws.length >= 2 && ws[ws.length - 1] === "ciudad") ws.pop();
  }
  // La provincia al final sobra si ya hay municipio delante.
  while (rest.length >= 2 && PROVINCE_WORDS.has(rest[rest.length - 1].join(" "))) rest.pop();
  if (rest.length === 1 && rest[0].length > 1 && PROVINCE_WORDS.has(rest[0].slice(-1).join(" ")) && !PROVINCE_WORDS.has(rest[0].join(" "))) {
    rest[0] = rest[0].slice(0, -1);
  }

  const locality = rest
    .flat()
    .map((t) => t.replace(/[^a-z'/-]/g, ""))
    .filter((t) => t.length >= 3 && !LOCALITY_STOPWORDS.has(t));
  const streetClean = street.filter((t) => !NUMBER_WORDS.has(t)).join(" ");
  const restClean = rest.map((ws) => ws.filter((t) => !/^\d+[a-z]?$/.test(t)).join(" ")).filter(Boolean);
  const withoutNumbers = [streetClean, ...restClean].filter(Boolean).join(", ");
  const clean = [streetClean + (number !== undefined && streetClean ? ` ${number}` : ""), ...restClean].filter(Boolean).join(", ");
  return { clean, number, postal, locality, restSegments: restClean, tokens: tokens.filter((t) => t.length >= 3), withoutNumbers, street: streetClean };
}

const MUNI_ALIASES: Record<string, string> = {
  "san sebastian": "donostia",
  "palamos i sant joan": "palamos",
  "orihuela costa": "orihuela",
  "la coruna": "a coruna",
  "gerona": "girona",
  "lerida": "lleida",
  "orense": "ourense"
};

const STRIP_TYPE_RE =
  /^(?:calle|carrer|rua|kalea|avenida|avinguda|avda|av|hiribidea|etorbidea|plaza|placa|praza|paseo|passeig|camino|cami|camin|carretera|ctra|ronda|pasaje|passatge|travesia|travessera|rambla|carril|lugar|aldea|barrio|urbanizacion|urb|glorieta|callejon|costanilla|cuesta|senda|vereda)\s+/;
const STRIP_ART_RE = /^(?:de|del|la|las|el|los|da|das|do|dos|d'|l'|els|les)\s+/;

function stripStreetType(street: string): string {
  let s = street.replace(STRIP_TYPE_RE, "").trim();
  while (STRIP_ART_RE.test(s)) {
    const next = s.replace(STRIP_ART_RE, "").trim();
    if (!next) break;
    s = next;
  }
  return s || street;
}

function levDist(a: string, b: string, max: number): number {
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

export function sameMuni(a: string, b: string): boolean {
  if (!a || !b) return false;
  const va = muniVariants(a);
  const vb = new Set(muniVariants(b));
  return va.some((v) => vb.has(v));
}

function placeWords(d: CcRaw): string[] {
  return normText(`${d.muni || ""} ${d.poblacion || ""}`)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !LOCALITY_STOPWORDS.has(w));
}

function localityTerms(pq: ParsedQuery): string[] {
  const terms = [...pq.locality];
  for (const seg of pq.restSegments) {
    const alias = MUNI_ALIASES[normText(seg)];
    if (alias) {
      for (const w of alias.split(/\s+/)) {
        if (w.length >= 3 && !LOCALITY_STOPWORDS.has(w)) terms.push(w);
      }
    }
  }
  const joined = normText(pq.restSegments.join(" "));
  const aliasJoined = MUNI_ALIASES[joined];
  if (aliasJoined) {
    for (const w of aliasJoined.split(/\s+/)) {
      if (w.length >= 3 && !LOCALITY_STOPWORDS.has(w)) terms.push(w);
    }
  }
  return [...new Set(terms)];
}

/** El municipio o núcleo del candidato coincide con lo escrito después de la coma (o con errata de 1-2 letras si fuzzy=true). */
function localityOk(d: CcRaw, pq: ParsedQuery, fuzzy = false): boolean {
  if (pq.locality.length === 0) return true;
  const pw = placeWords(d);
  const words = new Set(pw);
  const terms = localityTerms(pq);
  if (terms.some((t) => t.split(/[/'-]/).some((p) => words.has(p)))) return true;
  if (!fuzzy) return false;
  return terms.some((t) =>
    t.split(/[/'-]/).some((p) => {
      if (p.length < 5) return false;
      const maxD = p.length >= 9 ? 2 : 1;
      return pw.some((w) => w.length >= 5 && levDist(p, w, maxD) <= maxD);
    })
  );
}

/** El municipio o núcleo del candidato aparece en algún sitio de lo escrito (para direcciones sin coma). */
function placeInQuery(d: CcRaw, pq: ParsedQuery): boolean {
  const qWords = new Set(pq.tokens.flatMap((t) => t.split(/[^a-z0-9]+/)));
  return placeWords(d).some((w) => qWords.has(w));
}

function postalOk(d: CcRaw, pq: ParsedQuery): boolean {
  if (!pq.postal || !d.postalCode) return true;
  return String(d.postalCode)
    .split(/\s+/)
    .includes(pq.postal);
}

function rankCandidates(cands: CcRaw[], pq: ParsedQuery): CcRaw[] {
  return cands
    .map((c) => {
      const muniN = normText(String(c.muni || ""));
      const addrN = normText(String(c.address || ""));
      let score = c.type === "portal" ? 4 : c.type === "callejero" ? 2 : 0;
      for (const tok of pq.tokens) {
        if (muniN.includes(tok)) score += 3;
        if (addrN.includes(tok)) score += 1;
      }
      return { c, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c);
}

/** Coordenadas reales de un candidato. Calles y poblaciones llegan con 0,0 y hay que pedirlas aparte. */
async function geoForCandidate(c: CcRaw, fallbackAddress: string): Promise<ResolvedGeo | null> {
  if (hasRealCoords(c)) return toGeo(c, fallbackAddress, false);
  if (!c.id) return null;
  const d = await ccFind(String(c.id), String(c.type || "portal"));
  if (!d || !hasRealCoords(d)) return null;
  return { ...toGeo(d, fallbackAddress, false), address: String(c.address || d.address || fallbackAddress) };
}

/**
 * Cuando el texto no coincide con el callejero (típico en Galicia: Google dice "Barga" y el callejero
 * oficial "LUGAR BARGA-DONAS"), busca la vía oficial de esa zona y sus portales para sugerirlos.
 */
async function officialNearby(pq: ParsedQuery): Promise<{ street?: string; suggestions: CcRaw[]; exact?: CcRaw }> {
  const out: { street?: string; suggestions: CcRaw[]; exact?: CcRaw } = { suggestions: [] };
  if (!pq.withoutNumbers || pq.withoutNumbers.length < 3) return out;
  // CartoCiudad no encuentra nada si al final va la provincia ("..., Gondomar, Pontevedra"): se reintenta sin la última parte.
  const parts = pq.withoutNumbers.split(", ");
  let c2 = rankCandidates(await ccCandidates(pq.withoutNumbers), pq).filter((c) => localityOk(c, pq));
  if (c2.length === 0 && parts.length >= 3) {
    c2 = rankCandidates(await ccCandidates(parts.slice(0, -1).join(", ")), pq).filter((c) => localityOk(c, pq));
  }
  const base = c2.find((c) => c.type === "callejero" || c.type === "poblacion" || c.type === "portal");
  if (!base?.id) return out;
  let street = await ccFind(String(base.id), String(base.type));
  if (street && base.type === "poblacion" && hasRealCoords(street)) {
    const rev = await trackedFetch(`${CC_BASE}/reverseGeocode?lon=${Number(street.lng)}&lat=${Number(street.lat)}`, {
      headers: { "User-Agent": "CasaXTruth/1.0" },
      signal: AbortSignal.timeout(4500)
    })
      .then((r) => (r.ok ? (r.json() as Promise<CcRaw>) : null))
      .catch(() => null);
    street = rev && rev.address ? rev : null;
  }
  if (!street?.address) {
    out.suggestions = c2.filter((c) => c.type === "portal" || c.type === "callejero");
    return out;
  }
  const streetName = [street.tip_via, street.address].filter(Boolean).join(" ");
  const muni = String(street.muni || "");
  out.street = muni ? `${streetName} (${muni})` : streetName;
  const q3 = `${streetName}${pq.number !== undefined ? ` ${pq.number}` : ""}${muni ? `, ${muni}` : ""}`;
  const c3 = (await ccCandidates(q3)).filter((c) => !muni || sameMuni(String(c.muni || ""), muni));
  const exact = c3.filter((c) => c.type === "portal" && Number(c.portalNumber) === pq.number);
  out.suggestions = [...exact, ...c3.filter((c) => !exact.includes(c))];
  // Solo si la vía salió de una calle que coincide con lo escrito (faltaba "Calle", "Avenida"...) y el número existe, se da por buena.
  // Si salió de un núcleo de población, la calle la hemos deducido nosotros: se sugiere, no se elige.
  if (base.type === "callejero" && exact.length > 0) out.exact = exact[0];
  return out;
}

const LOCALITY_BRIDGE_STOP = new Set(["de", "del", "en", "a", "la", "el", "los", "las"]);

/**
 * Cuando alguien busca una localidad o pedanía que no coincide con el nombre del municipio oficial
 * (p. ej. "Calle Ramón y Cajal, Pola de Siero" cuando el municipio en CartoCiudad es "Siero"),
 * resuelve la localidad -> municipio oficial y reconsulta la calle dentro de ese municipio.
 */
async function resolveViaLocalityMuni(
  rawQuery: string,
  pq: ParsedQuery,
  getCc?: (q: string, limit?: number) => Promise<CcRaw[]>
): Promise<{ cands: CcRaw[]; targetMuni: string; targetPob: string; resolvedMunis: MuniRef[] } | null> {
  const fetchCc = getCc || ccCandidates;
  const pairs: Array<{ street: string; locality: string }> = [];
  const seenPairs = new Set<string>();
  const pushPair = (street: string, locality: string) => {
    const s = street.replace(/\s+(?:de|del|en|a)$/i, "").trim();
    const l = locality.trim();
    if (s.length < 3 || l.length < 3) return;
    const key = `${s}|${l}`;
    if (seenPairs.has(key)) return;
    seenPairs.add(key);
    pairs.push({ street: s, locality: l });
  };

  if (rawQuery.includes(",")) {
    const segs = (pq.clean || normText(rawQuery)).split(",").map((s) => s.trim()).filter(Boolean);
    if (segs.length >= 2) {
      pushPair(segs[0], segs.slice(1).join(", "));
      if (segs.length >= 3) pushPair(segs[0], segs[segs.length - 1]);
      if (segs.length >= 3) pushPair(segs[0], segs[segs.length - 2]);
    }
  } else {
    const words = (pq.clean || normText(rawQuery)).split(/\s+/).filter(Boolean);
    for (const len of [3, 2, 1]) {
      if (words.length <= len + 1) continue;
      const locWords = words.slice(-len);
      if (/^\d/.test(locWords[0]) || LOCALITY_BRIDGE_STOP.has(locWords[0])) continue;
      pushPair(words.slice(0, -len).join(" "), locWords.join(" "));
    }
  }

  const resolvedMunis: MuniRef[] = [];
  const seenMunis = new Set<string>();
  let fallbackMuni = "";
  let fallbackPob = "";

  for (const pair of pairs.slice(0, 3)) {
    const locCands = await fetchCc(pair.locality, 6);
    const locNorm = normText(pair.locality);
    const baseLocs = locCands.filter((c) => {
      const t = String(c.type || "").toLowerCase();
      return Boolean(c.muni) && ["poblacion", "municipio", "entidad"].includes(t);
    });
    const exactLocs = baseLocs.filter(
      (c) => sameMuni(String(c.muni || ""), locNorm) || sameMuni(String(c.poblacion || ""), locNorm)
    );
    const sigWords = locNorm.split(/\s+/).filter((w) => w.length >= 3 && !LOCALITY_BRIDGE_STOP.has(w));
    const locs = (
      exactLocs.length > 0
        ? exactLocs
        : baseLocs.filter((c) => {
            const t = String(c.type || "").toLowerCase();
            if (t === "municipio") return false;
            const hay = normText(`${c.poblacion || ""} ${c.muni || ""}`);
            return sigWords.length > 0 && sigWords.every((w) => hay.includes(w));
          })
    ).slice(0, 3);
    for (const loc of locs) {
      const code = String(loc.muniCode || "");
      const targetMuni = String(loc.muni || "");
      const targetPob = String(loc.poblacion || "");
      if (/^\d{5}$/.test(code) && !seenMunis.has(code)) {
        seenMunis.add(code);
        resolvedMunis.push({ code, muni: targetMuni, province: String(loc.province || "") });
      }
      if (!fallbackMuni) {
        fallbackMuni = targetMuni;
        fallbackPob = targetPob;
      }
      const queryStreet = async (st: string) => {
        const sc = await fetchCc(`${st}, ${targetMuni}`, 8);
        return sc.filter((c) => c.id && sameMuni(String(c.muni || ""), targetMuni));
      };
      let filtered = await queryStreet(pair.street);
      if (filtered.length === 0) {
        const core = stripStreetType(pair.street);
        if (core !== pair.street) filtered = await queryStreet(core);
      }
      if (filtered.length > 0) {
        filtered.sort((a, b) => {
          const score = (c: CcRaw) => {
            let sc = c.type === "portal" ? 4 : c.type === "callejero" ? 2 : 0;
            if (pq.number !== undefined && c.type === "portal" && Number(c.portalNumber) === pq.number) sc += 5;
            if (targetPob && normText(String(c.address || c.poblacion || "")).includes(normText(targetPob))) sc += 3;
            return sc;
          };
          return score(b) - score(a);
        });
        return { cands: filtered, targetMuni, targetPob, resolvedMunis };
      }
    }
  }
  if (resolvedMunis.length > 0) {
    return { cands: [], targetMuni: fallbackMuni, targetPob: fallbackPob, resolvedMunis };
  }
  return null;
}

const NOMINATIM_STREET_TYPES = new Set([
  "road",
  "house",
  "building",
  "residential",
  "pedestrian",
  "footway",
  "living_street"
]);

async function nominatimFallback(
  q: string,
  pq: ParsedQuery,
  getCc?: (q: string, limit?: number) => Promise<CcRaw[]>
): Promise<{ geo: ResolvedGeo | null; near?: NearPoint }> {
  const fetchCc = getCc || ccCandidates;
  let r: Response;
  try {
    r = await trackedFetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=es&addressdetails=1&limit=3&q=${encodeURIComponent(pq.clean || q)}`,
      {
        headers: { "User-Agent": "CasaXTruth/1.0 (https://casaxtruth.eu)" },
        signal: AbortSignal.timeout(3500)
      }
    );
  } catch {
    return { geo: null };
  }
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    return { geo: null };
  }
  const items = (await r.json().catch(() => [])) as Array<{
    lat?: string;
    lon?: string;
    addresstype?: string;
    address?: Record<string, string>;
  }>;
  if (!Array.isArray(items)) return { geo: null };
  const hit = items.find((it) => {
    const lat = Number(it.lat);
    const lon = Number(it.lon);
    return inSpain(lat, lon) && (Boolean(it.address?.road) || NOMINATIM_STREET_TYPES.has(String(it.addresstype || "")));
  });
  if (!hit) return { geo: null };

  const lat = Number(hit.lat);
  const lon = Number(hit.lon);
  const road = String(hit.address?.road || "");
  const muniGuess = String(hit.address?.municipality || hit.address?.city || hit.address?.town || hit.address?.village || "");
  const nomNear: NearPoint = {
    lat,
    lon,
    zoom: road ? 17 : 15,
    label: [road, muniGuess].filter(Boolean).join(", ") || q
  };

  if (road && muniGuess) {
    const qCc = `${road}${pq.number !== undefined ? ` ${pq.number}` : ""}, ${muniGuess}`;
    const cands = await fetchCc(qCc, 5).catch(() => [] as CcRaw[]);
    // Con número escrito solo vale ese portal: abrir la casa de al lado es peor que sugerir.
    const ccHit =
      pq.number !== undefined
        ? cands.find((c) => c.type === "portal" && Number(c.portalNumber) === pq.number && sameMuni(String(c.muni || ""), muniGuess))
        : cands.find((c) => sameMuni(String(c.muni || ""), muniGuess));
    if (ccHit) {
      const geo = await geoForCandidate(ccHit, q).catch(() => null);
      if (geo) return { geo, near: nomNear };
    }

    // Puente Nominatim -> Catastro cuando CartoCiudad no tiene el portal.
    const muniHit = cands.find((c) => /^\d{5}$/.test(String(c.muniCode || "")) && sameMuni(String(c.muni || ""), muniGuess))
      || (await fetchCc(muniGuess, 4).catch(() => [] as CcRaw[])).find((c) => /^\d{5}$/.test(String(c.muniCode || "")) && sameMuni(String(c.muni || ""), muniGuess));
    if (muniHit && pq.number !== undefined) {
      const code = String(muniHit.muniCode || "");
      const mRef: MuniRef = { code, muni: String(muniHit.muni || muniGuess), province: String(muniHit.province || "") };
      if (!FORAL_PREFIXES.includes(code.slice(0, 2))) {
        const matches = await catastroFind(road, pq.number, code).catch(() => [] as CatastroMatch[]);
        const rcs = [...new Set(matches.flatMap((x) => x.exact.map((p) => p.rc)))];
        if (rcs.length === 1) {
          const geo = await geoFromCatastroRc(rcs[0], `${catStreetLabel(matches[0].street)} ${pq.number}`, mRef).catch(() => null);
          if (geo) return { geo, near: nomNear };
        }
      }
    }
  }

  // El punto de OpenStreetMap solo se usa si es esa casa (mismo número) o si no se escribió número.
  const osmNumber = parseInt(String(hit.address?.house_number || ""), 10);
  if (pq.number !== undefined && osmNumber !== pq.number) return { geo: null, near: nomNear };

  const rev = await reverseGeocode(lat, lon).catch(() => null);
  const pCode = rev?.provinceCode || "";
  return {
    geo: {
      address: [road, pq.number !== undefined ? String(pq.number) : ""].filter(Boolean).join(" ").trim() || rev?.address || q,
      lat,
      lon,
      muni: rev?.muni || muniGuess,
      muniCode: rev?.muniCode || "",
      province: rev?.province || String(hit.address?.province || hit.address?.state || ""),
      provinceCode: pCode,
      postalCode: rev?.postalCode || String(hit.address?.postcode || ""),
      isForal: rev?.isForal ?? FORAL_PREFIXES.includes(pCode)
    },
    near: nomNear
  };
}

export async function geocodeResolve(qOrId: { q?: string; id?: string; type?: string }): Promise<ResolvedGeo> {
  const q = (qOrId.q || "").trim();

  // Elegido en las sugerencias: se resuelve por id.
  if (qOrId.id) {
    const d = await ccFind(qOrId.id, qOrId.type || "portal");
    if (d && hasRealCoords(d)) {
      const useParts = String(d.type || qOrId.type) === "portal";
      const geo = toGeo(d, q, useParts);
      if (!useParts && q) geo.address = q;
      return geo;
    }
    if (!q) throw new AddressNotFoundError([]);
  }
  if (!q) throw new AddressNotFoundError([]);

  const pq = parseAddressQuery(q);
  const ccCache = new Map<string, CcRaw[]>();
  let ccDown = false;
  const getCc = async (query: string, limit = 8): Promise<CcRaw[]> => {
    const cleanQ = sanitizeForCc(query);
    if (cleanQ.length < 2) return [];
    const key = `${cleanQ}|${limit}`;
    const hit = ccCache.get(key);
    if (hit) return hit;
    try {
      const res = await ccCandidates(cleanQ, limit);
      ccCache.set(key, res);
      return res;
    } catch (e) {
      if (e instanceof GeocoderUnavailableError) {
        ccDown = true;
        return [];
      }
      throw e;
    }
  };

  let ranked = rankCandidates(await getCc(pq.clean || q), pq);
  let pool = ranked.filter((c) => localityOk(c, pq) && postalOk(c, pq));
  if (!ccDown && pq.postal && pq.locality.length === 0 && !pool.some((c) => c.type === "portal" && (pq.number === undefined || Number(c.portalNumber) === pq.number))) {
    const extra = await getCc(`${pq.clean} ${pq.postal}`);
    if (extra.length) {
      ranked = rankCandidates([...ranked, ...extra], pq);
      pool = ranked.filter((c) => localityOk(c, pq) && postalOk(c, pq));
    }
  }

  // Solo se acepta sin preguntar un portal con el número exacto (o, sin número, el mejor resultado),
  // y siempre que su municipio o código postal encaje con lo escrito.
  const placeOk = (c: CcRaw) => {
    if (pq.postal && String(c.postalCode || "") === pq.postal) return true;
    return pq.locality.length > 0 ? true : placeInQuery(c, pq);
  };
  const hit =
    pq.number !== undefined
      ? pool.find((c) => c.type === "portal" && Number(c.portalNumber) === pq.number && placeOk(c))
      : pool.find((c) => (c.type === "portal" || c.type === "callejero") && placeOk(c));
  if (hit) {
    const geo = await geoForCandidate(hit, q);
    if (geo) return geo;
  }

  // Calles únicas en España buscadas sin municipio ni CP: si toda coincidencia apunta a un solo municipio y un solo portal, se abre.
  let uniquePortals: CcRaw[] = [];
  if (pq.locality.length === 0 && !pq.postal && pq.number !== undefined && pq.street.length >= 5) {
    const coreWords = stripStreetType(pq.street)
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !LOCALITY_STOPWORDS.has(w));
    const distWords = coreWords.length ? coreWords : pq.street.split(/\s+/).filter((w) => w.length >= 4);
    const streetMatched = ranked.filter((c) => {
      if ((c.type !== "portal" && c.type !== "callejero") || !c.muni || !distWords.length) return false;
      const addr = normText(String(c.address || ""));
      return distWords.every((w) => addr.includes(w));
    });
    const distinctMunis: string[] = [];
    for (const c of streetMatched) {
      const m = String(c.muni || "");
      if (m && !distinctMunis.some((ex) => sameMuni(ex, m))) distinctMunis.push(m);
    }
    uniquePortals = streetMatched.filter((c) => c.type === "portal" && Number(c.portalNumber) === pq.number);
    if (distinctMunis.length === 1 && uniquePortals.length === 1) {
      const geo = await geoForCandidate(uniquePortals[0], q);
      if (geo) return geo;
    }
  }

  // Reintentos canónicos en CartoCiudad (máx. 3 consultas deduplicadas):
  // sin tipo de vía + alias bilingüe, sin barrio intermedio, municipio corregido, o sin localidad con filtro fuzzy.
  const correctedMunis: string[] = [];
  if (!ccDown && pq.street) {
    const streetCore = stripStreetType(pq.street);
    const numPart = pq.number !== undefined ? ` ${pq.number}` : "";
    const locJoined = pq.restSegments.join(", ");
    const lastSeg = pq.restSegments[pq.restSegments.length - 1] || "";
    const aliasMuni = MUNI_ALIASES[normText(locJoined)] || (lastSeg ? MUNI_ALIASES[normText(lastSeg)] : undefined);

    const retryCandidates: Array<{ query: string; fuzzyMuni?: boolean; targetMuni?: string }> = [];
    if (streetCore !== pq.street) {
      if (locJoined) {
        if (aliasMuni) retryCandidates.push({ query: `${streetCore}${numPart}, ${aliasMuni}` });
        retryCandidates.push({ query: `${streetCore}${numPart}, ${locJoined}` });
      } else {
        retryCandidates.push({ query: `${streetCore}${numPart}` });
      }
    }
    if (pq.restSegments.length >= 2 || (pq.restSegments[0]?.split(" ").length || 0) >= 3) {
      const lastMuni = aliasMuni || (pq.restSegments.length === 1 ? lastSeg.split(" ").pop() || lastSeg : lastSeg);
      if (lastMuni && lastMuni.length >= 3) {
        retryCandidates.push({ query: `${streetCore || pq.street}${numPart}, ${lastMuni}` });
      }
    }
    if (lastSeg) {
      const corr = fuzzyFindMunicipality(lastSeg) || (pq.restSegments.length > 1 ? fuzzyFindMunicipality(locJoined) : null);
      if (corr) {
        correctedMunis.push(corr);
        retryCandidates.push({ query: `${pq.street}${numPart}, ${corr}`, targetMuni: corr });
      }
    }
    if (pq.street.length >= 4 && pq.number !== undefined && pq.locality.length > 0) {
      retryCandidates.push({ query: `${streetCore || pq.street} ${pq.number}`, fuzzyMuni: true });
    }

    const seenQueries = new Set<string>([sanitizeForCc(pq.clean || q).toLowerCase()]);
    let tried = 0;
    for (const rc of retryCandidates) {
      const key = sanitizeForCc(rc.query).toLowerCase();
      if (!key || seenQueries.has(key)) continue;
      seenQueries.add(key);
      if (++tried > 3) break;
      const cands = await getCc(rc.query);
      if (!cands.length) continue;
      ranked = rankCandidates([...ranked, ...cands], pq);
      const valid = cands.filter(
        (c) => (localityOk(c, pq, Boolean(rc.fuzzyMuni)) || (rc.targetMuni ? sameMuni(String(c.muni || ""), rc.targetMuni) : false)) && postalOk(c, pq)
      );
      if (valid.length) {
        pool = [...pool, ...valid];
        let retryHit: CcRaw | undefined;
        if (pq.locality.length === 0 && !pq.postal) {
          const munisSeen: string[] = [];
          for (const c of valid) {
            const m = String(c.muni || "");
            if (m && !munisSeen.some((ex) => sameMuni(ex, m))) munisSeen.push(m);
          }
          const exacts = pq.number !== undefined ? valid.filter((c) => c.type === "portal" && Number(c.portalNumber) === pq.number) : valid;
          if (munisSeen.length === 1 && exacts.length === 1) retryHit = exacts[0];
          else retryHit = exacts.find((c) => placeInQuery(c, pq));
        } else {
          retryHit =
            pq.number !== undefined
              ? valid.find((c) => c.type === "portal" && Number(c.portalNumber) === pq.number)
              : valid.find((c) => c.type === "portal" || c.type === "callejero");
        }
        if (retryHit) {
          const geo = await geoForCandidate(retryHit, q);
          if (geo) return geo;
        }
      }
    }
  }

  const locRes = !ccDown ? await resolveViaLocalityMuni(q, pq, getCc).catch(() => null) : null;
  if (locRes?.cands.length) {
    const locHit =
      pq.number !== undefined
        ? locRes.cands.find((c) => c.type === "portal" && Number(c.portalNumber) === pq.number)
        : locRes.cands[0];
    if (locHit) {
      const geo = await geoForCandidate(locHit, q);
      if (geo) return geo;
    }
  }

  // Catastro: tiene portales que CartoCiudad no tiene (aldeas y bastantes calles de ciudad).
  const munis = await muniCodesFor(
    pq,
    [...pool, ...(locRes?.cands || []), ...ranked],
    locRes?.resolvedMunis || [],
    correctedMunis,
    getCc
  ).catch(() => [] as MuniRef[]);
  let catSug: AddressSuggestion[] = [];
  let catStreetName: string | undefined;
  if (pq.street) {
    for (const m of munis) {
      const matches = await catastroFind(pq.street, pq.number, m.code).catch(() => [] as CatastroMatch[]);
      if (!matches.length) continue;
      const best = matches[0];
      catStreetName = `${catStreetLabel(best.street)} (${m.muni})`;
      // Varias vías pueden llevar a la misma casa (una esquina): si todas dan la misma parcela, es esa.
      const rcs = [...new Set(matches.flatMap((x) => x.exact.map((p) => p.rc)))];
      if (rcs.length === 1 && pq.number !== undefined) {
        const geo = await geoFromCatastroRc(rcs[0], `${catStreetLabel(best.street)} ${pq.number}`, m).catch(() => null);
        if (geo) return geo;
      }
      const seenLbl = new Map<string, number>();
      catSug = matches
        .flatMap((x) => [...x.exact, ...x.near].map((p) => ({ x, p })))
        .slice(0, 6)
        .map(({ x, p }) => {
          const base = `${catStreetLabel(x.street)} ${p.pnp}, ${m.muni}`;
          const n = (seenLbl.get(base) || 0) + 1;
          seenLbl.set(base, n);
          return {
            id: p.rc,
            type: "rc",
            label: n > 1 || x.exact.length > 1 ? `${base} (parcela ${p.rc.slice(0, 7)})` : base,
            muni: m.muni,
            province: m.province,
            postalCode: "",
            isForal: false
          };
        });
      break;
    }
  }

  const usable = (c: CcRaw) => (c.type === "portal" || c.type === "callejero") && !!c.id;
  let officialStreet: string | undefined = catStreetName;
  let nearList: CcRaw[] = [];
  if (!ccDown && pool.filter(usable).length < 3) {
    const near: Awaited<ReturnType<typeof officialNearby>> = await officialNearby(pq).catch((e) => {
      if (e instanceof GeocoderUnavailableError) {
        ccDown = true;
        return { suggestions: [] as CcRaw[] };
      }
      return { suggestions: [] as CcRaw[] };
    });
    officialStreet = near.street || officialStreet;
    nearList = near.suggestions;
    if (near.exact && placeOk(near.exact)) {
      const geo = await geoForCandidate(near.exact, q);
      if (geo) return geo;
    }
  }
  const nomRes = await nominatimFallback(q, pq, getCc).catch(() => ({ geo: null, near: undefined }));
  if (nomRes.geo) return nomRes.geo;

  if (ccDown && !catSug.length && !nearList.length && !pool.length && !nomRes.near) {
    throw new GeocoderUnavailableError();
  }

  // Primero las del Catastro (número real en la vía buscada), luego las de la vía oficial de la zona.
  const seen = new Set<string>();
  const suggestions = [
    ...catSug,
    ...[...uniquePortals, ...nearList, ...(locRes?.cands || []), ...pool]
      .filter((c) => {
        const key = `${c.id}-${c.type}`;
        if (!usable(c) || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(toSuggestion)
  ].slice(0, 6);
  // Sin portal exacto, nunca un callejón sin salida: el punto del pueblo o la calle para marcar la casa en el mapa.
  const near = await nearPoint(pq, munis, ranked, nomRes.near, getCc).catch(() => null);
  throw new AddressNotFoundError(suggestions, officialStreet, near || undefined);
}

/**
 * Cómo acaba hoy una búsqueda, sin calcular la ficha (para el repaso nocturno).
 * ficha: se localiza la casa; ayuda: sugerencias o mapa de la zona; nada: callejón sin salida.
 */
export async function searchOutcome(q: string): Promise<"ficha" | "ayuda" | "nada"> {
  let text = q;
  try {
    const parsed = await classifyInput(q);
    if (parsed?.kind === "point" || parsed?.kind === "rc") return "ficha";
    if (parsed?.kind === "plus") {
      const ref = await geocodeResolve({ q: parsed.locality }).catch(() => null);
      return ref && plusCodeToPoint(parsed.code, ref) ? "ficha" : "nada";
    }
    if (parsed?.kind === "text") {
      // Enlace con solo la dirección de Google: se pide elegir la casa entre las cercanas.
      if (parsed.fallback) return "ayuda";
      await geocodeResolve({ q: parsed.text });
      return "ayuda";
    }
    await geocodeResolve({ q: text });
    return "ficha";
  } catch (e) {
    if (e instanceof AddressNotFoundError && (e.suggestions.length > 0 || e.near)) return "ayuda";
    return "nada";
  }
}

interface MuniRef {
  code: string;
  muni: string;
  province: string;
}

/** Municipios (código INE) que encajan con la localidad escrita o el código postal. Como mucho dos. */
async function muniCodesFor(
  pq: ParsedQuery,
  known: CcRaw[],
  extraMunis: MuniRef[] = [],
  correctedMunis: string[] = [],
  getCc?: (q: string, limit?: number) => Promise<CcRaw[]>
): Promise<MuniRef[]> {
  const fetchCc = getCc || ccCandidates;
  const out = new Map<string, MuniRef>();
  for (const m of extraMunis) {
    if (/^\d{5}$/.test(m.code) && !out.has(m.code)) out.set(m.code, m);
  }
  const add = (c: CcRaw) => {
    const code = String(c.muniCode || "");
    if (/^\d{5}$/.test(code) && !out.has(code)) out.set(code, { code, muni: String(c.muni || ""), province: String(c.province || "") });
  };
  if (pq.locality.length === 0 && !pq.postal) return [...out.values()].slice(0, 2);
  for (const c of known) {
    if ((pq.locality.length > 0 && localityOk(c, pq, true)) || (pq.postal && postalOk(c, pq) && String(c.postalCode || "") === pq.postal)) {
      add(c);
    }
  }
  if (out.size === 0 && pq.locality.length > 0) {
    const locQueries = [pq.restSegments.join(", "), ...correctedMunis].filter((s) => s.length >= 3);
    for (const locText of locQueries) {
      const cands = await fetchCc(locText, 6).catch(() => [] as CcRaw[]);
      for (const c of cands) {
        if (["municipio", "poblacion", "entidad"].includes(String(c.type || "").toLowerCase()) && (localityOk(c, pq, true) || correctedMunis.some((cm) => sameMuni(String(c.muni || ""), cm)))) {
          add(c);
        }
      }
      if (out.size > 0) break;
    }
  }
  if (out.size === 0 && pq.postal) {
    const cpCands = await fetchCc(pq.postal, 3).catch(() => [] as CcRaw[]);
    const cp = cpCands.find((c) => String(c.type || "") === "Codpost" && c.id);
    if (cp?.id) {
      const d = await ccFind(String(cp.id), "Codpost").catch(() => null);
      if (d && hasRealCoords(d)) {
        const rev = await reverseGeocode(Number(d.lat), Number(d.lng)).catch(() => null);
        if (rev && /^\d{5}$/.test(rev.muniCode)) {
          out.set(rev.muniCode, { code: rev.muniCode, muni: rev.muni, province: rev.province });
        }
      }
    }
  }
  return [...out.values()].slice(0, 2);
}

async function geoFromCatastroRc(rc: string, address: string, m: MuniRef): Promise<ResolvedGeo | null> {
  const cat = await fetchCatastroInspire(rc, 0, 0).catch(() => null);
  let lat = cat?.ok ? cat.centroidLat : undefined;
  let lon = cat?.ok ? cat.centroidLon : undefined;
  if (lat === undefined || lon === undefined || !inSpain(lat, lon)) {
    const pc = await fetchCatastroParcelCoords(rc).catch(() => null);
    lat = pc?.lat;
    lon = pc?.lon;
  }
  if (lat === undefined || lon === undefined || !inSpain(lat, lon)) return null;
  const pCode = m.code.slice(0, 2);
  return {
    address: `${address}, ${m.muni}`,
    lat,
    lon,
    muni: m.muni,
    muniCode: m.code,
    province: m.province,
    provinceCode: pCode,
    postalCode: "",
    isForal: FORAL_PREFIXES.includes(pCode),
    rc
  };
}

export interface NearPoint {
  lat: number;
  lon: number;
  zoom: number;
  label: string;
}

/** Punto aproximado (aldea, calle, código postal o municipio) para que la persona marque su casa en el mapa. */
async function nearPoint(
  pq: ParsedQuery,
  munis: MuniRef[],
  ranked: CcRaw[] = [],
  nomNear?: NearPoint,
  getCc?: (q: string, limit?: number) => Promise<CcRaw[]>
): Promise<NearPoint | null> {
  const fetchCc = getCc || ccCandidates;
  const m = munis[0];
  const coordsOf = async (c: CcRaw): Promise<{ lat: number; lon: number } | null> => {
    if (hasRealCoords(c)) return { lat: Number(c.lat), lon: Number(c.lng) };
    if (!c.id) return null;
    const d = await ccFind(String(c.id), String(c.type || ""));
    return d && hasRealCoords(d) ? { lat: Number(d.lat), lon: Number(d.lng) } : null;
  };
  if (m && pq.street) {
    const typed = stripStreetType(pq.street);
    const cands = (await fetchCc(`${typed}, ${m.muni}`, 6)).filter((c) => String(c.muniCode || "") === m.code);
    for (const c of cands) {
      const t = String(c.type || "");
      if (t !== "poblacion" && t !== "callejero" && t !== "portal") continue;
      const p = await coordsOf(c);
      if (p) return { ...p, zoom: t === "poblacion" ? 16 : 17, label: String(c.address || c.poblacion || m.muni) };
    }
  }
  if (m) {
    const cands = (await fetchCc(m.muni, 6)).filter(
      (c) => String(c.muniCode || "") === m.code && ["municipio", "poblacion"].includes(String(c.type || "").toLowerCase())
    );
    // Primero el núcleo que se llama como el municipio (suele ser la capital del concejo)
    cands.sort((a, b) => Number(normText(String(b.poblacion || "")) === normText(m.muni)) - Number(normText(String(a.poblacion || "")) === normText(m.muni)));
    for (const c of cands.slice(0, 2)) {
      const p = await coordsOf(c);
      if (p) return { ...p, zoom: 14, label: m.muni };
    }
  }
  if (!pq.street && pq.postal) {
    const cpCands = ranked.length ? ranked : await fetchCc(pq.postal, 3).catch(() => [] as CcRaw[]);
    const cp = cpCands.find((c) => String(c.type || "") === "Codpost" && c.id);
    if (cp) {
      const p = await coordsOf(cp);
      if (p) return { ...p, zoom: 14, label: pq.postal };
    }
  }
  if (pq.number === undefined && pq.withoutNumbers.length >= 3) {
    const placeCands = ranked.length ? ranked : await fetchCc(pq.withoutNumbers, 5).catch(() => [] as CcRaw[]);
    for (const c of placeCands) {
      const t = String(c.type || "").toLowerCase();
      if (!["poblacion", "municipio", "toponimo", "callejero", "entidad"].includes(t)) continue;
      const p = await coordsOf(c);
      if (p) return { ...p, zoom: 15, label: String(c.address || c.poblacion || c.muni || pq.withoutNumbers) };
    }
  }
  if (nomNear && inSpain(nomNear.lat, nomNear.lon)) return nomNear;
  return null;
}

export async function reverseGeocode(lat: number, lon: number) {
  const r = await trackedFetch(
    `https://www.cartociudad.es/geocoder/api/geocoder/reverseGeocode?lon=${lon}&lat=${lat}`,
    { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) }
  );
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    return null;
  }
  const d = (await r.json()) as Record<string, string | number>;
  const pCode = String(d.provinceCode || String(d.muniCode || "").slice(0, 2) || String(d.postalCode || "").slice(0, 2) || "").padStart(2, "0");
  return {
    address: [d.tip_via, d.address, d.portalNumber].filter(Boolean).join(" ").trim() || `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
    lat,
    lon,
    muni: String(d.muni || d.poblacion || ""),
    muniCode: String(d.muniCode || ""),
    province: String(d.province || ""),
    provinceCode: pCode,
    postalCode: String(d.postalCode || ""),
    isForal: FORAL_PREFIXES.includes(pCode),
    // Portal oficial más cercano (puede estar en otra parcela que el punto).
    portal:
      d.type === "portal" && d.refCatastral && inSpain(Number(d.lat), Number(d.lng))
        ? { rc: String(d.refCatastral).trim().toUpperCase().slice(0, 14), lat: Number(d.lat), lon: Number(d.lng) }
        : undefined
  };
}

function distanceM(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dy = (lat2 - lat1) * 111320;
  const dx = (lon2 - lon1) * 111320 * Math.cos((lat1 * Math.PI) / 180);
  return Math.hypot(dx, dy);
}

/** true si Catastro tiene algún edificio en la parcela. */
async function parcelHasBuilding(rc: string): Promise<boolean> {
  const r = await trackedFetch(
    `https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&STOREDQUERY_ID=GetBuildingByParcel&REFCAT=${encodeURIComponent(rc.slice(0, 14))}&SRSNAME=EPSG:4326`,
    { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) }
  );
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    return true; // ante la duda, no se cambia de parcela
  }
  const xml = await r.text();
  // Solo cuenta como "sin edificio" una respuesta válida y vacía; un error de Catastro no.
  if (!/FeatureCollection/.test(xml) || /ExceptionReport/.test(xml)) return true;
  return /<gml:posList/.test(xml);
}

async function fetchRcByCoords(lat: number, lon: number): Promise<string | null> {
  const u = `https://ovc.catastro.meh.es/ovcservweb/OVCSWLocalizacionRC/OVCCoordenadas.asmx/Consulta_RCCOOR?SRS=EPSG:4326&Coordenada_X=${lon}&Coordenada_Y=${lat}`;
  const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    throw new Error(`Catastro OVC HTTP ${r.status}`);
  }
  const xml = await r.text();
  const pc1 = xml.match(/<pc1>([^<]+)<\/pc1>/)?.[1]?.trim();
  const pc2 = xml.match(/<pc2>([^<]+)<\/pc2>/)?.[1]?.trim();
  if (pc1 && pc2) return `${pc1}${pc2}`;
  return null;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function fetchCatastroParcelCoords(
  rc14: string
): Promise<{ lat?: number; lon?: number; ldt?: string; unavailable?: boolean } | null> {
  let unavailable = false;
  try {
    const u = `https://ovc.catastro.meh.es/ovcservweb/OVCSWLocalizacionRC/OVCCoordenadas.asmx/Consulta_CPMRC?Provincia=&Municipio=&SRS=EPSG:4326&RC=${encodeURIComponent(rc14)}`;
    const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
    if (!r.ok) {
      await r.body?.cancel().catch(() => {});
      unavailable = r.status >= 500;
    } else {
      const xml = await r.text();
      if (/<html|<!doctype/i.test(xml)) {
        unavailable = true;
      } else {
        const des = xml.match(/<des>([\s\S]*?)<\/des>/)?.[1] || "";
        if (/problemas\s+t[eé]cnicos|mantenimiento|no\s+disponible/i.test(des)) {
          unavailable = true;
        }
        const xStr = xml.match(/<xcen>([^<]+)<\/xcen>/)?.[1]?.trim();
        const yStr = xml.match(/<ycen>([^<]+)<\/ycen>/)?.[1]?.trim();
        const rawLdt = xml.match(/<ldt>([^<]+)<\/ldt>/)?.[1]?.trim();
        const ldt = rawLdt ? decodeXmlEntities(rawLdt).replace(/\s+/g, " ").trim() : undefined;
        const lon = xStr ? Number(xStr.replace(",", ".")) : NaN;
        const lat = yStr ? Number(yStr.replace(",", ".")) : NaN;
        if (inSpain(lat, lon)) return { lat, lon, ldt };
      }
    }
  } catch {
    unavailable = true;
  }

  // Fallback a WFS Parcela (INSPIRE CadastralParcel) por si CPMRC no devuelve centroide
  try {
    const wfsUrl = `https://ovc.catastro.meh.es/INSPIRE/wfsCP.aspx?service=WFS&version=2.0.0&request=GetFeature&STOREDQUERY_ID=GetParcel&REFCAT=${encodeURIComponent(rc14)}&SRSNAME=EPSG:4326`;
    const r = await trackedFetch(wfsUrl, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
    if (!r.ok) {
      await r.body?.cancel().catch(() => {});
      return unavailable || r.status >= 500 ? { unavailable: true } : null;
    }
    const xml = await r.text();
    if (/<html|<!doctype/i.test(xml)) return { unavailable: true };
    if (/FeatureCollection/.test(xml)) {
      const pos = xml.match(/<gml:posList[^>]*>([^<]+)<\/gml:posList>/)?.[1];
      if (pos) {
        const ring = parsePosListToRing(pos);
        if (ring.length >= 3) {
          const pts = ring.length >= 4 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? ring.slice(0, -1) : ring;
          const lon = pts.reduce((a, p) => a + p[0], 0) / pts.length;
          const lat = pts.reduce((a, p) => a + p[1], 0) / pts.length;
          if (inSpain(lat, lon)) return { lat, lon };
        }
      }
    }
  } catch {
    unavailable = true;
  }
  return unavailable ? { unavailable: true } : null;
}

function parsePosListToRing(posListStr: string): number[][] {
  const nums = posListStr.trim().split(/\s+/).map(Number).filter(Number.isFinite);
  const ring: number[][] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const a = nums[i];
    const b = nums[i + 1];
    // Catastro INSPIRE EPSG:4326 returns lat lon; Spain lat is > 25, lon is [-19, 5]
    if (a > 25 && Math.abs(b) < 20) {
      ring.push([b, a]); // [lon, lat]
    } else {
      ring.push([a, b]);
    }
  }
  return ring;
}

async function fetchCatastroInspire(rc: string, fallbackLat: number, fallbackLon: number) {
  const rc14 = rc.slice(0, 14);
  const [bRes, pRes] = await Promise.allSettled([
    trackedFetch(
      `https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&STOREDQUERY_ID=GetBuildingByParcel&REFCAT=${encodeURIComponent(rc14)}&SRSNAME=EPSG:4326`,
      { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) }
    ).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`WFS BU ${r.status}`)))),
    trackedFetch(
      `https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&STOREDQUERY_ID=GetBuildingPartByParcel&REFCAT=${encodeURIComponent(rc14)}&SRSNAME=EPSG:4326`,
      { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) }
    ).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`WFS Part ${r.status}`))))
  ]);

  const bXml = bRes.status === "fulfilled" ? bRes.value : "";
  const pXml = pRes.status === "fulfilled" ? pRes.value : "";

  const builtYearMatch = bXml.match(/<bu-core2d:beginning>(\d{4})/)?.[1];
  const builtYear = builtYearMatch ? Number(builtYearMatch) : undefined;
  const dwellingsMatch = bXml.match(/<bu-ext2d:numberOfDwellings>(\d+)/)?.[1];
  const dwellings = dwellingsMatch ? Number(dwellingsMatch) : undefined;
  const useRaw = bXml.match(/<bu-ext2d:currentUse>([^<]+)/)?.[1]?.trim();
  const useLabel = useRaw === "1_residential" ? "Residencial" : useRaw || undefined;

  // Building footprint posLists
  const posLists = [...bXml.matchAll(/<gml:posList[^>]*>([^<]+)<\/gml:posList>/g)].map((m) => parsePosListToRing(m[1]));
  const mainRing = posLists[0] || [];
  const footprintM2 = mainRing.length >= 4 ? polygonAreaM2(mainRing) : undefined;
  const facades: FacadeOrientation[] = mainRing.length >= 4 ? computeFacadeOrientations(mainRing) : [];

  // Building parts with individual floor heights for 3D extrusion
  const partBlocks = [...pXml.matchAll(/<bu-ext2d:BuildingPart[^>]*>([\s\S]*?)<\/bu-ext2d:BuildingPart>/g)];
  const partsFeatures: SimpleGeoJsonFeature[] = [];
  let maxFloorsAbove = 0;
  let maxFloorsBelow = 0;
  let builtAreaM2 = 0;

  for (const m of partBlocks) {
    const block = m[1];
    const fa = Number(block.match(/<bu-ext2d:numberOfFloorsAboveGround>(\d+)/)?.[1] || 0);
    const fb = Number(block.match(/<bu-ext2d:numberOfFloorsBelowGround>(\d+)/)?.[1] || 0);
    if (fa > maxFloorsAbove) maxFloorsAbove = fa;
    if (fb > maxFloorsBelow) maxFloorsBelow = fb;
    const partPos = block.match(/<gml:posList[^>]*>([^<]+)<\/gml:posList>/)?.[1];
    if (partPos) {
      const ring = parsePosListToRing(partPos);
      if (ring.length >= 4) {
        const partArea = polygonAreaM2(ring);
        if (fa > 0) builtAreaM2 += partArea * fa;
        partsFeatures.push({
          type: "Feature",
          properties: {
            floors: Math.max(1, fa),
            height: Math.max(3.2, fa * 3.1),
            role: "target"
          },
          geometry: { type: "Polygon", coordinates: [ring] }
        });
      }
    }
  }

  // Fallback height from building element if parts empty
  const bFloors = Number(bXml.match(/<bu-ext2d:numberOfFloorsAboveGround>(\d+)/)?.[1] || 0);
  const floorsAboveGround = maxFloorsAbove || bFloors || undefined;
  const floorsBelowGround = maxFloorsBelow || Number(bXml.match(/<bu-ext2d:numberOfFloorsBelowGround>(\d+)/)?.[1] || 0) || undefined;

  const footprintGeoJson: SimpleGeoJsonCollection = {
    type: "FeatureCollection",
    features:
      mainRing.length >= 4
        ? [
            {
              type: "Feature",
              properties: {
                floors: floorsAboveGround || 3,
                height: (floorsAboveGround || 3) * 3.1,
                role: "target"
              },
              geometry: { type: "Polygon", coordinates: [mainRing] }
            }
          ]
        : []
  };

  // Centroid from footprint if available
  let centroidLat = fallbackLat;
  let centroidLon = fallbackLon;
  if (mainRing.length >= 4) {
    const unique = mainRing.slice(0, -1);
    centroidLon = unique.reduce((a, p) => a + p[0], 0) / unique.length;
    centroidLat = unique.reduce((a, p) => a + p[1], 0) / unique.length;
  }

  return {
    ok: bXml.includes("FeatureCollection") && mainRing.length >= 4,
    centroidLat,
    centroidLon,
    builtYear,
    dwellings,
    useLabel,
    floorsAboveGround,
    floorsBelowGround,
    footprintM2,
    builtAreaM2: builtAreaM2 > 0 ? Math.round(builtAreaM2) : footprintM2 && floorsAboveGround ? footprintM2 * floorsAboveGround : undefined,
    facades,
    primaryFacade: facades[0]?.side,
    footprintGeoJson,
    partsGeoJson: {
      type: "FeatureCollection" as const,
      features: partsFeatures.length > 0 ? partsFeatures : footprintGeoJson.features
    }
  };
}

async function fetchCatastroNeighbors(lat: number, lon: number, excludeRc14: string): Promise<SimpleGeoJsonCollection> {
  const empty: SimpleGeoJsonCollection = { type: "FeatureCollection", features: [] };
  const dLat = 0.00072; // ~80 m N/S
  const dLon = 0.00090; // ~77 m E/W at Spanish latitudes
  const u = `https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&TYPENAMES=bu:BuildingPart&SRSNAME=EPSG:4326&COUNT=100&BBOX=${lat - dLat},${lon - dLon},${lat + dLat},${lon + dLon}`;
  try {
    const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
    if (!r.ok) {
      await r.body?.cancel().catch(() => {});
      return empty;
    }
    const xml = await r.text();
    const partBlocks = [...xml.matchAll(/<bu-ext2d:BuildingPart[^>]*>([\s\S]*?)<\/bu-ext2d:BuildingPart>/g)];
    const items: Array<{ dist2: number; feature: SimpleGeoJsonFeature }> = [];

    for (const m of partBlocks) {
      const block = m[1];
      const localId = block.match(/<base:localId>([^<]+)<\/base:localId>/)?.[1]?.trim() || "";
      if (excludeRc14 && localId.startsWith(excludeRc14)) continue;

      const fa = Number(block.match(/<bu-ext2d:numberOfFloorsAboveGround>(\d+)/)?.[1] || 0);
      if (fa <= 0) continue; // skip underground/courtyard slabs without above-ground volume
      const partPos = block.match(/<gml:posList[^>]*>([^<]+)<\/gml:posList>/)?.[1];
      if (!partPos) continue;
      const ring = parsePosListToRing(partPos);
      if (ring.length < 4) continue;

      const [vLon, vLat] = ring[0];
      const dLonM = (vLon - lon) * 85000;
      const dLatM = (vLat - lat) * 111000;
      const dist2 = dLonM * dLonM + dLatM * dLatM;

      items.push({
        dist2,
        feature: {
          type: "Feature",
          properties: {
            floors: Math.max(1, fa),
            height: Math.max(3.2, fa * 3.1),
            role: "neighbor"
          },
          geometry: { type: "Polygon", coordinates: [ring] }
        }
      });
    }

    items.sort((a, b) => a.dist2 - b.dist2);
    return {
      type: "FeatureCollection",
      features: items.slice(0, 85).map((x) => x.feature)
    };
  } catch {
    return empty;
  }
}

let cachedOfmTileUrl: { tpl: string; at: number } | null = null;

async function getOfmTileTemplate(): Promise<string> {
  const now = Date.now();
  if (cachedOfmTileUrl && now - cachedOfmTileUrl.at < 3600_000) {
    return cachedOfmTileUrl.tpl;
  }
  const res = await trackedFetch("https://tiles.openfreemap.org/planet", {
    headers: { "User-Agent": "CasaXTruth/1.0" },
    signal: AbortSignal.timeout(4500)
  });
  if (!res.ok) throw new Error(`OpenFreeMap TileJSON HTTP ${res.status}`);
  const data = (await res.json()) as { tiles?: string[] };
  const tpl = data.tiles?.[0];
  if (!tpl) throw new Error("OpenFreeMap TileJSON missing tiles[0]");
  cachedOfmTileUrl = { tpl, at: now };
  return tpl;
}

function pointInRing(lon: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const denom = yj - yi || 1e-12;
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / denom + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function ringCentroid(ring: number[][]): [number, number] {
  const len = Math.max(1, ring.length - 1);
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < len; i++) {
    sx += ring[i][0];
    sy += ring[i][1];
  }
  return [sx / len, sy / len];
}

async function decodeTileBuffer(buf: ArrayBuffer): Promise<Uint8Array> {
  const bytes = new Uint8Array(buf);
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Response(bytes).body?.pipeThrough(new DecompressionStream("gzip"));
    if (stream) {
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }
  }
  return bytes;
}

interface OfmCandidatePoly {
  ring: number[][];
  cLon: number;
  cLat: number;
  distM: number;
  areaM2: number;
  renderHeight: number;
  inside: boolean;
}

interface OfmBuildingsResult {
  target: {
    ring: number[][];
    centroidLat: number;
    centroidLon: number;
    floorsAboveGround?: number;
    footprintM2?: number;
    builtAreaM2?: number;
    facades: FacadeOrientation[];
    primaryFacade?: string;
    footprintGeoJson: SimpleGeoJsonCollection;
    partsGeoJson: SimpleGeoJsonCollection;
  } | null;
  neighbors: Array<{ distM: number; cLon: number; cLat: number; feature: SimpleGeoJsonFeature }>;
}

async function fetchOpenFreeMapBuildings(
  lat: number,
  lon: number,
  opts?: { baseRadiusM?: number; sparseRadiusM?: number; minNeighborsBeforeExpand?: number; maxFeatures?: number }
): Promise<OfmBuildingsResult> {
  const empty: OfmBuildingsResult = { target: null, neighbors: [] };
  const baseRadiusM = opts?.baseRadiusM ?? 200;
  const sparseRadiusM = opts?.sparseRadiusM ?? 320;
  const minNeighborsBeforeExpand = opts?.minNeighborsBeforeExpand ?? 12;
  const maxFeatures = opts?.maxFeatures ?? 150;

  try {
    const tpl = await getOfmTileTemplate();
    const z = 14;
    const n = Math.pow(2, z);
    const mPerDegLat = 111132.92;
    const mPerDegLon = 111412.84 * Math.cos((lat * Math.PI) / 180);
    const dLat = sparseRadiusM / mPerDegLat;
    const dLon = sparseRadiusM / mPerDegLon;

    const lonToX = (lo: number) => Math.max(0, Math.min(n - 1, Math.floor(((lo + 180) / 360) * n)));
    const latToY = (la: number) => {
      const r = (la * Math.PI) / 180;
      return Math.max(0, Math.min(n - 1, Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n)));
    };

    const xMin = lonToX(lon - dLon);
    const xMax = lonToX(lon + dLon);
    const yMin = latToY(lat + dLat);
    const yMax = latToY(lat - dLat);

    const coords: Array<{ x: number; y: number }> = [];
    for (let tx = xMin; tx <= xMax; tx++) {
      for (let ty = yMin; ty <= yMax; ty++) {
        coords.push({ x: tx, y: ty });
      }
    }

    const tileBuffers = await Promise.allSettled(
      coords.map(async ({ x, y }) => {
        const u = tpl.replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
        const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
        if (!r.ok) throw new Error(`OFM tile HTTP ${r.status}`);
        return { x, y, raw: await r.arrayBuffer() };
      })
    );

    const rawPolys: OfmCandidatePoly[] = [];
    for (const settled of tileBuffers) {
      if (settled.status !== "fulfilled") continue;
      const { x, y, raw } = settled.value;
      const bytes = await decodeTileBuffer(raw);
      const tile = new VectorTile(new Protobuf(bytes));
      const bLayer = tile.layers.building;
      if (!bLayer) continue;

      for (let i = 0; i < bLayer.length; i++) {
        const f = bLayer.feature(i);
        if (f.type !== 3) continue;
        const gj = f.toGeoJSON(x, y, z);
        const rings: number[][][] = [];
        if (gj.geometry.type === "Polygon" && Array.isArray(gj.geometry.coordinates)) {
          const outer = (gj.geometry.coordinates as number[][][])[0];
          if (outer) rings.push(outer);
        } else if (gj.geometry.type === "MultiPolygon" && Array.isArray(gj.geometry.coordinates)) {
          for (const poly of gj.geometry.coordinates as number[][][][]) {
            if (poly?.[0]) rings.push(poly[0]);
          }
        }
        const renderHeight = Number(f.properties?.render_height || 0);
        for (const ring of rings) {
          if (ring.length < 4) continue;
          const [cLon, cLat] = ringCentroid(ring);
          const distM = Math.hypot((cLon - lon) * mPerDegLon, (cLat - lat) * mPerDegLat);
          if (distM > sparseRadiusM) continue;
          rawPolys.push({
            ring,
            cLon,
            cLat,
            distM,
            areaM2: polygonAreaM2(ring),
            renderHeight: Number.isFinite(renderHeight) ? renderHeight : 0,
            inside: pointInRing(lon, lat, ring)
          });
        }
      }
    }

    if (rawPolys.length === 0) return empty;

    // Deduplicate polygons clipped across tile seams by preferring the larger polygon within 4 m
    rawPolys.sort((a, b) => b.areaM2 - a.areaM2);
    const deduped: OfmCandidatePoly[] = [];
    for (const poly of rawPolys) {
      const dup = deduped.some((existing) => {
        const dM = Math.hypot((poly.cLon - existing.cLon) * mPerDegLon, (poly.cLat - existing.cLat) * mPerDegLat);
        return dM < 4;
      });
      if (!dup) deduped.push(poly);
    }

    const insideHits = deduped.filter((p) => p.inside);
    let targetPoly: OfmCandidatePoly | undefined;
    if (insideHits.length > 0) {
      insideHits.sort((a, b) => (b.renderHeight !== a.renderHeight ? b.renderHeight - a.renderHeight : a.distM - b.distM));
      targetPoly = insideHits[0];
    } else {
      const nearHits = deduped.filter((p) => p.distM <= 24).sort((a, b) => a.distM - b.distM);
      targetPoly = nearHits[0];
    }

    let target: OfmBuildingsResult["target"] = null;
    if (targetPoly) {
      const heightM = Math.max(6, targetPoly.renderHeight > 0 ? targetPoly.renderHeight : 10);
      const floors = targetPoly.renderHeight >= 7 ? Math.max(1, Math.round(targetPoly.renderHeight / 3.1)) : undefined;
      const facades = computeFacadeOrientations(targetPoly.ring);
      const footprintM2 = Math.round(targetPoly.areaM2);
      const feat: SimpleGeoJsonFeature = {
        type: "Feature",
        properties: {
          floors: floors || Math.max(1, Math.round(heightM / 3.1)),
          height: heightM,
          role: "target"
        },
        geometry: { type: "Polygon", coordinates: [targetPoly.ring] }
      };
      const fc: SimpleGeoJsonCollection = { type: "FeatureCollection", features: [feat] };
      target = {
        ring: targetPoly.ring,
        centroidLat: targetPoly.cLat,
        centroidLon: targetPoly.cLon,
        floorsAboveGround: floors,
        footprintM2,
        builtAreaM2: footprintM2 && floors ? footprintM2 * floors : undefined,
        facades,
        primaryFacade: facades[0]?.side,
        footprintGeoJson: fc,
        partsGeoJson: fc
      };
    }

    const otherPolys = deduped.filter((p) => p !== targetPoly);
    const inBase = otherPolys.filter((p) => p.distM <= baseRadiusM);
    const selectedNeighbors = inBase.length >= minNeighborsBeforeExpand ? inBase : otherPolys;
    selectedNeighbors.sort((a, b) => a.distM - b.distM);

    const neighbors = selectedNeighbors.slice(0, maxFeatures).map((nb) => {
      const h = Math.max(4, nb.renderHeight > 0 ? nb.renderHeight : 9);
      return {
        distM: nb.distM,
        cLon: nb.cLon,
        cLat: nb.cLat,
        feature: {
          type: "Feature" as const,
          properties: {
            floors: Math.max(1, Math.round(h / 3.1)),
            height: h,
            role: "neighbor" as const
          },
          geometry: { type: "Polygon" as const, coordinates: [nb.ring] }
        }
      };
    });

    return { target, neighbors };
  } catch {
    return empty;
  }
}

function parseMitecoPlainBlocks(txt: string): Array<{ layer: string; props: Record<string, string> }> {
  if (!txt || txt.includes("no features were found") || txt.includes("ServiceException")) return [];
  const blocks: Array<{ layer: string; props: Record<string, string> }> = [];
  const sections = txt.split(/Results for FeatureType '([^']+)':/);
  for (let i = 1; i + 1 < sections.length; i += 2) {
    const layer = sections[i];
    const body = sections[i + 1];
    const props: Record<string, string> = {};
    for (const line of body.split(/\r?\n/)) {
      const m = line.match(/^([a-zA-Z0-9_]+)\s*=\s*(.+)$/);
      if (m && m[1] !== "shape" && m[1] !== "gdb_geomattr_data") {
        props[m[1]] = m[2].trim();
      }
    }
    blocks.push({ layer, props });
  }
  return blocks;
}

async function fetchMitecoFlood(lat: number, lon: number): Promise<{ ok: boolean; matches: FloodMatch[] }> {
  const d = 0.00035;
  const bbox = `${(lat - d).toFixed(5)},${(lon - d).toFixed(5)},${(lat + d).toFixed(5)},${(lon + d).toFixed(5)}`;
  const layers = "agua:ZI_Laminas_ZFP,agua:Zi_laminas_q10,agua:Zi_laminas_q100,agua:Zi_laminas_q500,costas:NZ.Flood.MarinaT500";
  const u = `https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=${layers}&QUERY_LAYERS=${layers}&STYLES=&CRS=EPSG:4326&BBOX=${bbox}&WIDTH=101&HEIGHT=101&I=50&J=50&INFO_FORMAT=text/plain&FEATURE_COUNT=15`;
  const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    throw new Error(`MITECO Flood HTTP ${r.status}`);
  }
  const txt = await r.text();
  if (txt.includes("ServiceException")) throw new Error("MITECO Flood ServiceException");

  const blocks = parseMitecoPlainBlocks(txt);
  const matches: FloodMatch[] = [];
  const seen = new Set<string>();
  for (const b of blocks) {
    let period: FloodMatch["period"] = "T500";
    if (b.layer.includes("ZFP")) period = "ZFP";
    else if (b.layer.includes("q100")) period = "T100";
    else if (b.layer.includes("q10")) period = "T10";
    else if (b.layer.includes("Marina")) period = "MarinaT500";

    if (seen.has(period)) continue;
    seen.add(period);
    matches.push({
      layer: b.layer,
      period,
      zoneName: b.props.zona || b.props.id_zona || undefined,
      riverOrArea: b.props.rio || b.props.demarc || undefined,
      study: b.props.estudio || undefined
    });
  }
  const order: Record<FloodMatch["period"], number> = { ZFP: 1, T10: 2, T100: 3, T500: 4, MarinaT500: 5 };
  matches.sort((a, b) => order[a.period] - order[b.period]);
  return { ok: true, matches };
}

async function fetchMitecoNoise(lat: number, lon: number): Promise<{ ok: boolean; matches: NoiseMatch[] }> {
  const d = 0.00035;
  const bbox = `${(lat - d).toFixed(5)},${(lon - d).toFixed(5)},${(lat + d).toFixed(5)},${(lon + d).toFixed(5)}`;
  const layers =
    "evaluacionambiental:mer_aglomeracion_lden,evaluacionambiental:mer_aglomeracion_ln,evaluacionambiental:mer_carretera_lden,evaluacionambiental:mer_ferrocarril_lden,evaluacionambiental:mer_aeropuerto_lden";
  const u = `https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=${layers}&QUERY_LAYERS=${layers}&STYLES=&CRS=EPSG:4326&BBOX=${bbox}&WIDTH=101&HEIGHT=101&I=50&J=50&INFO_FORMAT=text/plain&FEATURE_COUNT=15`;
  const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    throw new Error(`MITECO Noise HTTP ${r.status}`);
  }
  const txt = await r.text();
  if (txt.includes("ServiceException")) throw new Error("MITECO Noise ServiceException");

  const blocks = parseMitecoPlainBlocks(txt);
  const bySource = new Map<NoiseMatch["source"], NoiseMatch>();
  for (const b of blocks) {
    let source: NoiseMatch["source"] = "aglomeracion";
    if (b.layer.includes("carretera")) source = "carretera";
    else if (b.layer.includes("ferrocarril")) source = "ferrocarril";
    else if (b.layer.includes("aeropuerto")) source = "aeropuerto";

    const dbVal = Number(b.props.noiselevel || b.props.lden || b.props.ln || 0);
    if (!Number.isFinite(dbVal) || dbVal <= 0) continue;
    const prev = bySource.get(source) || { source, emitter: b.props.tipo_emiso || b.props.agl_aglomi || undefined };
    if (b.layer.endsWith("_ln")) {
      prev.lnDb = Math.max(prev.lnDb || 0, dbVal);
    } else {
      prev.ldenDb = Math.max(prev.ldenDb || 0, dbVal);
    }
    bySource.set(source, prev);
  }
  return { ok: true, matches: [...bySource.values()] };
}

async function fetchPvgis(lat: number, lon: number) {
  const u = `https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}&peakpower=1&loss=14&angle=30&aspect=0&outputformat=json`;
  const r = await trackedFetch(u, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(4500) });
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    throw new Error(`PVGIS HTTP ${r.status}`);
  }
  const j = (await r.json()) as {
    inputs?: { location?: { elevation?: number } };
    outputs?: {
      totals?: { fixed?: { E_y?: number } };
      monthly?: { fixed?: Array<{ month: number; E_m: number }> };
    };
  };
  return {
    elevationM: j.inputs?.location?.elevation,
    annualKwhPerKwp: Math.round(j.outputs?.totals?.fixed?.E_y || 0),
    monthlyKwhPerKwp: (j.outputs?.monthly?.fixed || []).map((m) => Math.round(m.E_m))
  };
}

// Una sola llamada a Open-Meteo por ficha nueva (antes eran dos: la de previsión de temperatura
// no se mostraba en ninguna parte y consumía la cuota gratis de 10.000 llamadas al día).
// Las fichas guardadas antes de añadir la temperatura de AEMET la reciben al servirse (cero llamadas, solo la tabla local).
function addClimaToCached(p: PropertyPayload): void {
  const sc = p.solarAndClimate;
  if (!sc || sc.tempMeanAnnualC != null) return;
  const clima = climaDeLaZona(p.lat, p.lon, p.elevationM);
  if (clima) Object.assign(sc, clima);
}

async function fetchOpenMeteo(lat: number, lon: number) {
  const aqRes = await Promise.allSettled([
    trackedFetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=european_aqi,pm2_5,pm10,nitrogen_dioxide`,
      { signal: AbortSignal.timeout(4500) }
    ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`AQ ${r.status}`))))
  ]).then((x) => x[0]);
  const aq = aqRes.status === "fulfilled" ? (aqRes.value as { elevation?: number; current?: Record<string, number> }) : null;
  return {
    ok: Boolean(aq),
    elevationM: aq?.elevation,
    airQualityAqi: aq?.current?.european_aqi,
    pm25: aq?.current?.pm2_5,
    no2: aq?.current?.nitrogen_dioxide
  };
}

function lookupOfficialTables(muni: string, province: string, provinceCode: string, ineCode: string) {
  const mVars = muniVariants(muni);
  const pNorm = normText(province);
  const sameProvince = (r: { prov_norm: string }) =>
    !pNorm || r.prov_norm.includes(pNorm) || pNorm.includes(r.prov_norm.split("/")[0].trim());

  const radonRows = radonExact(mVars);
  const radonHit = provinceCode ? radonRows.find((r) => sameProv(r, provinceCode)) : radonRows.find(sameProvince) || (radonRows.length === 1 ? radonRows[0] : undefined);
  const sismRows = sismExact(mVars);
  const sismHit = provinceCode ? sismRows.find((r) => sameProv(r, provinceCode)) : sismRows.find(sameProvince) || (sismRows.length === 1 ? sismRows[0] : undefined);

  const cteRow = cteByProvince(provinceCode);
  const row =
    (ineCode ? allMunis.find((m) => m.ine_code === ineCode) : undefined) ||
    allMunis.find((m) => m.nombre.toLowerCase() === muni.toLowerCase());
  const muniRow = row ? (row as unknown as Record<string, unknown>) : null;

  const bench = provinceBench(pNorm.split("/")[0].trim());

  return {
    radonHit,
    sismHit,
    cteRow,
    muniRow,
    bench: {
      provinceAvgSeismG: Math.round(((bench.avgG ?? 0.05) + 0.0001) * 100) / 100,
      provinceMaxSeismG: Math.round(((bench.maxG ?? 0.07) + 0.0001) * 100) / 100,
      provinceRadonTotal: bench.radonTotal,
      provinceRadonZone2: bench.radonZone2,
      provinceAvgLat: Math.round((bench.avgLat ?? 40.4) * 100) / 100
    }
  };
}

export async function resolveProperty(
  input: { q?: string; id?: string; type?: string; lat?: number; lon?: number; rc?: string },
  env: Env,
  opts: { force?: boolean; askLinkConfirm?: boolean } = {}
): Promise<PropertyPayload> {
  let geo: ResolvedGeo | null = null;
  let rev: Awaited<ReturnType<typeof reverseGeocode>> = null;
  let pasted = false;
  const originalQ = input.q;

  // Sugerencia del Catastro elegida: se abre por referencia catastral (conservando originalQ como respaldo).
  if (input.type === "rc" && input.id) {
    input = { rc: input.id };
  }

  // Lo pegado en el buscador: coordenadas, enlace de Google Maps, código Plus o referencia catastral.
  let linkFallback: { lat: number; lon: number } | undefined;
  let linkText: string | undefined;
  let linkGeo: ResolvedGeo | null = null;
  if ((input.lat === undefined || input.lon === undefined) && input.q && !input.id) {
    const parsed = await classifyInput(input.q);
    if (parsed?.kind === "point") {
      input = { ...input, q: undefined, lat: parsed.lat, lon: parsed.lon };
      pasted = true;
    } else if (parsed?.kind === "rc") {
      input = { rc: parsed.rc };
    } else if (parsed?.kind === "text") {
      // Enlace de la app de Google Maps que solo lleva la dirección escrita
      input = { ...input, q: parsed.text };
      linkText = parsed.text;
      linkFallback = parsed.fallback;
    } else if (parsed?.kind === "plus") {
      const ref = await geocodeResolve({ q: parsed.locality }).catch(() => null);
      const p = ref ? plusCodeToPoint(parsed.code, { lat: ref.lat, lon: ref.lon }) : null;
      if (!p || !inSpain(p.lat, p.lon)) throw new AddressNotFoundError([]);
      input = { ...input, q: undefined, lat: p.lat, lon: p.lon };
      pasted = true;
    }
  }
  if (linkText && input.q && opts.askLinkConfirm) {
    // El enlace solo trae la dirección que calcula Google para el pin, que a veces es la de al lado.
    // No se abre una ficha a ciegas: se ofrecen las casas oficiales junto a ese punto.
    const fromText = await geocodeResolve({ q: input.q }).catch((e) => {
      if (e instanceof AddressNotFoundError) return e;
      throw e;
    });
    if (fromText instanceof AddressNotFoundError) {
      // La vista del enlace es el centro de la pantalla, no la casa: solo sirve para abrir el mapa.
      if (!fromText.near && linkFallback) fromText.near = { ...linkFallback, zoom: 17, label: linkText };
      throw fromText;
    }
    const items = await nearbyAddresses(fromText.lat, fromText.lon).catch(() => []);
    const sug: AddressSuggestion[] = items.slice(0, 5).map((it) => ({
      id: it.rc,
      type: "rc",
      label: it.label,
      muni: fromText.muni,
      province: fromText.province,
      postalCode: "",
      isForal: false,
      distM: it.distM
    }));
    if (fromText.rc && !sug.some((s) => s.id.slice(0, 14) === fromText.rc!.slice(0, 14))) {
      sug.unshift({ id: fromText.rc, type: "rc", label: fromText.address, muni: fromText.muni, province: fromText.province, postalCode: "", isForal: false });
      sug.splice(5);
    }
    if (sug.length > 1) {
      throw new LinkConfirmError(linkText, sug, { lat: fromText.lat, lon: fromText.lon, zoom: 19, label: fromText.address });
    }
    // Sin vecinos que elegir (País Vasco, Navarra o zona sin datos): se abre la dirección del enlace.
    input = { ...input, q: undefined, id: undefined, lat: fromText.lat, lon: fromText.lon, rc: fromText.rc };
    linkGeo = fromText;
  }

  if (linkGeo) {
    geo = linkGeo;
  } else if (input.lat !== undefined && input.lon !== undefined && Number.isFinite(input.lat) && Number.isFinite(input.lon)) {
    if (!inSpain(input.lat, input.lon)) {
      throw Object.assign(new Error("Coordenadas fuera de España."), { code: "address_not_found" });
    }
    rev = await reverseGeocode(input.lat, input.lon).catch(() => null);
    geo = rev || {
      address: input.q || `${input.lat.toFixed(5)}, ${input.lon.toFixed(5)}`,
      lat: input.lat,
      lon: input.lon,
      muni: "",
      muniCode: "",
      province: "",
      provinceCode: "",
      postalCode: "",
      isForal: false
    };
  } else if (input.id || input.q) {
    geo = await geocodeResolve({ q: input.q, id: input.id, type: input.type });
  } else if (input.rc) {
    const rawRcInput = input.rc.trim().toUpperCase();
    const rcLookupKey =
      rawRcInput.startsWith("COORD_") || rawRcInput.startsWith("FORAL_")
        ? rawRcInput.slice(0, 32)
        : rawRcInput.replace(/[^A-Z0-9]/g, "").slice(0, 14);
    const nowSecRc = Math.floor(Date.now() / 1000);
    if (rcLookupKey.length >= 14) {
      const hitRc = await env.DB.prepare(`SELECT payload_json, updated_at FROM rc_cache WHERE rc = ?`)
        .bind(rcLookupKey)
        .first<{ payload_json: string; updated_at: number }>()
        .catch(() => null);
      if (!opts.force && hitRc && nowSecRc - hitRc.updated_at < MAX_AGE_DAYS * 86400) {
        try {
          const parsed = JSON.parse(await unpackPayload(hitRc.payload_json)) as PropertyPayload;
          if (Array.isArray(parsed.building?.neighborsGeoJson?.features) && parsed.benchmarks && parsed.schemaVersion === 3) {
            addClimaToCached(parsed);
            return parsed;
          }
        } catch (e) {
          console.error("rc_cache parse rc-only", rcLookupKey, e);
        }
      }
      if (/^[A-Z0-9]{14}$/.test(rcLookupKey)) {
        const [catRes, parcelRes] = await Promise.allSettled([
          fetchCatastroInspire(rcLookupKey, 0, 0),
          fetchCatastroParcelCoords(rcLookupKey)
        ]);
        const catOnly = catRes.status === "fulfilled" ? catRes.value : null;
        const parcelCoords = parcelRes.status === "fulfilled" ? parcelRes.value : null;
        const latLon =
          catOnly?.ok && inSpain(catOnly.centroidLat, catOnly.centroidLon)
            ? { lat: catOnly.centroidLat, lon: catOnly.centroidLon }
            : parcelCoords?.lat !== undefined && parcelCoords?.lon !== undefined && inSpain(parcelCoords.lat, parcelCoords.lon)
              ? { lat: parcelCoords.lat, lon: parcelCoords.lon }
              : null;
        if (latLon) {
          rev = await reverseGeocode(latLon.lat, latLon.lon).catch(() => null);
          const cleanLdt = parcelCoords?.ldt?.trim();
          geo = rev
            ? { ...rev, address: cleanLdt || originalQ || rev.address || rcLookupKey, rc: rcLookupKey }
            : {
                address: cleanLdt || originalQ || rcLookupKey,
                lat: latLon.lat,
                lon: latLon.lon,
                muni: "",
                muniCode: "",
                province: "",
                provinceCode: "",
                postalCode: "",
                isForal: false,
                rc: rcLookupKey
              };
        }
        if (!geo && originalQ) {
          geo = await geocodeResolve({ q: originalQ }).catch((e) => {
            if (e instanceof GeocoderUnavailableError) throw e;
            return null;
          });
        }
        if (!geo && parcelCoords?.unavailable) {
          throw new GeocoderUnavailableError(
            "El Catastro no responde ahora mismo. Inténtalo de nuevo en unos minutos o busca por calle y número."
          );
        }
      }
    }
    if (!geo) throw new AddressNotFoundError([]);
  } else {
    throw Object.assign(new Error("Indica una dirección o coordenadas válidas."), { code: "address_not_found" });
  }

  let rc = geo.rc || (input.rc ? input.rc.trim().toUpperCase().slice(0, 14) : "");
  if (!rc && !geo.isForal) {
    rc = (await fetchRcByCoords(geo.lat, geo.lon).catch(() => null)) || "";
  }
  // El pin de Google Maps cae a menudo en el camino o en un terreno sin edificar junto a la casa.
  // Si es así y el portal oficial más cercano está a menos de 60 m, se usa la casa de ese portal.
  const portal = rev?.portal;
  if (pasted && portal && rc && portal.rc !== rc.slice(0, 14) && distanceM(geo.lat, geo.lon, portal.lat, portal.lon) < 60) {
    if (!(await parcelHasBuilding(rc).catch(() => true))) {
      rc = portal.rc;
      geo = { ...geo, lat: portal.lat, lon: portal.lon };
    }
  }
  if (!inSpain(geo.lat, geo.lon)) {
    throw Object.assign(new Error("Coordenadas fuera de España."), { code: "address_not_found" });
  }
  const cacheKey = rc || `${geo.isForal ? "FORAL" : "COORD"}_${geo.lat.toFixed(5)}_${geo.lon.toFixed(5)}`;

  // Check D1 cache
  const nowSec = Math.floor(Date.now() / 1000);
  // Si D1 falla (límite diario), se calcula de nuevo: la caché no puede tumbar la búsqueda.
  const cached = await env.DB.prepare(`SELECT payload_json, updated_at FROM rc_cache WHERE rc = ?`)
    .bind(cacheKey)
    .first<{ payload_json: string; updated_at: number }>()
    .catch(() => null);

  if (!opts.force && cached && nowSec - cached.updated_at < MAX_AGE_DAYS * 86400) {
    try {
      const parsed = JSON.parse(await unpackPayload(cached.payload_json)) as PropertyPayload;
      const hasNeighborsField = Array.isArray(parsed.building?.neighborsGeoJson?.features);
      if (hasNeighborsField && parsed.benchmarks && parsed.schemaVersion === 3) {
        if (input.q && !parsed.address) parsed.address = geo.address;
        addClimaToCached(parsed);
        return parsed;
      }
    } catch (e) {
      console.error("rc_cache parse", cacheKey, e);
    }
  }

  const rc14 = rc.slice(0, 14);
  const [catRes, neighborsRes, ofmRes, floodRes, noiseRes, pvgisRes, omRes, d1Res] = await Promise.allSettled([
    rc && !geo.isForal ? fetchCatastroInspire(rc, geo.lat, geo.lon) : Promise.resolve(null),
    !geo.isForal ? fetchCatastroNeighbors(geo.lat, geo.lon, rc14) : Promise.resolve({ type: "FeatureCollection" as const, features: [] }),
    fetchOpenFreeMapBuildings(geo.lat, geo.lon),
    fetchMitecoFlood(geo.lat, geo.lon),
    fetchMitecoNoise(geo.lat, geo.lon),
    fetchPvgis(geo.lat, geo.lon),
    fetchOpenMeteo(geo.lat, geo.lon),
    Promise.resolve().then(() => lookupOfficialTables(geo!.muni, geo!.province, geo!.provinceCode, geo!.muniCode))
  ]);

  const cat = catRes.status === "fulfilled" ? catRes.value : null;
  const catNeighbors =
    neighborsRes.status === "fulfilled" ? neighborsRes.value : { type: "FeatureCollection" as const, features: [] };
  const ofm = ofmRes.status === "fulfilled" ? ofmRes.value : { target: null, neighbors: [] };
  const useCatTarget = Boolean(!geo.isForal && cat?.ok);
  const targetBuilding = useCatTarget
    ? cat!
    : ofm.target
      ? {
          ok: true,
          centroidLat: ofm.target.centroidLat,
          centroidLon: ofm.target.centroidLon,
          builtYear: cat?.builtYear,
          dwellings: cat?.dwellings,
          useLabel: cat?.useLabel,
          floorsAboveGround: cat?.floorsAboveGround ?? ofm.target.floorsAboveGround,
          floorsBelowGround: cat?.floorsBelowGround,
          footprintM2: cat?.footprintM2 ?? ofm.target.footprintM2,
          builtAreaM2: cat?.builtAreaM2 ?? ofm.target.builtAreaM2,
          facades: cat?.facades?.length ? cat.facades : ofm.target.facades,
          primaryFacade: cat?.primaryFacade ?? ofm.target.primaryFacade,
          footprintGeoJson: ofm.target.footprintGeoJson,
          partsGeoJson: ofm.target.partsGeoJson
        }
      : cat;

  const targetLat = targetBuilding?.centroidLat || geo.lat;
  const targetLon = targetBuilding?.centroidLon || geo.lon;
  const mPerDegLat = 111132.92;
  const mPerDegLon = 111412.84 * Math.cos((targetLat * Math.PI) / 180);

  const mergedNeighborItems: Array<{ distM: number; cLon: number; cLat: number; feature: SimpleGeoJsonFeature }> = [];
  for (const feat of catNeighbors.features) {
    const ring = feat.geometry?.coordinates?.[0] || [];
    if (ring.length < 4) continue;
    const [cLon, cLat] = ringCentroid(ring);
    const distM = Math.hypot((cLon - targetLon) * mPerDegLon, (cLat - targetLat) * mPerDegLat);
    mergedNeighborItems.push({ distM, cLon, cLat, feature: feat });
  }

  const targetRings = (targetBuilding?.partsGeoJson?.features || targetBuilding?.footprintGeoJson?.features || [])
    .map((f) => f.geometry?.coordinates?.[0])
    .filter((r): r is number[][] => Array.isArray(r) && r.length >= 4);

  for (const nb of ofm.neighbors) {
    const distToTargetM = Math.hypot((nb.cLon - targetLon) * mPerDegLon, (nb.cLat - targetLat) * mPerDegLat);
    if (targetRings.some((tr) => pointInRing(nb.cLon, nb.cLat, tr))) continue;
    if (useCatTarget && distToTargetM < 7) continue;
    const dupCat = mergedNeighborItems.some(
      (ex) => Math.hypot((nb.cLon - ex.cLon) * mPerDegLon, (nb.cLat - ex.cLat) * mPerDegLat) < 7.5
    );
    if (dupCat) continue;
    mergedNeighborItems.push({
      distM: distToTargetM,
      cLon: nb.cLon,
      cLat: nb.cLat,
      feature: nb.feature
    });
  }

  mergedNeighborItems.sort((a, b) => a.distM - b.distM);
  const neighborsGeoJson: SimpleGeoJsonCollection = {
    type: "FeatureCollection",
    features: mergedNeighborItems.slice(0, 150).map((x) => x.feature)
  };

  const flood = floodRes.status === "fulfilled" ? floodRes.value : { ok: false, matches: [] };
  const noise = noiseRes.status === "fulfilled" ? noiseRes.value : { ok: false, matches: [] };
  const pvgis = pvgisRes.status === "fulfilled" ? pvgisRes.value : null;
  const om = omRes.status === "fulfilled" ? omRes.value : null;
  const d1 =
    d1Res.status === "fulfilled"
      ? d1Res.value
      : {
          radonHit: undefined,
          sismHit: undefined,
          cteRow: null,
          muniRow: null,
          bench: { provinceAvgSeismG: 0.05, provinceMaxSeismG: 0.07, provinceRadonTotal: 0, provinceRadonZone2: 0, provinceAvgLat: geo.lat }
        };

  const sunSummary = computeSunSummary(targetLat);

  const radonZone = (d1.radonHit?.zone === 2 ? 2 : d1.radonHit?.zone === 1 ? 1 : 0) as 0 | 1 | 2;
  const abG = d1.sismHit?.ab_g ?? 0;
  const sismLevel = (d1.sismHit?.level || "baja") as "baja" | "moderada" | "media" | "alta";

  const maxLdenDb = noise.matches.reduce((m, x) => Math.max(m, x.ldenDb || 0), 0) || undefined;
  const maxLnDb = noise.matches.reduce((m, x) => Math.max(m, x.lnDb || 0), 0) || undefined;

  const recommendedKwp = targetBuilding?.footprintM2 ? Math.round(Math.min(12, Math.max(2, (targetBuilding.footprintM2 * 0.4) / 5.5)) * 10) / 10 : 3.5;
  const annualKwhPerKwp = pvgis?.annualKwhPerKwp;

  const todayIso = new Date().toISOString().slice(0, 10);
  const floodAlert = flood.matches.length > 0;
  const noiseAlert = (maxLnDb || 0) >= 55 || (maxLdenDb || 0) >= 65;
  const radonAlert = radonZone > 0;
  const sismAlert = abG >= 0.08;
  const airAlert = (om?.airQualityAqi || 0) >= 60;
  const abGEs = abG.toFixed(2).replace(".", ",");
  const aqiVal = om?.airQualityAqi;
  const airStatusEs = !aqiVal
    ? "no disponible"
    : aqiVal <= 25
      ? "aire muy limpio"
      : aqiVal <= 50
        ? "aire bueno"
        : aqiVal <= 65
          ? "aire moderado"
          : "aire contaminado";
  const airStatusEn = !aqiVal ? "unavailable" : aqiVal <= 25 ? "very clean air" : aqiVal <= 50 ? "good air" : aqiVal <= 65 ? "moderate pollution" : "elevated pollution";

  const hasMuni = Boolean(geo.muni);
  const alertsSummary: PropertyPayload["alertsSummary"] = [
    {
      key: "flood",
      severity: !flood.ok
        ? "unknown"
        : flood.matches.some((m) => ["ZFP", "T10", "T100"].includes(m.period))
          ? "high"
          : floodAlert
            ? "medium"
            : "ok",
      labelEs: !flood.ok
        ? "Inundaciones: servidor oficial temporalmente no disponible"
        : floodAlert
          ? `Inundaciones: dentro de mapa oficial (${flood.matches.map((m) => m.period === "ZFP" ? "paso rápido" : m.period === "T10" ? "cada 10 años" : m.period === "T100" ? "cada 100 años" : m.period === "MarinaT500" ? "marea extrema 500 años" : "cada 500 años").join(", ")})`
          : `Inundaciones: fuera de las zonas dibujadas en las 5 capas oficiales (${todayIso})`,
      labelEn: !flood.ok
        ? "Flood risk: official server temporarily unavailable"
        : floodAlert
          ? `Flood risk: overlaps official map (${flood.matches.map((m) => m.period === "ZFP" ? "fast flow" : m.period === "T10" ? "10-year" : m.period === "T100" ? "100-year" : m.period === "MarinaT500" ? "coastal 500-year" : "500-year").join(", ")})`
          : `Flood risk: outside the zones drawn on the 5 official layers (${todayIso})`
    },
    {
      key: "noise",
      severity: !noise.ok ? "unknown" : (maxLnDb || 0) >= 60 || (maxLdenDb || 0) >= 70 ? "high" : noiseAlert ? "medium" : "ok",
      labelEs: !noise.ok
        ? "Ruido exterior: servidor oficial temporalmente no disponible"
        : maxLdenDb || maxLnDb
          ? `Ruido exterior: ${maxLdenDb ? maxLdenDb + " dB de día" : ""}${maxLdenDb && maxLnDb ? " / " : ""}${maxLnDb ? maxLnDb + " dB de noche" : ""}`
          : "Ruido exterior: calle tranquila (sin foco alto de tráfico)",
      labelEn: !noise.ok
        ? "Street noise: official server temporarily unavailable"
        : maxLdenDb || maxLnDb
          ? `Street noise: ${maxLdenDb ? maxLdenDb + " dB day" : ""}${maxLdenDb && maxLnDb ? " / " : ""}${maxLnDb ? maxLnDb + " dB night" : ""}`
          : "Street noise: quiet street (below 55 dB contour)"
    },
    {
      key: "radon",
      severity: !hasMuni ? "unknown" : radonZone === 2 ? "high" : radonZone === 1 ? "medium" : "ok",
      labelEs: !hasMuni
        ? "Radón: municipio no identificado"
        : radonZone === 2
          ? "Radón: zona II de la lista del Código Técnico (protección reforzada en obra nueva)"
          : radonZone === 1
            ? "Radón: zona I de la lista del Código Técnico (protección en obra nueva)"
            : "Radón: fuera de la lista del Código Técnico (sin exigencia en obra nueva)",
      labelEn: !hasMuni
        ? "Radon: municipality unavailable"
        : radonZone > 0
          ? `Radon: Zone ${radonZone === 2 ? "II" : "I"} of the Building Code list`
          : "Radon: not on the Building Code list"
    },
    {
      key: "seismicity",
      severity: !hasMuni ? "unknown" : abG >= 0.12 ? "high" : sismAlert ? "medium" : "ok",
      labelEs: !hasMuni
        ? "Riesgo sísmico: municipio no identificado"
        : abG >= 0.12
          ? `Riesgo sísmico: alto (${abGEs} g · norma sismorresistente reforzada)`
          : abG >= 0.08
            ? `Riesgo sísmico: moderado (${abGEs} g · sacudida media, norma sísmica activa)`
            : abG >= 0.04
              ? `Riesgo sísmico: leve (${abGEs} g · sacudida suave, por debajo del refuerzo fuerte)`
              : "Valor sísmico: por debajo de 0,04 g, el umbral de la norma",
      labelEn: !hasMuni
        ? "Seismic risk: municipality unavailable"
        : abG >= 0.04
          ? `Seismic risk: ${abG.toFixed(2)} g (${abG >= 0.08 ? "active seismic code" : "mild level"})`
          : "Seismic risk: minimal (< 0.04 g)"
    },
    {
      key: "air",
      severity: !aqiVal ? "unknown" : airAlert ? "medium" : "ok",
      labelEs: aqiVal
        ? `Calidad del aire hoy: ${aqiVal} sobre 100 (${airStatusEs} · 0 es puro y 100 contaminado)`
        : "Calidad del aire hoy: lectura temporalmente no disponible",
      labelEn: aqiVal
        ? `Air quality today: ${aqiVal} / 100 (${airStatusEn} · 0 is cleanest)`
        : "Air quality today: temporarily unavailable"
    }
  ];

  const payload: PropertyPayload = {
    rc: cacheKey,
    isForal: geo.isForal,
    foralProvince: geo.isForal ? FORAL_NAMES[geo.provinceCode] || geo.province : undefined,
    address: geo.address,
    municipality: geo.muni,
    province: geo.province,
    provinceCode: geo.provinceCode,
    ineCode: geo.muniCode,
    postalCode: geo.postalCode,
    lat: targetLat,
    lon: targetLon,
    elevationM: pvgis?.elevationM ?? om?.elevationM,
    building: {
      status: geo.isForal
        ? ofm.target || neighborsGeoJson.features.length > 0
          ? {
              status: "ok",
              source: "Cartografía 3D abierta (OpenStreetMap / OpenFreeMap)",
              sourceUrl: "https://openfreemap.org/",
              updatedAt: todayIso,
              note: "En País Vasco y Navarra los datos fiscales del catastro son forales; la forma 3D del edificio y su entorno se obtiene de OpenStreetMap."
            }
          : {
              status: "unavailable",
              source: "Catastro INSPIRE",
              note: "Las Haciendas Forales de País Vasco y Navarra tienen catastro propio. Mostramos riesgos, sol y clima oficiales."
            }
        : cat?.ok
          ? {
              status: "ok",
              source: "Dirección General del Catastro (INSPIRE WFS)",
              sourceUrl: "https://www.sedecatastro.gob.es/",
              updatedAt: todayIso
            }
          : ofm.target || neighborsGeoJson.features.length > 0
            ? {
                status: "ok",
                source: "Cartografía 3D abierta (OpenStreetMap / OpenFreeMap)",
                sourceUrl: "https://openfreemap.org/",
                updatedAt: todayIso,
                note: "Geometría 3D del edificio y entorno obtenida de OpenStreetMap por indisponibilidad temporal del Catastro."
              }
            : { status: "degraded", source: "Dirección General del Catastro", note: "No se pudo obtener la geometría exacta de esta parcela." },
      footprintGeoJson: targetBuilding?.footprintGeoJson,
      partsGeoJson: targetBuilding?.partsGeoJson,
      neighborsGeoJson,
      floorsAboveGround: targetBuilding?.floorsAboveGround,
      floorsBelowGround: targetBuilding?.floorsBelowGround,
      builtYear: targetBuilding?.builtYear,
      dwellings: targetBuilding?.dwellings,
      footprintM2: targetBuilding?.footprintM2,
      builtAreaM2: targetBuilding?.builtAreaM2,
      useLabel: targetBuilding?.useLabel,
      facades: targetBuilding?.facades || [],
      primaryFacade: targetBuilding?.primaryFacade,
      sunSummary
    },
    flood: {
      status: flood.ok
        ? { status: "ok", source: "MITECO SNCZI (GeoServer WMS)", sourceUrl: "https://sig.miteco.gob.es/snczi/", updatedAt: todayIso }
        : { status: "degraded", source: "MITECO SNCZI", note: "Servidor oficial temporalmente lento." },
      hasAlert: floodAlert,
      highestRisk: flood.matches[0]?.period || "none",
      matches: flood.matches
    },
    noise: {
      status: noise.ok
        ? { status: "ok", source: "MITECO SICA (Mapas Estratégicos de Ruido)", sourceUrl: "https://sicaweb.miteco.gob.es/", updatedAt: todayIso }
        : { status: "degraded", source: "MITECO SICA", note: "Consulta de ruido temporalmente no disponible." },
      hasAlert: noiseAlert,
      maxLdenDb,
      maxLnDb,
      matches: noise.matches
    },
    radon: {
      status: hasMuni
        ? { status: "ok", source: "BOE RD 732/2019 (CTE DB HS 6)", updatedAt: "2019-12-27" }
        : { status: "unavailable", source: "BOE RD 732/2019 (CTE DB HS 6)", note: "Municipio no identificado." },
      zone: radonZone,
      hasAlert: radonAlert
    },
    seismicity: {
      status: hasMuni
        ? { status: "ok", source: "BOE RD 997/2002 (NCSE-02 / IGN)", updatedAt: "2002-10-11" }
        : { status: "unavailable", source: "BOE RD 997/2002 (NCSE-02 / IGN)", note: "Municipio no identificado." },
      abG,
      level: sismLevel,
      hasAlert: sismAlert
    },
    solarAndClimate: {
      status: pvgis
        ? { status: "ok", source: "Comisión Europea JRC PVGIS v5.3 + Open-Meteo + CTE DB-HE + AEMET (normales climatológicas)", updatedAt: todayIso }
        : { status: "degraded", source: "JRC PVGIS" },
      annualKwhPerKwp,
      recommendedKwp,
      estimatedAnnualKwh: annualKwhPerKwp ? Math.round(annualKwhPerKwp * recommendedKwp) : undefined,
      monthlyKwhPerKwp: pvgis?.monthlyKwhPerKwp,
      cteWinterZone: d1.cteRow?.zona_invierno,
      cteSummerZone: d1.cteRow?.zona_verano,
      heatingRefKwhM2: d1.cteRow?.heating_kwh_m2_ref,
      coolingRefKwhM2: d1.cteRow?.cooling_kwh_m2_ref,
      airQualityAqi: om?.airQualityAqi,
      pm25: om?.pm25,
      no2: om?.no2,
      ...(climaDeLaZona(targetLat, targetLon, pvgis?.elevationM ?? om?.elevationM) ?? {})
    },
    municipalityContext: {
      status: d1.muniRow
        ? { status: "ok", source: String(d1.muniRow.fuente_nota || "INE / MIVAU"), updatedAt: String(d1.muniRow.updated_at || "") }
        : { status: "unavailable", source: "INE / MIVAU" },
      slug: d1.muniRow ? String(d1.muniRow.slug) : undefined,
      poblacion: d1.muniRow ? (d1.muniRow.poblacion as number | null) : null,
      rentaNetaMedia: d1.muniRow ? (d1.muniRow.renta_neta_media as number | null) : null,
      paroPct: d1.muniRow ? (d1.muniRow.paro_pct as number | null) : null,
      // 1 = municipio entero declarado; 2 = solo algunos barrios (p. ej. Gijón: La Arena y Cimadevilla, BOE-A-2026-16532).
      zonaTensionada: d1.muniRow ? Number(d1.muniRow.zona_tensionada) === 1 : undefined,
      zonaTensionadaParcial: d1.muniRow ? Number(d1.muniRow.zona_tensionada) === 2 : undefined,
      alquilerInfo: d1.muniRow ? (d1.muniRow.alquiler_info as string | null) : null,
      iravPct: d1.muniRow ? (d1.muniRow.irav_pct as number | null) : null
    },
    alertsCount: alertsSummary.filter((a) => a.severity === "high" || a.severity === "medium").length,
    alertsSummary,
    benchmarks: {
      provinceAvgSeismG: d1.bench.provinceAvgSeismG,
      provinceMaxSeismG: d1.bench.provinceMaxSeismG,
      spainAvgSeismG: 0.07,
      provinceRadonTotal: d1.bench.provinceRadonTotal,
      provinceRadonZone2: d1.bench.provinceRadonZone2,
      spainRadonTotal: 4049,
      provinceAvgLat: d1.bench.provinceAvgLat || targetLat,
      spainSolarAvgKwh: 1520,
      cityHeatingRefKwhM2: d1.cteRow?.heating_kwh_m2_ref,
      whoNightNoiseDb: 45,
      whoDayNoiseDb: 55,
      cityAvgNoiseDb: 58,
      spainAvgBuiltYear: 1978,
      cityAvgAqi: 35,
      spainAvgNetIncome: 15036
    },
    schemaVersion: 3,
    generatedAt: new Date().toISOString()
  };

  // Only cache if primary sources succeeded (avoid caching transient outages or incomplete coords)
  if (flood.ok && noise.ok && hasMuni && inSpain(targetLat, targetLon) && (cat?.ok || Boolean(ofm.target) || neighborsGeoJson.features.length > 0)) {
    await env.DB.prepare(`INSERT OR REPLACE INTO rc_cache (rc, payload_json, updated_at) VALUES (?, ?, ?)`)
      .bind(cacheKey, await packPayload(JSON.stringify(payload)), nowSec)
      .run()
      .catch((e) => console.error("rc_cache write", e));
  }

  return payload;
}

export function redactLockedPayload(payload: PropertyPayload): PropertyPayload {
  return {
    ...payload,
    locked: true,
    flood: {
      ...payload.flood,
      matches: [] // Keep hasAlert + highestRisk semaphore, lock exact layer/zone/river breakdown
    },
    noise: {
      ...payload.noise,
      matches: []
    },
    solarAndClimate: {
      ...payload.solarAndClimate
    },
    municipalityContext: {
      status: payload.municipalityContext.status,
      slug: payload.municipalityContext.slug,
      poblacion: payload.municipalityContext.poblacion,
      zonaTensionada: payload.municipalityContext.zonaTensionada,
      rentaNetaMedia: null,
      paroPct: null,
      alquilerInfo: null,
      iravPct: null
    }
  };
}

export async function runDailyHealthCheck(env: Env) {
  const now = Math.floor(Date.now() / 1000);
  const targets: Array<{ name: string; run: () => Promise<unknown> }> = [
    { name: "cartociudad", run: () => geocodeResolve({ q: "Calle Marqués de Larios 5 Málaga" }) },
    {
      name: "catastro_ovc",
      run: async () => {
        const rc = await fetchRcByCoords(36.7196, -4.4214);
        if (!rc) throw new Error("RC no resuelta");
        return rc;
      }
    },
    {
      name: "catastro_wfs",
      run: async () => {
        const res = await fetchCatastroInspire("3148206UF7634N", 36.7196, -4.4214);
        if (!res.ok) throw new Error("Catastro WFS sin datos");
        return res;
      }
    },
    { name: "miteco_flood", run: () => fetchMitecoFlood(39.4275, -0.4184) },
    { name: "miteco_noise", run: () => fetchMitecoNoise(40.4168, -3.7038) },
    { name: "pvgis", run: () => fetchPvgis(36.7196, -4.4214) },
    {
      name: "openmeteo",
      run: async () => {
        const res = await fetchOpenMeteo(36.7196, -4.4214);
        if (!res || res.airQualityAqi === undefined) throw new Error("Open-Meteo sin lectura");
        return res;
      }
    }
  ];

  const probeOne = async (t: { name: string; run: () => Promise<unknown> }) => {
    const t0 = Date.now();
    try {
      await t.run();
      await env.DB.prepare(
        `INSERT OR REPLACE INTO source_health (source, status, latency_ms, detail, consecutive_failures, checked_at) VALUES (?, 'ok', ?, 'HTTP 200', 0, ?)`
      )
        .bind(t.name, Date.now() - t0, now)
        .run();
    } catch (e) {
      const prev = await env.DB.prepare(`SELECT consecutive_failures FROM source_health WHERE source = ?`)
        .bind(t.name)
        .first<{ consecutive_failures: number }>();
      const fails = (prev?.consecutive_failures || 0) + 1;
      await env.DB.prepare(
        `INSERT OR REPLACE INTO source_health (source, status, latency_ms, detail, consecutive_failures, checked_at) VALUES (?, 'error', ?, ?, ?, ?)`
      )
        .bind(t.name, Date.now() - t0, e instanceof Error ? e.message.slice(0, 180) : "error", fails, now)
        .run();
    }
  };

  await Promise.allSettled(targets.slice(0, 4).map(probeOne));
  await Promise.allSettled(targets.slice(4).map(probeOne));
}
