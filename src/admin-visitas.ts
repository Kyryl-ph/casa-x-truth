// Panel privado de visitas en directo: /admin/visitas (pagina) y /api/admin/visitas (datos).
// La pagina es publica pero vacia: los datos solo salen con la clave de administrador (X-Admin-Key).
// Fuentes: Cloudflare GraphQL (Web Analytics y peticiones de la zona, no gasta D1) y la tabla events de D1.
import type { Env } from "./types";
import { constantTimeEqual } from "./auth";

const ACCOUNT_ID = "YOUR_ID";
const ZONE_ID = "YOUR_ID";
const CACHE_MS = 30_000;

let cached: { at: number; body: string } | null = null;

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow"
};

async function cloudflareData(env: Env, now: Date) {
  if (!env.CF_ANALYTICS_TOKEN) return { ok: false, error: "falta el token CF_ANALYTICS_TOKEN" };
  const hourAgo = new Date(now.getTime() - 3600e3).toISOString();
  const dayAgo = new Date(now.getTime() - 24 * 3600e3).toISOString();
  const until = now.toISOString();
  const query = `query($acc:String!,$zone:String!,$h:Time!,$d:Time!,$u:Time!){viewer{
    accounts(filter:{accountTag:$acc}){
      rumMin: rumPageloadEventsAdaptiveGroups(limit:100, filter:{datetime_geq:$h, datetime_leq:$u, requestHost:"casaxtruth.eu", bot:0}, orderBy:[datetimeMinute_ASC]){ count sum{visits} dimensions{t:datetimeMinute} }
      rumHour: rumPageloadEventsAdaptiveGroups(limit:100, filter:{datetime_geq:$d, datetime_leq:$u, requestHost:"casaxtruth.eu", bot:0}, orderBy:[datetimeHour_ASC]){ count sum{visits} dimensions{t:datetimeHour} }
      pages: rumPageloadEventsAdaptiveGroups(limit:10, filter:{datetime_geq:$h, datetime_leq:$u, requestHost:"casaxtruth.eu", bot:0}, orderBy:[sum_visits_DESC]){ count sum{visits} dimensions{path:requestPath} }
    }
    zones(filter:{zoneTag:$zone}){
      reqMin: httpRequestsAdaptiveGroups(limit:100, filter:{datetime_geq:$h, datetime_leq:$u, requestSource:"eyeball"}, orderBy:[datetimeMinute_ASC]){ count dimensions{t:datetimeMinute} }
    }}}`;
  try {
    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { acc: ACCOUNT_ID, zone: ZONE_ID, h: hourAgo, d: dayAgo, u: until } })
    });
    const json: any = await res.json();
    if (json.errors?.length) return { ok: false, error: String(json.errors[0]?.message || "error de GraphQL") };
    const acc = json.data?.viewer?.accounts?.[0] || {};
    const zone = json.data?.viewer?.zones?.[0] || {};
    const map = (rows: any[] = []) => rows.map((r) => ({ t: r.dimensions.t, visits: r.sum?.visits ?? 0, views: r.count ?? 0 }));
    return {
      ok: true,
      visitsPerMinute: map(acc.rumMin),
      visitsPerHour: map(acc.rumHour),
      topPages: (acc.pages || []).map((r: any) => ({ path: r.dimensions.path, visits: r.sum?.visits ?? 0, views: r.count ?? 0 })),
      requestsPerMinute: (zone.reqMin || []).map((r: any) => ({ t: r.dimensions.t, n: r.count ?? 0 }))
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "fallo al consultar Cloudflare" };
  }
}

async function d1Data(env: Env, nowSec: number) {
  try {
    const [perMinute, byType] = await Promise.all([
      env.DB.prepare(
        `SELECT (created_at / 60) * 60 AS m, COUNT(*) AS n FROM events
         WHERE created_at >= ? AND is_bot = 0 AND is_internal = 0 AND event_type = 'property_view'
         GROUP BY m ORDER BY m`
      ).bind(nowSec - 3600).all(),
      env.DB.prepare(
        `SELECT event_type AS type, COUNT(*) AS n, COUNT(DISTINCT visitor_hash) AS visitors FROM events
         WHERE created_at >= ? AND is_bot = 0 AND is_internal = 0
         GROUP BY +event_type ORDER BY n DESC`
      ).bind(nowSec - 86400).all()
    ]);
    return {
      ok: true,
      fichasPerMinute: perMinute.results.map((r: any) => ({ t: new Date(r.m * 1000).toISOString(), n: r.n })),
      events24h: byType.results
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "fallo al leer D1" };
  }
}

// ---------- Límites y cupos ----------
// Cifras incluidas en el plan Workers Paid, comprobadas en developers.cloudflare.com el 11/12/2026
// (Workers, D1, KV, Browser Rendering). Colas y Analytics Engine: docs/crecimiento/plan-pago-cloudflare.md.
// El cupo mensual se renueva el día del alta del plan (11/12/2026), no el día 1.
const BILLING_DAY = 11;
const LIMITS_CACHE_MS = 5 * 60_000;
let limitsCached: { at: number; data: unknown } | null = null;

// Topes propios del código (si se cambian allí, cambiarlos aquí).
const OG_DAILY_MS = 15 * 60 * 1000; // src/og-ficha.ts
const OG_DAILY_JOBS = 400; // src/og-ficha.ts
const EMAIL_REPORT_DAY = 80; // src/email-report.ts MAX_GLOBAL_DAY
const FORMS_DAY = 100; // src/forms.ts MAX_GLOBAL_DAY (por tipo de formulario)
// Resend, plan gratis: 100 al día y 3.000 al mes para toda la cuenta.
const RESEND_DAY = 100;
const RESEND_MONTH = 3000;
// Prensa: mismo calendario que scripts/growth/correo-hola.mjs (topeDia).
const pressCap = (day: string) => (day <= "2026-12-20" ? 6 : day <= "2026-12-31" ? 10 : 15);

interface LimitRow {
  group: string;
  name: string;
  used: number | null;
  cap: number | null;
  unit?: string;
  note: string;
}

function cycleStart(now: Date): Date {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  return now.getUTCDate() >= BILLING_DAY ? new Date(Date.UTC(y, m, BILLING_DAY)) : new Date(Date.UTC(y, m - 1, BILLING_DAY));
}

async function limitsData(env: Env, now: Date) {
  const rows: LimitRow[] = [];
  const errors: string[] = [];
  const cycle = cycleStart(now);
  const cycleIso = cycle.toISOString();
  const cycleDate = cycleIso.slice(0, 10);
  const today = now.toISOString().slice(0, 10);
  const dayStart = Date.parse(`${today}T00:00:00Z`) / 1000;
  const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000;
  const nowSec = Math.floor(now.getTime() / 1000);

  // Cloudflare: uso de la cuenta entera (los cupos del plan son por cuenta).
  const G = "Plan de Cloudflare (cupo del mes)";
  let cf: any = null;
  if (env.CF_ANALYTICS_TOKEN) {
    const query = `query($acc:String!,$c:Time!,$cd:Date!,$d:Time!,$u:Time!){viewer{accounts(filter:{accountTag:$acc}){
      w: workersInvocationsAdaptive(limit:10, filter:{datetime_geq:$c, datetime_leq:$u}){ sum{requests cpuTimeUs} }
      wDay: workersInvocationsAdaptive(limit:10, filter:{datetime_geq:$d, datetime_leq:$u}){ sum{requests errors} }
      d1: d1AnalyticsAdaptiveGroups(limit:10, filter:{date_geq:$cd}){ sum{rowsRead rowsWritten} }
      d1Size: d1StorageAdaptiveGroups(limit:50, filter:{date_geq:$cd}, orderBy:[date_DESC]){ max{databaseSizeBytes} dimensions{date databaseId} }
      kv: kvOperationsAdaptiveGroups(limit:20, filter:{date_geq:$cd}){ sum{requests} dimensions{actionType} }
      kvSize: kvStorageAdaptiveGroups(limit:50, filter:{date_geq:$cd}, orderBy:[date_DESC]){ max{byteCount} dimensions{date namespaceId} }
      q: queueMessageOperationsAdaptiveGroups(limit:10, filter:{date_geq:$cd}){ sum{billableOperations} }
      br: browserRenderingBrowserTimeUsageAdaptiveGroups(limit:10, filter:{datetime_geq:$c, datetime_leq:$u}){ sum{totalSessionDurationMs} }
    }}}`;
    try {
      const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          variables: { acc: ACCOUNT_ID, c: cycleIso, cd: cycleDate, d: `${today}T00:00:00Z`, u: now.toISOString() }
        })
      });
      const json: any = await res.json();
      if (json.errors?.length) errors.push(`Cloudflare: ${json.errors[0]?.message}`);
      cf = json.data?.viewer?.accounts?.[0] || null;
    } catch (e) {
      errors.push(`Cloudflare: ${e instanceof Error ? e.message : "sin respuesta"}`);
    }
  } else {
    errors.push("Cloudflare: falta el token CF_ANALYTICS_TOKEN");
  }
  const sum = (arr: any[] | undefined, f: (r: any) => number) => (arr ? arr.reduce((s, r) => s + (f(r) || 0), 0) : null);
  // Tamaño: el último día con dato de cada base o espacio, sumados.
  const latestBy = (arr: any[] | undefined, idKey: string, val: (r: any) => number) => {
    if (!arr) return null;
    const seen = new Map<string, number>();
    for (const r of arr) if (!seen.has(r.dimensions[idKey])) seen.set(r.dimensions[idKey], val(r) || 0);
    return [...seen.values()].reduce((a, b) => a + b, 0);
  };
  const kvOp = (t: string) => (cf ? sum(cf.kv?.filter((r: any) => r.dimensions.actionType === t), (r) => r.sum.requests) : null);

  // Analytics Engine: puntos escritos en el ciclo (SQL API, misma clave de solo lectura).
  let aePoints: number | null = null;
  if (env.CF_ANALYTICS_TOKEN) {
    try {
      const since = cycleIso.slice(0, 19).replace("T", " ");
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/analytics_engine/sql`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}` },
        body: `SELECT count() AS c FROM casaxtruth_views WHERE timestamp >= toDateTime('${since}')`
      });
      const j: any = await r.json();
      aePoints = Number(j?.data?.[0]?.c ?? NaN);
      if (!Number.isFinite(aePoints)) aePoints = null;
    } catch {
      errors.push("Analytics Engine: sin respuesta");
    }
  }

  const GB = 1024 ** 3;
  rows.push(
    { group: G, name: "Peticiones al servidor (Workers)", used: cf ? sum(cf.w, (r) => r.sum.requests) : null, cap: 10_000_000, note: "Si se pasa: 0,30 $ por millón más" },
    { group: G, name: "Tiempo de CPU (Workers)", used: cf ? Math.round((sum(cf.w, (r) => r.sum.cpuTimeUs) || 0) / 1000) : null, cap: 30_000_000, unit: "ms", note: "Si se pasa: 0,02 $ por millón de ms" },
    { group: G, name: "Base de datos: filas leídas (D1)", used: cf ? sum(cf.d1, (r) => r.sum.rowsRead) : null, cap: 25_000_000_000, note: "Si se pasa: 0,001 $ por millón" },
    { group: G, name: "Base de datos: filas escritas (D1)", used: cf ? sum(cf.d1, (r) => r.sum.rowsWritten) : null, cap: 50_000_000, note: "Si se pasa: 1 $ por millón" },
    { group: G, name: "Base de datos: espacio (D1)", used: cf ? latestBy(cf.d1Size, "databaseId", (r) => r.max.databaseSizeBytes) : null, cap: 5 * GB, unit: "bytes", note: "Si se pasa: 0,75 $ por GB al mes" },
    { group: G, name: "KV: lecturas", used: kvOp("read"), cap: 10_000_000, note: "Si se pasa: 0,50 $ por millón" },
    { group: G, name: "KV: escrituras", used: kvOp("write"), cap: 1_000_000, note: "Si se pasa: 5 $ por millón" },
    { group: G, name: "KV: espacio", used: cf ? latestBy(cf.kvSize, "namespaceId", (r) => r.max.byteCount) : null, cap: 1 * GB, unit: "bytes", note: "Si se pasa: 0,50 $ por GB al mes" },
    { group: G, name: "Colas: operaciones", used: cf ? sum(cf.q, (r) => r.sum.billableOperations) : null, cap: 1_000_000, note: "Si se pasa: 0,40 $ por millón" },
    { group: G, name: "Navegador para imágenes (Browser Rendering)", used: cf ? Math.round((sum(cf.br, (r) => r.sum.totalSessionDurationMs) || 0) / 1000) : null, cap: 10 * 3600, unit: "s", note: "Si se pasa: se cobra cada hora más" },
    { group: G, name: "Contador de visitas (Analytics Engine)", used: aePoints, cap: 10_000_000, note: "Si se pasa: se cobra el exceso" }
  );

  // Hoy, cuenta entera (sin tope en el plan de pago; sirve para ver picos y fallos).
  const H = "Hoy (día UTC, sin tope)";
  rows.push(
    { group: H, name: "Peticiones al servidor hoy", used: cf ? sum(cf.wDay, (r) => r.sum.requests) : null, cap: null, note: "Con el plan gratis el tope era 100.000 al día" },
    { group: H, name: "Errores del servidor hoy", used: cf ? sum(cf.wDay, (r) => r.sum.errors) : null, cap: null, note: "Peticiones que fallaron dentro del Worker" }
  );

  // Topes propios del código: al llegar, esa función se para hasta mañana.
  const P = "Topes propios de hoy (al llegar, se para hasta mañana)";
  let ogMs: number | null = null;
  let ogJobs: number | null = null;
  if (env.OG_KV) {
    try {
      const [a, b] = await Promise.all([env.OG_KV.get(`og:ms:${today}`), env.OG_KV.get(`og:jobs:${today}`)]);
      ogMs = Number(a || 0);
      ogJobs = Number(b || 0);
    } catch {
      errors.push("KV: no se pudieron leer los contadores de imágenes");
    }
  }
  rows.push(
    { group: P, name: "Imágenes de vista previa: tiempo de navegador", used: ogMs === null ? null : Math.round(ogMs / 1000), cap: OG_DAILY_MS / 1000, unit: "s", note: "Deja de pintar imágenes nuevas" },
    { group: P, name: "Imágenes de vista previa: encargos", used: ogJobs, cap: OG_DAILY_JOBS, note: "Deja de encargar imágenes nuevas" }
  );

  // Correo: Resend (informes, prensa, avisos de fallo resuelto) y formularios hacia Kyrylo.
  const C = "Correo";
  try {
    const q = await env.DB.prepare(
      `SELECT
         SUM(CASE WHEN event_type = 'email_report' AND created_at >= ?1 THEN 1 ELSE 0 END) AS reportsDay,
         SUM(CASE WHEN event_type = 'email_report' THEN 1 ELSE 0 END) AS reportsMonth,
         SUM(CASE WHEN event_type = 'press_email' AND created_at >= ?1 AND created_at <= ?3 THEN 1 ELSE 0 END) AS pressDay,
         SUM(CASE WHEN event_type = 'press_email' AND created_at <= ?3 THEN 1 ELSE 0 END) AS pressMonth,
         SUM(CASE WHEN event_type = 'press_email' AND created_at > ?3 THEN 1 ELSE 0 END) AS pressScheduled,
         SUM(CASE WHEN event_type = 'contact_msg' AND created_at >= ?1 THEN 1 ELSE 0 END) AS contactDay,
         SUM(CASE WHEN event_type = 'bug_report' AND created_at >= ?1 THEN 1 ELSE 0 END) AS bugDay
       FROM events WHERE created_at >= ?2 AND event_type IN ('email_report', 'press_email', 'contact_msg', 'bug_report')`
    )
      .bind(dayStart, monthStart, nowSec)
      .first<Record<string, number | null>>();
    const notices = await env.DB.prepare(
      `SELECT SUM(CASE WHEN notified_at >= ?1 THEN 1 ELSE 0 END) AS day, COUNT(*) AS month FROM bug_reports WHERE notified_at >= ?2`
    )
      .bind(dayStart, monthStart)
      .first<{ day: number | null; month: number | null }>()
      .catch(() => ({ day: 0, month: 0 }));
    const v = (k: string) => Number(q?.[k] || 0);
    const resendDay = v("reportsDay") + v("pressDay") + Number(notices?.day || 0);
    const resendMonth = v("reportsMonth") + v("pressMonth") + Number(notices?.month || 0);
    rows.push(
      { group: C, name: "Resend: correos enviados hoy", used: resendDay, cap: RESEND_DAY, note: "Fichas por email, prensa y avisos de fallo resuelto. Si se pasa, Resend rechaza los envíos" },
      { group: C, name: "Resend: correos enviados este mes", used: resendMonth, cap: RESEND_MONTH, note: "Plan gratis de Resend. Si se pasa, Resend rechaza los envíos" },
      { group: C, name: "Fichas enviadas por email hoy", used: v("reportsDay"), cap: EMAIL_REPORT_DAY, note: "Tope propio: el formulario dice que vuelva mañana" },
      { group: C, name: "Correos a prensa y blogs hoy", used: v("pressDay"), cap: pressCap(today), note: `Tope propio para no quemar el dominio. Programados para otros días: ${v("pressScheduled")}` },
      { group: C, name: "Formulario de contacto hoy", used: v("contactDay"), cap: FORMS_DAY, note: "Llega a Kyrylo por Cloudflare, gratis" },
      { group: C, name: "Avisos de fallo hoy", used: v("bugDay"), cap: FORMS_DAY, note: "Llega a Kyrylo por Cloudflare, gratis" }
    );
  } catch (e) {
    errors.push(`D1: ${e instanceof Error ? e.message : "sin respuesta"}`);
  }

  // APIs oficiales de las que sale la información: llamadas de hoy (día UTC) desde src/api-usage.ts.
  // Solo cuentan las fichas nuevas: las repetidas salen de la caché de 14 días y no llaman fuera.
  const A = "APIs oficiales de hoy (día UTC; solo fichas nuevas, sin caché)";
  const API_CAPS: Record<string, { cap: number | null; note: string }> = {
    "open-meteo": { cap: 10_000, note: "Tope gratis de Open-Meteo: 10.000 al día, 5.000 a la hora y solo uso no comercial" },
    catastro: { cap: null, note: "Catastro no publica un tope: vigilar los errores y los 429" },
    miteco: { cap: null, note: "MITECO (inundabilidad y ruido) no publica un tope: vigilar errores" },
    pvgis: { cap: null, note: "PVGIS admite 30 llamadas por segundo por IP" },
    cartociudad: { cap: null, note: "CartoCiudad no publica un tope" },
    nominatim: { cap: null, note: "Nominatim: máximo 1 por segundo y sin uso masivo; solo se usa como respaldo" },
    openfreemap: { cap: null, note: "OpenFreeMap: teselas de edificios, sin tope publicado" }
  };
  if (env.CF_ANALYTICS_TOKEN) {
    try {
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/analytics_engine/sql`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}` },
        body: `SELECT blob1 AS source, blob2 AS clase, sum(_sample_interval) AS c, avg(double2) AS ms FROM casaxtruth_api WHERE timestamp >= toStartOfDay(now()) GROUP BY source, clase`
      });
      const j: any = await r.json();
      const by = new Map<string, { total: number; ok: number; err: number; r429: number; msSum: number }>();
      for (const d of j?.data || []) {
        const s = String(d.source);
        const e = by.get(s) || { total: 0, ok: 0, err: 0, r429: 0, msSum: 0 };
        const c = Number(d.c) || 0;
        e.total += c;
        e.msSum += c * (Number(d.ms) || 0);
        if (d.clase === "ok") e.ok += c;
        else if (d.clase === "429") e.r429 += c;
        else e.err += c;
        by.set(s, e);
      }
      for (const name of Object.keys(API_CAPS)) if (!by.has(name)) by.set(name, { total: 0, ok: 0, err: 0, r429: 0, msSum: 0 });
      for (const [name, e] of [...by.entries()].sort((a, b) => b[1].total - a[1].total)) {
        const meta = API_CAPS[name] || { cap: null, note: "Fuente sin tope conocido" };
        const ms = e.total ? Math.round(e.msSum / e.total) : 0;
        rows.push({
          group: A,
          name: `Llamadas a ${name}`,
          used: Math.round(e.total),
          cap: meta.cap,
          note: `${Math.round(e.ok)} correctas, ${Math.round(e.err)} con error, ${Math.round(e.r429)} con 429 (te frenan), ${ms} ms de media. ${meta.note}`
        });
      }
    } catch {
      errors.push("APIs oficiales: sin respuesta del contador");
    }
  }

  return {
    cycleStart: cycleDate,
    rows,
    errors,
    noQuota: [
      "APIs oficiales (IGN, INE y las que no aparecen arriba): sin cupo publicado; se usan con caché y reintentos",
      "Nominatim (OpenStreetMap): máximo 1 consulta por segundo según su política de uso",
      "Avisos a Kyrylo por Cloudflare Email Routing: gratis y sin cupo (dirección verificada)"
    ]
  };
}

async function getLimits(env: Env, now: Date) {
  if (limitsCached && Date.now() - limitsCached.at < LIMITS_CACHE_MS) return limitsCached.data;
  const data = await limitsData(env, now);
  limitsCached = { at: Date.now(), data };
  return data;
}

/** Los scripts locales (correo-hola.mjs) apuntan aquí cada correo enviado por Resend, para el contador del panel. */
export async function handleAdminEmailLog(req: Request, env: Env): Promise<Response> {
  const provided = req.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: PRIVATE_HEADERS });
  }
  const body = (await req.json().catch(() => null)) as { at?: string; kind?: string } | null;
  const at = body?.at ? Date.parse(body.at) : Date.now();
  if (!Number.isFinite(at)) return Response.json({ error: "bad_request" }, { status: 400, headers: PRIVATE_HEADERS });
  const kind = String(body?.kind || "press").slice(0, 40);
  await env.DB.prepare(
    `INSERT INTO events (event_type, rc, lang, meta_json, created_at, visitor_hash, is_bot, is_internal) VALUES ('press_email', NULL, NULL, ?, ?, NULL, 0, 1)`
  )
    .bind(kind, Math.floor(at / 1000))
    .run();
  limitsCached = null;
  return Response.json({ ok: true }, { headers: PRIVATE_HEADERS });
}

export async function handleAdminVisitasApi(req: Request, env: Env): Promise<Response> {
  const provided = req.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: PRIVATE_HEADERS });
  }
  if (cached && Date.now() - cached.at < CACHE_MS) {
    return new Response(cached.body, { headers: { ...PRIVATE_HEADERS, "Content-Type": "application/json" } });
  }
  const now = new Date();
  const [cf, d1, limits] = await Promise.all([
    cloudflareData(env, now),
    d1Data(env, Math.floor(now.getTime() / 1000)),
    getLimits(env, now).catch((e) => ({ rows: [], errors: [e instanceof Error ? e.message : "fallo"], noQuota: [] }))
  ]);
  const body = JSON.stringify({ generatedAt: now.toISOString(), cf, d1, limits });
  cached = { at: Date.now(), body };
  return new Response(body, { headers: { ...PRIVATE_HEADERS, "Content-Type": "application/json" } });
}

export function handleAdminVisitasPage(): Response {
  return new Response(PAGE, {
    headers: { ...PRIVATE_HEADERS, "Content-Type": "text/html; charset=utf-8" }
  });
}

const PAGE = `<!DOCTYPE html>
<html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Visitas en directo · Casa × Truth</title>
<style>
:root{--bg:#f7f6f2;--card:#fff;--ink:#1d1d1b;--mute:#6b6a64;--line:#e4e2db;--bar:#2a6f97;--bar-h:#174a66}
@media (prefers-color-scheme:dark){:root{--bg:#141413;--card:#1e1e1c;--ink:#efeee9;--mute:#a3a29b;--line:#33332f;--bar:#6fb3d9;--bar-h:#a9d4ec}}
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
main{max-width:1100px;margin:0 auto;padding:20px 16px 48px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:0 0 2px}.sub{color:var(--mute);font-size:13px;margin:0 0 10px}
.top{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
.tile,.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.tile b{display:block;font-size:30px;font-variant-numeric:tabular-nums;line-height:1.1}.tile span{color:var(--mute);font-size:13px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media (max-width:800px){.grid{grid-template-columns:1fr}}
.card{margin-bottom:12px;position:relative}svg{display:block;width:100%;height:auto}
svg text{fill:var(--mute);font-size:11px}svg .grid-line{stroke:var(--line)}
svg rect.b{fill:var(--bar)}svg rect.hit{fill:transparent}svg g:hover rect.b{fill:var(--bar-h)}
.tip{position:absolute;pointer-events:none;background:var(--ink);color:var(--bg);font-size:12px;padding:4px 8px;border-radius:6px;white-space:nowrap;display:none;z-index:2}
table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}td,th{text-align:left;padding:4px 6px;border-bottom:1px solid var(--line)}td.n,th.n{text-align:right}
details{margin-top:6px;font-size:13px;color:var(--mute)}.err{color:#b3261e;font-size:13px}
form{display:flex;gap:8px;flex-wrap:wrap;margin:40px 0}input{font:inherit;padding:8px 10px;border:1px solid var(--line);border-radius:8px;min-width:260px;background:var(--card);color:var(--ink)}
button{font:inherit;padding:8px 14px;border:0;border-radius:8px;background:var(--bar);color:#fff;cursor:pointer}
.link{background:none;color:var(--mute);text-decoration:underline;padding:0}
.lim td{vertical-align:top}.lim .g td{padding-top:14px;font-weight:600}.lim .note{color:var(--mute);font-size:12px}
.meter{height:8px;background:var(--line);border-radius:4px;overflow:hidden;min-width:90px;margin-top:5px}.meter i{display:block;height:100%;border-radius:4px}
.st{display:inline-block;font-size:12px;font-weight:600;padding:1px 7px;border-radius:10px;white-space:nowrap}
.st.ok{background:#e3f1e6;color:#1d6b2f}.st.warn{background:#fbefd5;color:#7a5200}.st.bad{background:#f9dedc;color:#8c1d18}
@media (prefers-color-scheme:dark){.st.ok{background:#1f3b26;color:#9fdcab}.st.warn{background:#46381a;color:#f1cf86}.st.bad{background:#4a1f1d;color:#f2b8b5}}
.m-ok{background:#3a8a4f}.m-warn{background:#c58a12}.m-bad{background:#c4372f}
@media (max-width:640px){.lim .hide-s{display:none}}
</style></head><body><main>
<div class="top"><div><h1>Visitas en directo</h1><p class="sub" id="status">Privado. Se actualiza cada 30 segundos.</p></div>
<button class="link" id="logout" hidden>Salir</button></div>
<form id="login" hidden><input id="key" type="password" placeholder="Clave de administrador" autocomplete="current-password"><button>Entrar</button></form>
<div id="app" hidden>
 <div class="tiles">
  <div class="tile"><b id="t1">·</b><span>visitas humanas, última hora</span></div>
  <div class="tile"><b id="t2">·</b><span>visitas humanas, últimas 24 h</span></div>
  <div class="tile"><b id="t3">·</b><span>fichas de vivienda vistas, últimas 24 h</span></div>
  <div class="tile"><b id="t4">·</b><span>peticiones al servidor, última hora (con bots)</span></div>
 </div>
 <div class="card"><h2>Límites y cupos</h2><p class="sub" id="limsub">Cuánto llevamos gastado de cada cupo. Se actualiza cada 5 minutos.</p><div id="limits"></div></div>
 <div class="card"><h2>Visitas humanas por minuto, última hora</h2><p class="sub">Cloudflare Web Analytics, sin bots. Llega con 1 o 2 minutos de retraso.</p><div id="c1"></div></div>
 <div class="grid">
  <div class="card"><h2>Visitas humanas por hora, últimas 24 h</h2><p class="sub">Cloudflare Web Analytics, sin bots.</p><div id="c2"></div></div>
  <div class="card"><h2>Peticiones al servidor por minuto, última hora</h2><p class="sub">Incluye bots y cada archivo que pide una visita. Sirve para ver picos.</p><div id="c3"></div></div>
 </div>
 <div class="grid">
  <div class="card"><h2>Páginas más vistas, última hora</h2><p class="sub">Visitas humanas por página.</p><div id="pages"></div></div>
  <div class="card"><h2>Uso de la web, últimas 24 h</h2><p class="sub">Registro propio en D1, sin bots ni visitas nuestras.</p><div id="events"></div></div>
 </div>
</div>
<div class="tip" id="tip"></div>
</main>
<script>
const $=id=>document.getElementById(id);
const nf=new Intl.NumberFormat('es-ES');
const hm=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
const EVENT_NAMES={property_view:'Fichas de vivienda vistas',mcp_call:'Consultas de asistentes de IA (MCP)',search_not_found:'Búsquedas sin resultado',link_confirm:'Enlaces de Google con casa a confirmar',pdf_download:'PDF descargados',demo_click:'Clics en el ejemplo',register:'Registros',unlock_rc:'Fichas desbloqueadas',share_card:'Tarjetas compartidas',share_ficha:'Fichas compartidas (botón Compartir)',junta_page:'Visitas a la página de juntas',junta_request:'Peticiones de junta',donate_click:'Clics en donar',donate_prompt:'Avisos de donativo mostrados',email_report_open:'Formularios de ficha por email abiertos',email_report:'Fichas enviadas por email',contact_msg:'Mensajes de contacto',supporter_msg:'Mensajes de apoyo',bug_report:'Fallos reportados'};
let timer=null,last=null;
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
// Rellena con ceros los minutos u horas sin datos para que el eje sea continuo.
function fill(rows,stepMs,count,key,skipCurrent){const m=new Map(rows.map(r=>[new Date(r.t).getTime(),r[key]]));const end=Math.floor(Date.now()/stepMs)*stepMs-(skipCurrent?stepMs:0);const out=[];for(let i=count-1;i>=0;i--){const t=end-i*stepMs;out.push({t,v:m.get(t)||0})}return out}
function niceMax(v){if(v<=4)return 4;const p=Math.pow(10,Math.floor(Math.log10(v)));for(const s of [1,2,2.5,5,10])if(s*p>=v)return s*p;return 10*p}
function bars(el,data,label,fmt){
  const W=Math.max(280,Math.round(el.clientWidth||600)),H=180,L=36,B=22,T=8,R=4,max=niceMax(Math.max(0,...data.map(d=>d.v)));
  const bw=(W-L-R)/data.length,y=v=>T+(H-T-B)*(1-v/max);
  let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(label)+'">';
  for(const f of [0,.5,1]){const yy=y(max*f);s+='<line class="grid-line" x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'"/><text x="'+(L-6)+'" y="'+(yy+4)+'" text-anchor="end">'+nf.format(max*f)+'</text>'}
  const every=Math.ceil(data.length/Math.max(3,Math.floor(W/90)));
  data.forEach((d,i)=>{const x=L+i*bw,h=Math.max(0,H-B-y(d.v));const gap=bw>6?2:1;
    s+='<g data-tip="'+esc(fmt(d.t)+': '+nf.format(d.v))+'"><rect class="hit" x="'+x+'" y="'+T+'" width="'+bw+'" height="'+(H-T-B)+'"/>';
    if(h>0)s+='<rect class="b" x="'+(x+gap/2)+'" y="'+(H-B-h)+'" width="'+Math.max(1,bw-gap)+'" height="'+h+'" rx="'+Math.min(2,bw/4)+'"/>';
    s+='</g>';if(i%every===0)s+='<text x="'+(x+bw/2)+'" y="'+(H-6)+'" text-anchor="middle">'+fmt(d.t)+'</text>'});
  s+='</svg>';
  s+='<details><summary>Ver tabla</summary><table><tr><th>Hora</th><th class="n">Valor</th></tr>'+data.filter(d=>d.v>0).map(d=>'<tr><td>'+fmt(d.t)+'</td><td class="n">'+nf.format(d.v)+'</td></tr>').join('')+'</table></details>';
  el.innerHTML=s;
}
document.addEventListener('mousemove',e=>{const g=e.target.closest&&e.target.closest('g[data-tip]');const tip=$('tip');if(!g){tip.style.display='none';return}
  tip.textContent=g.dataset.tip;tip.style.display='block';tip.style.left=(e.pageX+12)+'px';tip.style.top=(e.pageY-28)+'px'});
async function load(){
  const key=localStorage.getItem('cxt_admin_key');if(!key)return showLogin();
  let r;try{r=await fetch('/api/admin/visitas',{headers:{'X-Admin-Key':key},cache:'no-store'})}catch(e){$('status').textContent='Sin conexión. Reintento en 30 s.';return}
  if(r.status===401){localStorage.removeItem('cxt_admin_key');return showLogin('Clave incorrecta.')}
  const j=await r.json();last=j;render(j)}
function render(j){$('login').hidden=true;$('app').hidden=false;$('logout').hidden=false;
  $('status').textContent='Privado. Actualizado a las '+new Date(j.generatedAt).toLocaleTimeString('es-ES')+'. Se actualiza cada 30 segundos.';
  const cf=j.cf,d1=j.d1;
  if(cf.ok){
    const sum=(a,k)=>a.reduce((s,r)=>s+(r[k]||0),0);
    $('t1').textContent=nf.format(sum(cf.visitsPerMinute,'visits'));$('t2').textContent=nf.format(sum(cf.visitsPerHour,'visits'));$('t4').textContent=nf.format(sum(cf.requestsPerMinute,'n'));
    bars($('c1'),fill(cf.visitsPerMinute,60e3,60,'visits',true),'Visitas por minuto',hm);
    bars($('c2'),fill(cf.visitsPerHour,3600e3,24,'visits'),'Visitas por hora',t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit'})+' h');
    bars($('c3'),fill(cf.requestsPerMinute,60e3,60,'n',true),'Peticiones por minuto',hm);
    $('pages').innerHTML=cf.topPages.length?'<table><tr><th>Página</th><th class="n">Visitas</th><th class="n">Vistas</th></tr>'+cf.topPages.map(p=>'<tr><td>'+esc(p.path)+'</td><td class="n">'+nf.format(p.visits)+'</td><td class="n">'+nf.format(p.views)+'</td></tr>').join('')+'</table>':'<p class="sub">Sin visitas en la última hora.</p>';
  }else{for(const id of ['c1','c2','c3','pages'])$(id).innerHTML='<p class="err">Cloudflare: '+esc(cf.error)+'</p>'}
  renderLimits(j.limits);
  if(d1.ok){
    const views=d1.events24h.find(e=>e.type==='property_view');$('t3').textContent=nf.format(views?views.n:0);
    $('events').innerHTML='<table><tr><th>Qué</th><th class="n">Veces</th><th class="n">Personas</th></tr>'+d1.events24h.map(e=>'<tr><td>'+esc(EVENT_NAMES[e.type]||e.type)+'</td><td class="n">'+nf.format(e.n)+'</td><td class="n">'+nf.format(e.visitors)+'</td></tr>').join('')+'</table>';
  }else{$('events').innerHTML='<p class="err">D1: '+esc(d1.error)+'</p>'}
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>last&&render(last),200)});
const UNIT_FMT={bytes:v=>v>=1073741824?(v/1073741824).toLocaleString('es-ES',{maximumFractionDigits:2})+' GB':(v/1048576).toLocaleString('es-ES',{maximumFractionDigits:1})+' MB',s:v=>v>=3600?(v/3600).toLocaleString('es-ES',{maximumFractionDigits:1})+' h':v>=60?Math.round(v/60)+' min':v+' s',ms:v=>v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:1})+' M ms':nf.format(v)+' ms'};
function big(v){return v>=1e9?(v/1e9).toLocaleString('es-ES',{maximumFractionDigits:1})+' mil M':v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:1})+' M':nf.format(v)}
function fmtU(v,u){return v==null?'sin dato':(UNIT_FMT[u]||big)(v)}
function renderLimits(L){
  const el=$('limits');if(!L){el.innerHTML='';return}
  if(L.cycleStart)$('limsub').textContent='Cuánto llevamos gastado de cada cupo. El cupo mensual de Cloudflare cuenta desde el '+new Date(L.cycleStart+'T00:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'numeric',timeZone:'UTC'})+' y se renueva el mismo día del mes siguiente. Verde: menos del 60 %. Ámbar: del 60 al 85 %. Rojo: más del 85 %. Se actualiza cada 5 minutos.';
  let h='<table class="lim"><tr><th>Qué</th><th class="n">Usado</th><th class="n hide-s">Cupo</th><th>%</th></tr>',g=null;
  for(const r of L.rows){
    if(r.group!==g){g=r.group;h+='<tr class="g"><td colspan="4">'+esc(g)+'</td></tr>'}
    let pct=null,cls='',lab='';
    if(r.cap&&r.used!=null){pct=r.used/r.cap*100;cls=pct>=85?'bad':pct>=60?'warn':'ok';lab=pct>=100?'Pasado':pct>=85?'Cerca del tope':pct>=60?'Ojo':'Bien'}
    const pctTxt=pct==null?'':(pct>0&&pct<0.1?'menos de 0,1':pct.toLocaleString('es-ES',{maximumFractionDigits:pct<10?1:0}))+' %';
    h+='<tr><td>'+esc(r.name)+'<div class="note">'+esc(r.note)+'</div></td><td class="n">'+fmtU(r.used,r.unit)+'</td><td class="n hide-s">'+(r.cap?fmtU(r.cap,r.unit):'sin tope')+'</td><td>'+(pct==null?'':'<span class="st '+cls+'">'+lab+' · '+pctTxt+'</span><div class="meter" title="'+pctTxt+'"><i class="m-'+cls+'" style="width:'+Math.min(100,Math.max(pct,pct>0?1:0))+'%"></i></div>')+'</td></tr>';
  }
  h+='</table>';
  if(L.noQuota&&L.noQuota.length)h+='<details><summary>Sin cupo que medir</summary><ul>'+L.noQuota.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></details>';
  if(L.errors&&L.errors.length)h+='<p class="err">'+L.errors.map(esc).join('<br>')+'</p>';
  el.innerHTML=h;
}
function showLogin(msg){$('app').hidden=true;$('logout').hidden=true;$('login').hidden=false;$('status').textContent=msg||'Privado. Introduce la clave de administrador.'}
$('login').addEventListener('submit',e=>{e.preventDefault();localStorage.setItem('cxt_admin_key',$('key').value.trim());$('key').value='';load()});
$('logout').addEventListener('click',()=>{localStorage.removeItem('cxt_admin_key');showLogin()});
function start(){clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)load()},30000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
load();start();
</script></body></html>`;
