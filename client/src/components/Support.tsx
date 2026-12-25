import React, { useEffect, useRef, useState } from "react";
import { Heart, Mail, X } from "lucide-react";
import { tx, type Lang } from "../i18n";
import type { PropertyPayload } from "../types";
import { consentText } from "../../../src/consent";
import { legalHref } from "../../../src/legal-paths";
import { useTurnstile } from "./useTurnstile";

export const DONATE_URL = "https://www.paypal.com/biz/profile/kyrylTorrelavega";
/** Los botones "Donar" de la web llevan a esta página; solo la página lleva a PayPal. */
export const supportPath = (lang: Lang) => `/${lang}/${{ es: "apoyar", en: "support", de: "unterstuetzen", fi: "tuki" }[lang]}`;
const PROMPT_EVENT = "cxt-donate-prompt";
const seenSearches = new Set<string>();
let donatePrompted = false;

export function track(event_type: string, lang: Lang, rc?: string) {
  fetch("/api/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event_type, lang, rc })
  }).catch(() => {});
}

/** Apunta una vivienda consultada en memoria. A la tercera distinta en la sesión pide el popup de apoyo. */
export function registerSearch(rc: string) {
  if (donatePrompted || seenSearches.has(rc)) return;
  seenSearches.add(rc);
  if (seenSearches.size >= 3) {
    donatePrompted = true;
    // Pequeña espera para que primero vea su resultado.
    window.setTimeout(() => window.dispatchEvent(new Event(PROMPT_EVENT)), 4000);
  }
}

const supportText = (lang: Lang) => tx(lang, "Apoyar", "Support", "Unterstützen", "Tue");

export const SupportNavLink: React.FC<{ lang: Lang }> = ({ lang }) => (
  <a
    className="nav-support"
    href={supportPath(lang)}
    aria-label={tx(lang, "Apoyar el proyecto con una aportación voluntaria", "Support the project with a voluntary contribution", "Das Projekt freiwillig unterstützen", "Tue projektia vapaaehtoisesti")}
    onClick={() => track("donate_click", lang, "nav")}
  >
    <Heart size={15} aria-hidden="true" />
    <span>{supportText(lang)}</span>
  </a>
);

export const SupportCard: React.FC<{ lang: Lang }> = ({ lang }) => (
  <aside className="card support-card" aria-label={tx(lang, "Apoya el proyecto", "Support the project", "Projekt unterstützen", "Tue projektia")}>
    <div>
      <h2 className="support-title">{tx(lang, "¿Te ha servido esta ficha?", "Was this report useful?", "War dieser Bericht hilfreich?", "Oliko raportista apua?")}</h2>
      <p className="support-body">
        {tx(
          lang,
          "Casa × Truth es gratis, sin anuncios y lo mantiene una sola persona. Una aportación voluntaria ayuda a pagar los servidores y a seguir añadiendo datos.",
          "Casa × Truth is free, has no ads and is run by one person. A voluntary contribution helps pay for the servers and keep adding data.",
          "Casa × Truth ist kostenlos, werbefrei und wird von einer einzigen Person betrieben. Ein freiwilliger Beitrag hilft, die Server zu bezahlen und weitere Daten hinzuzufügen.",
          "Casa × Truth on ilmainen, mainokseton ja yhden ihmisen ylläpitämä. Vapaaehtoinen tuki auttaa maksamaan palvelimet ja lisäämään uusia tietoja."
        )}
      </p>
    </div>
    <a className="btn btn-outline btn-sm support-btn" href={supportPath(lang)} onClick={() => track("donate_click", lang, "ficha")}>
      <Heart size={16} aria-hidden="true" />
      <span>{tx(lang, "Apoyar el proyecto", "Support", "Unterstützen", "Tue projektia")}</span>
    </a>
  </aside>
);

export const DonatePrompt: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onPrompt = () => {
      setOpen(true);
      track("donate_prompt", lang);
    };
    window.addEventListener(PROMPT_EVENT, onPrompt);
    return () => window.removeEventListener(PROMPT_EVENT, onPrompt);
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div className="donate-backdrop" onClick={() => setOpen(false)}>
      <div className="donate-modal" role="dialog" aria-modal="true" aria-labelledby="donate-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="donate-close" aria-label={tx(lang, "Cerrar", "Close", "Schließen", "Sulje")} onClick={() => setOpen(false)}>
          <X size={18} aria-hidden="true" />
        </button>
        <Heart size={28} className="donate-heart" aria-hidden="true" />
        <h2 id="donate-title">
          {tx(lang, "¿Me ayudas con el mantenimiento?", "Could you help keep this running?", "Helfen Sie beim Betrieb?", "Autatko pitämään palvelun käynnissä?")}
        </h2>
        <p>
          {tx(
            lang,
            "Ya llevas tres viviendas consultadas. Casa × Truth es gratis y sin anuncios, y lo mantengo yo solo. Si te está siendo útil, una pequeña aportación voluntaria ayuda a pagar los servidores.",
            "You have checked three homes already. Casa × Truth is free, ad free and I run it on my own. If it is useful to you, a small voluntary contribution helps pay for the servers.",
            "Sie haben bereits drei Immobilien geprüft. Casa × Truth ist kostenlos und werbefrei, und ich betreibe es allein. Wenn es Ihnen nützt, hilft ein kleiner freiwilliger Beitrag, die Server zu bezahlen.",
            "Olet jo tarkistanut kolme asuntoa. Casa × Truth on ilmainen ja mainokseton, ja ylläpidän sitä yksin. Jos siitä on sinulle hyötyä, pieni vapaaehtoinen tuki auttaa maksamaan palvelimet."
          )}
        </p>
        <div className="donate-actions">
          <a
            className="btn btn-cobalt"
            href={supportPath(lang)}
            onClick={() => {
              track("donate_click", lang, "popup");
              setOpen(false);
            }}
          >
            {tx(lang, "Quiero ayudar", "I want to help", "Ich möchte helfen", "Haluan auttaa")}
          </a>
          <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
            {tx(lang, "Ahora no", "Not now", "Jetzt nicht", "Ei nyt")}
          </button>
        </div>
      </div>
    </div>
  );
};

export const TYPO_DOMAINS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.es": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "yahoo.con": "yahoo.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "icloud.con": "icloud.com",
  "telefonica.es": "telefonica.net"
};

export const EmailReportButton: React.FC<{ lang: Lang; open: boolean; onToggle: () => void }> = ({ lang, open, onToggle }) => (
  <button type="button" className="btn btn-outline btn-sm email-report-btn" aria-expanded={open} onClick={onToggle}>
    <Mail size={15} aria-hidden="true" />
    <span>{tx(lang, "Recibir por email", "Email me this", "Per E-Mail erhalten", "Lähetä sähköpostiin")}</span>
  </button>
);

export const EmailReportForm: React.FC<{ lang: Lang; prop: PropertyPayload; params: Record<string, string>; onClose: () => void; getPdf?: () => Promise<{ base64: string; filename: string } | null> }> = ({ lang, prop, params, onClose, getPdf }) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [contact, setContact] = useState(false);
  const [withPdf, setWithPdf] = useState(false);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const sendingRef = useRef(false);
  const { getToken, reset, needsCheck, loadError } = useTurnstile(lang, widgetRef, prop.rc);

  useEffect(() => {
    inputRef.current?.focus();
    track("email_report_open", lang, prop.rc);
  }, [lang, prop.rc]);

  useEffect(() => {
    if (loadError) setMsg(tx(lang, "No se ha podido cargar la verificación. Recarga la página.", "Verification could not load. Please reload the page.", "Die Prüfung konnte nicht geladen werden. Bitte laden Sie die Seite neu.", "Vahvistusta ei voitu ladata. Lataa sivu uudelleen."));
  }, [loadError, lang]);

  const domain = email.trim().toLowerCase().split("@")[1] || "";
  const typoFix = TYPO_DOMAINS[domain];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,24}$/i.test(clean)) {
      setStatus("error");
      setMsg(tx(lang, "Revisa la dirección de email.", "Please check the email address.", "Bitte prüfen Sie die E-Mail-Adresse.", "Tarkista sähköpostiosoite."));
      return;
    }
    // Evita un segundo envio (doble Enter) mientras se espera al captcha o al servidor.
    if (sendingRef.current) return;
    sendingRef.current = true;
    setStatus("sending");
    setMsg(null);
    // El PDF se construye mientras se espera al captcha; si falla o pesa mas de 5 MB, el correo sale sin el.
    const pdfPromise = getPdf ? getPdf().catch(() => null) : Promise.resolve(null);
    const [token, pdfRaw] = await Promise.all([getToken(), pdfPromise]);
    const pdf = pdfRaw && (pdfRaw.base64.length * 3) / 4 <= 5_000_000 ? pdfRaw : null;
    if (!token) {
      setStatus("error");
      setMsg(tx(lang, "No hemos podido comprobar que no eres un robot. Recarga la página y vuelve a probar.", "We could not confirm you are not a robot. Reload the page and try again.", "Wir konnten nicht bestätigen, dass Sie kein Roboter sind. Laden Sie die Seite neu und versuchen Sie es erneut.", "Emme voineet varmistaa, ettet ole robotti. Lataa sivu uudelleen ja yritä uudelleen."));
      sendingRef.current = false;
      reset();
      return;
    }
    try {
      const r = await fetch("/api/email-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...params, rc: prop.rc.startsWith("COORD_") ? "" : prop.rc, lat: params.lat || String(prop.lat), lon: params.lon || String(prop.lon), email: clean, token, lang, contact, ...(pdf ? { pdf } : {}) })
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && d.ok) {
        setWithPdf(!!pdf);
        setStatus("sent");
        return;
      }
      setStatus("error");
      const err = d.error || "";
      setMsg(
        err === "daily_full"
          ? tx(lang, "Hoy ya hemos enviado todos los informes que podemos. Vuelve mañana o descarga el PDF.", "We have sent all the reports we can today. Come back tomorrow or download the PDF.", "Für heute sind alle Berichte verschickt. Kommen Sie morgen wieder oder laden Sie das PDF herunter.", "Tämän päivän raportit on jo lähetetty. Palaa huomenna tai lataa PDF.")
          : err === "rate_limited"
          ? tx(lang, "Has llegado al límite de envíos de hoy. Vuelve mañana.", "You have reached today's sending limit. Come back tomorrow.", "Sie haben das heutige Versandlimit erreicht. Kommen Sie morgen wieder.", "Päivän lähetysraja on täynnä. Palaa huomenna.")
          : err === "captcha"
          ? tx(lang, "No hemos podido comprobar que no eres un robot. Recarga la página y vuelve a probar.", "We could not confirm you are not a robot. Reload the page and try again.", "Wir konnten nicht bestätigen, dass Sie kein Roboter sind. Laden Sie die Seite neu und versuchen Sie es erneut.", "Emme voineet varmistaa, ettet ole robotti. Lataa sivu uudelleen ja yritä uudelleen.")
          : err === "bad_email"
          ? tx(lang, "Revisa la dirección de email.", "Please check the email address.", "Bitte prüfen Sie die E-Mail-Adresse.", "Tarkista sähköpostiosoite.")
          : tx(lang, "No se ha podido enviar. Inténtalo de nuevo en un minuto.", "It could not be sent. Please try again in a minute.", "Der Versand ist fehlgeschlagen. Bitte versuchen Sie es in einer Minute erneut.", "Lähetys epäonnistui. Yritä uudelleen hetken kuluttua.")
      );
    } catch {
      setStatus("error");
      setMsg(tx(lang, "No se ha podido enviar. Inténtalo de nuevo en un minuto.", "It could not be sent. Please try again in a minute.", "Der Versand ist fehlgeschlagen. Bitte versuchen Sie es in einer Minute erneut.", "Lähetys epäonnistui. Yritä uudelleen hetken kuluttua."))
    }
    // Un token de Turnstile solo vale una vez.
    sendingRef.current = false;
    reset();
  };

  if (status === "sent") {
    return (
      <div className="email-report-box is-sent" role="status">
        <strong>{tx(lang, "Enviado.", "Sent.", "Gesendet.", "Lähetetty.")}</strong>{" "}
        {withPdf && tx(lang, "Con el dossier en PDF adjunto.", "With the PDF dossier attached.", "Mit dem PDF-Dossier im Anhang.", "PDF-dosier liitteenä.")}{" "}
        {tx(
          lang,
          `Lo tienes en ${email.trim()} en un minuto. Si no aparece, mira en spam o promociones.`,
          `It will reach ${email.trim()} within a minute. If you do not see it, check spam or promotions.`,
          `Die E-Mail kommt in einer Minute bei ${email.trim()} an. Falls nicht, sehen Sie im Spam-Ordner nach.`,
          `Viesti saapuu osoitteeseen ${email.trim()} minuutin kuluessa. Jos et näe sitä, katso roskapostikansio.`
        )}{" "}
        <button type="button" className="link-btn" onClick={onClose}>{tx(lang, "Cerrar", "Close", "Schließen", "Sulje")}</button>
      </div>
    );
  }

  return (
    <form className="email-report-box" onSubmit={submit} noValidate>
      <label className="fld-label" htmlFor="email-report-input">
        {tx(lang, "Te mandamos el resumen de esta vivienda y el enlace a la ficha", "We will send you this home's summary and a link to the report", "Wir senden Ihnen die Zusammenfassung und den Link zum Bericht", "Lähetämme sinulle asunnon yhteenvedon ja linkin raporttiin")}
      </label>
      <div className="email-report-row">
        <input
          ref={inputRef}
          id="email-report-input"
          className="inp"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={tx(lang, "tu@email.com", "you@email.com", "sie@email.de", "sina@email.fi")}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          maxLength={254}
          required
        />
        <button type="submit" className="btn btn-cobalt btn-sm" disabled={status === "sending"}>
          {status === "sending" ? tx(lang, "Enviando...", "Sending...", "Wird gesendet ...", "Lähetetään...") : tx(lang, "Enviar", "Send", "Senden", "Lähetä")}
        </button>
      </div>
      {typoFix && (
        <p className="email-report-hint">
          {tx(lang, "¿Querías decir", "Did you mean", "Meinten Sie", "Tarkoititko")}{" "}
          <button type="button" className="link-btn" onClick={() => setEmail(email.trim().split("@")[0] + "@" + typoFix)}>
            {email.trim().split("@")[0]}@{typoFix}
          </button>
          ?
        </p>
      )}
      <label className="email-report-optin">
        <input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} />
        <span>{consentText(lang)}</span>
      </label>
      {needsCheck && status === "sending" && (
        <p className="email-report-hint">{tx(lang, "Marca la casilla de verificación de abajo y se enviará solo.", "Tick the verification box below and it will send on its own.", "Setzen Sie unten das Häkchen zur Prüfung, dann wird automatisch gesendet.", "Rastita alla oleva vahvistusruutu, niin viesti lähtee itsestään.")}</p>
      )}
      <div ref={widgetRef} className="email-report-captcha" />
      {msg && <p className="email-report-error" role="alert">{msg}</p>}
      <p className="email-report-note">
        {contact
          ? tx(
              lang,
              "Responsable: Kyrylo Dubilyer. Guardaremos tu email solo para esto, con baja en cada correo. Derechos e info en ",
              "Controller: Kyrylo Dubilyer. We keep your email only for this, with an unsubscribe link in every email. Rights and info in ",
              "Verantwortlicher: Kyrylo Dubilyer. Wir speichern Ihre E-Mail nur dafür, mit Abmeldelink in jeder E-Mail. Rechte unter ",
              "Rekisterinpitäjä: Kyrylo Dubilyer. Säilytämme sähköpostisi vain tätä varten, peruutuslinkki joka viestissä. Oikeudet: "
            )
          : tx(
              lang,
              "Responsable: Kyrylo Dubilyer. Si no marcas la casilla, solo enviamos este correo y no guardamos tu dirección. Derechos e info en ",
              "Controller: Kyrylo Dubilyer. If unticked, we only send this one email and do not store your address. Rights and info in ",
              "Verantwortlicher: Kyrylo Dubilyer. Ohne Häkchen senden wir nur diese E-Mail und speichern Ihre Adresse nicht. Rechte unter ",
              "Rekisterinpitäjä: Kyrylo Dubilyer. Ilman rastia lähetämme vain tämän viestin emmekä tallenna osoitettasi. Oikeudet: "
            )}
        <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>.
      </p>
    </form>
  );
};
