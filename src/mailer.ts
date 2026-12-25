// Envio a Kyrylo con el binding MAILER (Cloudflare send_email): solo puede escribir a owner@example.com
// y desde una direccion de casaxtruth.eu. Se arma el MIME a mano para poder adjuntar una imagen.
import { EmailMessage } from "cloudflare:email";
import type { Env } from "./types";

const FROM = "claude@casaxtruth.eu";
const TO = "owner@example.com";
const FORMS_NAME = "Casa × Truth (formularios)";

export const SIMPLE_EMAIL_RE = /^[^\s@,;<>"'()\\]{1,64}@[^\s@,;<>"'()\\]{1,190}\.[a-z]{2,24}$/i;

function bytesToB64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
const textB64 = (s: string) => bytesToB64(new TextEncoder().encode(s));
const wrap76 = (s: string) => s.replace(/.{1,76}/g, (m) => m + "\r\n").trimEnd();

/** Palabras codificadas (RFC 2047) de como maximo 30 bytes, para no pasar de 75 caracteres cada una. */
function encodeWords(s: string): string {
  const clean = s.replace(/[\r\n]+/g, " ");
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = "";
  let curBytes = 0;
  for (const ch of clean) {
    const n = enc.encode(ch).length;
    if (curBytes + n > 30) {
      parts.push(cur);
      cur = "";
      curBytes = 0;
    }
    cur += ch;
    curBytes += n;
  }
  if (cur) parts.push(cur);
  return parts.map((p) => `=?UTF-8?B?${textB64(p)}?=`).join("\r\n ");
}

export type MailAttachment = { mime: "image/jpeg" | "image/png"; bytes: Uint8Array };

export async function sendToKyrylo(
  env: Env,
  opts: { subject: string; text: string; replyTo?: string; attachment?: MailAttachment }
): Promise<boolean> {
  if (!env.MAILER) return false;
  const replyTo = opts.replyTo && SIMPLE_EMAIL_RE.test(opts.replyTo) && !/[\r\n]/.test(opts.replyTo) ? opts.replyTo : "";
  const headers = [
    `From: ${encodeWords(FORMS_NAME)} <${FROM}>`,
    `To: ${TO}`,
    `Subject: ${encodeWords(opts.subject)}`,
    `Message-ID: <${crypto.randomUUID()}@casaxtruth.eu>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0"
  ];
  if (replyTo) headers.push(`Reply-To: ${replyTo}`);
  const textPart = (ct: string) => `${ct}\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(textB64(opts.text))}\r\n`;
  let raw: string;
  if (opts.attachment) {
    const boundary = `cxt_${crypto.randomUUID().replace(/-/g, "")}`;
    const ext = opts.attachment.mime === "image/png" ? "png" : "jpg";
    headers.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);
    raw =
      headers.join("\r\n") +
      "\r\n\r\n" +
      `--${boundary}\r\n` +
      textPart("Content-Type: text/plain; charset=UTF-8") +
      `--${boundary}\r\n` +
      `Content-Type: ${opts.attachment.mime}; name="captura.${ext}"\r\n` +
      "Content-Transfer-Encoding: base64\r\n" +
      `Content-Disposition: attachment; filename="captura.${ext}"\r\n\r\n` +
      wrap76(bytesToB64(opts.attachment.bytes)) +
      "\r\n" +
      `--${boundary}--\r\n`;
  } else {
    headers.push("Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64");
    raw = headers.join("\r\n") + "\r\n\r\n" + wrap76(textB64(opts.text)) + "\r\n";
  }
  try {
    await env.MAILER.send(new EmailMessage(FROM, TO, raw));
    return true;
  } catch (e) {
    console.error("mailer_send", String((e as Error).message).slice(0, 300));
    return false;
  }
}
