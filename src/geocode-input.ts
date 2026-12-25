// Lectura de lo que se pega en el buscador antes de buscar la dirección:
// coordenadas (decimales o en grados), enlaces de Google Maps, códigos Plus y referencias catastrales.
// En los enlaces se usa el punto del pin (!3d..!4d..), no el centro de la vista (@lat,lon), que puede estar a cientos de metros.

export class AddressInputError extends Error {
  constructor(public code: "link_unreadable", message: string) {
    super(message);
  }
}

export function inSpain(lat: number, lon: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lon) && lat > 27 && lat < 44.5 && lon > -18.5 && lon < 4.7 && !(lat === 0 && lon === 0);
}

/** Convierte una coordenada evitando que null, undefined o cadena vacia pasen a 0. */
export function parseFiniteCoord(v: unknown): number | undefined {
  if (v === null || v === undefined) return undefined;
  if (typeof v === "string" && v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export type ParsedInput =
  | { kind: "point"; lat: number; lon: number }
  /** Dirección escrita sacada de un enlace (la app de Google Maps del móvil comparte así los sitios con nombre). */
  | { kind: "text"; text: string; fallback?: { lat: number; lon: number } }
  | { kind: "rc"; rc: string }
  /** Código Plus corto ("6FHG+C64 Gran Alacant"): hace falta la localidad para completarlo. */
  | { kind: "plus"; code: string; locality: string }
  | null;

const URL_RE = /https?:\/\/[^\s<>"']+/i;
const SHORT_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);
const DMS_PART = String.raw`(\d{1,3})\s*[°º]\s*(\d{1,2})\s*['’′]\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:"|”|″|'')?\s*`;
const DMS_RE = new RegExp(`^\\s*${DMS_PART}([NS])[\\s,;]*${DMS_PART}([EWO])\\s*$`, "i");
const DM_PART = String.raw`(\d{1,3})\s*[°º]\s*(\d{1,2}(?:[.,]\d+)?)\s*['’′]?\s*`;
const DM_RE = new RegExp(`^\\s*${DM_PART}([NS])[\\s,;]*${DM_PART}([EWO])\\s*$`, "i");
const DEC_HEMI_SUFFIX_RE = /^\s*(\d{1,2}(?:[.,]\d+)?)\s*[°º]?\s*([NS])[\s,;]+(\d{1,3}(?:[.,]\d+)?)\s*[°º]?\s*([EWO])\s*$/i;
const DEC_HEMI_PREFIX_RE = /^\s*([NS])\s*(\d{1,2}(?:[.,]\d+)?)\s*[°º]?[\s,;]+([EWO])\s*(\d{1,3}(?:[.,]\d+)?)\s*[°º]?\s*$/i;
const DEC_DOT_RE = /^\s*(-?\d{1,2}\.\d{2,})\s*[,;\s]+\s*(-?\d{1,3}\.\d{2,})\s*$/;
const DEC_COMMA_RE = /^\s*(-?\d{1,2}),(\d{3,})\s*[,;\s]+\s*(-?\d{1,3}),(\d{3,})\s*$/;
const DEC_MIXED_RE = /^\s*(-?\d{1,2})[.,\s](\d{4,})\s*[,;]\s*(-?\d{1,3})[.,\s](\d{4,})\s*$/;
const OLC_ALPHABET = "23456789CFGHJMPQRVWX";
const PLUS_FULL_RE = /^\s*([23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3})\s*$/i;
const PLUS_SHORT_RE = /^\s*([23456789CFGHJMPQRVWX]{4,6}\+[23456789CFGHJMPQRVWX]{2,3})[\s,]+(.{3,})$/i;

function isGoogleMapsHost(host: string): boolean {
  return /^(www\.|maps\.)?google\.[a-z.]{2,6}$/.test(host);
}

function dmsToDec(d: string, m: string, s: string, hemi: string): number {
  const v = Number(d) + Number(m) / 60 + Number(s.replace(",", ".")) / 3600;
  return /[SWO]/i.test(hemi) ? -v : v;
}

function dmToDec(d: string, m: string, hemi: string): number {
  const v = Number(d) + Number(m.replace(",", ".")) / 60;
  return /[SWO]/i.test(hemi) ? -v : v;
}

function signedDec(numStr: string, hemi: string): number {
  const v = Number(numStr.replace(",", "."));
  return /[SWO]/i.test(hemi) ? -Math.abs(v) : Math.abs(v);
}

/** Limpia emojis/glifo PUA/caracteres invisibles y envoltorios (...) o [...] antes de leer coordenadas. */
export function parseCoords(raw: string): { lat: number; lon: number } | null {
  let s = raw
    .replace(/[\u0000-\u001F\u007F\uE000-\uF8FF\u200B-\u200F\uFEFF]/g, " ")
    .replace(/\p{Extended_Pictographic}/gu, " ")
    .trim();
  const wrapped = s.match(/^\s*[\(\[]\s*([\s\S]*?)\s*[\)\]]\s*$/);
  if (wrapped) s = wrapped[1].trim();
  if (!s) return null;

  const checkPair = (lat: number, lon: number, allowSwap: boolean): { lat: number; lon: number } | null => {
    if (inSpain(lat, lon)) return { lat, lon };
    if (allowSwap && inSpain(lon, lat)) return { lat: lon, lon: lat };
    return null;
  };

  let m = s.match(DEC_DOT_RE);
  if (m) return checkPair(Number(m[1]), Number(m[2]), true);

  m = s.match(DEC_COMMA_RE);
  if (m) return checkPair(Number(`${m[1]}.${m[2]}`), Number(`${m[3]}.${m[4]}`), true);

  m = s.match(DEC_MIXED_RE);
  if (m) return checkPair(Number(`${m[1]}.${m[2]}`), Number(`${m[3]}.${m[4]}`), true);

  m = s.match(DEC_HEMI_SUFFIX_RE);
  if (m) return checkPair(signedDec(m[1], m[2]), signedDec(m[3], m[4]), false);

  m = s.match(DEC_HEMI_PREFIX_RE);
  if (m) return checkPair(signedDec(m[2], m[1]), signedDec(m[4], m[3]), false);

  m = s.match(DM_RE);
  if (m) return checkPair(dmToDec(m[1], m[2], m[3]), dmToDec(m[4], m[5], m[6]), false);

  m = s.match(DMS_RE);
  if (m) return checkPair(dmsToDec(m[1], m[2], m[3], m[4]), dmsToDec(m[5], m[6], m[7], m[8]), false);

  return null;
}

/** Referencia catastral de 14, 18 o 20 caracteres (urbana o rústica), con o sin espacios. */
export function rcFromText(q: string): string | null {
  const s = q.replace(/[\s.-]/g, "").toUpperCase();
  if (![14, 18, 20].includes(s.length) || !/^[0-9A-Z]+$/.test(s)) return null;
  const digits = (s.match(/\d/g) || []).length;
  const letters = s.length - digits;
  if (letters < 1 || digits < 8) return null;
  return s.slice(0, 14);
}

// ---- Códigos Plus (Open Location Code, especificación pública de Google) ----

function olcDecode(code: string): { lat: number; lon: number } | null {
  const c = code.replace("+", "").toUpperCase();
  if (c.length < 10) return null;
  let lat = -90;
  let lon = -180;
  let res = 20;
  for (let i = 0; i < 10; i += 2) {
    const a = OLC_ALPHABET.indexOf(c[i]);
    const b = OLC_ALPHABET.indexOf(c[i + 1]);
    if (a < 0 || b < 0) return null;
    lat += a * res;
    lon += b * res;
    if (i < 8) res /= 20;
  }
  let latSize = res;
  let lonSize = res;
  if (c.length > 10) {
    const g = OLC_ALPHABET.indexOf(c[10]);
    if (g < 0) return null;
    latSize = res / 5;
    lonSize = res / 4;
    lat += Math.floor(g / 4) * latSize;
    lon += (g % 4) * lonSize;
  }
  return { lat: lat + latSize / 2, lon: lon + lonSize / 2 };
}

function olcEncodePrefix(lat: number, lon: number, len: number): string {
  let la = lat + 90;
  let lo = lon + 180;
  let res = 20;
  let out = "";
  for (let i = 0; i < len; i += 2) {
    const a = Math.floor(la / res);
    const b = Math.floor(lo / res);
    out += OLC_ALPHABET[a] + OLC_ALPHABET[b];
    la -= a * res;
    lo -= b * res;
    res /= 20;
  }
  return out.slice(0, len);
}

/** Completa un código Plus corto con un punto de referencia cercano (la localidad escrita). */
export function plusCodeToPoint(code: string, ref?: { lat: number; lon: number }): { lat: number; lon: number } | null {
  const c = code.toUpperCase();
  const sep = c.indexOf("+");
  if (sep === 8) return olcDecode(c);
  if (!ref || sep < 2 || sep > 8 || sep % 2 !== 0) return null;
  const pad = 8 - sep;
  const resolution = Math.pow(20, 2 - pad / 2);
  const half = resolution / 2;
  const full = olcEncodePrefix(ref.lat, ref.lon, pad) + c;
  const p = olcDecode(full);
  if (!p) return null;
  if (ref.lat + half < p.lat && p.lat - resolution >= -90) p.lat -= resolution;
  else if (ref.lat - half > p.lat && p.lat + resolution <= 90) p.lat += resolution;
  if (ref.lon + half < p.lon) p.lon -= resolution;
  else if (ref.lon - half > p.lon) p.lon += resolution;
  return p;
}

// ---- Enlaces de Google Maps ----

/** Punto exacto escrito en el enlace (pin o búsqueda por coordenadas). El centro de la vista (@) va aparte. */
function pointFromGoogleUrl(raw: string): { lat: number; lon: number } | null {
  let s = raw;
  try {
    s = decodeURIComponent(raw);
  } catch {
    // se usa tal cual
  }
  s = s.replace(/\+/g, " ");
  const pin = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (pin) return { lat: Number(pin[1]), lon: Number(pin[2]) };
  // Formato nuevo de los enlaces cortos: /maps/search/37.974398,+-1.071863
  const path = s.match(/\/maps\/(?:search|place|dir\/[^/]*)\/\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (path) return { lat: Number(path[1]), lon: Number(path[2]) };
  const qp = s.match(/[?&](?:q|query|ll|destination|center|daddr)=\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (qp) return { lat: Number(qp[1]), lon: Number(qp[2]) };
  return null;
}

function viewportFromGoogleUrl(raw: string): { lat: number; lon: number } | null {
  const at = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  return at ? { lat: Number(at[1]), lon: Number(at[2]) } : null;
}

/**
 * Quita el nombre del sitio cuando Google lo pone delante de la dirección:
 * "Gestal, Av. Fisterra, 169, 15142 Arteixo" -> "Av. Fisterra, 169, 15142 Arteixo".
 * Solo si el tercer trozo es el número de portal, para no tocar "Mayor, 5, 28013 Madrid".
 */
export function stripPlaceName(text: string): string {
  const parts = text.split(",").map((x) => x.trim());
  if (parts.length >= 4 && !/\d/.test(parts[0]) && /[a-záéíóúñ]/i.test(parts[1]) && !/^\d/.test(parts[1]) && /^\d+\s*[a-z]?$/i.test(parts[2])) {
    return parts.slice(1).join(", ");
  }
  return text;
}

/** Dirección escrita en el enlace: ?q=Barga,+6,+36388+Gondomar o /maps/place/Calle+Mayor+3,+Madrid/ */
function textFromGoogleUrl(raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const fromQuery = u.searchParams.get("q") || u.searchParams.get("query") || u.searchParams.get("daddr") || "";
  let text = fromQuery;
  if (!text) {
    const m = u.pathname.match(/\/maps\/(?:place|search)\/([^/@]+)/);
    if (m) {
      try {
        text = decodeURIComponent(m[1].replace(/\+/g, " "));
      } catch {
        text = m[1].replace(/\+/g, " ");
      }
    }
  }
  text = stripPlaceName(text.replace(/\s+/g, " ").trim());
  if (text.length < 4 || /^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(text)) return null;
  return text;
}

export const LINK_UNREADABLE_MSG =
  "Ese enlace no lleva la ubicación de la casa. En Google Maps, mantén el dedo sobre el tejado hasta que salga el pin rojo, pulsa Compartir y pega ese enlace. También puedes escribir la dirección.";

async function resolveShortLink(start: string): Promise<string> {
  let next = start;
  for (let hop = 0; hop < 3; hop++) {
    const r = await fetch(next, { redirect: "manual", signal: AbortSignal.timeout(4000) }).catch(() => null);
    const loc = r?.headers.get("location");
    await r?.body?.cancel().catch(() => {});
    if (!loc) break;
    let h: string;
    try {
      next = new URL(loc, next).toString();
      h = new URL(next).hostname.toLowerCase();
    } catch {
      throw new AddressInputError("link_unreadable", LINK_UNREADABLE_MSG);
    }
    if (!isGoogleMapsHost(h) && !SHORT_HOSTS.has(h)) break;
    if (pointFromGoogleUrl(next) || textFromGoogleUrl(next)) break;
  }
  return next;
}

/**
 * Clasifica lo escrito en el buscador. null si es una dirección normal.
 * Lanza AddressInputError si hay un enlace de Google Maps del que no se puede sacar nada.
 */
export async function classifyInput(q: string | undefined): Promise<ParsedInput> {
  if (!q) return null;
  const coords = parseCoords(q);
  if (coords) return { kind: "point", ...coords };
  const pf = q.match(PLUS_FULL_RE);
  if (pf) {
    const p = plusCodeToPoint(pf[1]);
    return p && inSpain(p.lat, p.lon) ? { kind: "point", ...p } : null;
  }
  const ps = q.match(PLUS_SHORT_RE);
  if (ps) return { kind: "plus", code: ps[1].toUpperCase(), locality: ps[2].trim() };
  const rc = rcFromText(q);
  if (rc) return { kind: "rc", rc };

  const m = q.match(URL_RE);
  if (!m) return null;
  let url: URL;
  try {
    url = new URL(m[0]);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const isShort = SHORT_HOSTS.has(host) && (host === "maps.app.goo.gl" || url.pathname.startsWith("/maps"));
  if (!isShort && !(isGoogleMapsHost(host) && (url.pathname.startsWith("/maps") || host.startsWith("maps.")))) return null;

  const finalUrl = isShort ? await resolveShortLink(url.toString()) : url.toString();
  const p = pointFromGoogleUrl(finalUrl);
  if (p && inSpain(p.lat, p.lon)) return { kind: "point", ...p };
  const view = viewportFromGoogleUrl(finalUrl);
  const text = textFromGoogleUrl(finalUrl);
  if (text) return { kind: "text", text, fallback: view && inSpain(view.lat, view.lon) ? view : undefined };
  if (view && inSpain(view.lat, view.lon)) return { kind: "point", ...view };
  throw new AddressInputError("link_unreadable", LINK_UNREADABLE_MSG);
}

/** Compatibilidad: devuelve solo un punto si lo hay. */
export async function pointFromInput(q: string | undefined): Promise<{ lat: number; lon: number } | null> {
  const r = await classifyInput(q);
  return r && r.kind === "point" ? { lat: r.lat, lon: r.lon } : null;
}
