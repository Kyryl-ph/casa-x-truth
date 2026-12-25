// Direcciones oficiales cercanas a un punto (para "¿Cuál de estas es tu casa?").
// Fuente principal: Catastro OVCCoordenadas (consulta central + 4 sondeos cardinales en paralelo para superar el tope de 50 m).
// En paralelo consulta el portal más cercano de CartoCiudad y fusiona todo por menor distancia.
// Solo se devuelve la dirección: nunca titular ni valor catastral.
import { trackedFetch } from "./api-usage";
import { inSpain, parseFiniteCoord } from "./geocode-input";

export interface NearbyResult {
  rc: string;
  label: string;
  distM: number;
  lat?: number;
  lon?: number;
}

const CATASTRO_DIST =
  "https://ovc.catastro.meh.es/ovcservweb/OVCSWLocalizacionRC/OVCCoordenadas.asmx/Consulta_RCCOOR_Distancia";
const CC_REVERSE = "https://www.cartociudad.es/geocoder/api/geocoder/reverseGeocode";
const MAX_RESULTS = 20;
const HEADERS = { "User-Agent": "CasaXTruth/1.0" };

function xmlText(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? m[1].trim() : "";
}

function decodeXml(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function fromCatastro(lat: number, lon: number, probeOffsetM = 0): Promise<NearbyResult[]> {
  const u = `${CATASTRO_DIST}?SRS=EPSG:4326&Coordenada_X=${lon}&Coordenada_Y=${lat}`;
  const r = await trackedFetch(u, { headers: HEADERS, signal: AbortSignal.timeout(4500) });
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    return [];
  }
  const xml = await r.text();
  const out: NearbyResult[] = [];
  const seen = new Set<string>();
  for (const m of xml.matchAll(/<pcd>([\s\S]*?)<\/pcd>/g)) {
    const b = m[1];
    const rc = (xmlText(b, "pc1") + xmlText(b, "pc2")).toUpperCase();
    const label = decodeXml(xmlText(b, "ldt")).replace(/\s+/g, " ").trim();
    const dis = Number(xmlText(b, "dis"));
    if (!/^[0-9A-Z]{14}$/.test(rc) || !label || !Number.isFinite(dis)) continue;
    // Varias parcelas pueden compartir la misma dirección escrita: se deja la más cercana.
    if (seen.has(label)) continue;
    seen.add(label);
    const distM = probeOffsetM === 0 ? Math.round(dis) : Math.max(51, Math.round(probeOffsetM + dis * 0.4));
    out.push({ rc, label, distM });
  }
  return out;
}

async function fromCartoCiudad(lat: number, lon: number): Promise<NearbyResult[]> {
  const r = await trackedFetch(`${CC_REVERSE}?lon=${lon}&lat=${lat}`, { headers: HEADERS, signal: AbortSignal.timeout(4500) });
  if (!r.ok) {
    await r.body?.cancel().catch(() => {});
    return [];
  }
  const d = (await r.json()) as Record<string, unknown>;
  const rc = String(d.refCatastral || "").toUpperCase().slice(0, 14);
  const pLat = parseFiniteCoord(d.lat);
  const pLon = parseFiniteCoord(d.lng);
  if (!/^[0-9A-Z]{14}$/.test(rc) || pLat === undefined || pLon === undefined || !inSpain(pLat, pLon)) return [];
  const label = [d.tip_via, d.address, d.portalNumber, d.muni ? `${d.muni}` : ""]
    .filter((x) => x !== null && x !== undefined && String(x).trim() !== "")
    .join(" ")
    .trim();
  if (!label) return [];
  // Distancia aproximada en metros (equirrectangular, suficiente a escala de calle).
  const dy = (pLat - lat) * 111320;
  const dx = (pLon - lon) * 111320 * Math.cos((lat * Math.PI) / 180);
  return [{ rc, label, distM: Math.round(Math.hypot(dx, dy)), lat: pLat, lon: pLon }];
}

/** Direcciones oficiales más cercanas a un punto, ordenadas por distancia. */
export async function nearbyAddresses(lat: number, lon: number, accM?: number): Promise<NearbyResult[]> {
  const stepM = accM && accM > 90 ? Math.min(110, Math.round(accM * 0.65)) : 65;
  const dLat = stepM / 111320;
  const dLon = stepM / (111320 * Math.cos((lat * Math.PI) / 180));

  const settled = await Promise.allSettled([
    fromCatastro(lat, lon, 0),
    fromCatastro(lat + dLat, lon, stepM),
    fromCatastro(lat - dLat, lon, stepM),
    fromCatastro(lat, lon + dLon, stepM),
    fromCatastro(lat, lon - dLon, stepM),
    fromCartoCiudad(lat, lon)
  ]);

  const byRc = new Map<string, NearbyResult>();
  const byLabel = new Map<string, NearbyResult>();
  for (const entry of settled) {
    if (entry.status !== "fulfilled") continue;
    for (const item of entry.value) {
      const labelKey = item.label.toUpperCase();
      const prevRc = byRc.get(item.rc);
      const prevLbl = byLabel.get(labelKey);
      const bestExisting = prevRc && prevLbl ? (prevRc.distM <= prevLbl.distM ? prevRc : prevLbl) : prevRc || prevLbl;
      if (!bestExisting || item.distM < bestExisting.distM) {
        if (prevRc && prevRc !== bestExisting) byLabel.delete(prevRc.label.toUpperCase());
        if (prevLbl && prevLbl !== bestExisting) byRc.delete(prevLbl.rc);
        byRc.set(item.rc, item);
        byLabel.set(labelKey, item);
      }
    }
  }

  const results = Array.from(new Set(byRc.values()));
  results.sort((a, b) => a.distM - b.distM);
  return results.slice(0, MAX_RESULTS);
}

export async function handleNearbyRoute(request: Request): Promise<Response> {
  const headers = { "Cache-Control": "private, no-store" };
  const url = new URL(request.url);
  const lat = parseFiniteCoord(url.searchParams.get("lat"));
  const lon = parseFiniteCoord(url.searchParams.get("lon"));
  const accRaw = url.searchParams.get("acc");
  const accM = accRaw !== null ? parseFiniteCoord(accRaw) : undefined;
  if (lat === undefined || lon === undefined || !inSpain(lat, lon)) {
    return Response.json({ results: [], error: "bad_coords" }, { status: 400, headers });
  }
  return Response.json({ results: await nearbyAddresses(lat, lon, accM) }, { headers });
}
