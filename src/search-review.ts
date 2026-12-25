// Repaso diario del buscador. Corre en el cron del Worker (servidores de Cloudflare), no en ningún ordenador.
// 1. Coge las búsquedas que fallaron en las últimas 24 h (eventos search_not_found), sin robots ni tráfico interno
//    (las pruebas de scripts/test-buscador.mjs llegan sin Accept-Language y quedan marcadas como robot).
// 2. Las vuelve a pasar por el buscador actual: así se ve qué sigue fallando y qué ya está arreglado.
// 3. Guarda el resumen en D1 (tabla search_review) y lo enseña en /api/admin/search-review.
// 4. Solo si más del 5 % de los visitantes se topó con un fallo que sigue sin arreglo, avisa a Kyrylo por correo.
import type { Env } from "./types";
import { searchOutcome } from "./sources";
import { sendToKyrylo } from "./notify";
import { constantTimeEqual } from "./auth";

const MAX_QUERIES = 40;
const ALERT_RATE = 0.05;
const MIN_VISITORS = 40;

async function ensureTable(env: Env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS search_review (
      day TEXT PRIMARY KEY,
      visitors INTEGER, visitors_fail INTEGER, visitors_still_bad INTEGER,
      fails INTEGER, distinct_q INTEGER, now_ficha INTEGER, now_ayuda INTEGER, now_nada INTEGER,
      still_bad_json TEXT, created_at INTEGER
    )`
  ).run();
}

export async function runSearchReview(env: Env, now = new Date()): Promise<Record<string, unknown>> {
  await ensureTable(env);
  const until = Math.floor(now.getTime() / 1000);
  const since = until - 86400;
  const day = new Date((since + 43200) * 1000).toISOString().slice(0, 10);

  const rows =
    (
      await env.DB.prepare(
        `SELECT json_extract(meta_json,'$.q') AS q, visitor_hash AS v FROM events
         WHERE event_type = 'search_not_found' AND created_at >= ? AND created_at < ?
           AND COALESCE(is_bot, 0) = 0 AND COALESCE(is_internal, 0) = 0 LIMIT 1000`
      )
        .bind(since, until)
        .all<{ q: string | null; v: string | null }>()
    ).results || [];
  const visitorsRow = await env.DB.prepare(
    `SELECT count(DISTINCT visitor_hash) AS n FROM events
     WHERE created_at >= ? AND created_at < ? AND event_type IN ('property_view','search_not_found') AND visitor_hash IS NOT NULL
       AND COALESCE(is_bot, 0) = 0 AND COALESCE(is_internal, 0) = 0`
  )
    .bind(since, until)
    .first<{ n: number }>();
  const visitors = Number(visitorsRow?.n || 0);

  // Las más repetidas primero
  const freq = new Map<string, { n: number; visitors: Set<string> }>();
  for (const r of rows) {
    const q = String(r.q || "").trim();
    if (!q) continue;
    const e = freq.get(q) || { n: 0, visitors: new Set<string>() };
    e.n++;
    if (r.v) e.visitors.add(r.v);
    freq.set(q, e);
  }
  const queries = [...freq.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, MAX_QUERIES);

  const outcome = new Map<string, "ficha" | "ayuda" | "nada">();
  for (const [q] of queries) {
    outcome.set(q, await searchOutcome(q).catch(() => "nada" as const));
  }
  const count = (k: string) => [...outcome.values()].filter((o) => o === k).length;
  const stillBad = queries.filter(([q]) => outcome.get(q) === "nada").map(([q, e]) => ({ q, veces: e.n }));
  const failVisitors = new Set(rows.map((r) => r.v).filter(Boolean) as string[]);
  const stillBadVisitors = new Set<string>();
  for (const [q, e] of queries) if (outcome.get(q) === "nada") e.visitors.forEach((v) => stillBadVisitors.add(v));

  const summary = {
    day,
    visitors,
    visitors_fail: failVisitors.size,
    visitors_still_bad: stillBadVisitors.size,
    fails: rows.length,
    distinct_q: freq.size,
    now_ficha: count("ficha"),
    now_ayuda: count("ayuda"),
    now_nada: count("nada"),
    still_bad: stillBad
  };

  await env.DB.prepare(
    `INSERT OR REPLACE INTO search_review (day, visitors, visitors_fail, visitors_still_bad, fails, distinct_q, now_ficha, now_ayuda, now_nada, still_bad_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      day,
      visitors,
      summary.visitors_fail,
      summary.visitors_still_bad,
      summary.fails,
      summary.distinct_q,
      summary.now_ficha,
      summary.now_ayuda,
      summary.now_nada,
      JSON.stringify(stillBad).slice(0, 8000),
      until
    )
    .run();

  const rate = visitors > 0 ? stillBadVisitors.size / visitors : 0;
  if (visitors >= MIN_VISITORS && rate > ALERT_RATE) {
    const pct = (rate * 100).toFixed(1).replace(".", ",");
    const lines = stillBad.slice(0, 15).map((s) => `- ${s.q} (${s.veces} ${s.veces === 1 ? "vez" : "veces"})`);
    await sendToKyrylo(
      env,
      `Casa x Truth: el buscador falla al ${pct} % de las visitas`,
      `Repaso automático del ${day}.\n\n` +
        `${stillBadVisitors.size} de ${visitors} visitantes buscaron algo que el buscador sigue sin encontrar ni sugerir.\n\n` +
        `Búsquedas que siguen sin salida:\n${lines.join("\n")}\n\n` +
        `No tienes que hacer nada tú: abre una sesión de Claude en casaxtruth y dile "mira el repaso del buscador".\n` +
        `Detalle: https://casaxtruth.eu/api/admin/search-review (con la clave de administración).`
    ).catch((e) => console.error("search-review correo", e));
  }
  console.log("search-review", JSON.stringify({ ...summary, still_bad: stillBad.length }));
  return summary;
}

/** GET /api/admin/search-review: últimos 14 días. ?run=1 lanza el repaso ahora. Cabecera X-Admin-Key. */
export async function handleSearchReview(req: Request, env: Env, url: URL): Promise<Response> {
  const provided = req.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (url.searchParams.get("run") === "1") {
    return Response.json({ ran: await runSearchReview(env) }, { headers: { "Cache-Control": "no-store" } });
  }
  await ensureTable(env);
  const rows =
    (await env.DB.prepare(`SELECT * FROM search_review ORDER BY day DESC LIMIT 14`).all<Record<string, unknown>>()).results || [];
  return Response.json(
    { days: rows.map((r) => ({ ...r, still_bad: JSON.parse(String(r.still_bad_json || "[]")), still_bad_json: undefined })) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
