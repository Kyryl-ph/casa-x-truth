// Imagen de vista previa (Open Graph, 1200x630) para cada ficha.
// Es lo que sale en WhatsApp, X, Telegram o Reddit al compartir el enlace.
// La pinta Browser Rendering (Chrome de Cloudflare) y se guarda 30 días en KV.
//
// Coste cero: el plan de pago incluye 10 horas de navegador al mes y 10 navegadores a la vez.
// Para no pasarse nunca:
//   - solo se pinta desde la cola casaxtruth-og (un consumidor, de uno en uno: nunca más de 1 navegador abierto);
//   - si falla el pintado no se reintenta (no se gasta navegador en bucle);
//   - tope diario de tiempo de navegador (OG_DAILY_MS) y de encargos (OG_DAILY_JOBS).
// Si la imagen aún no existe, se encarga y se devuelve la imagen genérica con caché corta (60 s).
//
// Privacidad: la imagen nunca lleva calle, número ni referencia catastral; solo municipio y datos oficiales.
import puppeteer from "@cloudflare/puppeteer";
import type { Env, JobMessage, PropertyPayload } from "./types";
import { isLang, tx, type Lang } from "./langs";
import { inSpain, parseFiniteCoord } from "./geocode-input";
import { resolveProperty } from "./sources";

export const OG_PATH = "/api/og/ficha.png";
const FALLBACK = "/img/og-portada.jpg";
const TTL_IMG = 30 * 86400;
const OG_DAILY_MS = 15 * 60 * 1000; // 15 min/día: 31 días = 7,75 h, por debajo de las 10 h incluidas
const OG_DAILY_JOBS = 400;
const VERSION = "v4";
const FONTS_CSS_URL = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500&family=Plus+Jakarta+Sans:wght@500;700&display=swap";
const FONTS_KEY = "og:fonts:v1";

// Solo fichas: sus datos salen siempre de fuentes oficiales. La tarjeta "sin calle" lleva los datos en el
// enlace (los podría inventar cualquiera), así que usa la imagen genérica.
type Mode = "ficha";
interface OgRequest {
  mode: Mode;
  lang: Lang;
  params: Record<string, string>;
}

/** Lee de la URL de la página (ficha o tarjeta) solo los parámetros que hacen falta, validados. */
export function ogRequestFromPage(url: URL, lang: Lang, mode: Mode = "ficha"): OgRequest | null {
  const sp = url.searchParams;
  const params: Record<string, string> = {};
  const rc = (sp.get("rc") || "").trim().toUpperCase();
  if (rc && /^[A-Z0-9_.\-]{14,40}$/.test(rc)) params.rc = rc;
  const lat = parseFiniteCoord(sp.get("lat"));
  const lon = parseFiniteCoord(sp.get("lon"));
  if (lat !== undefined && lon !== undefined && inSpain(lat, lon)) {
    params.lat = lat.toFixed(6);
    params.lon = lon.toFixed(6);
  }
  const q = (sp.get("q") || "").trim();
  if (q && q.length <= 200) params.q = q;
  const id = (sp.get("id") || "").trim();
  if (id && id.length <= 120) params.id = id;
  const type = (sp.get("type") || "").trim();
  if (type && type.length <= 30) params.type = type;
  if (!params.rc && !params.lat && !params.q) return null;
  return { mode, lang, params };
}

export function ogImageUrl(req: OgRequest): string {
  const sp = new URLSearchParams({ m: req.mode, lang: req.lang, ...req.params });
  return `https://casaxtruth.eu${OG_PATH}?${sp.toString()}`;
}

async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function ogKey(req: OgRequest): Promise<string> {
  const sorted = Object.keys(req.params).sort().map((k) => [k, req.params[k]]);
  return `og:${VERSION}:${(await sha256Hex(JSON.stringify([req.mode, req.lang, sorted]))).slice(0, 40)}`;
}

const day = () => new Date().toISOString().slice(0, 10);

/** GET /api/og/ficha.png?m=ficha&lang=..&... ; con warm=1 solo encarga la imagen (al pulsar compartir). */
export async function handleOgImage(request: Request, env: Env, url: URL): Promise<Response> {
  const lang = url.searchParams.get("lang");
  const req = isLang(lang) && url.searchParams.get("m") === "ficha" ? ogRequestFromPage(url, lang) : null;
  const warm = url.searchParams.get("warm") === "1";
  const fallback = () =>
    warm
      ? Response.json({ ok: false }, { status: 202, headers: { "Cache-Control": "no-store" } })
      : new Response(null, { status: 302, headers: { Location: FALLBACK, "Cache-Control": "public, max-age=60" } });
  if (!req || !env.OG_KV) return fallback();

  const key = await ogKey(req);
  const png = await env.OG_KV.get(key, "arrayBuffer").catch(() => null);
  if (png) {
    if (warm) return Response.json({ ok: true, ready: true }, { headers: { "Cache-Control": "no-store" } });
    return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
  }
  await enqueueOg(env, key, req).catch((e) => console.error("og enqueue", e));
  return fallback();
}

async function enqueueOg(env: Env, key: string, req: OgRequest): Promise<void> {
  if (!env.OG_JOBS || !env.OG_KV) return;
  const pendingKey = `og:p:${key}`;
  if (await env.OG_KV.get(pendingKey)) return; // ya encargada en la última hora
  const jobsKey = `og:jobs:${day()}`;
  const jobs = Number((await env.OG_KV.get(jobsKey)) || 0);
  if (jobs >= OG_DAILY_JOBS) return;
  const msg: JobMessage = { kind: "og", key, params: { m: req.mode, lang: req.lang, ...req.params } };
  await env.OG_JOBS.send(msg);
  // Contadores aproximados (KV no es atómico): el tope que de verdad protege el gasto es OG_DAILY_MS,
  // que solo toca el consumidor, de uno en uno.
  await env.OG_KV.put(pendingKey, "1", { expirationTtl: 3600 }).catch(() => {});
  await env.OG_KV.put(jobsKey, String(jobs + 1), { expirationTtl: 3 * 86400 }).catch(() => {});
}

// Pintar (solo desde el consumidor de la cola)

interface Row {
  k: string;
  v: string;
  s: string;
  bars?: { dec: number; jun: number };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const num = (n: number, lang: Lang) => n.toLocaleString({ es: "es-ES", en: "en-GB", de: "de-DE", fi: "fi-FI" }[lang], { maximumFractionDigits: 1 });

function floodRow(p: PropertyPayload, lang: Lang): Row {
  const k = tx(lang, "INUNDACIÓN", "FLOODING", "HOCHWASSER", "TULVAT");
  const src = tx(lang, "mapa oficial del MITECO", "official MITECO map", "amtliche MITECO-Karte", "MITECOn virallinen kartta");
  if (p.flood.status.status === "unavailable") return { k, v: tx(lang, "Sin dato hoy", "No data today", "Heute keine Daten", "Ei tietoa tänään"), s: src };
  const r = p.flood.highestRisk;
  if (r === "none") return { k, v: tx(lang, "Fuera de zona inundable", "Outside flood zones", "Außerhalb von Überschwemmungsgebieten", "Tulva-alueiden ulkopuolella"), s: src };
  const v =
    r === "ZFP"
      ? tx(lang, "Zona de flujo preferente", "Preferential flow zone", "Bevorzugte Abflusszone", "Ensisijainen virtausalue")
      : r === "T10"
        ? tx(lang, "Inundable cada 10 años", "10-year flood zone", "10-jährliches Hochwasser", "Tulva kerran 10 vuodessa")
        : r === "T100"
          ? tx(lang, "Inundable cada 100 años", "100-year flood zone", "100-jährliches Hochwasser", "Tulva kerran 100 vuodessa")
          : r === "T500"
            ? tx(lang, "Inundable cada 500 años", "500-year flood zone", "500-jährliches Hochwasser", "Tulva kerran 500 vuodessa")
            : tx(lang, "Marea extrema costera", "Extreme coastal surge", "Extreme Küstensturmflut", "Äärimmäinen myrskytulva");
  return { k, v, s: src };
}

function noiseRow(p: PropertyPayload, lang: Lang): Row {
  const k = tx(lang, "RUIDO", "NOISE", "LÄRM", "MELU");
  const src = tx(lang, "mapa estratégico de ruido", "strategic noise map", "strategische Lärmkarte", "strateginen melukartta");
  if (p.noise.status.status === "unavailable") return { k, v: tx(lang, "Sin dato hoy", "No data today", "Heute keine Daten", "Ei tietoa tänään"), s: src };
  if (typeof p.noise.maxLnDb === "number") return { k, v: `${num(p.noise.maxLnDb, lang)} dB ${tx(lang, "de noche", "at night", "nachts", "yöllä")}`, s: src };
  if (typeof p.noise.maxLdenDb === "number") return { k, v: `${num(p.noise.maxLdenDb, lang)} dB ${tx(lang, "de día", "daytime", "tagsüber", "päivällä")}`, s: src };
  return { k, v: tx(lang, "Sin zona de ruido mapeada", "No mapped noise zone", "Keine kartierte Lärmzone", "Ei kartoitettua melualuetta"), s: src };
}

function sunRow(dec: number | null, jun: number | null, lang: Lang): Row {
  return {
    k: tx(lang, "HORAS DE SOL", "SUN HOURS", "SONNENSTUNDEN", "AURINKOTUNNIT"),
    v: dec === null || jun === null ? "-" : `${num(dec, lang)} h / ${num(jun, lang)} h`,
    s: tx(lang, "21 de diciembre / 21 de junio", "21 December / 21 June", "21. Dezember / 21. Juni", "21. joulukuuta / 21. kesäkuuta"),
    bars: dec === null || jun === null ? undefined : { dec, jun }
  };
}

function buildingRow(yr: string, fl: string, lang: Lang): Row {
  return {
    k: tx(lang, "AÑO DEL EDIFICIO", "YEAR BUILT", "BAUJAHR", "RAKENNUSVUOSI"),
    v: yr !== "-" ? yr : tx(lang, "Sin dato", "Not listed", "Unbekannt", "Ei tiedossa"),
    s: fl !== "-" ? tx(lang, `${fl} plantas · Catastro`, `${fl} floors · Cadastre`, `${fl} Geschosse · Kataster`, `${fl} kerrosta · kiinteistörekisteri`) : tx(lang, "fuente: Catastro", "source: Cadastre", "Quelle: Kataster", "lähde: kiinteistörekisteri")
  };
}

/**
 * Fuentes de la marca incrustadas en la página que pinta el navegador (data: URI, solo alfabeto latino).
 * El navegador de Cloudflare no llega a cargar Google Fonts a tiempo y salía la imagen sin texto.
 * Se descargan una vez desde el Worker y se guardan 30 días en KV.
 */
async function fontsCss(env: Env): Promise<string> {
  const cached = await env.OG_KV?.get(FONTS_KEY).catch(() => null);
  if (cached) return cached;
  const ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
  const css = await (await fetch(FONTS_CSS_URL, { headers: { "User-Agent": ua } })).text();
  const blocks = css.split("/* ").filter((b) => b.startsWith("latin */"));
  let out = "";
  for (const b of blocks) {
    const m = b.match(/url\((https:[^)]+\.woff2)\)/);
    if (!m) continue;
    const buf = new Uint8Array(await (await fetch(m[1])).arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    out += b.slice("latin */".length).replace(m[1], `data:font/woff2;base64,${btoa(bin)}`);
  }
  if (out.length > 10000) await env.OG_KV?.put(FONTS_KEY, out, { expirationTtl: 30 * 86400 }).catch(() => {});
  return out;
}

function cardHtml(lang: Lang, place: string, sub: string, rows: Row[], fonts: string): string {
  const lead = tx(lang, "RADIOGRAFÍA DE VIVIENDA", "PROPERTY CHECK", "IMMOBILIEN-CHECK", "ASUNTOTARKISTUS");
  const foot = tx(
    lang,
    "Datos oficiales. Comprueba tu calle gratis en casaxtruth.eu",
    "Official data. Check your street free at casaxtruth.eu",
    "Amtliche Daten. Prüfen Sie Ihre Straße kostenlos: casaxtruth.eu",
    "Viralliset tiedot. Tarkista katusi ilmaiseksi: casaxtruth.eu"
  );
  const rowsLen = rows.length;
  const box = (r: Row) => {
    const bars = r.bars
      ? `<div class="bars"><i style="width:${Math.min(100, (r.bars.dec / 15) * 100).toFixed(1)}%"></i><i class="j" style="width:${Math.min(100, (r.bars.jun / 15) * 100).toFixed(1)}%"></i></div>`
      : "";
    return `<div class="box"><div class="k">${esc(r.k)}</div><div class="v${r.v.length > (rowsLen > 3 ? 22 : 12) ? " sm" : ""}">${esc(r.v)}</div>${bars}<div class="s">${esc(r.s)}</div></div>`;
  };
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<style>${fonts}

*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;background:#0B1220;color:#fff;font-family:'Plus Jakarta Sans',sans-serif;padding:54px 60px;position:relative;overflow:hidden}
.lead{font-weight:700;font-size:23px;letter-spacing:3px;color:#8FB0E8}
h1{font-family:'Newsreader',Georgia,serif;font-weight:500;font-size:${place.length > 22 ? 58 : rows.length > 3 ? 66 : 80}px;line-height:1.05;margin-top:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:26px;color:#CBD5E1;margin-top:6px;height:32px}
.grid{display:grid;grid-template-columns:repeat(${rows.length > 3 ? 2 : 3},1fr);gap:16px;margin-top:${rows.length > 3 ? 14 : 26}px}
.box{background:#fff;color:#0B1220;border-top:6px solid #1446A0;padding:${rows.length > 3 ? "14px 24px" : "26px 26px"};min-height:${rows.length > 3 ? 132 : 250}px}
.k{font-weight:700;font-size:${rows.length > 3 ? 18 : 20}px;letter-spacing:2px;color:#475569}
.v{font-family:'Newsreader',Georgia,serif;font-size:${rows.length > 3 ? 42 : 58}px;margin-top:6px;line-height:1.1;white-space:nowrap}
.v.sm{font-size:${rows.length > 3 ? 32 : 40}px}
.s{font-size:${rows.length > 3 ? 19 : 21}px;color:#334155;margin-top:8px}
.bars{display:flex;flex-direction:column;gap:5px;margin-top:8px}
.bars i{display:block;height:9px;background:#94A3B8;border-radius:5px}
.bars i.j{background:#F5B400}
.foot{position:absolute;left:60px;bottom:34px;font-size:22px;color:#CBD5E1}
</style></head><body>
<svg style="position:absolute;right:60px;top:30px" width="96" height="96" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#16233A"/><path d="M6.5 13.8L13.6 8.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><path d="M25.5 13.8L18.4 8.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="6.6" r="1.5" fill="#38BDF8"/><path d="M7.5 17.8V24.5H24.5V17.8" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 14.5L19.5 21.5M19.5 14.5L12.5 21.5" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round"/></svg>
<div class="lead">CASA × TRUTH · ${esc(lead)}</div>
<h1>${esc(place)}</h1>
<div class="sub">${esc(sub)}</div>
<div class="grid">${rows.map(box).join("")}</div>
<div class="foot">${esc(foot)}</div>
</body></html>`;
}

async function htmlForJob(env: Env, p: Record<string, string>): Promise<string | null> {
  const lang: Lang = isLang(p.lang) ? p.lang : "es";
  const lat = p.lat ? Number(p.lat) : undefined;
  const lon = p.lon ? Number(p.lon) : undefined;
  const prop = await resolveProperty({ q: p.q, id: p.id, type: p.type, rc: p.rc, lat, lon }, env).catch(() => null);
  // Si Catastro no respondió, no se pinta: mejor la imagen genérica que una con datos a medias guardada 30 días.
  // La marca de pendiente caduca en 1 hora y el siguiente que comparta la vuelve a encargar.
  if (!prop || !prop.municipality || prop.building.status.status !== "ok" || !prop.building.builtYear) return null;
  const b = prop.building;
  const rows: Row[] = [
    sunRow(b.sunSummary?.dec21Hours ?? null, b.sunSummary?.jun21Hours ?? null, lang),
    floodRow(prop, lang),
    noiseRow(prop, lang),
    buildingRow(b.builtYear ? String(b.builtYear) : "-", b.floorsAboveGround ? String(b.floorsAboveGround) : "-", lang)
  ];
  const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const sub = prop.province && !norm(prop.province).split("/").some((x) => x.trim() === norm(prop.municipality)) ? prop.province : "";
  const fonts = await fontsCss(env).catch(() => "");
  return cardHtml(lang, prop.municipality, sub, rows, fonts);
}

/** Consumidor de la cola: pinta una imagen si queda presupuesto de navegador hoy. */
export async function renderOgJob(env: Env, key: string, params: Record<string, string>): Promise<void> {
  if (!env.BROWSER || !env.OG_KV) return;
  if (await env.OG_KV.get(key, "arrayBuffer")) return;
  const msKey = `og:ms:${day()}`;
  const used = Number((await env.OG_KV.get(msKey)) || 0);
  if (used >= OG_DAILY_MS) {
    console.log(`og: tope diario de navegador alcanzado (${Math.round(used / 1000)} s)`);
    return;
  }
  const html = await htmlForJob(env, params);
  if (!html) return;
  const t0 = Date.now();
  let png: Uint8Array | null = null;
  const browser = await puppeteer.launch(env.BROWSER as unknown as Parameters<typeof puppeteer.launch>[0]);
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630 });
    await page.setContent(html, { waitUntil: "load", timeout: 10000 });
    // Carga explícita de las fuentes incrustadas (fontsCss). document.fonts.ready solo no basta: a veces resuelve
    // antes de empezar y la captura salía en blanco (el navegador de Cloudflare no tiene fuentes de reserva).
    const fontsOk = (await page
      .evaluate(
        `Promise.race([
          Promise.all([...document.fonts].map((f) => f.load().catch(() => null))).then(() => document.fonts.check("40px Newsreader") && document.fonts.check("20px \x27Plus Jakarta Sans\x27")),
          new Promise((r) => setTimeout(() => r(false), 6000))
        ])`
      )
      .catch(() => false)) as boolean;
    if (!fontsOk) {
      console.error("og: fuentes sin cargar, no se guarda la imagen");
      return;
    }
    png = (await page.screenshot({ type: "png" })) as Uint8Array;
  } finally {
    await browser.close().catch(() => {});
    await env.OG_KV.put(msKey, String(used + (Date.now() - t0)), { expirationTtl: 3 * 86400 });
  }
  if (png && png.byteLength > 1000) {
    await env.OG_KV.put(key, png, { expirationTtl: TTL_IMG });
  }
}
