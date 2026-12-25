// Aviso por correo de Claude a Kyrylo desde claude@casaxtruth.eu (Cloudflare Email Routing, gratis).
// El binding MAILER solo puede escribir a owner@example.com (fijado en wrangler.jsonc).
import { EmailMessage } from "cloudflare:email";
import type { Env } from "./types";
import { constantTimeEqual } from "./auth";

const FROM = "claude@casaxtruth.eu";
const TO = "owner@example.com";
const NAME = "Claude (Casa x Truth)";

const b64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const encWord = (s: string) => `=?UTF-8?B?${b64(s)}?=`;
const wrap76 = (s: string) => s.replace(/.{1,76}/g, (m) => m + "\r\n").trimEnd();

export async function handleNotify(req: Request, env: Env): Promise<Response> {
  const provided = req.headers.get("X-Admin-Key") || "";
  if (!env.ADMIN_KEY || !(await constantTimeEqual(provided, env.ADMIN_KEY))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!env.MAILER) return Response.json({ error: "mailer_not_configured" }, { status: 500 });
  const body = (await req.json().catch(() => null)) as { subject?: string; text?: string; inReplyTo?: string } | null;
  const subject = (body?.subject || "").trim();
  const text = (body?.text || "").trim();
  if (!subject || !text || subject.length > 200 || text.length > 20000) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  try {
    const messageId = await sendToKyrylo(env, subject, text, body?.inReplyTo);
    return Response.json({ ok: true, messageId });
  } catch (e) {
    return Response.json({ error: "send_failed", detail: String((e as Error).message).slice(0, 300) }, { status: 502 });
  }
}

/** Correo de Claude a Kyrylo (solo puede ir a su dirección). Lanza si falla. Devuelve el Message-ID. */
export async function sendToKyrylo(env: Env, subject: string, text: string, inReplyTo?: string): Promise<string> {
  if (!env.MAILER) throw new Error("mailer_not_configured");
  const messageId = `<${crypto.randomUUID()}@casaxtruth.eu>`;
  const headers = [
    `From: ${encWord(NAME)} <${FROM}>`,
    `To: ${TO}`,
    `Subject: ${encWord(subject)}`,
    `Message-ID: ${messageId}`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
  ];
  if (inReplyTo && /^<[^<>\s]+>$/.test(inReplyTo)) {
    headers.push(`In-Reply-To: ${inReplyTo}`, `References: ${inReplyTo}`);
  }
  const raw = headers.join("\r\n") + "\r\n\r\n" + wrap76(b64(text)) + "\r\n";
  await env.MAILER.send(new EmailMessage(FROM, TO, raw));
  return messageId;
}
