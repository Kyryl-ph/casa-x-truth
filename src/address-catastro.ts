// Búsqueda de una dirección en el callejero del Catastro (gratis y oficial).
// Se usa cuando CartoCiudad no tiene el portal: pasa mucho en aldeas de Galicia, Asturias o Castilla y León,
// y también en calles de ciudades grandes. Compara nosotros el nombre de la vía, con tolerancia a artículos
// ("As Pereiras" frente a "DAS PEREIRAS"), tipos de vía en cada idioma y erratas de una letra.
// Las provincias forales (Álava, Gipuzkoa, Navarra, Bizkaia) no están en este Catastro.
import { trackedFetch } from "./api-usage";

const CAT = "https://ovc.catastro.meh.es/ovcservweb/OVCSWLocalizacionRC";

/** Nombre de cada provincia en el Catastro, por código INE. */
const CAT_PROV: Record<string, string> = {
  "02": "ALBACETE", "03": "ALACANT", "04": "ALMERIA", "05": "AVILA", "06": "BADAJOZ", "07": "ILLES BALEARS", "08": "BARCELONA",
  "09": "BURGOS", "10": "CACERES", "11": "CADIZ", "12": "CASTELLO", "13": "CIUDAD REAL", "14": "CORDOBA", "15": "A CORUÑA",
  "16": "CUENCA", "17": "GIRONA", "18": "GRANADA", "19": "GUADALAJARA", "21": "HUELVA", "22": "HUESCA", "23": "JAEN", "24": "LEON",
  "25": "LLEIDA", "26": "LA RIOJA", "27": "LUGO", "28": "MADRID", "29": "MALAGA", "30": "MURCIA", "32": "OURENSE", "33": "ASTURIAS",
  "34": "PALENCIA", "35": "LAS PALMAS", "36": "PONTEVEDRA", "37": "SALAMANCA", "38": "S.C. TENERIFE", "39": "CANTABRIA",
  "40": "SEGOVIA", "41": "SEVILLA", "42": "SORIA", "43": "TARRAGONA", "44": "TERUEL", "45": "TOLEDO", "46": "VALENCIA",
  "47": "VALLADOLID", "49": "ZAMORA", "50": "ZARAGOZA", "51": "CEUTA", "52": "MELILLA"
};

/** Tipo de vía escrito -> códigos del Catastro que lo cumplen. */
const TYPE_MAP: Record<string, string[]> = {
  calle: ["CL", "RU", "CR"], c: ["CL", "RU"], cl: ["CL"], cll: ["CL"], rua: ["RU", "CL"], ru: ["RU"], r: ["RU", "CL"],
  carrer: ["CL", "CR"], kalea: ["CL"], k: ["CL"],
  avenida: ["AV"], av: ["AV"], avda: ["AV"], avd: ["AV"], avinguda: ["AV"], etorbidea: ["AV"],
  lugar: ["LG"], lg: ["LG"], lugarejo: ["LG"], aldea: ["AL", "LG"], barrio: ["BO", "BR"], bo: ["BO"],
  plaza: ["PZ", "PL"], pza: ["PZ"], pl: ["PZ", "PL"], praza: ["PZ"], placa: ["PZ", "PL"], enparantza: ["PZ"],
  camino: ["CM", "CN"], cami: ["CM", "CN"], camin: ["CM"], carretera: ["CR", "CT"], ctra: ["CR", "CT"],
  paseo: ["PS", "PO"], passeig: ["PS", "PG"], pg: ["PS"], travesia: ["TR"], trav: ["TR"], travessera: ["TR"],
  urbanizacion: ["UR"], urb: ["UR"], urbanitzacio: ["UR"], ronda: ["RD"], glorieta: ["GL"],
  pasaje: ["PJ", "PS"], passatge: ["PJ", "PT"], partida: ["PD", "PT"], poligono: ["PG", "PI"], callejon: ["CJ"],
  costanilla: ["CO"], cuesta: ["CU", "CT"], senda: ["SD"], rambla: ["RB"], muelle: ["ML"], playa: ["PY"], vereda: ["VR"],
  carril: ["CL", "CM", "CR"], baixada: ["BJ", "CL"], bajada: ["BJ", "CL"], estrada: ["CR", "CT", "CL"],
  travesa: ["TR", "CL"], acceso: ["AC", "CL"], subida: ["SB", "CL"], barriada: ["BD", "BO"], grupo: ["GR", "BO"],
  sector: ["SC", "UR"], parque: ["PQ", "UR"], calzada: ["CZ", "CL"], diseminado: ["DS", "LG"], diseminados: ["DS", "LG"],
  hiribidea: ["AV"], etorbide: ["AV"]
};

const ARTICLES = new Set([
  "de", "del", "la", "las", "el", "los", "a", "as", "o", "os", "da", "das", "do", "dos", "d", "l", "els", "les", "en", "na",
  "y", "i", "e", "don", "dona", "dna", "sant", "san", "santa", "santo", "st", "sta"
]);

const GENERIC_WORDS = new Set([
  "doctor", "doutor", "dr", "maestro", "mestre", "poeta", "alcalde", "pintor", "concejal", "virgen", "verge",
  "nuestra", "ntra", "senora", "sra", "general", "gral", "capitan", "marques", "conde", "duque", "escultor",
  "escritor", "padre", "fray", "obispo", "rey", "reina", "camino", "cami", "puerta", "porta",
  "nuevo", "nueva", "nou", "nova", "viejo", "vieja", "vell", "vella",
  "primer", "primero", "segon", "segundo", "tercer", "tercero", "gran", "mayor", "real", "pueblo", "barrio", "parque", "plaza", "ronda"
]);

const SYNONYM_GROUPS: string[][] = [
  ["primer", "primero", "i"],
  ["segon", "segundo", "ii"],
  ["tercer", "tercero", "iii"],
  ["dr", "doctor", "doutor"],
  ["mestre", "maestro"],
  ["verge", "virgen"],
  ["porta", "puerta"],
  ["cami", "camino"],
  ["vell", "viejo"],
  ["vella", "vieja"],
  ["nou", "nuevo"],
  ["nova", "nueva"],
  ["ntra", "nuestra"],
  ["sra", "senora"],
  ["gral", "general"],
  ["fco", "francisco"],
  ["aragon", "arago"]
];

const WORD_SYNONYMS = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const set = new Set(group);
  for (const w of group) WORD_SYNONYMS.set(w, set);
}

export interface CatStreet {
  cv: string;
  tv: string;
  nv: string;
}

export interface CatPortal {
  rc: string;
  pnp: number;
}

export interface CatastroMatch {
  street: CatStreet;
  score: number;
  /** Portales con el número exacto (puede haber varias parcelas con el mismo número en aldeas). */
  exact: CatPortal[];
  /** Números cercanos que sí existen, para sugerirlos. */
  near: CatPortal[];
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, " ")
    .trim();

function lev1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diff = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++diff > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return diff + (a.length - i) + (b.length - j) <= 1;
}

export function tokenMatch(typed: string, via: string): boolean {
  if (typed === via) return true;
  if (WORD_SYNONYMS.get(typed)?.has(via)) return true;
  const ts = typed.replace(/ss/g, "s");
  const vs = via.replace(/ss/g, "s");
  if (ts === vs) return true;
  if (ts.length >= 4 && vs.length >= 4 && lev1(ts, vs)) return true;
  // Abreviaturas del Catastro ("FCO", "STA") o nombre cortado ("ACUÑA-")
  if (typed.length >= 4 && via.length >= 4 && (via.startsWith(typed) || typed.startsWith(via))) return true;
  return false;
}

function filterStreetWords(toks: string[]): string[] {
  const out = toks.filter((t, idx) => !/^\d+$/.test(t) && (!ARTICLES.has(t) || (t === "i" && idx > 0 && idx === toks.length - 1)));
  if (out.some((w) => w.length >= 3)) return out;
  return toks.filter((t) => !/^\d+$/.test(t));
}

/** Separa lo escrito en tipo de vía y palabras del nombre (sin artículos). */
export function splitStreet(street: string): { types: string[]; words: string[] } {
  const toks = norm(street).split(" ").filter(Boolean);
  let types: string[] = [];
  if (toks.length > 1 && TYPE_MAP[toks[0]]) {
    types = TYPE_MAP[toks[0]];
    toks.shift();
  }
  const words = filterStreetWords(toks);
  return { types, words };
}

function scoreStreet(typed: { types: string[]; words: string[] }, s: CatStreet): number {
  const rawVia = norm(s.nv).split(" ").filter(Boolean);
  const viaWords = filterStreetWords(rawVia);
  if (!viaWords.length || !typed.words.length) return 0;
  const matched = typed.words.filter((w) => viaWords.some((v) => tokenMatch(w, v))).length;
  const covered = viaWords.filter((v) => typed.words.some((w) => tokenMatch(w, v))).length;
  let score = matched / typed.words.length + 0.2 * (covered / viaWords.length);
  if (typed.types.length) score += typed.types.includes(s.tv) ? 0.1 : -0.1;
  return score;
}

async function getText(url: string, ms = 4500): Promise<string | null> {
  try {
    const r = await trackedFetch(url, { headers: { "User-Agent": "CasaXTruth/1.0" }, signal: AbortSignal.timeout(ms) });
    if (!r.ok) {
      await r.body?.cancel().catch(() => {});
      return null;
    }
    return await r.text();
  } catch {
    return null;
  }
}

const muniNameCache = new Map<string, string | null>();

/** Nombre del municipio en el Catastro a partir del código INE de 5 cifras. */
async function catMuniName(muniCode: string): Promise<string | null> {
  if (muniNameCache.has(muniCode)) return muniNameCache.get(muniCode)!;
  const p = muniCode.slice(0, 2);
  const m = muniCode.slice(2);
  const xml = await getText(`${CAT}/OVCCallejeroCodigos.asmx/ConsultaMunicipioCodigos?CodigoProvincia=${p}&CodigoMunicipio=&CodigoMunicipioIne=${m}`);
  const nm = xml?.match(/<nm>([^<]+)<\/nm>/)?.[1]?.trim() || null;
  if (xml) muniNameCache.set(muniCode, nm);
  return nm;
}

async function catStreets(prov: string, muni: string, keyword: string): Promise<CatStreet[]> {
  const xml = await getText(
    `${CAT}/OVCCallejero.asmx/ConsultaVia?Provincia=${encodeURIComponent(prov)}&Municipio=${encodeURIComponent(muni)}&TipoVia=&NombreVia=${encodeURIComponent(keyword.toUpperCase())}`
  );
  if (!xml) return [];
  const out: CatStreet[] = [];
  for (const block of xml.split("<calle>").slice(1)) {
    const cv = block.match(/<cv>([^<]*)<\/cv>/)?.[1]?.trim();
    const tv = block.match(/<tv>([^<]*)<\/tv>/)?.[1]?.trim() || "";
    const nv = block.match(/<nv>([^<]*)<\/nv>/)?.[1]?.trim();
    if (cv && nv) out.push({ cv, tv, nv });
  }
  return out;
}

async function catPortals(muniCode: string, cv: string, num: number): Promise<CatPortal[]> {
  const xml = await getText(
    `${CAT}/OVCCallejeroCodigos.asmx/ConsultaNumeroCodigos?CodigoProvincia=${muniCode.slice(0, 2)}&CodigoMunicipio=&CodigoMunicipioINE=${muniCode.slice(2)}&CodigoVia=${encodeURIComponent(cv)}&Numero=${num}`
  );
  if (!xml) return [];
  const out: CatPortal[] = [];
  const re = /<pc1>([^<]*)<\/pc1>\s*<pc2>([^<]*)<\/pc2>[\s\S]*?<pnp>([^<]*)<\/pnp>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const rc = `${m[1].trim()}${m[2].trim()}`.toUpperCase();
    const pnp = parseInt(m[3], 10);
    if (rc.length === 14 && Number.isFinite(pnp) && !out.some((p) => p.rc === rc)) out.push({ rc, pnp });
  }
  return out;
}

/**
 * Busca la calle escrita dentro de un municipio (código INE de 5 cifras) y el número en ella.
 * Devuelve las vías que encajan, mejor primero. Lista vacía si no hay nada razonable.
 */
export async function catastroFind(street: string, num: number | undefined, muniCode: string): Promise<CatastroMatch[]> {
  const prov = CAT_PROV[muniCode.slice(0, 2)];
  if (!prov || !/^\d{5}$/.test(muniCode)) return [];
  const typed = splitStreet(street);
  if (!typed.words.length) return [];
  const muni = await catMuniName(muniCode);
  if (!muni) return [];

  // El Catastro busca por trozo de nombre: primero palabras distintivas (no genéricas), luego genéricas.
  // Acumulamos resultados sin cortar hasta que alguna vía alcance coincidencia completa (score >= 1.0).
  const keys = [...new Set(typed.words.filter((w) => w.length >= 3))]
    .sort((a, b) => {
      const ga = GENERIC_WORDS.has(a) ? 1 : 0;
      const gb = GENERIC_WORDS.has(b) ? 1 : 0;
      return ga !== gb ? ga - gb : b.length - a.length;
    })
    .slice(0, 3);
  const byCv = new Map<string, CatStreet>();
  for (const k of keys) {
    let found = await catStreets(prov, muni, k);
    if (!found.length && k.length >= 7) {
      found = await catStreets(prov, muni, k.slice(0, 5));
    }
    for (const st of found) {
      if (!byCv.has(st.cv)) byCv.set(st.cv, st);
    }
    if (found.some((st) => scoreStreet(typed, st) >= 1.0)) break;
  }
  const streets = [...byCv.values()];
  if (!streets.length) return [];

  const minScore = typed.words.length === 1 ? 1 : 0.66;
  const ranked = streets
    .map((s) => ({ s, score: scoreStreet(typed, s) }))
    .filter((x) => x.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  if (!ranked.length) return [];
  // Solo se miran los números de las vías que empatan con la mejor
  const top = ranked.filter((x) => x.score >= ranked[0].score - 0.001).slice(0, 2);

  const out: CatastroMatch[] = [];
  for (const { s, score } of top) {
    if (num === undefined) {
      out.push({ street: s, score, exact: [], near: (await catPortals(muniCode, s.cv, 1)).slice(0, 6) });
      continue;
    }
    const portals = await catPortals(muniCode, s.cv, num);
    const exact = portals.filter((p) => p.pnp === num);
    const near = portals
      .filter((p) => p.pnp !== num)
      .sort((a, b) => Math.abs(a.pnp - num) - Math.abs(b.pnp - num))
      .slice(0, 6);
    out.push({ street: s, score, exact, near });
  }
  return out;
}

const TV_NAMES: Record<string, string> = {
  CL: "Calle", RU: "Rúa", AV: "Avenida", LG: "Lugar", PZ: "Plaza", CM: "Camino", CN: "Camino", CR: "Carretera", CT: "Carretera",
  PS: "Paseo", TR: "Travesía", UR: "Urbanización", RD: "Ronda", GL: "Glorieta", PJ: "Pasaje", BO: "Barrio", PD: "Partida",
  CJ: "Callejón", RB: "Rambla", BJ: "Bajada", SB: "Subida", AC: "Acceso", BD: "Barriada", GR: "Grupo", SC: "Sector",
  PQ: "Parque", CZ: "Calzada", DS: "Diseminado"
};

/** "LG BARGA-DONAS" -> "Lugar Barga-Donas" */
export function catStreetLabel(s: CatStreet): string {
  const name = s.nv
    .replace(/\s{2,}/g, " ")
    .trim()
    .toLowerCase()
    .replace(/-$/, "")
    .replace(/(^|[\s-'(])([a-zñáéíóúü])/g, (_m, a: string, b: string) => a + b.toUpperCase())
    .replace(/\b(De|Del|La|Las|El|Los|Da|Das|Do|Dos|Y|I|E)\b/g, (w) => w.toLowerCase());
  return `${TV_NAMES[s.tv] || s.tv} ${name}`.trim();
}
