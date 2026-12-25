import type { Env } from "./types";
import { getTokenFromRequest, isVipToken } from "./auth";

const BOT_UA =
  /bot|crawl|spider|slurp|scrape|fetch|curl|wget|python|requests|axios|node-fetch|go-http|java\/|okhttp|httpclient|libwww|headless|phantom|puppeteer|playwright|selenium|lighthouse|monitor|uptime|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|gpt|claude|anthropic|openai|perplexity|bytespider|ccbot|ahrefs|semrush|mj12|dotbot|petalbot/i;

export interface VisitorInfo {
  hash: string | null;
  isBot: number;
  isInternal: number;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Hash anonimo diario + marca de bot + marca de propietario. No guarda la IP ni el user-agent. */
export async function getVisitorInfo(request: Request, env: Env): Promise<VisitorInfo> {
  const ua = request.headers.get("User-Agent") || "";
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const day = new Date().toISOString().slice(0, 10);
  let hash: string | null = null;
  if (ip || ua) {
    hash = (await sha256Hex(`cxt-visitor-v1:${day}:${env.ADMIN_KEY || ""}:${ip}:${ua}`)).slice(0, 16);
  }
  // Sin user-agent, o con uno de rastreador/herramienta, o sin idioma (los navegadores reales lo envian siempre).
  const isBot = !ua || BOT_UA.test(ua) || !request.headers.get("Accept-Language") ? 1 : 0;
  const isInternal = (await isVipToken(env, getTokenFromRequest(request))) ? 1 : 0;
  return { hash, isBot, isInternal };
}

export interface EventFields {
  type: string;
  rc?: string | null;
  lang?: string | null;
  meta?: string | null;
}

/**
 * Guarda un evento con los campos de visitante. Si la migracion 0003 aun no esta aplicada,
 * cae al insert antiguo para no perder el evento.
 */
export async function logEvent(env: Env, request: Request, e: EventFields): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const v = await getVisitorInfo(request, env);
  if (v.isBot) return;
  try {
    await env.DB.prepare(
      `INSERT INTO events (event_type, rc, lang, meta_json, created_at, visitor_hash, is_bot, is_internal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(e.type, e.rc ?? null, e.lang ?? null, e.meta ?? null, now, v.hash, v.isBot, v.isInternal)
      .run();
  } catch (err) {
    if (err instanceof Error && /no such column/i.test(err.message)) {
      await env.DB.prepare(`INSERT INTO events (event_type, rc, lang, meta_json, created_at) VALUES (?, ?, ?, ?, ?)`)
        .bind(e.type, e.rc ?? null, e.lang ?? null, e.meta ?? null, now)
        .run()
        .catch(() => {});
    } else {
      console.error("logEvent", err);
    }
  }
}
