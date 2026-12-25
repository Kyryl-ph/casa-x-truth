// Cuenta las llamadas a las APIs oficiales de las que sale la informacion (Catastro, MITECO, PVGIS, etc.)
// para verlas en el panel /admin/visitas. Va a un dataset propio de Analytics Engine (casaxtruth_api),
// sin tocar D1. Nunca lanza ni retrasa la ficha: si falta el binding o falla, la llamada sigue igual.
import type { Env } from "./types";

let ds: AnalyticsEngineDataset | undefined;

/** Se llama al empezar a resolver una ficha; el binding es el mismo en todas las peticiones. */
export function initApiUsage(env: Env): void {
  ds = env.API_USAGE;
}

const HOSTS: Array<[RegExp, string]> = [
  [/(^|\.)catastro\.(meh|hacienda)\.(es|gob\.es)$/, "catastro"],
  [/(^|\.)cartociudad\.es$/, "cartociudad"],
  [/(^|\.)nominatim\.openstreetmap\.org$/, "nominatim"],
  [/(^|\.)miteco\.gob\.es$/, "miteco"],
  [/(^|\.)re\.jrc\.ec\.europa\.eu$/, "pvgis"],
  [/(^|\.)open-meteo\.com$/, "open-meteo"],
  [/(^|\.)openfreemap\.org$/, "openfreemap"]
];

function sourceOf(input: string | URL | Request): string {
  try {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const host = new URL(raw).hostname;
    for (const [re, name] of HOSTS) if (re.test(host)) return name;
    return host.slice(0, 40);
  } catch {
    return "desconocida";
  }
}

function record(source: string, status: number, ms: number): void {
  if (!ds) return;
  try {
    // status 0 = sin respuesta (tiempo agotado o red). Clase: ok, 429, error.
    const clase = status === 429 ? "429" : status >= 200 && status < 400 ? "ok" : "error";
    ds.writeDataPoint({ indexes: [source], blobs: [source, clase], doubles: [1, ms, status] });
  } catch (e) {
    console.error("api-usage", e);
  }
}

/** fetch normal, pero apunta fuente, resultado y tiempo. Devuelve o lanza exactamente lo mismo que fetch. */
export async function trackedFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const source = sourceOf(input);
  const t0 = Date.now();
  try {
    const r = await fetch(input, init);
    record(source, r.status, Date.now() - t0);
    return r;
  } catch (e) {
    record(source, 0, Date.now() - t0);
    throw e;
  }
}
