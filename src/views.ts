// Visitas en Workers Analytics Engine (plan de pago: 10 millones de puntos al mes incluidos).
// Una fila por página HTML servida, por consulta de ficha y por llamada al MCP. Sirve para lo que D1 no medía:
// todas las páginas (no solo fichas), de qué web llega la gente y qué buscadores y asistentes de IA nos leen.
// Privacidad: no se guarda la IP ni el user-agent; solo el dominio de origen, el país y el tipo de visitante.
// Consulta: node scripts/growth/visitas.mjs
//
// Columnas (dataset casaxtruth_views):
//   index1 = tipo (page | ficha | mcp)
//   blob1 = ruta sin parámetros   blob2 = idioma   blob3 = dominio de origen (referer)   blob4 = país
//   blob5 = visitante: "persona" o el nombre del bot (googlebot, gptbot, claudebot...)   blob6 = estado HTTP
//   blob7 = en mcp (POST): método JSON-RPC (tools/call, initialize, tools/list...) y, en tools/call, ":nombre_herramienta"; en page (GET): utm_source (máx. 40 chars)
//   double1 = 1 (para sumar)   double2 = estado HTTP
import type { Env } from "./types";

// Orden: el primero que coincide gana. Los de IA van antes que el genérico.
const AGENTS: Array<[string, RegExp]> = [
  ["gptbot", /GPTBot/i],
  ["oai-searchbot", /OAI-SearchBot/i],
  ["chatgpt-user", /ChatGPT-User/i],
  ["claudebot", /ClaudeBot/i],
  ["claude-user", /Claude-User/i],
  ["claude-searchbot", /Claude-SearchBot/i],
  ["anthropic", /anthropic-ai/i],
  ["perplexitybot", /PerplexityBot/i],
  ["perplexity-user", /Perplexity-User/i],
  ["google-other", /GoogleOther|Google-CloudVertexBot/i],
  ["googlebot", /Googlebot|Google-InspectionTool|Storebot-Google/i],
  ["bingbot", /bingbot/i],
  ["applebot", /Applebot/i],
  ["amazonbot", /Amazonbot/i],
  ["meta-ai", /meta-externalagent|meta-externalfetcher/i],
  ["bytespider", /Bytespider/i],
  ["ccbot", /CCBot/i],
  ["duckduckbot", /DuckDuckBot|DuckAssistBot/i],
  ["yandexbot", /YandexBot/i],
  ["mistral", /MistralAI-User/i],
  ["facebook", /facebookexternalhit/i],
  ["whatsapp", /WhatsApp/i],
  ["telegram", /TelegramBot/i],
  ["twitter", /Twitterbot/i],
  ["linkedin", /LinkedInBot/i],
  ["slack", /Slackbot|Slack-ImgProxy/i],
  ["discord", /Discordbot/i],
  ["seo-tool", /AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|SeznamBot/i]
];
const GENERIC_BOT = /bot|crawl|spider|slurp|scrape|fetch|curl|wget|python|requests|axios|node-fetch|go-http|java\/|okhttp|httpclient|libwww|headless|phantom|puppeteer|playwright|selenium|lighthouse|monitor|uptime|preview/i;

export function classifyAgent(request: Request): string {
  const ua = request.headers.get("User-Agent") || "";
  if (!ua) return "sin-ua";
  for (const [name, re] of AGENTS) if (re.test(ua)) return name;
  if (GENERIC_BOT.test(ua)) return "otro-bot";
  // Los navegadores reales mandan siempre Accept-Language.
  if (!request.headers.get("Accept-Language")) return "otro-bot";
  return "persona";
}

function refererHost(request: Request, ownHost: string): string {
  const ref = request.headers.get("Referer");
  if (!ref) return "directo";
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    return h === ownHost || h === `www.${ownHost}` ? "interno" : h.slice(0, 100);
  } catch {
    return "desconocido";
  }
}

export type ViewKind = "page" | "ficha" | "mcp";

/** Apunta una visita. Nunca lanza: si falta el binding o falla, la petición sigue igual. */
export function recordView(env: Env, request: Request, url: URL, kind: ViewKind, status: number, lang = "", detail = ""): void {
  if (!env.VIEWS) return;
  try {
    const cf = (request as Request & { cf?: { country?: string } }).cf;
    const own = url.hostname.replace(/^www\./, "");
    const extra =
      detail ||
      (kind === "page" ? (url.searchParams.get("utm_source") || "").trim().toLowerCase().slice(0, 40) : "");
    env.VIEWS.writeDataPoint({
      indexes: [kind],
      blobs: [
        url.pathname.slice(0, 200),
        lang || (url.pathname.match(/^\/(es|en|de|fi)(\/|$)/)?.[1] ?? ""),
        refererHost(request, own),
        String(cf?.country || ""),
        classifyAgent(request),
        String(status),
        extra.slice(0, 80)
      ],
      doubles: [1, status]
    });
  } catch (e) {
    console.error("recordView", e);
  }
}
