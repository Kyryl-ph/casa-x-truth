import type { Env, JobMessage } from "./types";
import { recordView } from "./views";
import { initApiUsage } from "./api-usage";
import { DailyWorkflow, handleJobs, runDaily } from "./jobs";
import { OG_PATH, handleOgImage, ogImageUrl, ogRequestFromPage } from "./og-ficha";
import { LANGS, tx, detectRoute, isLang, langFromPath, routePath, type Lang, type RouteKey } from "./langs";
import { hreflangCode } from "./langmenu";
import { seoFor, type SeoKey } from "./seo-text";
import { renderHomeFallback, renderMapFallback, renderMcpFallback } from "./home-fallback";
import { geocodeCandidates, redactLockedPayload, resolveProperty } from "./sources";
import { inSpain, parseFiniteCoord } from "./geocode-input";
import {
  VIP_USER_ID,
  buildSummaryFromPayload,
  getActiveUser,
  getTokenFromRequest,
  handleAdminMetrics,
  handleJuntaRequest,
  handleRegister,
  handleVipLogin,
  handleWorkspace,
  isPropertyUnlockedForUser,
  isVipToken,
  unlockPropertyForUser
} from "./auth";
import { handleMcpRequest } from "./mcp";
import { logEvent } from "./analytics";
import { handleAdminEmailLog, handleAdminVisitasApi, handleAdminVisitasPage } from "./admin-visitas";
import { handleNotify } from "./notify";
import { handleEmailReport, handleUnsubscribe } from "./email-report";
import { handleBugReport, handleBugResolved, handleContact, handleSubscribe, handleSupporter } from "./forms";
import { getAllMunicipalities, getSitemapStats, handlePseoRoute, renderRobotsTxt, renderSitemapXml } from "./pseo";
import { handleGuidesRoute, renderLlmsTxt } from "./guides";
import { getDataLlmsLines, handleDataRoute } from "./datos";
import { getWidgetLlmsLines, handleWidgetMuniRoute } from "./widget-municipio";
import { handleMuniIndexRoute } from "./municipios-index";
import { handleHubRoute } from "./hubs";
import { handleSolLandingRoute } from "./landing-sol";
import { handleCasosRoute } from "./casos";
import { handleLegalRoute } from "./legal";
import { handleSearchReview } from "./search-review";
import { handleNearbyRoute } from "./nearby";


function escAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const OPEN_ACCESS_MODE = true; // Temporalmente abierto por completo (cambiar a false para reactivar Puerta 1)

const PROD_HOSTS = new Set(["casaxtruth.eu", "www.casaxtruth.eu"]);

// Security headers for every response. Redirects come with immutable headers, so the response is
// always rebuilt. /widget is meant to be embedded in other sites, so it may be framed.
function withSecurityHeaders(res: Response, url: URL): Response {
  const out = new Response(res.body, res);
  const h = out.headers;
  const isWidget = url.pathname.startsWith("/widget");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Permissions-Policy", "camera=(), microphone=(), payment=(), usb=()");
  h.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://gis.miteco.gob.es https://www.ign.es https://tiles.openfreemap.org",
      "font-src 'self' data:",
      "connect-src 'self' https://tiles.openfreemap.org https://gis.miteco.gob.es https://www.ign.es https://www.cartociudad.es https://challenges.cloudflare.com https://cloudflareinsights.com",
      "worker-src 'self' blob:",
      "child-src 'self' blob:",
      "frame-src 'self' https://challenges.cloudflare.com",
      "media-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      `frame-ancestors ${isWidget ? "*" : "'self'"}`
    ].join("; ")
  );
  if (!isWidget) h.set("X-Frame-Options", "SAMEORIGIN");
  if (url.protocol === "https:" && PROD_HOSTS.has(url.hostname)) {
    h.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  if (!PROD_HOSTS.has(url.hostname)) {
    h.set("X-Robots-Tag", "noindex, nofollow");
  }
  return out;
}

const HOME_PATH_RE = /^\/(es|en|de|fi)\/?$/;
const LEGACY_EXACT_REDIRECTS: Record<string, string> = {
  "/guias": "/es/guias",
  "/guides": "/en/guides",
  "/mapa": "/es/mapa",
  "/map": "/en/map",
  "/comparador": "/es/comparador",
  "/comparator": "/en/comparator",
  "/municipios": "/es/municipios",
  "/municipalities": "/en/municipalities",
  "/prensa": "/es/prensa",
  "/press": "/en/press",
  "/aviso-legal": "/es/aviso-legal",
  "/privacidad": "/es/privacidad",
  "/legal-notice": "/en/legal-notice",
  "/privacy": "/en/privacy",
  "/de/ratgeber/ueberschwemmungsgebiet-spanien-pruefen": "/de/ratgeber/hochwasserzone-haus-pruefen-spanien"
};
const LEGACY_PREFIX_REDIRECTS: Array<[string, string]> = [
  ["/guias/", "/es/guias/"],
  ["/guides/", "/en/guides/"],
  ["/zona-inundable/", "/es/zona-inundable/"],
  ["/radiografia-vivienda/", "/es/radiografia-vivienda/"]
];

async function withEdgeCache(
  request: Request,
  ctx: ExecutionContext,
  ttlSeconds: number,
  producer: () => Promise<Response | null>,
  opts?: { browserMaxAge?: number; cacheKeySuffix?: string }
): Promise<Response | null> {
  if (request.method !== "GET" || request.headers.get("Authorization") || request.headers.get("X-Admin-Key") || request.headers.get("X-Trial-Token")) {
    return producer();
  }
  const cache = (caches as unknown as { default?: Cache }).default;
  if (!cache) return producer();
  const keyUrl = opts?.cacheKeySuffix
    ? `${request.url}${request.url.includes("?") ? "&" : "?"}__cv=${encodeURIComponent(opts.cacheKeySuffix)}`
    : request.url;
  const cacheKey = new Request(keyUrl, { method: "GET" });
  try {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  } catch {
    // ignore cache read failures
  }
  const res = await producer();
  if (!res || res.status !== 200) return res;
  const headers = new Headers(res.headers);
  const browserTtl = opts?.browserMaxAge ?? 300;
  headers.set("Cache-Control", `public, max-age=${browserTtl}, s-maxage=${ttlSeconds}`);
  const out = new Response(res.body, { status: res.status, headers });
  try {
    ctx.waitUntil(cache.put(cacheKey, out.clone()).catch(() => {}));
  } catch {
    // ignore cache write failures
  }
  return out;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    initApiUsage(env);
    const url = new URL(request.url);
    let mcpDetail = "";
    if (request.method === "POST" && (url.pathname === "/mcp" || url.pathname.startsWith("/mcp/"))) {
      try {
        const j = JSON.parse((await request.clone().text()).slice(0, 20000));
        const m = Array.isArray(j) ? j[0] : j;
        mcpDetail = String(m?.method || "") + (m?.method === "tools/call" && m?.params?.name ? ":" + String(m.params.name) : "");
      } catch {
        /* cuerpo no JSON: se apunta sin detalle */
      }
    }
    try {
      const res = await handle(request, env, url, ctx);
      if (request.method === "GET") {
        const p = url.pathname;
        const kind = p === "/api/property" && url.searchParams.get("nolog") === "1" ? null : p === "/api/property" ? "ficha" : p === "/mcp" || p.startsWith("/mcp/") ? "mcp" : (res.headers.get("content-type") || "").includes("text/html") ? "page" : null;
        if (kind) recordView(env, request, url, kind, res.status, kind === "ficha" ? url.searchParams.get("lang") || "" : "");
      } else if (request.method === "POST" && (url.pathname === "/mcp" || url.pathname.startsWith("/mcp/"))) {
        recordView(env, request, url, "mcp", res.status, "", mcpDetail);
      }
      return withSecurityHeaders(res, url);
    } catch (e) {
      console.error("Error sin capturar", url.pathname, e);
      const isApiOrMcp = url.pathname.startsWith("/api/") || url.pathname === "/mcp" || url.pathname.startsWith("/mcp/");
      if (isApiOrMcp) {
        return withSecurityHeaders(
          Response.json({ error: "temporarily_unavailable" }, { status: 503, headers: { "Retry-After": "300" } }),
          url
        );
      }
      if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt" || url.pathname === "/llms.txt") {
        return withSecurityHeaders(
          new Response("Service temporarily unavailable", { status: 503, headers: { "Retry-After": "300", "Content-Type": "text/plain; charset=utf-8" } }),
          url
        );
      }
      const html503 = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Temporalmente no disponible | Casa × Truth</title></head><body style="font-family:system-ui,sans-serif;max-width:540px;margin:60px auto;padding:0 20px;color:#0B1220"><h1>Servicio temporalmente saturado</h1><p>Vuelve a intentarlo en unos minutos.</p></body></html>`;
      return withSecurityHeaders(
        new Response(html503, { status: 503, headers: { "Retry-After": "300", "Content-Type": "text/html; charset=utf-8" } }),
        url
      );
    }
  },

  // Cron diario: lanza el Workflow "casaxtruth-diario" (src/jobs.ts).
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    initApiUsage(env);
    await runDaily(env, ctx);
  },

  // Colas casaxtruth-jobs (refresco de fichas populares) y casaxtruth-og (imágenes de vista previa).
  async queue(batch: MessageBatch<JobMessage>, env: Env) {
    await handleJobs(batch, env);
  }
};

export { DailyWorkflow };

async function handle(request: Request, env: Env, url: URL, ctx: ExecutionContext): Promise<Response> {
    // Plain HTTP or www host on the real domain -> canonical HTTPS (1-hop to /es/ when hitting bare root)
    if ((url.protocol === "http:" && PROD_HOSTS.has(url.hostname)) || url.hostname === "www.casaxtruth.eu") {
      url.protocol = "https:";
      url.hostname = "casaxtruth.eu";
      if ((request.method === "GET" || request.method === "HEAD") && url.pathname === "/" && url.search === "") {
        return Response.redirect(`${url.origin}/es/`, 301);
      }
      return Response.redirect(url.toString(), 301);
    }

    // The bare root has /es/ as canonical: send it there so both URLs do not compete.
    if (request.method === "GET" || request.method === "HEAD") {
      if (url.pathname === "/" && url.search === "") {
        // Same 301, but the body declares the site icons so crawlers that read the root find them.
        const icons =
          `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Casa × Truth</title>` +
          `<link rel="canonical" href="${url.origin}/es/">` +
          `<link rel="icon" href="/favicon.ico" sizes="48x48">` +
          `<link rel="icon" type="image/svg+xml" href="/favicon.svg">` +
          `<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">` +
          `<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">` +
          `<link rel="apple-touch-icon" href="/apple-touch-icon.png"></head>` +
          `<body><a href="/es/">Casa × Truth</a></body></html>`;
        return new Response(request.method === "HEAD" ? null : icons, {
          status: 301,
          headers: { Location: `${url.origin}/es/`, "Content-Type": "text/html; charset=utf-8" }
        });
      }
      if (
        url.pathname === "/" &&
        isLang(url.searchParams.get("lang")) &&
        !url.searchParams.get("rc") &&
        !url.searchParams.get("q") &&
        !url.searchParams.get("lat") &&
        !url.searchParams.get("vip") &&
        !url.searchParams.get("codigo") &&
        !url.searchParams.get("code")
      ) {
        return Response.redirect(`${url.origin}/${url.searchParams.get("lang")}/`, 301);
      }
      const homeNoSlash = url.pathname.match(/^\/(es|en|de|fi)$/);
      if (homeNoSlash) {
        return Response.redirect(`${url.origin}/${homeNoSlash[1]}/${url.search}`, 301);
      }
      const cleanLegacy = url.pathname.length > 1 && url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname;
      if (LEGACY_EXACT_REDIRECTS[cleanLegacy]) {
        return Response.redirect(`${url.origin}${LEGACY_EXACT_REDIRECTS[cleanLegacy]}${url.search}`, 301);
      }
      for (const [prefix, target] of LEGACY_PREFIX_REDIRECTS) {
        if (cleanLegacy.startsWith(prefix)) {
          return Response.redirect(`${url.origin}${target}${cleanLegacy.slice(prefix.length)}${url.search}`, 301);
        }
      }
      const spaDetected = detectRoute(url.pathname);
      if (
        spaDetected.key &&
        spaDetected.key !== "guides" &&
        url.pathname.length > 1 &&
        url.pathname.endsWith("/")
      ) {
        return Response.redirect(`${url.origin}${url.pathname.slice(0, -1)}${url.search}`, 301);
      }
    }

    // Public MCP endpoint
    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      return handleMcpRequest(request, env);
    }

    // SEO files
    if (url.pathname === "/robots.txt") {
      return (await withEdgeCache(request, ctx, 3600, async () =>
        new Response(renderRobotsTxt(), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
        })
      ))!;
    }
    if (url.pathname === "/llms.txt") {
      return (await withEdgeCache(request, ctx, 3600, async () =>
        new Response(renderLlmsTxt([...getDataLlmsLines(), ...getWidgetLlmsLines()], getSitemapStats()), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
        })
      ))!;
    }
    if (url.pathname === "/sitemap.xml") {
      return (await withEdgeCache(request, ctx, 3600, async () => {
        const xml = await renderSitemapXml(env);
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
      }))!;
    }

    // SSR routes cached at edge (30 min so daily schedule transitions appear promptly)
    const ssrCached = await withEdgeCache(request, ctx, 1800, async () => {
      const pseoResp = await handlePseoRoute(url.pathname, env);
      if (pseoResp) return pseoResp;
      const muniIndexResp = await handleMuniIndexRoute(url.pathname, env);
      if (muniIndexResp) return muniIndexResp;
      const hubResp = handleHubRoute(url.pathname);
      if (hubResp) return hubResp;
      const solResp = handleSolLandingRoute(url.pathname);
      if (solResp) return solResp;
      const casosResp = handleCasosRoute(url.pathname);
      if (casosResp) return casosResp;
      const legalResp = handleLegalRoute(url.pathname);
      if (legalResp) return legalResp;
      const dataResp = handleDataRoute(url.pathname);
      if (dataResp) return dataResp;
      const widgetMuniResp = await handleWidgetMuniRoute(url, env);
      if (widgetMuniResp) return widgetMuniResp;
      const guidesResp = await handleGuidesRoute(url.pathname, env);
      if (guidesResp) return guidesResp;
      return null;
    });
    if (ssrCached) return ssrCached;

    // API routes
    if (url.pathname === "/api/geocode" && request.method === "GET") {
      const q = (url.searchParams.get("q") || "").trim();
      if (q.length < 3) return Response.json({ results: [] });
      try {
        const results = await geocodeCandidates(q);
        return Response.json({ results });
      } catch (e) {
        const isUnavail = (e as { code?: string })?.code === "geocoder_unavailable";
        return Response.json(
          { results: [], error: isUnavail ? "geocoder_unavailable" : "geocode_error" },
          { status: isUnavail ? 503 : 500 }
        );
      }
    }

    if (url.pathname === "/api/geo" && request.method === "GET") {
      const cf = (request as Request & { cf?: Record<string, unknown> }).cf;
      const lat = parseFiniteCoord(cf?.latitude);
      const lon = parseFiniteCoord(cf?.longitude);
      if (cf?.country === "ES" && lat !== undefined && lon !== undefined && inSpain(lat, lon)) {
        return Response.json(
          { ok: true, lat, lon, city: String(cf.city || ""), region: String(cf.region || "") },
          { headers: { "Cache-Control": "private, no-store" } }
        );
      }
      return Response.json({ ok: false }, { headers: { "Cache-Control": "private, no-store" } });
    }

    if (url.pathname === "/api/nearby" && request.method === "GET") return handleNearbyRoute(request);

    if (url.pathname === "/api/municipios" && request.method === "GET") {
      return (await withEdgeCache(request, ctx, 3600, async () => {
        const munis = await getAllMunicipalities(env);
        return Response.json({ results: munis });
      }))!;
    }

    if (url.pathname === "/api/property" && request.method === "GET") {
      const q = url.searchParams.get("q") || undefined;
      const id = url.searchParams.get("id") || undefined;
      const type = url.searchParams.get("type") || undefined;
      const rc = url.searchParams.get("rc") || undefined;
      const qLang = url.searchParams.get("lang");
      const reqLang: Lang = isLang(qLang) ? qLang : "es";
      const cf = (request as Request & { cf?: Record<string, unknown> }).cf;
      const cfRegion = String(cf?.region || "");
      const rawLat = parseFiniteCoord(url.searchParams.get("lat"));
      const rawLon = parseFiniteCoord(url.searchParams.get("lon"));
      const coordsValid = rawLat !== undefined && rawLon !== undefined && inSpain(rawLat, rawLon);
      if ((rawLat !== undefined || rawLon !== undefined) && !coordsValid && !q && !rc) {
        ctx.waitUntil(
          logEvent(env, request, {
            type: "search_not_found",
            rc: null,
            lang: reqLang,
            meta: JSON.stringify({ q: `${url.searchParams.get("lat") || ""},${url.searchParams.get("lon") || ""}`.slice(0, 100), code: "coords_out", nSug: 0, id: 0, region: cfRegion }).slice(0, 200)
          }).catch((e) => console.error("logEvent", e))
        );
        return Response.json(
          { error: "address_not_found", message: "Coordenadas fuera de España.", suggestions: [], officialStreet: null },
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }
      const lat = coordsValid ? rawLat : undefined;
      const lon = coordsValid ? rawLon : undefined;

      try {
        const full = await resolveProperty({ q, id, type, rc, lat, lon }, env, { askLinkConfirm: true });
        const token = getTokenFromRequest(request);
        if (token && (await isVipToken(env, token))) {
          return Response.json({ ...full, locked: false }, { headers: { "Cache-Control": "private, max-age=300" } });
        }
        const user = token ? await getActiveUser(env, token) : null;
        const now = Math.floor(Date.now() / 1000);

        ctx.waitUntil(
          logEvent(env, request, { type: "property_view", rc: full.rc, lang: reqLang, meta: (full.municipality || "").slice(0, 200) || null }).catch((e) =>
            console.error("logEvent", e)
          )
        );

        if (OPEN_ACCESS_MODE || (user && user.trial_ends_at > now && (await isPropertyUnlockedForUser(env, user.id, full.rc)))) {
          return Response.json({ ...full, locked: false }, { headers: { "Cache-Control": "private, max-age=300" } });
        }
        // Junta page only reveals anonymized building-level solar/energy preview, never flood/noise locked payload
        return Response.json(redactLockedPayload(full), { headers: { "Cache-Control": "private, max-age=300" } });
      } catch (e) {
        const err = e as Error & { code?: string; suggestions?: unknown[]; officialStreet?: string; googleText?: string; near?: { lat: number; lon: number; zoom: number; label: string } };
        if (typeof err?.code === "string" && ["address_not_found", "geocoder_unavailable", "link_unreadable", "link_confirm"].includes(err.code)) {
          ctx.waitUntil(
            logEvent(env, request, {
              // Confirmar casa de un enlace de Google no es un fallo: va aparte para no inflar el repaso.
              type: err.code === "link_confirm" ? "link_confirm" : "search_not_found",
              rc: null,
              lang: reqLang,
              meta: JSON.stringify({
                q: (q || "").slice(0, 100),
                code: err.code,
                nSug: Array.isArray(err.suggestions) ? err.suggestions.length : 0,
                near: err.near ? 1 : 0,
                id: id ? 1 : 0,
                region: cfRegion
              }).slice(0, 200)
            }).catch((le) => console.error("logEvent", le))
          );
          return Response.json(
            { error: err.code, message: err.message, suggestions: err.suggestions || [], officialStreet: err.officialStreet || null, googleText: err.googleText || null, near: err.near || null },
            { status: err.code === "geocoder_unavailable" ? 503 : 404, headers: { "Cache-Control": "no-store" } }
          );
        }
        const raw = e instanceof Error ? e.message : "property_error";
        console.error("property_error", url.search, raw);
        return Response.json(
          {
            error: tx(
              reqLang,
              "Ahora mismo hay mucha gente consultando o una fuente oficial no responde. Vuelve a intentarlo en un minuto.",
              "Many people are searching right now or an official source is unavailable. Please try again in a minute.",
              "Gerade suchen viele Menschen oder eine amtliche Quelle antwortet nicht. Bitte versuchen Sie es gleich erneut.",
              "Juuri nyt on paljon kyselyitä tai virallinen lähde ei vastaa. Yritä uudelleen hetken kuluttua."
            )
          },
          { status: 503, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    if (url.pathname === "/api/vip" && request.method === "POST") {
      return handleVipLogin(request, env);
    }

    if (url.pathname === "/api/junta" && request.method === "POST") {
      return handleJuntaRequest(request, env, ctx);
    }

    if (url.pathname === "/api/register" && request.method === "POST") {
      if (OPEN_ACCESS_MODE) {
        return Response.json({ ok: false, error: "registration_closed" }, { status: 410, headers: { "Cache-Control": "no-store" } });
      }
      return handleRegister(request, env);
    }

    if (url.pathname === "/api/unlock" && request.method === "POST") {
      const token = getTokenFromRequest(request);
      const body = (await request.json().catch(() => null)) as { rc?: string; q?: string; lat?: unknown; lon?: unknown } | null;
      if (!body) return Response.json({ error: "bad_request" }, { status: 400 });
      const uLat = parseFiniteCoord(body.lat);
      const uLon = parseFiniteCoord(body.lon);
      const unlockInput = {
        rc: body.rc,
        q: body.q,
        lat: uLat !== undefined && uLon !== undefined && inSpain(uLat, uLon) ? uLat : undefined,
        lon: uLat !== undefined && uLon !== undefined && inSpain(uLat, uLon) ? uLon : undefined
      };
      if (token && (await isVipToken(env, token))) {
        try {
          const prop = await resolveProperty(unlockInput, env);
          const now = Math.floor(Date.now() / 1000);
          const summary = buildSummaryFromPayload(prop);
          await env.DB.prepare(
            `INSERT OR REPLACE INTO saved_properties (user_id, rc, address, lat, lon, summary_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(VIP_USER_ID, prop.rc, prop.address, prop.lat, prop.lon, JSON.stringify(summary), now)
            .run();
          const cntRow = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM saved_properties WHERE user_id = ?`)
            .bind(VIP_USER_ID)
            .first<{ cnt: number }>();
          return Response.json({
            ok: true,
            property: { ...prop, locked: false },
            quotaUsed: cntRow?.cnt || 1,
            quotaLimit: 999,
            daysLeft: 3650
          });
        } catch (e) {
          const code = (e as { code?: string })?.code;
          if (code === "address_not_found" || code === "link_unreadable" || code === "link_confirm") {
            return Response.json({ ok: false, error: code }, { status: 404 });
          }
          return Response.json({ ok: false, error: "temporarily_unavailable" }, { status: 503 });
        }
      }
      const user = token ? await getActiveUser(env, token) : null;
      if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
      const res = await unlockPropertyForUser(env, user, unlockInput);
      if (!res.ok) return Response.json(res, { status: res.status || 403 });
      return Response.json(res);
    }

    if (url.pathname === "/api/workspace" && request.method === "GET") {
      return handleWorkspace(request, env);
    }

    if (url.pathname.startsWith("/api/workspace/") && request.method === "DELETE") {
      const token = getTokenFromRequest(request);
      const rc = decodeURIComponent(url.pathname.slice("/api/workspace/".length));
      if (await isVipToken(env, token)) {
        await env.DB.prepare(`DELETE FROM saved_properties WHERE user_id = ? AND rc = ?`).bind(VIP_USER_ID, rc).run();
        return Response.json({ ok: true });
      }
      const user = await getActiveUser(env, token);
      if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
      await env.DB.prepare(`DELETE FROM saved_properties WHERE user_id = ? AND rc = ?`).bind(user.id, rc).run();
      return Response.json({ ok: true });
    }

    if (url.pathname === "/api/unsubscribe" && (request.method === "GET" || request.method === "POST")) {
      return handleUnsubscribe(request, env, url);
    }

    if (url.pathname === "/api/email-report" && request.method === "POST") {
      return handleEmailReport(request, env, ctx);
    }

    if (url.pathname === "/api/contact" && request.method === "POST") {
      return handleContact(request, env, ctx);
    }

    if (url.pathname === "/api/subscribe" && request.method === "POST") {
      return handleSubscribe(request, env, ctx);
    }

    if (url.pathname === "/api/supporter" && request.method === "POST") {
      return handleSupporter(request, env, ctx);
    }

    if (url.pathname === "/api/bug-report" && request.method === "POST") {
      return handleBugReport(request, env, ctx);
    }

    if (url.pathname === "/api/event" && request.method === "POST") {
      const body = (await request.json().catch(() => null)) as { event_type?: string; rc?: string; lang?: string; meta?: string } | null;
      const allowed = new Set(["share_card", "share_ficha", "junta_page", "pdf_download", "mcp_copy", "demo_click", "paywall_open", "donate_click", "donate_prompt", "email_report_open", "contact_open", "bug_report_open", "newsletter_popup_open"]);
      if (!body?.event_type || !allowed.has(body.event_type)) {
        return Response.json({ ok: false }, { status: 400 });
      }
      const rawRc = (body.rc || "").trim().toUpperCase();
      const safeRc =
        rawRc.startsWith("COORD_") || rawRc.startsWith("FORAL_")
          ? rawRc.slice(0, 32)
          : rawRc.replace(/[^A-Z0-9]/g, "").slice(0, 14);
      const safeMeta = typeof body.meta === "string" ? body.meta.slice(0, 200) : null;
      ctx.waitUntil(
        logEvent(env, request, {
          type: body.event_type,
          rc: safeRc || null,
          lang: isLang(body.lang) ? body.lang : "es",
          meta: safeMeta
        }).catch((e) => console.error("logEvent", e))
      );
      return Response.json({ ok: true });
    }

    if (url.pathname === OG_PATH && (request.method === "GET" || request.method === "HEAD")) {
      return handleOgImage(request, env, url);
    }

    if (url.pathname === "/api/version" && request.method === "GET") {
      return Response.json({ sha: env.GIT_SHA || "unknown", branch: env.GIT_BRANCH || "unknown" }, { headers: { "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return (await withEdgeCache(request, ctx, 300, async () => {
        const rows = await env.DB.prepare(
          `SELECT source, status, latency_ms, consecutive_failures, datetime(checked_at, 'unixepoch') AS checked FROM source_health`
        ).all();
        return Response.json({ ok: true, sources: rows.results });
      }))!;
    }

    if (url.pathname === "/api/admin/search-review" && request.method === "GET") {
      return handleSearchReview(request, env, url);
    }

    if (url.pathname === "/api/admin/notify" && request.method === "POST") {
      return handleNotify(request, env);
    }

    if (url.pathname === "/api/admin/bug-resolved" && request.method === "POST") {
      return handleBugResolved(request, env);
    }

    if (url.pathname === "/api/admin/metrics" && request.method === "GET") {
      return handleAdminMetrics(request, env);
    }

    if (url.pathname === "/api/admin/email-log" && request.method === "POST") {
      return handleAdminEmailLog(request, env);
    }

    if (url.pathname === "/api/admin/visitas" && request.method === "GET") {
      return handleAdminVisitasApi(request, env);
    }

    if ((url.pathname === "/admin/visitas" || url.pathname === "/admin/visitas/") && request.method === "GET") {
      return handleAdminVisitasPage();
    }

    // Fallback to SPA static assets with edge SEO metadata per route
    // Missing static file extensions (.png, .js, .css, etc.) should 404 instead of returning index.html
    if (/\.(png|jpg|jpeg|webp|svg|ico|css|js|json|csv|xml|txt|woff2?|map)$/i.test(url.pathname)) {
      const assetRes = await env.ASSETS.fetch(request);
      const ct = assetRes.headers.get("content-type") || "";
      if (!ct.includes("text/html")) return assetRes;
      return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    const pageLang: Lang = langFromPath(url.pathname, url.searchParams.get("lang"));
    const metaLang: Lang = pageLang;
    const routeKey = detectRoute(url.pathname).key;
    const isHomePage = url.pathname === "/" || HOME_PATH_RE.test(url.pathname);
    const isMcp = routeKey === "mcp";
    const isWidget = url.pathname.startsWith("/widget");
    const isMap = routeKey === "map";
    const isComp = routeKey === "comparator";
    const isProp = routeKey === "property";
    const isJunta = routeKey === "junta";
    const isCard = routeKey === "card";
    const isKnownSpaRoute = isHomePage || isWidget || (routeKey !== null && routeKey !== "guides");

    if (!isKnownSpaRoute) {
      const notFoundHtml = `<!doctype html><html lang="${metaLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>404 | Casa × Truth</title></head><body style="font-family:system-ui,sans-serif;max-width:560px;margin:70px auto;padding:0 20px;color:#0B1220"><h1>404</h1><p>${tx(metaLang, "Esta página no existe o ha cambiado de dirección.", "This page does not exist or has moved.", "Diese Seite existiert nicht oder wurde verschoben.", "Tätä sivua ei ole tai se on siirtynyt.")}</p><p><a href="/${metaLang}/" style="color:#1446A0">${tx(metaLang, "Volver al inicio", "Back to home", "Zur Startseite", "Takaisin etusivulle")}</a></p></body></html>`;
      return new Response(notFoundHtml, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    }

    const canonicalPath =
      url.pathname === "/"
        ? "/es/"
        : isWidget && isLang(url.searchParams.get("lang"))
          ? `/widget?lang=${pageLang}`
          : url.pathname;

    const altUrl = (l: Lang): string => {
      const key: RouteKey | null = routeKey;
      if (isWidget) return `https://casaxtruth.eu/widget?lang=${l}`;
      if (key === "map" || key === "comparator" || key === "mcp" || key === "property" || key === "diario" || key === "apoyo") return `https://casaxtruth.eu${routePath(l, key)}`;
      return `https://casaxtruth.eu/${l}/`;
    };
    const altEsUrl = altUrl("es");
    const noindexRoute = isWidget || isJunta || isCard || isProp || routeKey === "diario" || routeKey === "apoyo";

    const seoKey: SeoKey = isMcp ? "mcp" : isWidget ? "widget" : isMap ? "map" : isComp ? "comparator" : isProp ? "property" : "home";
    const { title: seoTitle, desc: seoDesc } = seoFor(pageLang, seoKey);

    const canonicalFullUrl = `https://casaxtruth.eu${canonicalPath}`;
    // Ficha: imagen de vista previa propia con sus datos oficiales (src/og-ficha.ts).
    const ogReq = isProp ? ogRequestFromPage(url, pageLang) : null;
    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": isMcp ? "WebAPI" : "WebApplication",
      name: "Casa × Truth",
      url: canonicalFullUrl,
      applicationCategory: "UtilitiesApplication",
      inLanguage: metaLang,
      description: seoDesc,
      publisher: { "@id": "https://casaxtruth.eu/#organization" }
    }).replace(/</g, "\\u003c");
    const orgLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://casaxtruth.eu/#organization",
      name: "Casa × Truth",
      url: "https://casaxtruth.eu/",
      logo: "https://casaxtruth.eu/apple-touch-icon.png",
      sameAs: ["https://bsky.app/profile/casaxtruth.eu", "https://glama.ai/mcp/connectors/eu.casaxtruth/casaxtruth"]
    }).replace(/</g, "\\u003c");

    const buildSpaResponse = async (): Promise<Response> => {
      const assetRes = await env.ASSETS.fetch(request);
      const ct = assetRes.headers.get("content-type") || "";
      if (!ct.includes("text/html")) return assetRes;

      const rewritten = new HTMLRewriter()
        .on("html", {
          element(el) {
            el.setAttribute("lang", metaLang);
          }
        })
        .on("title", {
          element(el) {
            el.setInnerContent(seoTitle);
          }
        })
        .on('meta[name="description"]', {
          element(el) {
            el.setAttribute("content", seoDesc);
          }
        })
        .on("head", {
          element(el) {
            if (noindexRoute) {
              el.append(`<meta name="robots" content="noindex, follow" />`, { html: true });
            }
            el.append(`<link rel="canonical" href="${escAttr(canonicalFullUrl)}" />`, { html: true });
            if (!isJunta && !isCard) {
              for (const l of LANGS) {
                el.append(`<link rel="alternate" hreflang="${hreflangCode(l)}" href="${escAttr(altUrl(l))}" />`, { html: true });
              }
              el.append(`<link rel="alternate" hreflang="x-default" href="${escAttr(altEsUrl)}" />`, { html: true });
            }
            el.append(`<meta property="og:site_name" content="Casa × Truth" />`, { html: true });
            el.append(`<meta property="og:title" content="${escAttr(seoTitle)}" />`, { html: true });
            el.append(`<meta property="og:description" content="${escAttr(seoDesc)}" />`, { html: true });
            el.append(`<meta property="og:url" content="${escAttr(canonicalFullUrl)}" />`, { html: true });
            el.append(`<meta property="og:type" content="website" />`, { html: true });
            if (ogReq) {
              el.append(`<meta property="og:image" content="${escAttr(ogImageUrl(ogReq))}" />`, { html: true });
              el.append(`<meta property="og:image:width" content="1200" />`, { html: true });
              el.append(`<meta property="og:image:height" content="630" />`, { html: true });
            } else {
              el.append(`<meta property="og:image" content="https://casaxtruth.eu/img/og-portada.jpg" />`, { html: true });
            }
            el.append(`<meta name="twitter:card" content="summary_large_image" />`, { html: true });
            el.append(`<script type="application/ld+json">${jsonLd}</script>`, { html: true });
            if (isHomePage) {
              el.append(`<script type="application/ld+json">${orgLd}</script>`, { html: true });
            }
          }
        })
        .on("div#root", {
          element(el) {
            if (isHomePage) el.setInnerContent(renderHomeFallback(pageLang), { html: true });
            else if (isMap) el.setInnerContent(renderMapFallback(pageLang), { html: true });
            else if (isMcp) el.setInnerContent(renderMcpFallback(pageLang), { html: true });
          }
        })
        .transform(assetRes);

      const html = await rewritten.text();
      return new Response(html, {
        status: rewritten.status,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    };

    const isCacheableSpa = (isHomePage || isMap || isMcp) && url.search === "";
    if (isCacheableSpa) {
      return (await withEdgeCache(request, ctx, 600, buildSpaResponse, {
        browserMaxAge: 60,
        cacheKeySuffix: env.GIT_SHA || "dev"
      }))!;
    }

    const spaRes = await buildSpaResponse();
    const outHeaders = new Headers(spaRes.headers);
    outHeaders.set("Cache-Control", "no-store, no-cache, must-revalidate");
    return new Response(spaRes.body, { status: spaRes.status, headers: outHeaders });
}
