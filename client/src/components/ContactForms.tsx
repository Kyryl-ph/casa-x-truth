import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { tx, type Lang } from "../i18n";
import { TYPO_DOMAINS, track } from "./Support";
import { useTurnstile } from "./useTurnstile";
import { newsletterConsentText } from "../../../src/consent";
import { legalHref } from "../../../src/legal-paths";

const OPEN_CONTACT = "cxt-open-contact";
const OPEN_BUG = "cxt-open-bug";
const OPEN_NEWS = "cxt-open-newsletter";
const seenNewsSearches = new Set<string>();
let newsPrompted = false;
const EMAIL_RE = /^[^\s@,;<>"']{1,64}@[^\s@,;<>"']{1,190}\.[a-z]{2,24}$/i;
const MAX_SHOT_BYTES = 1_500_000;

export type BugContext = { address?: string; rc?: string; query?: string };

export function openContact() {
  window.dispatchEvent(new Event(OPEN_CONTACT));
}
export function openBugReport(ctx: BugContext = {}) {
  window.dispatchEvent(new CustomEvent<BugContext>(OPEN_BUG, { detail: ctx }));
}

const closeLabel = (lang: Lang) => tx(lang, "Cerrar", "Close", "Schließen", "Sulje");
const emailError = (lang: Lang) => tx(lang, "Revisa la dirección de email.", "Please check the email address.", "Bitte prüfen Sie die E-Mail-Adresse.", "Tarkista sähköpostiosoite.");
const robotError = (lang: Lang) =>
  tx(lang, "No hemos podido comprobar que no eres un robot. Recarga la página y vuelve a probar.", "We could not confirm you are not a robot. Reload the page and try again.", "Wir konnten nicht bestätigen, dass Sie kein Roboter sind. Laden Sie die Seite neu und versuchen Sie es erneut.", "Emme voineet varmistaa, ettet ole robotti. Lataa sivu uudelleen ja yritä uudelleen.");
const sendError = (lang: Lang) =>
  tx(lang, "No se ha podido enviar. Inténtalo de nuevo en un minuto.", "It could not be sent. Please try again in a minute.", "Der Versand ist fehlgeschlagen. Bitte versuchen Sie es in einer Minute erneut.", "Lähetys epäonnistui. Yritä uudelleen hetken kuluttua.");
const loadFailError = (lang: Lang) =>
  tx(lang, "No se ha podido cargar la verificación. Recarga la página.", "Verification could not load. Please reload the page.", "Die Prüfung konnte nicht geladen werden. Bitte laden Sie die Seite neu.", "Vahvistusta ei voitu ladata. Lataa sivu uudelleen.");

function serverError(lang: Lang, code: string): string {
  switch (code) {
    case "daily_full":
      return tx(lang, "Hoy hemos recibido ya todos los mensajes que podemos atender. Vuelve mañana.", "We have received all the messages we can handle today. Come back tomorrow.", "Für heute haben wir alle Nachrichten erhalten, die wir bearbeiten können. Kommen Sie morgen wieder.", "Olemme saaneet tänään kaikki viestit, jotka ehdimme käsitellä. Palaa huomenna.");
    case "rate_limited":
      return tx(lang, "Has llegado al límite de envíos de hoy. Vuelve mañana.", "You have reached today's sending limit. Come back tomorrow.", "Sie haben das heutige Versandlimit erreicht. Kommen Sie morgen wieder.", "Päivän lähetysraja on täynnä. Palaa huomenna.");
    case "captcha":
      return robotError(lang);
    case "bad_input":
      return tx(lang, "Revisa los datos: el email, el mensaje o la imagen no son válidos.", "Please check the details: the email, message or image is not valid.", "Bitte prüfen Sie die Angaben: E-Mail, Nachricht oder Bild sind ungültig.", "Tarkista tiedot: sähköposti, viesti tai kuva ei kelpaa.");
    default:
      return sendError(lang);
  }
}

const ModalShell: React.FC<{ lang: Lang; titleId: string; title: string; onClose: () => void; children: React.ReactNode }> = ({ lang, titleId, title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="donate-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="donate-modal form-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button type="button" className="donate-close" aria-label={closeLabel(lang)} onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
};

const TypoHint: React.FC<{ lang: Lang; email: string; onFix: (v: string) => void }> = ({ lang, email, onFix }) => {
  const fix = TYPO_DOMAINS[email.trim().toLowerCase().split("@")[1] || ""];
  if (!fix) return null;
  const local = email.trim().split("@")[0];
  return (
    <p className="email-report-hint">
      {tx(lang, "¿Querías decir", "Did you mean", "Meinten Sie", "Tarkoititko")}{" "}
      <button type="button" className="link-btn" onClick={() => onFix(`${local}@${fix}`)}>
        {local}@{fix}
      </button>
      ?
    </p>
  );
};

const CaptchaHint: React.FC<{ lang: Lang; show: boolean }> = ({ lang, show }) =>
  show ? (
    <p className="email-report-hint">{tx(lang, "Marca la casilla de verificación de abajo y se enviará solo.", "Tick the verification box below and it will send on its own.", "Setzen Sie unten das Häkchen zur Prüfung, dann wird automatisch gesendet.", "Rastita alla oleva vahvistusruutu, niin viesti lähtee itsestään.")}</p>
  ) : null;

// ---------------------------------------------------------------- Contactar

const ContactForm: React.FC<{ lang: Lang; onClose: () => void }> = ({ lang, onClose }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const firstRef = useRef<HTMLInputElement | null>(null);
  const sendingRef = useRef(false);
  const { getToken, reset, needsCheck, loadError } = useTurnstile(lang, widgetRef);

  useEffect(() => {
    firstRef.current?.focus();
  }, []);
  useEffect(() => {
    if (loadError) setMsg(loadFailError(lang));
  }, [loadError, lang]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      setStatus("error");
      setMsg(emailError(lang));
      return;
    }
    if (message.trim().length < 10) {
      setStatus("error");
      setMsg(tx(lang, "Escribe un mensaje de al menos 10 caracteres.", "Please write a message of at least 10 characters.", "Bitte schreiben Sie eine Nachricht mit mindestens 10 Zeichen.", "Kirjoita viesti, jossa on vähintään 10 merkkiä."));
      return;
    }
    if (sendingRef.current) return;
    sendingRef.current = true;
    setStatus("sending");
    setMsg(null);
    const token = await getToken();
    if (!token) {
      setStatus("error");
      setMsg(robotError(lang));
      sendingRef.current = false;
      reset();
      return;
    }
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: clean, message: message.trim(), token, lang, page: window.location.href })
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && d.ok) {
        setStatus("sent");
        sendingRef.current = false;
        return;
      }
      setStatus("error");
      setMsg(serverError(lang, d.error || ""));
    } catch {
      setStatus("error");
      setMsg(sendError(lang));
    }
    sendingRef.current = false;
    reset();
  };

  if (status === "sent") {
    return (
      <div role="status">
        <p>
          <strong>{tx(lang, "Mensaje enviado.", "Message sent.", "Nachricht gesendet.", "Viesti lähetetty.")}</strong>{" "}
          {tx(lang, `Te responderemos a ${email.trim()}.`, `We will reply to ${email.trim()}.`, `Wir antworten an ${email.trim()}.`, `Vastaamme osoitteeseen ${email.trim()}.`)}
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>{closeLabel(lang)}</button>
      </div>
    );
  }

  return (
    <form className="form-modal-form" onSubmit={submit} noValidate>
      <label className="fld-label" htmlFor="contact-name">{tx(lang, "Nombre (opcional)", "Name (optional)", "Name (optional)", "Nimi (valinnainen)")}</label>
      <input ref={firstRef} id="contact-name" className="inp" type="text" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
      <label className="fld-label" htmlFor="contact-email">{tx(lang, "Tu email", "Your email", "Ihre E-Mail", "Sähköpostisi")}</label>
      <input
        id="contact-email"
        className="inp"
        type="email"
        inputMode="email"
        autoComplete="email"
        maxLength={254}
        placeholder={tx(lang, "tu@email.com", "you@email.com", "sie@email.de", "sina@email.fi")}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (status === "error") setStatus("idle");
        }}
        required
      />
      <TypoHint lang={lang} email={email} onFix={setEmail} />
      <label className="fld-label" htmlFor="contact-message">{tx(lang, "Mensaje", "Message", "Nachricht", "Viesti")}</label>
      <textarea id="contact-message" className="inp form-textarea" rows={5} minLength={10} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} required />
      <button type="submit" className="btn btn-cobalt form-modal-send" disabled={status === "sending"}>
        {status === "sending" ? tx(lang, "Enviando...", "Sending...", "Wird gesendet ...", "Lähetetään...") : tx(lang, "Enviar", "Send", "Senden", "Lähetä")}
      </button>
      <CaptchaHint lang={lang} show={needsCheck && status === "sending"} />
      <div ref={widgetRef} className="email-report-captcha" />
      {msg && <p className="email-report-error" role="alert">{msg}</p>}
      <p className="email-report-note">
        {tx(lang, "Responsable: Kyrylo Dubilyer. Finalidad: responder tu consulta. Derechos e info en ", "Controller: Kyrylo Dubilyer. Purpose: reply to your enquiry. Rights and info in ", "Verantwortlicher: Kyrylo Dubilyer. Zweck: Beantwortung Ihrer Anfrage. Rechte und Infos unter ", "Rekisterinpitäjä: Kyrylo Dubilyer. Tarkoitus: viestiin vastaaminen. Oikeudet ja lisätiedot: ")}
        <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>.
      </p>
    </form>
  );
};

// ---------------------------------------------------------------- Reportar un fallo

type Shot = { dataUrl: string; base64: string };

/** Pasa la imagen a JPEG en el navegador: lado largo 1600 px como maximo, calidad 0,8. */
async function compressImage(file: File): Promise<Shot | "unreadable" | "toobig"> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("img"));
      i.src = url;
    });
    const w0 = img.naturalWidth;
    const h0 = img.naturalHeight;
    if (!w0 || !h0) return "unreadable";
    const scale = Math.min(1, 1600 / Math.max(w0, h0));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w0 * scale));
    canvas.height = Math.max(1, Math.round(h0 * scale));
    const c = canvas.getContext("2d");
    if (!c) return "unreadable";
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
    const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
    if (!base64 || (base64.length * 3) / 4 > MAX_SHOT_BYTES) return "toobig";
    return { dataUrl, base64 };
  } catch {
    return "unreadable";
  } finally {
    URL.revokeObjectURL(url);
  }
}

const BugForm: React.FC<{ lang: Lang; ctx: BugContext; onClose: () => void }> = ({ lang, ctx, onClose }) => {
  const params = new URLSearchParams(window.location.search);
  const q = (ctx.query ?? params.get("q") ?? "").trim();
  const rc = (ctx.rc ?? params.get("rc") ?? "").trim();
  const lat = params.get("lat") || "";
  const lon = params.get("lon") || "";
  const address = (ctx.address || "").trim();
  const search = q || (lat && lon ? `${lat}, ${lon}` : "");
  const shown = address || search;

  const [message, setMessage] = useState("");
  const [shot, setShot] = useState<Shot | null>(null);
  const [shotMsg, setShotMsg] = useState<string | null>(null);
  const [notify, setNotify] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const firstRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const sendingRef = useRef(false);
  const { getToken, reset, needsCheck, loadError } = useTurnstile(lang, widgetRef);

  useEffect(() => {
    firstRef.current?.focus();
  }, []);
  useEffect(() => {
    if (loadError) setMsg(loadFailError(lang));
  }, [loadError, lang]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    setShotMsg(null);
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 40_000_000) {
      setShotMsg(tx(lang, "Usa una imagen PNG, JPG o WebP.", "Please use a PNG, JPG or WebP image.", "Bitte verwenden Sie ein PNG-, JPG- oder WebP-Bild.", "Käytä PNG-, JPG- tai WebP-kuvaa."));
      return;
    }
    const r = await compressImage(f);
    if (r === "unreadable") setShotMsg(tx(lang, "No se ha podido leer la imagen.", "The image could not be read.", "Das Bild konnte nicht gelesen werden.", "Kuvaa ei voitu lukea."));
    else if (r === "toobig") setShotMsg(tx(lang, "La imagen pesa demasiado. Prueba con una captura más pequeña.", "The image is too large. Try a smaller screenshot.", "Das Bild ist zu groß. Versuchen Sie einen kleineren Screenshot.", "Kuva on liian suuri. Kokeile pienempää kuvakaappausta."));
    else setShot(r);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (message.trim().length < 10) {
      setStatus("error");
      setMsg(tx(lang, "Cuéntanos qué pasa en al menos 10 caracteres.", "Please tell us what is wrong in at least 10 characters.", "Bitte beschreiben Sie das Problem in mindestens 10 Zeichen.", "Kerro, mikä on pielessä, vähintään 10 merkillä."));
      return;
    }
    if (notify && !EMAIL_RE.test(clean)) {
      setStatus("error");
      setMsg(emailError(lang));
      return;
    }
    if (sendingRef.current) return;
    sendingRef.current = true;
    setStatus("sending");
    setMsg(null);
    const token = await getToken();
    if (!token) {
      setStatus("error");
      setMsg(robotError(lang));
      sendingRef.current = false;
      reset();
      return;
    }
    try {
      const r = await fetch("/api/bug-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: message.trim(),
          url: window.location.href,
          query: search,
          address,
          rc,
          lang,
          ...(notify ? { email: clean } : {}),
          notify,
          ...(shot ? { screenshot: { mime: "image/jpeg", base64: shot.base64 } } : {}),
          token,
          ua: navigator.userAgent,
          viewport: `${window.innerWidth}x${window.innerHeight}`
        })
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && d.ok) {
        setStatus("sent");
        sendingRef.current = false;
        return;
      }
      setStatus("error");
      setMsg(serverError(lang, d.error || ""));
    } catch {
      setStatus("error");
      setMsg(sendError(lang));
    }
    sendingRef.current = false;
    reset();
  };

  if (status === "sent") {
    return (
      <div role="status">
        <p>
          <strong>{tx(lang, "Gracias, lo hemos recibido.", "Thank you, we have received it.", "Danke, wir haben es erhalten.", "Kiitos, olemme saaneet sen.")}</strong>{" "}
          {notify
            ? tx(lang, `Te avisaremos en ${email.trim()} cuando esté resuelto.`, `We will email ${email.trim()} when it is resolved.`, `Wir benachrichtigen Sie unter ${email.trim()}, sobald es behoben ist.`, `Ilmoitamme osoitteeseen ${email.trim()}, kun asia on ratkaistu.`)
            : tx(lang, "Lo revisaremos lo antes posible.", "We will look into it as soon as possible.", "Wir prüfen es so schnell wie möglich.", "Tutkimme asian mahdollisimman pian.")}
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>{closeLabel(lang)}</button>
      </div>
    );
  }

  return (
    <form className="form-modal-form" onSubmit={submit} noValidate>
      <label className="fld-label" htmlFor="bug-message">{tx(lang, "¿Qué está mal?", "What is wrong?", "Was ist falsch?", "Mikä on pielessä?")}</label>
      <textarea
        ref={firstRef}
        id="bug-message"
        className="inp form-textarea"
        rows={5}
        minLength={10}
        maxLength={3000}
        placeholder={tx(lang, "El sol de diciembre no cuadra con lo que veo en la calle", "The December sun does not match what I see on the street", "Die Dezembersonne passt nicht zu dem, was ich auf der Straße sehe", "Joulukuun aurinko ei vastaa sitä, mitä näen kadulla")}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
      />
      <p className="form-context">
        {shown
          ? tx(lang, `Se enviará también: la página y la búsqueda ${shown}`, `We will also send: the page and the search ${shown}`, `Mitgesendet werden außerdem: die Seite und die Suche ${shown}`, `Mukana lähetetään myös: sivu ja haku ${shown}`)
          : tx(lang, "Se enviará también: la página en la que estás", "We will also send: the page you are on", "Mitgesendet wird außerdem: die Seite, auf der Sie sind", "Mukana lähetetään myös: sivu, jolla olet")}
      </p>
      <div className="fld-label">{tx(lang, "Captura de pantalla (opcional)", "Screenshot (optional)", "Screenshot (optional)", "Kuvakaappaus (valinnainen)")}</div>
      {shot ? (
        <div className="form-shot">
          <img src={shot.dataUrl} alt={tx(lang, "Vista previa de la captura", "Screenshot preview", "Vorschau des Screenshots", "Kuvakaappauksen esikatselu")} />
          <button type="button" className="link-btn" onClick={() => setShot(null)}>{tx(lang, "Quitar", "Remove", "Entfernen", "Poista")}</button>
        </div>
      ) : (
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="form-file" onChange={onFile} aria-label={tx(lang, "Adjuntar captura de pantalla", "Attach a screenshot", "Screenshot anhängen", "Liitä kuvakaappaus")} />
      )}
      {shotMsg && <p className="email-report-error" role="alert">{shotMsg}</p>}
      <label className="email-report-optin">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
        <span>{tx(lang, "Avisarme por email cuando esté resuelto", "Email me when it is resolved", "Per E-Mail benachrichtigen, wenn es behoben ist", "Ilmoita minulle sähköpostilla, kun asia on ratkaistu")}</span>
      </label>
      {notify && (
        <>
          <label className="fld-label" htmlFor="bug-email">{tx(lang, "Tu email", "Your email", "Ihre E-Mail", "Sähköpostisi")}</label>
          <input
            id="bug-email"
            className="inp"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            placeholder={tx(lang, "tu@email.com", "you@email.com", "sie@email.de", "sina@email.fi")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TypoHint lang={lang} email={email} onFix={setEmail} />
        </>
      )}
      <button type="submit" className="btn btn-cobalt form-modal-send" disabled={status === "sending"}>
        {status === "sending" ? tx(lang, "Enviando...", "Sending...", "Wird gesendet ...", "Lähetetään...") : tx(lang, "Enviar", "Send", "Senden", "Lähetä")}
      </button>
      <CaptchaHint lang={lang} show={needsCheck && status === "sending"} />
      <div ref={widgetRef} className="email-report-captcha" />
      {msg && <p className="email-report-error" role="alert">{msg}</p>}
      <p className="email-report-note">
        {notify
          ? tx(lang, "Responsable: Kyrylo Dubilyer. Usamos tu email solo para avisarte cuando se resuelva y lo borramos después. Derechos e info en ", "Controller: Kyrylo Dubilyer. We use your email only to tell you once fixed and delete it afterwards. Rights and info in ", "Verantwortlicher: Kyrylo Dubilyer. Wir nutzen Ihre E-Mail nur für diese Nachricht und löschen sie danach. Rechte und Infos unter ", "Rekisterinpitäjä: Kyrylo Dubilyer. Käytämme sähköpostia vain ilmoitukseen ja poistamme sen sen jälkeen. Oikeudet ja tiedot: ")
          : tx(lang, "No hace falta email. Responsable: Kyrylo Dubilyer. Finalidad: corregir el fallo. Info en ", "No email needed. Controller: Kyrylo Dubilyer. Purpose: fix the bug. Info in ", "Keine E-Mail nötig. Verantwortlicher: Kyrylo Dubilyer. Zweck: Fehlerbehebung. Infos unter ", "Sähköpostia ei tarvita. Rekisterinpitäjä: Kyrylo Dubilyer. Tarkoitus: virheen korjaus. Lisätiedot: ")}
        <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>.
      </p>
    </form>
  );
};

// ---------------------------------------------------------------- Novedades

/** Apunta una vivienda consultada en memoria. A la décima distinta en la sesión abre el popup de novedades. */
export function registerNewsletterSearch(rc: string) {
  if (newsPrompted || seenNewsSearches.has(rc)) return;
  seenNewsSearches.add(rc);
  if (seenNewsSearches.size >= 10) {
    newsPrompted = true;
    window.setTimeout(() => window.dispatchEvent(new Event(OPEN_NEWS)), 5000);
  }
}

const newsTitle = (lang: Lang) =>
  tx(lang, "¿Te gustaría enterarte de novedades de la web y recibir otras notificaciones?", "Would you like to hear about news on the site and get other notifications?", "Möchten Sie über Neuigkeiten auf der Website informiert werden und weitere Benachrichtigungen erhalten?", "Haluatko kuulla sivuston uutisista ja saada muita ilmoituksia?");

const NewsletterForm: React.FC<{ lang: Lang; source: "home" | "popup"; onDone?: () => void }> = ({ lang, source, onDone }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const sendingRef = useRef(false);
  const { getToken, reset, needsCheck, loadError } = useTurnstile(lang, widgetRef, source);

  useEffect(() => {
    if (loadError) setMsg(loadFailError(lang));
  }, [loadError, lang]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      setStatus("error");
      setMsg(emailError(lang));
      return;
    }
    if (!consent) {
      setStatus("error");
      setMsg(tx(lang, "Marca la casilla para apuntarte.", "Tick the box to sign up.", "Setzen Sie das Häkchen, um sich anzumelden.", "Merkitse ruutu liittyäksesi."));
      return;
    }
    if (sendingRef.current) return;
    sendingRef.current = true;
    setStatus("sending");
    setMsg(null);
    const token = await getToken();
    if (!token) {
      setStatus("error");
      setMsg(robotError(lang));
      sendingRef.current = false;
      reset();
      return;
    }
    try {
      const r = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: clean, consent: true, lang, source, token })
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && d.ok) {
        newsPrompted = true;
        setStatus("sent");
        sendingRef.current = false;
        return;
      }
      setStatus("error");
      setMsg(serverError(lang, d.error || ""));
    } catch {
      setStatus("error");
      setMsg(sendError(lang));
    }
    sendingRef.current = false;
    reset();
  };

  if (status === "sent") {
    return (
      <div role="status">
        <p>
          <strong>{tx(lang, "Listo, gracias.", "Done, thank you.", "Fertig, danke.", "Valmis, kiitos.")}</strong>{" "}
          {tx(lang, "Te escribiremos solo cuando haya algo que merezca la pena.", "We will only write when there is something worth it.", "Wir schreiben nur, wenn es etwas Lohnendes gibt.", "Kirjoitamme vain, kun on jotain arvokasta kerrottavaa.")}
        </p>
        {onDone && <button type="button" className="btn btn-outline btn-sm" onClick={onDone}>{closeLabel(lang)}</button>}
      </div>
    );
  }

  return (
    <form className="form-modal-form news-form" onSubmit={submit} noValidate>
      <div className="news-fields">
        <div>
          <label className="fld-label" htmlFor={`news-name-${source}`}>{tx(lang, "Nombre", "Name", "Name", "Nimi")}</label>
          <input id={`news-name-${source}`} className="inp" type="text" autoComplete="given-name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="fld-label" htmlFor={`news-email-${source}`}>{tx(lang, "Email", "Email", "E-Mail", "Sähköposti")}</label>
          <input
            id={`news-email-${source}`}
            className="inp"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            placeholder={tx(lang, "tu@email.com", "you@email.com", "sie@email.de", "sina@email.fi")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      </div>
      <TypoHint lang={lang} email={email} onFix={setEmail} />
      <label className="email-report-optin">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{newsletterConsentText(lang)}</span>
      </label>
      <button type="submit" className="btn btn-cobalt form-modal-send" disabled={status === "sending"}>
        {status === "sending" ? tx(lang, "Enviando...", "Sending...", "Wird gesendet ...", "Lähetetään...") : tx(lang, "Apuntarme", "Sign me up", "Anmelden", "Liity")}
      </button>
      <CaptchaHint lang={lang} show={needsCheck && status === "sending"} />
      <div ref={widgetRef} className="email-report-captcha" />
      {msg && <p className="email-report-error" role="alert">{msg}</p>}
      <p className="email-report-note">
        {tx(lang, "Responsable: Kyrylo Dubilyer. Finalidad: enviarte novedades de la web. Baja en cada correo. Derechos e info en ", "Controller: Kyrylo Dubilyer. Purpose: send site updates. Unsubscribe in every email. Rights and info in ", "Verantwortlicher: Kyrylo Dubilyer. Zweck: Website-Neuigkeiten senden. Abmeldung in jeder E-Mail. Rechte unter ", "Rekisterinpitäjä: Kyrylo Dubilyer. Tarkoitus: sivuston uutisten lähetys. Peruutus joka viestissä. Oikeudet: ")}
        <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>.
      </p>
    </form>
  );
};

/** Bloque al final de la portada. */
export const NewsletterSection: React.FC<{ lang: Lang }> = ({ lang }) => (
  <section className="news-section">
    <div className="wrap news-wrap">
      <h2 className="news-title">{newsTitle(lang)}</h2>
      <NewsletterForm lang={lang} source="home" />
    </div>
  </section>
);

// ---------------------------------------------------------------- Ventanas (se montan una vez en App)

export const FormModals: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [contactOpen, setContactOpen] = useState(false);
  const [bugCtx, setBugCtx] = useState<BugContext | null>(null);
  const [newsOpen, setNewsOpen] = useState(false);

  useEffect(() => {
    const onContact = () => {
      setContactOpen(true);
      track("contact_open", lang);
    };
    const onBug = (e: Event) => {
      const ctx = (e as CustomEvent<BugContext>).detail || {};
      setBugCtx(ctx);
      track("bug_report_open", lang, ctx.rc);
    };
    const onNews = () => {
      setNewsOpen(true);
      track("newsletter_popup_open", lang);
    };
    window.addEventListener(OPEN_CONTACT, onContact);
    window.addEventListener(OPEN_BUG, onBug);
    window.addEventListener(OPEN_NEWS, onNews);
    return () => {
      window.removeEventListener(OPEN_CONTACT, onContact);
      window.removeEventListener(OPEN_BUG, onBug);
      window.removeEventListener(OPEN_NEWS, onNews);
    };
  }, [lang]);

  const closeContact = React.useCallback(() => setContactOpen(false), []);
  const closeBug = React.useCallback(() => setBugCtx(null), []);
  const closeNews = React.useCallback(() => setNewsOpen(false), []);

  return (
    <>
      {contactOpen && (
        <ModalShell lang={lang} titleId="contact-title" title={tx(lang, "Contactar", "Contact", "Kontakt", "Ota yhteyttä")} onClose={closeContact}>
          <ContactForm lang={lang} onClose={closeContact} />
        </ModalShell>
      )}
      {newsOpen && (
        <ModalShell lang={lang} titleId="news-title" title={newsTitle(lang)} onClose={closeNews}>
          <NewsletterForm lang={lang} source="popup" onDone={closeNews} />
        </ModalShell>
      )}
      {bugCtx && (
        <ModalShell lang={lang} titleId="bug-title" title={tx(lang, "Reportar un fallo", "Report a problem", "Fehler melden", "Ilmoita virheestä")} onClose={closeBug}>
          <BugForm lang={lang} ctx={bugCtx} onClose={closeBug} />
        </ModalShell>
      )}
    </>
  );
};

/** Enlace discreto para abrir el formulario de fallo desde una ficha o un error de busqueda. */
export const BugReportLink: React.FC<{ lang: Lang; ctx?: BugContext; withQuestion?: boolean }> = ({ lang, ctx, withQuestion = true }) => (
  <p className="bug-link">
    {withQuestion && <span>{tx(lang, "¿Algo está mal o no funciona?", "Is something wrong or not working?", "Stimmt etwas nicht oder funktioniert etwas nicht?", "Onko jokin pielessä tai ei toimi?")} </span>}
    <button type="button" className="link-btn" onClick={() => openBugReport(ctx)}>
      {tx(lang, "Reportar un fallo", "Report a problem", "Fehler melden", "Ilmoita virheestä")}
    </button>
  </p>
);
