// Formularios publicos "Contactar" y "Reportar un fallo", y el aviso de fallo resuelto.
// Defensas: Turnstile, filtro de bots, 5 envios por IP al dia y tope global de 100 al dia por formulario.
// Los mensajes llegan a Kyrylo por el binding MAILER (src/mailer.ts). No se guarda la IP: solo un hash diario.
import type { Env } from "./types";
import { isLang, tx, type Lang } from "./langs";
import { getVisitorInfo } from "./analytics";
import { verifyTurnstile } from "./turnstile";
import { sendToKyrylo, SIMPLE_EMAIL_RE, type MailAttachment } from "./mailer";
import { FROM, REPLY_TO } from "./email-report";
import { newsletterConsentText } from "./consent";
import { constantTimeEqual } from "./auth";

const MAX_IP_DAY = 5;
const MAX_GLOBAL_DAY = 100;
const MAX_BODY_CHARS = 2_400_000;
const MAX_SHOT_BYTES = 1_600_000;

async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const fail = (code: string, status: number) => Response.json({ ok: false, error: code }, { status });
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\u0000/g, "").trim().slice(0, n) : "");
// Una sola linea, para asuntos y campos cortos.
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const raw = await req.text().catch(() => "");
  if (!raw || raw.length > MAX_BODY_CHARS) return null;
  try {
    const j = JSON.parse(raw);
    return j && typeof j === "object" && !Array.isArray(j) ? (j as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Comprueba bot, captcha y limites. Devuelve un error listo para responder o los datos para registrar el evento. */
export async function guard(
  req: Request,
  env: Env,
  eventType: string,
  token: string
): Promise<{ error: Response } | { ipH: string; visitorHash: string | null; isInternal: number }> {
  const ip = req.headers.get("CF-Connecting-IP") || "";
  const visitor = await getVisitorInfo(req, env);
  if (visitor.isBot) return { error: fail("captcha", 403) };
  if (!(await verifyTurnstile(env, token, ip))) return { error: fail("captcha", 403) };
  const day = new Date().toISOString().slice(0, 10);
  const ipH = (await sha256Hex(`cxt-form-ip:${day}:${env.ADMIN_KEY || ""}:${ip}`)).slice(0, 16);
  const dayStart = Math.floor(Date.parse(`${day}T00:00:00Z`) / 1000);
  const counts = await env.DB.prepare(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN meta_json LIKE ? THEN 1 ELSE 0 END) AS byIp
       FROM events WHERE event_type = ? AND created_at >= ?`
  )
    .bind(`%ip:${ipH}%`, eventType, dayStart)
    .first<{ total: number; byIp: number | null }>();
  if ((counts?.total || 0) >= MAX_GLOBAL_DAY) return { error: fail("daily_full", 429) };
  if ((counts?.byIp || 0) >= MAX_IP_DAY) return { error: fail("rate_limited", 429) };
  return { ipH, visitorHash: visitor.hash, isInternal: visitor.isInternal };
}

export function logForm(env: Env, ctx: ExecutionContext, eventType: string, lang: Lang, g: { ipH: string; visitorHash: string | null; isInternal: number }) {
  ctx.waitUntil(
    env.DB.prepare(
      `INSERT INTO events (event_type, rc, lang, meta_json, created_at, visitor_hash, is_bot, is_internal) VALUES (?, NULL, ?, ?, ?, ?, 0, ?)`
    )
      .bind(eventType, lang, `ip:${g.ipH}`, Math.floor(Date.now() / 1000), g.visitorHash, g.isInternal)
      .run()
      .then(() => undefined)
      .catch((e) => console.error("form_log", e))
  );
}

/** Solo se aceptan direcciones de casaxtruth.eu como pagina de origen (nada de enlaces ajenos). */
function ownUrl(v: unknown): string {
  const s = clip(v, 500);
  try {
    const u = new URL(s);
    return u.protocol === "https:" && (u.hostname === "casaxtruth.eu" || u.hostname === "www.casaxtruth.eu") ? u.toString().slice(0, 500) : "";
  } catch {
    return "";
  }
}

const langOf = (v: unknown): Lang => (isLang(v) ? (v as Lang) : "es");

// ---------------------------------------------------------------- Contactar

export async function handleContact(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const b = await readJson(req);
  if (!b) return fail("bad_input", 400);
  const lang = langOf(b.lang);
  const name = oneLine(clip(b.name, 100));
  const email = clip(b.email, 254).toLowerCase();
  const message = clip(b.message, 4000);
  if (!SIMPLE_EMAIL_RE.test(email) || email.length > 254 || message.length < 10 || String(b.message || "").trim().length > 4000) {
    return fail("bad_input", 400);
  }
  if (!env.MAILER) return fail("send_failed", 503);
  const g = await guard(req, env, "contact_msg", String(b.token || ""));
  if ("error" in g) return g.error;

  const page = ownUrl(b.page);
  const text = [
    `Nombre: ${name || "(no lo ha dado)"}`,
    `Email: ${email}`,
    `Idioma: ${lang}`,
    `Página: ${page || "(desconocida)"}`,
    "",
    "Mensaje:",
    message
  ].join("\n");
  const ok = await sendToKyrylo(env, { subject: `Contacto web: ${oneLine(message).slice(0, 60)}`, text, replyTo: email });
  if (!ok) return fail("send_failed", 502);
  logForm(env, ctx, "contact_msg", lang, g);
  return Response.json({ ok: true });
}

// ---------------------------------------------------------------- Apoyo (nombre en la web, email y mensaje)

export async function handleSupporter(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const b = await readJson(req);
  if (!b) return fail("bad_input", 400);
  const lang = langOf(b.lang);
  // Compatibilidad hacia atras: solo publicar si llega publish_name === true (por defecto anonimo).
  const publishName = b.publish_name === true;
  const name = oneLine(clip(b.name, 60));
  const email = clip(b.email, 254).toLowerCase();
  const message = clip(b.message, 2000);
  if (publishName && !name) return fail("bad_input", 400);
  if (email && (!SIMPLE_EMAIL_RE.test(email) || email.length > 254)) return fail("bad_input", 400);
  if (!env.MAILER) return fail("send_failed", 503);
  const g = await guard(req, env, "supporter_msg", String(b.token || ""));
  if ("error" in g) return g.error;

  const text = [
    `Nombre: ${name || "(no lo ha dado)"}`,
    `Publicar en la lista: ${publishName ? "SÍ, con su nombre" : "NO (anónimo)"}`,
    `Email: ${email || "(no lo ha dejado)"}`,
    `Idioma: ${lang}`,
    "",
    "Mensaje o sugerencia:",
    message || "(sin mensaje)"
  ].join("\n");
  const ok = await sendToKyrylo(env, {
    subject: `Apoyo web: ${publishName ? name : "anónimo"}`,
    text,
    replyTo: email || undefined
  });
  if (!ok) return fail("send_failed", 502);
  logForm(env, ctx, "supporter_msg", lang, g);
  return Response.json({ ok: true });
}

// ---------------------------------------------------------------- Reportar un fallo

function decodeShot(shot: unknown): { ok: true; att?: MailAttachment } | { ok: false } {
  if (shot == null) return { ok: true };
  const s = shot as { mime?: unknown; base64?: unknown };
  if (typeof s.base64 !== "string" || (s.mime !== "image/jpeg" && s.mime !== "image/png")) return { ok: false };
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(s.base64) || s.base64.length > Math.ceil((MAX_SHOT_BYTES * 4) / 3) + 8) return { ok: false };
  let bin: string;
  try {
    bin = atob(s.base64);
  } catch {
    return { ok: false };
  }
  if (bin.length < 100 || bin.length > MAX_SHOT_BYTES) return { ok: false };
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if ((s.mime === "image/jpeg" && !isJpg) || (s.mime === "image/png" && !isPng)) return { ok: false };
  return { ok: true, att: { mime: s.mime, bytes } };
}

export async function handleBugReport(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const b = await readJson(req);
  if (!b) return fail("bad_input", 400);
  const lang = langOf(b.lang);
  const message = clip(b.message, 3000);
  if (message.length < 10 || String(b.message || "").trim().length > 3000) return fail("bad_input", 400);
  const notify = b.notify === true;
  const email = notify ? clip(b.email, 254).toLowerCase() : "";
  if (notify && (!SIMPLE_EMAIL_RE.test(email) || email.length > 254)) return fail("bad_input", 400);
  const shot = decodeShot(b.screenshot);
  if (!shot.ok) return fail("bad_input", 400);
  const g = await guard(req, env, "bug_report", String(b.token || ""));
  if ("error" in g) return g.error;

  const url = ownUrl(b.url);
  const query = oneLine(clip(b.query, 300));
  const address = oneLine(clip(b.address, 300));
  const rc = clip(b.rc, 40).replace(/[^A-Za-z0-9_]/g, "");
  const ua = oneLine(clip(b.ua, 300));
  const viewport = clip(b.viewport, 20).replace(/[^0-9x]/g, "");
  const now = Math.floor(Date.now() / 1000);

  const row = await env.DB.prepare(
    `INSERT INTO bug_reports (created_at, lang, url, query, address, rc, message, has_screenshot, notify_email)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`
  )
    .bind(now, lang, url, query, address, rc, message, shot.att ? 1 : 0, notify ? email : null)
    .first<{ id: number }>()
    .catch((e) => {
      console.error("bug_insert", e);
      return null;
    });
  if (!row) return fail("send_failed", 502);

  const text = [
    `Fallo #${row.id}`,
    "",
    message,
    "",
    `Página: ${url || "(desconocida)"}`,
    `Búsqueda: ${query || "(ninguna)"}`,
    `Dirección / RC: ${address || "(ninguna)"} / ${rc || "(ninguna)"}`,
    `Idioma: ${lang}`,
    `Navegador: ${ua || "(desconocido)"}`,
    `Pantalla: ${viewport || "(desconocida)"}`,
    `Captura: ${shot.att ? "adjunta" : "no"}`,
    `Quiere aviso al resolverlo: ${notify ? `sí, en ${email}` : "no"}`,
    email && !notify ? `Email dado (sin aviso): ${email}` : "",
    "",
    notify
      ? `Para avisarle cuando esté resuelto: dile a Claude 'resuelto el fallo ${row.id}'`
      : `Cuando lo arregles, dile a Claude 'resuelto el fallo ${row.id}' para dejarlo marcado (no pidió aviso).`
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
  const sent = await sendToKyrylo(env, {
    subject: `Fallo #${row.id}: ${oneLine(message).slice(0, 60)}`,
    text,
    replyTo: email || undefined,
    attachment: shot.att
  });
  // El informe ya esta guardado en D1; si el correo falla no se le pide a la persona que lo repita.
  if (!sent) console.error("bug_mail_failed", row.id);
  logForm(env, ctx, "bug_report", lang, g);
  return Response.json({ ok: true });
}

// ---------------------------------------------------------------- Fallo resuelto (admin)

function resolvedEmail(lang: Lang, message: string, url: string, note: string): { subject: string; text: string } {
  const quote = message.length > 300 ? `${message.slice(0, 300)}...` : message;
  const subject = tx(lang, "Hemos arreglado el fallo que nos contaste", "We have fixed the problem you told us about", "Wir haben den gemeldeten Fehler behoben", "Olemme korjanneet ilmoittamasi virheen");
  const lines = [
    tx(lang, "Hola,", "Hello,", "Guten Tag,", "Hei,"),
    "",
    tx(
      lang,
      "Gracias por avisarnos. Ya hemos arreglado el fallo que nos contaste en Casa × Truth.",
      "Thank you for letting us know. We have fixed the problem you reported on Casa × Truth.",
      "Danke für Ihren Hinweis. Wir haben den Fehler behoben, den Sie bei Casa × Truth gemeldet haben.",
      "Kiitos ilmoituksesta. Olemme korjanneet Casa × Truthissa ilmoittamasi virheen."
    ),
    "",
    tx(lang, "Lo que nos escribiste:", "What you wrote to us:", "Was Sie uns geschrieben haben:", "Mitä kirjoitit meille:"),
    `"${quote}"`
  ];
  if (note) lines.push("", note);
  if (url) lines.push("", tx(lang, "La página que nos indicaste:", "The page you pointed us to:", "Die Seite, die Sie uns genannt haben:", "Sivu, jonka mainitsit:"), url);
  lines.push(
    "",
    tx(
      lang,
      "Recibes este único correo porque pediste que te avisáramos. Ya hemos borrado tu dirección.",
      "You get this one email because you asked to be told. We have now deleted your address.",
      "Sie erhalten diese einzige E-Mail, weil Sie um Benachrichtigung gebeten haben. Ihre Adresse haben wir inzwischen gelöscht.",
      "Saat tämän yhden viestin, koska pyysit ilmoitusta. Olemme poistaneet osoitteesi."
    ),
    "",
    "Casa × Truth",
    "casaxtruth.eu"
  );
  return { subject, text: lines.join("\n") };
}

export async function handleBugResolved(req: Request, env: Env): Promise<Response> {
  const provided = req.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const b = await readJson(req);
  const id = Number(b?.id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "bad_request" }, { status: 400 });
  const note = clip(b?.note, 1000);
  const row = await env.DB.prepare(`SELECT lang, url, message, notify_email, notified_at FROM bug_reports WHERE id = ?`)
    .bind(id)
    .first<{ lang: string | null; url: string | null; message: string; notify_email: string | null; notified_at: number | null }>();
  if (!row) return Response.json({ error: "not_found" }, { status: 404 });
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(`UPDATE bug_reports SET resolved_at = COALESCE(resolved_at, ?) WHERE id = ?`).bind(now, id).run();

  let notified = false;
  if (row.notify_email && !row.notified_at) {
    if (!env.RESEND_API_KEY) return Response.json({ ok: true, notified: false, warning: "resend_not_configured" });
    const { subject, text } = resolvedEmail(langOf(row.lang), row.message, row.url || "", note);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [row.notify_email], reply_to: REPLY_TO, subject, text })
    }).catch(() => null);
    if (!r?.ok) {
      console.error("bug_notice_send", r?.status, r ? (await r.text().catch(() => "")).slice(0, 300) : "network");
      return Response.json({ ok: true, notified: false, warning: "send_failed" }, { status: 502 });
    }
    // Cumplido el aviso, el email se borra.
    await env.DB.prepare(`UPDATE bug_reports SET notified_at = ?, notify_email = NULL WHERE id = ?`).bind(now, id).run();
    notified = true;
  }
  return Response.json({ ok: true, notified });
}

// ---------------------------------------------------------------- Novedades (suscripcion)

/** Portada y popup de la decima consulta. Guarda nombre, email y el texto exacto que aceptaron en contact_optin. */
export async function handleSubscribe(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const b = await readJson(req);
  if (!b) return fail("bad_input", 400);
  const lang = langOf(b.lang);
  const name = oneLine(clip(b.name, 100));
  const email = clip(b.email, 254).toLowerCase();
  if (!SIMPLE_EMAIL_RE.test(email) || email.length > 254 || b.consent !== true) return fail("bad_input", 400);
  const g = await guard(req, env, "newsletter_sub", String(b.token || ""));
  if ("error" in g) return g.error;
  const source = b.source === "popup" ? "newsletter_popup" : "newsletter_home";
  const now = Math.floor(Date.now() / 1000);
  try {
    await env.DB.prepare(
      `INSERT INTO contact_optin (email, name, lang, source, rc, municipality, consent_text, created_at, updated_at, unsub_token)
       VALUES (?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET name = excluded.name, lang = excluded.lang, source = excluded.source,
         consent_text = excluded.consent_text, updated_at = excluded.updated_at
       WHERE contact_optin.unsubscribed_at IS NULL`
    )
      .bind(email, name || null, lang, source, newsletterConsentText(lang), now, now, crypto.randomUUID())
      .run();
  } catch (e) {
    console.error("newsletter", e);
    return fail("send_failed", 503);
  }
  logForm(env, ctx, "newsletter_sub", lang, g);
  return Response.json({ ok: true });
}
