// Trabajo en segundo plano (plan de pago de Workers):
//   - Workflow "casaxtruth-diario": lo lanza el cron cada mañana. Cada paso se reintenta solo si falla
//     y, si uno falla del todo, los demás siguen.
//   - Cola "casaxtruth-jobs": refresca las fichas más vistas antes de que caduquen (así salen al momento y sin
//     depender de que Catastro o MITECO respondan). Un consumidor, de uno en uno.
//   - Cola "casaxtruth-og": pinta las imágenes de vista previa (og-ficha.ts). Va aparte para que el refresco de
//     la mañana no las retrase; de una en una, así nunca hay más de un navegador abierto.
// Si se vuelve al plan gratis: docs/crecimiento/plan-pago-cloudflare.md
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from "cloudflare:workers";
import type { Env, JobMessage } from "./types";
import { resolveProperty, runDailyHealthCheck } from "./sources";
import { MAX_AGE_DAYS, pruneCache } from "./cache-pack";
import { notifyScheduledToday, todayMadrid } from "./schedule";
import { getScheduledGuideUrls } from "./guides";
import { getScheduledHubUrls } from "./hubs";
import { getScheduledSolLandingUrls } from "./landing-sol";
import { getScheduledCasosUrls } from "./casos";
import { getScheduledDataUrls } from "./datos";
import { getScheduledMuniUrlsToday } from "./pseo";
import { renderOgJob } from "./og-ficha";
import { sendToKyrylo } from "./notify";
import { runSearchReview } from "./search-review";
import { VIP_USER_ID } from "./auth";

const REFRESH_PER_DAY = 150;
// Se refrescan las fichas vistas al menos 2 veces en 30 días a las que les quedan 3 días o menos.
const REFRESH_MARGIN_DAYS = 3;
const RETENTION_12M_SECS = 365 * 86400;
const RETENTION_30D_SECS = 30 * 86400;

/** Borra datos personales y búsquedas fallidas vencidos según los plazos de la Política de privacidad. */
export async function prunePersonalData(env: Env): Promise<number> {
  const now = Math.floor(Date.now() / 1000);
  const cutoff12m = now - RETENTION_12M_SECS;
  const cutoff30d = now - RETENTION_30D_SECS;
  let total = 0;
  const count = (res: D1Result) => {
    total += Number(res.meta?.changes || 0);
  };

  count(await env.DB.prepare(`DELETE FROM saved_properties WHERE user_id IN (SELECT id FROM users WHERE id != ? AND trial_ends_at < ?)`).bind(VIP_USER_ID, cutoff12m).run());
  count(await env.DB.prepare(`DELETE FROM events WHERE rowid IN (SELECT rowid FROM events WHERE event_type = 'unlock_rc' AND meta_json IN (SELECT id FROM users WHERE id != ? AND trial_ends_at < ?) LIMIT 5000)`).bind(VIP_USER_ID, cutoff12m).run());
  count(await env.DB.prepare(`DELETE FROM users WHERE id != ? AND trial_ends_at < ?`).bind(VIP_USER_ID, cutoff12m).run());
  count(await env.DB.prepare(`DELETE FROM junta_requests WHERE created_at < ?`).bind(cutoff12m).run());
  count(await env.DB.prepare(`DELETE FROM bug_reports WHERE created_at < ?`).bind(cutoff12m).run());
  count(await env.DB.prepare(`DELETE FROM events WHERE rowid IN (SELECT rowid FROM events WHERE event_type IN ('search_not_found', 'link_confirm') AND created_at < ? LIMIT 5000)`).bind(cutoff30d).run());
  count(await env.DB.prepare(`DELETE FROM search_review WHERE created_at < ?`).bind(cutoff30d).run().catch(() => ({ meta: { changes: 0 } }) as D1Result));
  return total;
}

/** Tareas del cron diario. Se usan desde el Workflow y, si no existe el binding, directamente. */
export const daily = {
  health: (env: Env) => runDailyHealthCheck(env),
  prune: (env: Env) => pruneCache(env.DB),
  prunePersonal: (env: Env) => prunePersonalData(env),
  // Repaso del buscador: vuelve a pasar las búsquedas fallidas de ayer y avisa si más del 5 % de visitas se quedó sin salida.
  searchReview: async (env: Env): Promise<number> => Number((await runSearchReview(env)).now_nada || 0),
  async indexNow(env: Env): Promise<number> {
    const munis = await getScheduledMuniUrlsToday(env);
    const sent = await notifyScheduledToday([...getScheduledGuideUrls(), ...getScheduledDataUrls(), ...getScheduledHubUrls(), ...getScheduledSolLandingUrls(), ...getScheduledCasosUrls(), ...munis]);
    return sent.length;
  },
  async enqueueRefresh(env: Env): Promise<number> {
    if (!env.JOBS) return 0;
    const now = Math.floor(Date.now() / 1000);
    const rows = await env.DB.prepare(
      `SELECT e.rc AS rc, COUNT(*) AS n
         FROM events e JOIN rc_cache c ON c.rc = e.rc
        WHERE e.event_type = 'property_view' AND e.created_at >= ? AND COALESCE(e.is_bot, 0) = 0
          AND LENGTH(e.rc) = 14 AND c.updated_at < ?
        GROUP BY e.rc HAVING n >= 2 ORDER BY n DESC LIMIT ?`
    )
      .bind(now - 30 * 86400, now - (MAX_AGE_DAYS - REFRESH_MARGIN_DAYS) * 86400, REFRESH_PER_DAY)
      .all<{ rc: string }>();
    const msgs = (rows.results || []).filter((r) => /^[A-Z0-9]{14}$/.test(r.rc)).map((r) => ({ body: { kind: "refresh", rc: r.rc } as JobMessage }));
    for (let i = 0; i < msgs.length; i += 100) await env.JOBS.sendBatch(msgs.slice(i, i + 100));
    return msgs.length;
  }
};

// Recordatorio pedido por Kyrylo el 11/12/2026: a final de mes, avisar de qué cambiar si deja el plan de pago.
const PLAN_REMINDER_DAY = "2026-12-30";
const PLAN_REMINDER_TEXT = `Revisar el plan de Cloudflare.`;

const RETRY = { retries: { limit: 2, delay: "1 minute" as const, backoff: "exponential" as const }, timeout: "10 minutes" as const };

export class DailyWorkflow extends WorkflowEntrypoint<Env, { day: string }> {
  async run(event: WorkflowEvent<{ day: string }>, step: WorkflowStep) {
    const env = this.env;
    const safe = async (name: string, fn: () => Promise<unknown>) => {
      try {
        await step.do(name, RETRY, async () => {
          const r = await fn();
          return typeof r === "number" || typeof r === "string" ? r : "ok";
        });
      } catch (e) {
        console.error(`Workflow diario: falló "${name}"`, e);
      }
    };
    await safe("comprobar fuentes oficiales", () => daily.health(env));
    await safe("limpiar caché de fichas", () => daily.prune(env));
    await safe("limpiar datos personales vencidos", () => daily.prunePersonal(env));
    await safe("avisar a IndexNow de lo publicado hoy", () => daily.indexNow(env));
    await safe("encargar refresco de fichas populares", () => daily.enqueueRefresh(env));
    await safe("repasar las búsquedas fallidas", () => daily.searchReview(env));
    if (event.payload.day === PLAN_REMINDER_DAY) await safe("recordatorio plan de pago", () => sendPlanReminder(env));
  }
}

/** Recordatorio una sola vez: la marca en KV evita que un reintento lo mande dos veces. */
async function sendPlanReminder(env: Env): Promise<string> {
  const mark = "recordatorio:plan-pago:2026-12";
  if (env.OG_KV && (await env.OG_KV.get(mark))) return "ya enviado";
  await env.OG_KV?.put(mark, new Date().toISOString(), { expirationTtl: 90 * 86400 });
  await sendToKyrylo(env, "Recordatorio: plan de pago de Cloudflare en Casa x Truth", PLAN_REMINDER_TEXT);
  return "enviado";
}

/** Cron diario: lanza el Workflow (uno por día, aunque el cron se repita). */
export async function runDaily(env: Env, ctx: ExecutionContext): Promise<void> {
  const day = todayMadrid();
  if (env.DAILY) {
    try {
      await env.DAILY.create({ id: `diario-${day}`, params: { day } });
      return;
    } catch (e) {
      if (/already exists|duplicate/i.test(String((e as Error)?.message))) return;
      console.error("No se pudo lanzar el Workflow diario; se hace directo", e);
    }
  }
  ctx.waitUntil(daily.health(env).catch((e) => console.error("Health check falló", e)));
  ctx.waitUntil(daily.prune(env).catch((e) => console.log("Limpieza de caché falló", e)));
  ctx.waitUntil(daily.prunePersonal(env).catch((e) => console.error("Limpieza de datos personales falló", e)));
  ctx.waitUntil(daily.indexNow(env).catch((e) => console.log("IndexNow programado falló", e)));
  ctx.waitUntil(daily.searchReview(env).catch((e) => console.error("Repaso del buscador falló", e)));
  if (day === PLAN_REMINDER_DAY) ctx.waitUntil(sendPlanReminder(env).catch((e) => console.error("Recordatorio falló", e)));
}

/** Consumidor de las dos colas (max_concurrency 1 en wrangler.jsonc). Las imágenes no se reintentan. */
export async function handleJobs(batch: MessageBatch<JobMessage>, env: Env): Promise<void> {
  for (const m of batch.messages) {
    try {
      const job = m.body;
      if (job.kind === "refresh") await resolveProperty({ rc: job.rc }, env, { force: true });
      else if (job.kind === "og") await renderOgJob(env, job.key, job.params).catch((e) => console.error("Imagen OG falló (sin reintento)", e));
      m.ack();
    } catch (e) {
      console.error("Trabajo de la cola falló", m.body?.kind, e);
      m.retry({ delaySeconds: 120 });
    }
  }
}
