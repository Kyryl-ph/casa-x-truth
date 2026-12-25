import { isLang } from "./langs";
import type { Env, PropertyPayload } from "./types";
import { resolveProperty } from "./sources";
import { inSpain, parseFiniteCoord } from "./geocode-input";
import { guard, logForm } from "./forms";

const TRIAL_DAYS = 30;
const TRIAL_QUOTA = 5;
export const VIP_USER_ID = "vip_owner";
export const VIP_EMAIL = "owner@example.com";

async function sha256Bytes(text: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text.slice(0, 512)));
  return new Uint8Array(digest);
}

export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  let diff = a.length === b.length ? 0 : 1;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

function safeParseJson(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function computeVipToken(adminKey: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("casaxtruth-vip-v1:" + adminKey));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `vip_${hex}`;
}

export async function isVipToken(env: Env, token: string | null): Promise<boolean> {
  if (!env.ADMIN_KEY || !token) return false;
  const expected = await computeVipToken(env.ADMIN_KEY);
  return constantTimeEqual(token, expected);
}

export async function handleVipLogin(req: Request, env: Env): Promise<Response> {
  const body = (await req.json().catch(() => null)) as { key?: string } | null;
  const provided = (body?.key || "").trim();
  if (!env.ADMIN_KEY || !provided || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const token = await computeVipToken(env.ADMIN_KEY);
  const countRow = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM saved_properties WHERE user_id = ?`)
    .bind(VIP_USER_ID)
    .first<{ cnt: number }>();
  return Response.json({
    ok: true,
    vip: true,
    token,
    email: VIP_EMAIL,
    daysLeft: 3650,
    quotaUsed: countRow?.cnt || 0,
    quotaLimit: 999
  });
}

function randomHex(bytes = 24): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function getTokenFromRequest(req: Request): string | null {
  const auth = req.headers.get("Authorization");
  if (auth && auth.startsWith("Bearer ")) return auth.slice(7).trim();
  const hdr = req.headers.get("X-Trial-Token");
  if (hdr) return hdr.trim();
  return null;
}

export async function getActiveUser(env: Env, token: string | null) {
  if (!token) return null;
  const user = await env.DB.prepare(`SELECT * FROM users WHERE token = ?`)
    .bind(token)
    .first<{
      id: string;
      email: string;
      token: string;
      city_interest: string;
      intent_type: string;
      would_pay: string;
      lang: string;
      created_at: number;
      trial_ends_at: number;
    }>();
  if (!user) return null;
  return user;
}

export async function getUserUnlockedCount(env: Env, userId: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT COUNT(DISTINCT rc) AS cnt FROM events WHERE event_type = 'unlock_rc' AND meta_json = ?`
  )
    .bind(userId)
    .first<{ cnt: number }>();
  const saved = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM saved_properties WHERE user_id = ?`)
    .bind(userId)
    .first<{ cnt: number }>();
  return Math.max(r?.cnt || 0, saved?.cnt || 0);
}

export async function isPropertyUnlockedForUser(env: Env, userId: string, rc: string): Promise<boolean> {
  const hit = await env.DB.prepare(`SELECT 1 AS ok FROM saved_properties WHERE user_id = ? AND rc = ?`)
    .bind(userId, rc)
    .first<{ ok: number }>();
  if (hit) return true;
  const ev = await env.DB.prepare(
    `SELECT 1 AS ok FROM events WHERE event_type = 'unlock_rc' AND rc = ? AND meta_json = ?`
  )
    .bind(rc, userId)
    .first<{ ok: number }>();
  return Boolean(ev);
}

export function buildSummaryFromPayload(p: PropertyPayload) {
  return {
    rc: p.rc,
    address: p.address,
    municipality: p.municipality,
    province: p.province,
    builtYear: p.building.builtYear ?? null,
    floorsAboveGround: p.building.floorsAboveGround ?? null,
    footprintM2: p.building.footprintM2 ?? null,
    builtAreaM2: p.building.builtAreaM2 ?? null,
    primaryFacade: p.building.primaryFacade ?? null,
    dec21Hours: p.building.sunSummary.dec21Hours,
    jun21Hours: p.building.sunSummary.jun21Hours,
    floodRisk: p.flood.highestRisk,
    floodAlert: p.flood.hasAlert,
    radonZone: p.radon.zone,
    seismAbG: p.seismicity.abG,
    noiseMaxLden: p.noise.maxLdenDb ?? null,
    noiseMaxLn: p.noise.maxLnDb ?? null,
    annualKwhPerKwp: p.solarAndClimate.annualKwhPerKwp ?? null,
    airQualityAqi: p.solarAndClimate.airQualityAqi ?? null,
    zonaTensionada: p.municipalityContext.zonaTensionada ?? false
  };
}

export async function unlockPropertyForUser(
  env: Env,
  user: { id: string; trial_ends_at: number },
  rcInput: { rc?: string; q?: string; lat?: number; lon?: number }
) {
  const now = Math.floor(Date.now() / 1000);
  if (user.trial_ends_at <= now) {
    return { ok: false, status: 403, error: "trial_expired" };
  }
  const used = await getUserUnlockedCount(env, user.id);
  const rcQuick = rcInput.rc ? rcInput.rc.trim().toUpperCase().slice(0, 14) : "";
  const alreadyQuick = rcQuick ? await isPropertyUnlockedForUser(env, user.id, rcQuick) : false;
  if (!alreadyQuick && used >= TRIAL_QUOTA) {
    return { ok: false, status: 403, error: "quota_exceeded", used, limit: TRIAL_QUOTA };
  }

  let prop: PropertyPayload;
  try {
    prop = await resolveProperty(rcInput, env);
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code === "address_not_found" || code === "link_unreadable" || code === "link_confirm") {
      return { ok: false, status: 404, error: code };
    }
    return { ok: false, status: 503, error: "temporarily_unavailable" };
  }
  const already = await isPropertyUnlockedForUser(env, user.id, prop.rc);
  if (!already && used >= TRIAL_QUOTA) {
    return { ok: false, status: 403, error: "quota_exceeded", used, limit: TRIAL_QUOTA };
  }

  const summary = buildSummaryFromPayload(prop);
  await env.DB.prepare(
    `INSERT OR REPLACE INTO saved_properties (user_id, rc, address, lat, lon, summary_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(user.id, prop.rc, prop.address, prop.lat, prop.lon, JSON.stringify(summary), now)
    .run();

  if (!already) {
    await env.DB.prepare(`INSERT INTO events (event_type, rc, lang, meta_json, created_at) VALUES ('unlock_rc', ?, 'es', ?, ?)`)
      .bind(prop.rc, user.id, now)
      .run();
  }

  return {
    ok: true,
    property: { ...prop, locked: false },
    used: already ? used : used + 1,
    limit: TRIAL_QUOTA
  };
}

export async function handleRegister(req: Request, env: Env): Promise<Response> {
  const body = (await req.json().catch(() => null)) as {
    email?: string;
    city_interest?: string;
    intent_type?: string;
    would_pay?: string;
    lang?: string;
    source_utm?: string;
    rc?: string;
    q?: string;
    lat?: number;
    lon?: number;
  } | null;

  const email = (body?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }
  const city = (body?.city_interest || "").trim().slice(0, 120);
  const intent = (body?.intent_type || "").trim().slice(0, 80);
  const wouldPay = (body?.would_pay || "").trim().slice(0, 40);
  if (!city || !intent || !wouldPay) {
    return Response.json({ error: "missing_commitment_answers" }, { status: 400 });
  }

  const now = Math.floor(Date.now() / 1000);
  const lang = isLang(body?.lang) ? body.lang : "es";
  const existing = await env.DB.prepare(`SELECT id FROM users WHERE email = ?`).bind(email).first<{ id: string }>();
  if (existing) {
    return Response.json({ ok: false, error: "account_exists" }, { status: 409 });
  }

  const id = randomHex(12);
  const token = randomHex(32);
  const trialEnds = now + TRIAL_DAYS * 86400;
  await env.DB.prepare(
    `INSERT INTO users (id, email, token, city_interest, intent_type, would_pay, lang, created_at, trial_ends_at, source_utm) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(id, email, token, city, intent, wouldPay, lang, now, trialEnds, (body?.source_utm || "").slice(0, 120))
    .run();
  const user = { id, email, token, created_at: now, trial_ends_at: trialEnds };
  const rawRc = (body?.rc || "").trim().toUpperCase();
  const cleanRc = rawRc.startsWith("COORD_") || rawRc.startsWith("FORAL_")
    ? rawRc.slice(0, 32)
    : rawRc.replace(/[^A-Z0-9]/g, "").slice(0, 14);
  await env.DB.prepare(`INSERT INTO events (event_type, rc, lang, meta_json, created_at) VALUES ('register', ?, ?, ?, ?)`)
    .bind(cleanRc || null, lang, city, now)
    .run()
    .catch((e) => console.error("register event", e));

  const lat = parseFiniteCoord(body?.lat);
  const lon = parseFiniteCoord(body?.lon);
  let unlocked: Awaited<ReturnType<typeof unlockPropertyForUser>> | null = null;
  if (cleanRc || body?.q || (lat !== undefined && lon !== undefined && inSpain(lat, lon))) {
    unlocked = await unlockPropertyForUser(env, user, {
      rc: cleanRc || undefined,
      q: body?.q,
      lat,
      lon
    }).catch(() => null);
  }

  const used = await getUserUnlockedCount(env, user.id);
  const daysLeft = Math.max(0, Math.ceil((user.trial_ends_at - now) / 86400));

  return Response.json({
    ok: true,
    isNew: true,
    token: user.token,
    email: user.email,
    daysLeft,
    trialEndsAt: new Date(user.trial_ends_at * 1000).toISOString(),
    quotaUsed: used,
    quotaLimit: TRIAL_QUOTA,
    property: unlocked && unlocked.ok ? unlocked.property : null
  });
}

export async function handleWorkspace(req: Request, env: Env): Promise<Response> {
  const token = getTokenFromRequest(req);
  if (await isVipToken(env, token)) {
    const rows = await env.DB.prepare(
      `SELECT rc, address, lat, lon, summary_json, created_at FROM saved_properties WHERE user_id = ? ORDER BY created_at DESC`
    )
      .bind(VIP_USER_ID)
      .all<{ rc: string; address: string; lat: number; lon: number; summary_json: string; created_at: number }>();
    return Response.json({
      ok: true,
      vip: true,
      email: VIP_EMAIL,
      daysLeft: 3650,
      trialActive: true,
      quotaUsed: rows.results.length,
      quotaLimit: 999,
      properties: rows.results.map((r) => ({
        ...safeParseJson(r.summary_json),
        lat: r.lat,
        lon: r.lon,
        savedAt: new Date(r.created_at * 1000).toISOString()
      }))
    });
  }
  const user = await getActiveUser(env, token);
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const now = Math.floor(Date.now() / 1000);
  const daysLeft = Math.max(0, Math.ceil((user.trial_ends_at - now) / 86400));
  const used = await getUserUnlockedCount(env, user.id);
  const rows = await env.DB.prepare(
    `SELECT rc, address, lat, lon, summary_json, created_at FROM saved_properties WHERE user_id = ? ORDER BY created_at DESC`
  )
    .bind(user.id)
    .all<{ rc: string; address: string; lat: number; lon: number; summary_json: string; created_at: number }>();

  return Response.json({
    ok: true,
    email: user.email,
    daysLeft,
    trialActive: user.trial_ends_at > now,
    quotaUsed: used,
    quotaLimit: TRIAL_QUOTA,
    properties: rows.results.map((r) => ({
      ...safeParseJson(r.summary_json),
      lat: r.lat,
      lon: r.lon,
      savedAt: new Date(r.created_at * 1000).toISOString()
    }))
  });
}

export async function handleJuntaRequest(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const body = (await req.json().catch(() => null)) as {
    name?: string;
    email?: string;
    role?: string;
    units?: number | string;
    meeting_date?: string;
    topic?: string;
    rc?: string;
    address?: string;
    lat?: number;
    lon?: number;
    lang?: string;
    token?: string;
  } | null;

  const name = (body?.name || "").trim().slice(0, 120);
  const email = (body?.email || "").trim().toLowerCase();
  const role = (body?.role || "Vecino").trim().slice(0, 60);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }
  const lang = isLang(body?.lang) ? body.lang : "es";
  const g = await guard(req, env, "junta_request", String(body?.token || ""));
  if ("error" in g) return g.error;

  const unitsNum = Number(body?.units || 0);
  const units = Number.isFinite(unitsNum) && unitsNum > 0 ? Math.min(9999, Math.round(unitsNum)) : null;
  const meetingDate = (body?.meeting_date || "").trim().slice(0, 32);
  const topic = (body?.topic || "").trim().slice(0, 160);
  const rawRc = (body?.rc || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const rc = rawRc.length >= 14 ? rawRc.slice(0, 14) : "";
  const address = (body?.address || "").trim().slice(0, 220);
  const now = Math.floor(Date.now() / 1000);
  const id = randomHex(10);

  await env.DB.prepare(
    `INSERT INTO junta_requests (id, rc, address, name, email, role, units, meeting_date, topic, lang, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(id, rc || null, address || null, name, email, role, units, meetingDate || null, topic || null, lang, now)
    .run();

  logForm(env, ctx, "junta_request", lang, g);

  const slugSource = address || `comunidad-${id.slice(0, 6)}`;
  const slug = slugSource
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24) || `comunidad-${id.slice(0, 6)}`;

  const sp = new URLSearchParams();
  if (rc) sp.set("rc", rc);
  if (address) sp.set("q", address);
  const jLat = parseFiniteCoord(body?.lat);
  const jLon = parseFiniteCoord(body?.lon);
  if (jLat !== undefined && jLon !== undefined && inSpain(jLat, jLon)) {
    sp.set("lat", String(jLat));
    sp.set("lon", String(jLon));
  }
  sp.set("comunidad", slug);
  if (!rc && !address) {
    sp.set("q", "Camino de Ronda 100, Granada");
  }

  return Response.json({
    ok: true,
    id,
    shareUrl: `https://casaxtruth.eu/${lang}/junta?${sp.toString()}`
  });
}

export async function handleAdminMetrics(req: Request, env: Env): Promise<Response> {
  const provided = req.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  // Vistas de hoy (UTC) separadas en personas probables, bots y propietario. Vacio si falta la migracion 0003.
  const trafficToday = await env.DB.prepare(
    `SELECT
       SUM(CASE WHEN is_bot = 0 AND is_internal = 0 THEN 1 ELSE 0 END) AS views_humans,
       COUNT(DISTINCT CASE WHEN is_bot = 0 AND is_internal = 0 THEN visitor_hash END) AS visitors_humans,
       SUM(CASE WHEN is_bot = 1 THEN 1 ELSE 0 END) AS views_bots,
       SUM(CASE WHEN is_internal = 1 THEN 1 ELSE 0 END) AS views_internal,
       SUM(CASE WHEN visitor_hash IS NULL THEN 1 ELSE 0 END) AS views_unclassified
     FROM events WHERE event_type = 'property_view' AND created_at >= unixepoch('now', 'start of day')`
  )
    .first()
    .catch(() => null);
  const [usersCount, recentUsers, multiUsers, eventsSummary, health, juntaCount, recentJunta, searchNotFound24h, recentSearchNotFound] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM users WHERE id != ?`).bind(VIP_USER_ID).first<{ n: number }>(),
    env.DB.prepare(
      `SELECT email, city_interest, intent_type, would_pay, lang, datetime(created_at, 'unixepoch') AS created, datetime(trial_ends_at, 'unixepoch') AS ends FROM users WHERE id != ? ORDER BY created_at DESC LIMIT 100`
    ).bind(VIP_USER_ID).all(),
    env.DB.prepare(
      `SELECT COUNT(*) AS n FROM (SELECT user_id, COUNT(*) AS c FROM saved_properties WHERE user_id != ? GROUP BY user_id HAVING c >= 3)`
    ).bind(VIP_USER_ID).first<{ n: number }>(),
    env.DB.prepare(`SELECT event_type, COUNT(*) AS n FROM events GROUP BY event_type ORDER BY n DESC`).all(),
    env.DB.prepare(`SELECT source, status, latency_ms, consecutive_failures, datetime(checked_at, 'unixepoch') AS checked FROM source_health`).all(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM junta_requests`).first<{ n: number }>(),
    env.DB.prepare(
      `SELECT id, rc, address, name, email, role, units, meeting_date, topic, lang, datetime(created_at, 'unixepoch') AS created FROM junta_requests ORDER BY created_at DESC LIMIT 50`
    ).all(),
    env.DB.prepare(
      `SELECT COUNT(*) AS n FROM events WHERE event_type = 'search_not_found' AND is_bot = 0 AND created_at >= unixepoch('now', '-1 day')`
    ).first<{ n: number }>().catch(() => ({ n: 0 })),
    env.DB.prepare(
      `SELECT meta_json, lang, datetime(created_at, 'unixepoch') AS created FROM events WHERE event_type = 'search_not_found' AND is_bot = 0 ORDER BY created_at DESC LIMIT 50`
    ).all().catch(() => ({ results: [] }))
  ]);
  return Response.json(
    {
      usersTotal: usersCount?.n || 0,
      powerUsers3PlusProperties: multiUsers?.n || 0,
      juntaRequestsTotal: juntaCount?.n || 0,
      events: eventsSummary.results,
      propertyViewsToday: trafficToday,
      searchNotFound24h: searchNotFound24h?.n || 0,
      recentSearchNotFound: recentSearchNotFound.results,
      recentUsers: recentUsers.results,
      recentJunta: recentJunta.results,
      sourceHealth: health.results
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
