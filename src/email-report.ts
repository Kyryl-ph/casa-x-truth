// "Recibir por email": manda al usuario un resumen de la ficha que acaba de consultar.
// Proveedor: Resend (plan gratis, 100 al dia compartidos con la prensa; aqui tope propio de 80).
// Defensas contra abuso: Turnstile, 3 envios por IP al dia, 2 por direccion al dia, tope global diario.
// No se guarda el email: solo un hash con sal que cambia cada dia, para contar los envios.
import type { Env, PropertyPayload } from "./types";
import { resolveProperty } from "./sources";
import { inSpain, parseFiniteCoord } from "./geocode-input";
import { isLang, routePath, tx, type Lang } from "./langs";
import { getVisitorInfo } from "./analytics";
import { consentText } from "./consent";
import { verifyTurnstile } from "./turnstile";

export const FROM = "Casa × Truth <informes@casaxtruth.eu>";
export const REPLY_TO = "hola@casaxtruth.eu";
const DONATE_URL = "https://www.paypal.com/biz/profile/kyrylTorrelavega";
const MAX_GLOBAL_DAY = 80;
const MAX_IP_DAY = 7;
const MAX_EMAIL_DAY = 10;
const EVENT = "email_report";

const EMAIL_RE = /^[^\s@,;<>"']{1,64}@[^\s@,;<>"']{1,190}\.[a-z]{2,24}$/i;

async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const fmt = (n: number, lang: Lang, d = 1) =>
  n.toLocaleString({ es: "es-ES", en: "en-GB", de: "de-DE", fi: "fi-FI" }[lang], { minimumFractionDigits: d, maximumFractionDigits: d });

function floodLine(p: PropertyPayload, lang: Lang): string {
  if (p.flood.status.status === "unavailable") return tx(lang, "Sin dato oficial disponible ahora", "No official data available right now", "Derzeit keine amtlichen Daten", "Virallista tietoa ei juuri nyt saatavilla");
  switch (p.flood.highestRisk) {
    case "ZFP":
      return tx(lang, "Dentro de la zona de paso rápido del agua", "Inside the preferential water flow zone", "In der Abflusszone mit schneller Strömung", "Nopean virtauksen vyöhykkeellä");
    case "T10":
      return tx(lang, "Dentro de zona inundable frecuente (cada 10 años)", "Inside the frequent flood zone (10-year cycle)", "Im Gebiet mit häufigem Hochwasser (alle 10 Jahre)", "Yleisen tulvan alueella (kerran 10 vuodessa)");
    case "T100":
      return tx(lang, "Dentro de zona inundable importante (cada 100 años)", "Inside the major flood zone (100-year cycle)", "Im Gebiet mit großem Hochwasser (alle 100 Jahre)", "Suuren tulvan alueella (kerran 100 vuodessa)");
    case "T500":
      return tx(lang, "Dentro de zona inundable excepcional (cada 500 años)", "Inside the exceptional flood zone (500-year cycle)", "Im Gebiet mit außergewöhnlichem Hochwasser (alle 500 Jahre)", "Poikkeuksellisen tulvan alueella (kerran 500 vuodessa)");
    case "MarinaT500":
      return tx(lang, "Dentro del alcance de marea extrema costera (cada 500 años)", "Inside the extreme coastal surge reach (500-year cycle)", "Im Bereich extremer Küstensturmflut (alle 500 Jahre)", "Äärimmäisen rannikkotulvan ulottuvilla (kerran 500 vuodessa)");
    default:
      return tx(lang, "Fuera de las zonas inundables cartografiadas", "Outside the mapped flood zones", "Außerhalb der kartierten Hochwassergebiete", "Kartoitettujen tulva-alueiden ulkopuolella");
  }
}

function buildRows(p: PropertyPayload, lang: Lang): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  const s = p.building.sunSummary;
  if (s && Number.isFinite(s.dec21Hours)) {
    rows.push([
      tx(lang, "Sol directo", "Direct sun", "Direkte Sonne", "Suora aurinko"),
      tx(
        lang,
        `${fmt(s.dec21Hours, lang)} h el 21 de diciembre, ${fmt(s.jun21Hours, lang)} h el 21 de junio`,
        `${fmt(s.dec21Hours, lang)} h on 21 December, ${fmt(s.jun21Hours, lang)} h on 21 June`,
        `${fmt(s.dec21Hours, lang)} h am 21. Dezember, ${fmt(s.jun21Hours, lang)} h am 21. Juni`,
        `${fmt(s.dec21Hours, lang)} h 21. joulukuuta, ${fmt(s.jun21Hours, lang)} h 21. kesäkuuta`
      )
    ]);
  }
  rows.push([tx(lang, "Inundabilidad oficial", "Official flood maps", "Amtliche Hochwasserkarten", "Viralliset tulvakartat"), floodLine(p, lang)]);
  if (typeof p.noise.maxLdenDb === "number") {
    rows.push([tx(lang, "Ruido (media de día y noche, mapa oficial)", "Noise (day and night average, official map)", "Lärm (Tag und Nacht, amtliche Karte)", "Melu (vuorokausikeskiarvo, virallinen kartta)"), `${Math.round(p.noise.maxLdenDb)} dB`]);
  }
  if (typeof p.noise.maxLnDb === "number") {
    rows.push([tx(lang, "Ruido de noche (mapa oficial)", "Night noise (official map)", "Nachtlärm (amtliche Karte)", "Yömelu (virallinen kartta)"), `${Math.round(p.noise.maxLnDb)} dB`]);
  }
  if (p.radon.status.status !== "unavailable") {
    rows.push([
      tx(lang, "Radón (zona oficial del CTE)", "Radon (official building code zone)", "Radon (amtliche Zone)", "Radon (virallinen vyöhyke)"),
      p.radon.zone === 0
        ? tx(lang, "Municipio fuera de las zonas de actuación", "Municipality outside the action zones", "Gemeinde außerhalb der Radonzonen", "Kunta radonvyöhykkeiden ulkopuolella")
        : tx(lang, `Zona ${p.radon.zone}`, `Zone ${p.radon.zone}`, `Zone ${p.radon.zone}`, `Vyöhyke ${p.radon.zone}`)
    ]);
  }
  if (p.seismicity.status.status !== "unavailable" && Number.isFinite(p.seismicity.abG)) {
    rows.push([tx(lang, "Aceleración sísmica básica", "Basic seismic acceleration", "Seismische Grundbeschleunigung", "Seisminen peruskiihtyvyys"), `${fmt(p.seismicity.abG, lang, 2)} g`]);
  }
  if (p.building.builtYear) {
    rows.push([tx(lang, "Año de construcción (Catastro)", "Year built (Cadastre)", "Baujahr (Kataster)", "Rakennusvuosi (Catastro)"), String(p.building.builtYear)]);
  }
  if (p.building.floorsAboveGround) {
    rows.push([tx(lang, "Plantas sobre rasante", "Floors above ground", "Geschosse über Grund", "Kerroksia maan päällä"), String(p.building.floorsAboveGround)]);
  }
  return rows;
}

const LOWER_WORDS = new Set(["de", "del", "la", "las", "los", "el", "y", "i", "d'", "en", "a"]);
// Igual que titleCaseAddress del cliente: solo toca palabras escritas enteras en mayusculas.
function titleCase(addr: string): string {
  return addr
    .split(/(\s+)/)
    .map((w, idx) => {
      if (!/[A-ZÁÉÍÓÚÜÑÀÈÒÇ]{2,}/.test(w) || w !== w.toUpperCase()) return w;
      const low = w.toLowerCase();
      if (idx > 0 && LOWER_WORDS.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join("");
}

function placeLine(p: PropertyPayload): string {
  const prov = (p.province || "").split("/")[0].trim();
  if (!p.municipality) return prov;
  return prov && prov.toLowerCase() !== p.municipality.toLowerCase() ? `${p.municipality} (${prov})` : p.municipality;
}

function fichaUrl(p: PropertyPayload, lang: Lang): string {
  const sp = new URLSearchParams();
  if (p.rc && !p.rc.startsWith("COORD_")) sp.set("rc", p.rc);
  sp.set("lat", p.lat.toFixed(6));
  sp.set("lon", p.lon.toFixed(6));
  sp.set("q", p.address);
  return `https://casaxtruth.eu${routePath(lang, "property")}?${sp.toString()}`;
}

export function buildEmail(p: PropertyPayload, lang: Lang, unsubUrl?: string, withPdf = false): { subject: string; html: string; text: string } {
  const addr = titleCase(p.address);
  const place = !p.municipality || addr.toLowerCase().includes(p.municipality.toLowerCase()) ? addr : `${addr}, ${p.municipality}`;
  const subject = tx(lang, `Tu informe de ${place}`, `Your report for ${place}`, `Ihr Bericht zu ${place}`, `Raporttisi: ${place}`).slice(0, 180);
  const rows = buildRows(p, lang);
  const url = fichaUrl(p, lang);
  const intro = tx(
    lang,
    "Aquí tienes el resumen de la vivienda que has consultado en Casa × Truth. Todo sale de fuentes públicas oficiales.",
    "Here is the summary of the home you looked up on Casa × Truth. Everything comes from official public sources.",
    "Hier ist die Zusammenfassung der Immobilie, die Sie bei Casa × Truth abgefragt haben. Alles stammt aus amtlichen öffentlichen Quellen.",
    "Tässä on yhteenveto asunnosta, jonka tarkistit Casa × Truthissa. Kaikki tiedot ovat virallisista julkisista lähteistä."
  );
  const pdfLine = withPdf ? tx(lang, "Te adjuntamos el dossier completo en PDF, el mismo que se descarga en la web.", "We have attached the full PDF dossier, the same one you can download on the website.", "Wir haben das vollständige PDF-Dossier angehängt, dasselbe wie der Download auf der Website.", "Liitimme mukaan koko PDF-dosierin, saman jonka voi ladata verkkosivulla.") : "";
  const cta = tx(lang, "Ver la ficha completa con el 3D y los mapas", "Open the full report with 3D and maps", "Vollständigen Bericht mit 3D und Karten öffnen", "Avaa koko raportti 3D-mallin ja karttojen kanssa");
  const why = tx(
    lang,
    "Recibes este correo porque lo pediste en casaxtruth.eu. No guardamos tu dirección para nada más ni te escribiremos otra vez.",
    "You are getting this email because you asked for it on casaxtruth.eu. We do not keep your address for anything else and will not write again.",
    "Sie erhalten diese E-Mail, weil Sie sie auf casaxtruth.eu angefordert haben. Wir speichern Ihre Adresse nicht weiter und schreiben Ihnen nicht erneut.",
    "Saat tämän viestin, koska pyysit sen sivustolla casaxtruth.eu. Emme säilytä osoitettasi muuhun emmekä kirjoita sinulle uudelleen."
  );
  const whyOptin = tx(
    lang,
    "Recibes este correo porque lo pediste en casaxtruth.eu y nos diste permiso para escribirte de vez en cuando para pedirte opinión o contarte novedades. Puedes darte de baja cuando quieras:",
    "You are getting this email because you asked for it on casaxtruth.eu and allowed us to write now and then to ask for feedback or share updates. You can unsubscribe at any time:",
    "Sie erhalten diese E-Mail, weil Sie sie auf casaxtruth.eu angefordert und uns erlaubt haben, Ihnen gelegentlich wegen Feedback oder Neuigkeiten zu schreiben. Sie können sich jederzeit abmelden:",
    "Saat tämän viestin, koska pyysit sen sivustolla casaxtruth.eu ja annoit luvan kirjoittaa sinulle silloin tällöin palautteesta tai uutisista. Voit perua tilauksen milloin tahansa:"
  );
  const unsubLabel = tx(lang, "darme de baja", "unsubscribe", "abmelden", "peru tilaus");
  const support = tx(
    lang,
    "Casa × Truth es gratis y lo mantiene una sola persona. Si te ha servido, puedes apoyar el mantenimiento con una aportación voluntaria aquí:",
    "Casa × Truth is free and run by one person. If it helped you, you can support its upkeep with a voluntary contribution here:",
    "Casa × Truth ist kostenlos und wird von einer einzigen Person betrieben. Wenn es Ihnen geholfen hat, können Sie den Betrieb hier freiwillig unterstützen:",
    "Casa × Truth on ilmainen, ja sitä ylläpitää yksi ihminen. Jos siitä oli apua, voit tukea ylläpitoa vapaaehtoisella tuella täällä:"
  );
  const note = tx(
    lang,
    "Información orientativa a partir de datos oficiales; no sustituye informe técnico, tasación ni nota simple.",
    "Informative only, based on official data; does not replace a technical survey, valuation or land registry extract.",
    "Nur zur Orientierung auf Basis amtlicher Daten; ersetzt weder Gutachten, Bewertung noch Grundbuchauszug.",
    "Suuntaa antava tieto virallisista lähteistä; ei korvaa teknistä tarkastusta, arviota eikä rekisteriotetta."
  );

  const rowsHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#475569;vertical-align:top;border-bottom:1px solid #E2E8F0">${esc(k)}</td><td style="padding:8px 0;color:#0B1220;font-weight:600;border-bottom:1px solid #E2E8F0">${esc(v)}</td></tr>`
    )
    .join("");
  const html = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#F1F5F9;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5F9;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border-top:4px solid #1446A0">
<tr><td style="padding:24px 24px 8px;font-size:13px;color:#1446A0;font-weight:700;letter-spacing:.04em">CASA × TRUTH</td></tr>
<tr><td style="padding:0 24px"><h1 style="margin:0 0 6px;font-size:22px;line-height:1.3;color:#0B1220">${esc(addr)}</h1>
<p style="margin:0 0 16px;color:#475569;font-size:15px">${esc(placeLine(p))}</p>
<p style="margin:0 0 16px;color:#334155;font-size:15px;line-height:1.5">${esc(intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.4">${rowsHtml}</table>
${pdfLine ? `<p style="margin:16px 0 0;color:#334155;font-size:15px;line-height:1.5">${esc(pdfLine)}</p>` : ""}
<p style="margin:22px 0"><a href="${esc(url)}" style="display:inline-block;background:#1446A0;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 18px;font-size:15px">${esc(cta)}</a></p>
<p style="margin:0 0 18px;color:#64748B;font-size:13px">${esc(note)}</p>
${unsubUrl ? `<p style="margin:0 0 6px;color:#334155;font-size:14px;line-height:1.5">${esc(support)} <a href="${DONATE_URL}" style="color:#1446A0">PayPal</a></p>` : ""}
</td></tr>
<tr><td style="padding:16px 24px 24px;color:#94A3B8;font-size:12px;line-height:1.5">${unsubUrl ? `${esc(whyOptin)} <a href="${esc(unsubUrl)}" style="color:#64748B">${esc(unsubLabel)}</a>` : esc(why)}<br>casaxtruth.eu</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    "Casa × Truth",
    "",
    addr,
    placeLine(p),
    "",
    intro,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    ...(pdfLine ? [pdfLine, ""] : []),
    `${cta}:`,
    url,
    "",
    note,
    ...(unsubUrl ? ["", `${support} ${DONATE_URL}`] : []),
    "",
    unsubUrl ? `${whyOptin} ${unsubUrl}` : why
  ].join("\n");
  return { subject, html, text };
}

type Body = {
  email?: string;
  token?: string;
  lang?: string;
  q?: string;
  id?: string;
  type?: string;
  rc?: string;
  lat?: string | number;
  lon?: string | number;
  contact?: boolean;
  pdf?: { base64?: string; filename?: string };
};

const MAX_PDF_BYTES = 5_000_000;
/** PDF opcional: base64 de hasta 5 MB que empiece por %PDF-. Si no vale, el correo sale sin adjunto. */
function validPdf(p: Body["pdf"]): { filename: string; content: string } | null {
  if (!p || typeof p.base64 !== "string" || p.base64.length > Math.ceil((MAX_PDF_BYTES * 4) / 3) + 8 || !/^[A-Za-z0-9+/]+={0,2}$/.test(p.base64)) return null;
  try {
    const head = atob(p.base64.slice(0, 8));
    if (!head.startsWith("%PDF-")) return null;
    if ((p.base64.length * 3) / 4 > MAX_PDF_BYTES + 3) return null;
  } catch {
    return null;
  }
  let filename = String(p.filename || "").replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 80);
  if (!filename.toLowerCase().endsWith(".pdf") || filename.length < 5) filename = "casaxtruth-informe.pdf";
  return { filename, content: p.base64 };
}

export async function handleEmailReport(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const body = (await req.json().catch(() => null)) as Body | null;
  const lang: Lang = isLang(body?.lang) ? (body!.lang as Lang) : "es";
  const fail = (code: string, status: number) => Response.json({ ok: false, error: code }, { status });

  const email = String(body?.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return fail("bad_email", 400);
  if (!env.RESEND_API_KEY) return fail("not_configured", 503);

  const ip = req.headers.get("CF-Connecting-IP") || "";
  const visitor = await getVisitorInfo(req, env);
  if (visitor.isBot) return fail("captcha", 403);
  if (!(await verifyTurnstile(env, String(body?.token || ""), ip))) return fail("captcha", 403);

  const day = new Date().toISOString().slice(0, 10);
  const salt = `${day}:${env.ADMIN_KEY || ""}`;
  const ipH = (await sha256Hex(`cxt-mail-ip:${salt}:${ip}`)).slice(0, 16);
  const emH = (await sha256Hex(`cxt-mail-em:${salt}:${email}`)).slice(0, 16);
  const dayStart = Math.floor(Date.parse(`${day}T00:00:00Z`) / 1000);

  const counts = await env.DB.prepare(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN meta_json LIKE ? THEN 1 ELSE 0 END) AS byIp,
            SUM(CASE WHEN meta_json LIKE ? THEN 1 ELSE 0 END) AS byEmail
       FROM events WHERE event_type = ? AND created_at >= ?`
  )
    .bind(`%ip:${ipH}%`, `%em:${emH}%`, EVENT, dayStart)
    .first<{ total: number; byIp: number | null; byEmail: number | null }>();
  if ((counts?.total || 0) >= MAX_GLOBAL_DAY) return fail("daily_full", 429);
  if ((counts?.byIp || 0) >= MAX_IP_DAY || (counts?.byEmail || 0) >= MAX_EMAIL_DAY) return fail("rate_limited", 429);

  const lat = parseFiniteCoord(body?.lat == null ? null : String(body.lat));
  const lon = parseFiniteCoord(body?.lon == null ? null : String(body.lon));
  const coordsOk = lat !== undefined && lon !== undefined && inSpain(lat, lon);
  const clip = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : undefined);
  let prop: PropertyPayload;
  try {
    prop = await resolveProperty(
      { q: clip(body?.q, 300), id: clip(body?.id, 100), type: clip(body?.type, 40), rc: clip(body?.rc, 40), lat: coordsOk ? lat : undefined, lon: coordsOk ? lon : undefined },
      env
    );
  } catch {
    return fail("property_error", 502);
  }

  let unsubUrl: string | undefined;
  if (body?.contact === true) {
    const now = Math.floor(Date.now() / 1000);
    const row = await env.DB.prepare(
      `INSERT INTO contact_optin (email, lang, source, rc, municipality, consent_text, created_at, updated_at, unsub_token)
       VALUES (?, ?, 'email_report', ?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET lang = excluded.lang, rc = excluded.rc, municipality = excluded.municipality,
         consent_text = excluded.consent_text, updated_at = excluded.updated_at
       WHERE contact_optin.unsubscribed_at IS NULL
       RETURNING unsub_token`
    )
      .bind(email, lang, prop.rc.slice(0, 32), (prop.municipality || "").slice(0, 100), consentText(lang), now, now, crypto.randomUUID())
      .first<{ unsub_token: string }>()
      .catch((e) => {
        console.error("contact_optin", e);
        return null;
      });
    if (row?.unsub_token) unsubUrl = `https://casaxtruth.eu/api/unsubscribe?t=${row.unsub_token}`;
  }

  const pdf = validPdf(body?.pdf);
  const { subject, html, text } = buildEmail(prop, lang, unsubUrl, !!pdf);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [email],
      reply_to: REPLY_TO,
      subject,
      html,
      text,
      ...(pdf ? { attachments: [pdf] } : {}),
      ...(unsubUrl ? { headers: { "List-Unsubscribe": `<${unsubUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {})
    })
  }).catch(() => null);
  if (!r?.ok) {
    console.error("email_report_send", r?.status, r ? (await r.text().catch(() => "")).slice(0, 300) : "network");
    return fail("send_failed", 502);
  }

  ctx.waitUntil(
    env.DB.prepare(
      `INSERT INTO events (event_type, rc, lang, meta_json, created_at, visitor_hash, is_bot, is_internal) VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
    )
      .bind(EVENT, prop.rc.slice(0, 32), lang, `ip:${ipH}|em:${emH}`, Math.floor(Date.now() / 1000), visitor.hash, visitor.isInternal)
      .run()
      .then(() => undefined)
      .catch((e) => console.error("email_report_log", e))
  );
  return Response.json({ ok: true });
}

// Baja de la lista de contacto. GET muestra un boton (los antivirus de correo abren los enlaces solos),
// POST da la baja (boton o baja en un clic de Gmail con List-Unsubscribe-Post).
export async function handleUnsubscribe(req: Request, env: Env, url: URL): Promise<Response> {
  const token = (url.searchParams.get("t") || "").slice(0, 64);
  const row = /^[0-9a-f-]{36}$/.test(token)
    ? await env.DB.prepare(`SELECT lang, unsubscribed_at FROM contact_optin WHERE unsub_token = ?`).bind(token).first<{ lang: string | null; unsubscribed_at: number | null }>()
    : null;
  const lang: Lang = isLang(row?.lang) ? (row!.lang as Lang) : "es";
  const page = (title: string, body: string, status = 200) =>
    new Response(
      `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${esc(title)} | Casa × Truth</title></head><body style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:60px auto;padding:0 20px;color:#0B1220"><p style="color:#1446A0;font-weight:700;font-size:13px">CASA × TRUTH</p><h1 style="font-size:24px">${esc(title)}</h1>${body}<p style="margin-top:28px"><a href="https://casaxtruth.eu/${lang}/" style="color:#1446A0">casaxtruth.eu</a></p></body></html>`,
      { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  if (!row) {
    return page(
      tx(lang, "Enlace no válido", "Invalid link", "Ungültiger Link", "Virheellinen linkki"),
      `<p>${esc(tx(lang, "Este enlace de baja no existe o ya no vale. Si quieres que te borremos, escribe a hola@casaxtruth.eu.", "This unsubscribe link does not exist or is no longer valid. To be removed, write to hola@casaxtruth.eu.", "Dieser Abmeldelink existiert nicht oder ist nicht mehr gültig. Schreiben Sie an hola@casaxtruth.eu, um gelöscht zu werden.", "Tätä peruutuslinkkiä ei ole tai se ei ole enää voimassa. Kirjoita osoitteeseen hola@casaxtruth.eu, niin poistamme tietosi."))}</p>`,
      404
    );
  }
  const doneTitle = tx(lang, "Baja hecha", "You are unsubscribed", "Abmeldung erledigt", "Tilaus peruttu");
  const doneBody = `<p>${esc(tx(lang, "No te volveremos a escribir. Gracias por haber probado Casa × Truth.", "We will not write to you again. Thanks for trying Casa × Truth.", "Wir schreiben Ihnen nicht mehr. Danke, dass Sie Casa × Truth ausprobiert haben.", "Emme kirjoita sinulle enää. Kiitos, että kokeilit Casa × Truthia."))}</p>`;
  if (req.method === "POST") {
    await env.DB.prepare(`UPDATE contact_optin SET unsubscribed_at = ? WHERE unsub_token = ? AND unsubscribed_at IS NULL`).bind(Math.floor(Date.now() / 1000), token).run();
    return page(doneTitle, doneBody);
  }
  if (row.unsubscribed_at) return page(doneTitle, doneBody);
  return page(
    tx(lang, "¿Darte de baja?", "Unsubscribe?", "Abmelden?", "Perutaanko tilaus?"),
    `<p>${esc(tx(lang, "Dejaremos de escribirte para pedirte opinión o contarte novedades.", "We will stop writing to you for feedback or updates.", "Wir schreiben Ihnen dann nicht mehr wegen Feedback oder Neuigkeiten.", "Emme enää kirjoita sinulle palautteesta tai uutisista."))}</p><form method="post"><button type="submit" style="background:#1446A0;color:#fff;border:0;padding:12px 18px;font-size:15px;font-weight:700;cursor:pointer">${esc(tx(lang, "Sí, darme de baja", "Yes, unsubscribe me", "Ja, abmelden", "Kyllä, peru tilaus"))}</button></form>`
  );
}
