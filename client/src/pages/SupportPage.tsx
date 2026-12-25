import React, { useRef, useState } from "react";
import { Heart } from "lucide-react";
import { tx, type Lang } from "../i18n";
import { DONATE_URL, track } from "../components/Support";
import { useTurnstile } from "../components/useTurnstile";
import { SUPPORTERS } from "../supporters";
import { legalHref } from "../../../src/legal-paths";

const EMAIL_RE = /^[^\s@,;<>"']{1,64}@[^\s@,;<>"']{1,190}\.[a-z]{2,24}$/i;

const serif: React.CSSProperties = { fontFamily: "'Newsreader', Georgia, serif", fontWeight: 500 };

export const SupportPage: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [name, setName] = useState("");
  const [publishName, setPublishName] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const sendingRef = useRef(false);
  const { getToken, reset, needsCheck } = useTurnstile(lang, widgetRef);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    const cleanEmail = email.trim().toLowerCase();
    if (publishName && !name.trim()) {
      setStatus("error");
      setErr(tx(lang, "Escribe tu nombre si quieres aparecer en la lista.", "Please write your name if you want to be listed.", "Bitte geben Sie Ihren Namen an, wenn Sie in der Liste erscheinen möchten.", "Kirjoita nimesi, jos haluat näkyä listalla."));
      return;
    }
    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      setStatus("error");
      setErr(tx(lang, "Revisa la dirección de email o déjala vacía.", "Please check the email address or leave it empty.", "Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.", "Tarkista sähköpostiosoite tai jätä kenttä tyhjäksi."));
      return;
    }
    sendingRef.current = true;
    setStatus("sending");
    setErr(null);
    const token = await getToken();
    if (!token) {
      setStatus("error");
      setErr(tx(lang, "No hemos podido comprobar que no eres un robot. Recarga la página y vuelve a probar.", "We could not confirm you are not a robot. Reload the page and try again.", "Wir konnten nicht bestätigen, dass Sie kein Roboter sind. Laden Sie die Seite neu und versuchen Sie es erneut.", "Emme voineet varmistaa, ettet ole robotti. Lataa sivu uudelleen ja yritä uudelleen."));
      sendingRef.current = false;
      reset();
      return;
    }
    try {
      const r = await fetch("/api/supporter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), publish_name: publishName, email: cleanEmail, message: message.trim(), token, lang })
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && d.ok) {
        setStatus("sent");
        sendingRef.current = false;
        return;
      }
      setStatus("error");
      setErr(
        d.error === "rate_limited" || d.error === "daily_full"
          ? tx(lang, "Hoy no puedo recibir más mensajes. Vuelve mañana, gracias.", "I cannot receive more messages today. Please come back tomorrow, thank you.", "Heute kann ich keine weiteren Nachrichten empfangen. Bitte kommen Sie morgen wieder, danke.", "En voi vastaanottaa lisää viestejä tänään. Palaa huomenna, kiitos.")
          : tx(lang, "No se ha podido enviar. Inténtalo de nuevo en un minuto.", "It could not be sent. Please try again in a minute.", "Der Versand ist fehlgeschlagen. Bitte versuchen Sie es in einer Minute erneut.", "Lähetys epäonnistui. Yritä uudelleen hetken kuluttua.")
      );
    } catch {
      setStatus("error");
      setErr(tx(lang, "No se ha podido enviar. Inténtalo de nuevo en un minuto.", "It could not be sent. Please try again in a minute.", "Der Versand ist fehlgeschlagen. Bitte versuchen Sie es in einer Minute erneut.", "Lähetys epäonnistui. Yritä uudelleen hetken kuluttua."));
    }
    sendingRef.current = false;
    reset();
  };

  return (
    <main className="wrap" style={{ maxWidth: 720, padding: "48px 24px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "0 0 22px" }}>
        <img
          src="/img/kyrylo-retrato.webp"
          alt={tx(lang, "Retrato de Kyrylo, el creador de Casa × Truth", "Portrait of Kyrylo, the creator of Casa × Truth", "Porträt von Kyrylo, dem Gründer von Casa × Truth", "Kyrylon muotokuva, Casa × Truthin tekijä")}
          width={84}
          height={84}
          loading="eager"
          style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover", objectPosition: "50% 22%", border: "2px solid #C7D6EA" }}
        />
        <div style={{ lineHeight: 1.35 }}>
          <div style={{ fontWeight: 600, color: "#0B1220" }}>Kyrylo</div>
          <div style={{ color: "#475569", fontSize: "0.95rem" }}>
            {tx(lang, "Creador de Casa × Truth", "Creator of Casa × Truth", "Gründer von Casa × Truth", "Casa × Truthin tekijä")}
          </div>
          <a href="https://www.linkedin.com/in/kyrylo-dubilyer" target="_blank" rel="noopener noreferrer me" style={{ fontSize: "0.95rem", color: "#1446A0", fontWeight: 600 }}>
            LinkedIn →
          </a>
        </div>
      </div>

      <h1 style={{ ...serif, fontSize: "2.4rem", margin: "0 0 20px", lineHeight: 1.15 }}>
        {tx(lang, "Un proyecto de una sola persona", "A one-person project", "Ein Ein-Personen-Projekt", "Yhden ihmisen projekti")}
      </h1>

      <div style={{ fontSize: "1.08rem", lineHeight: 1.65, color: "#1E293B", display: "grid", gap: 14 }}>
        <p style={{ margin: 0 }}>
          {tx(
            lang,
            "Empecé este proyecto porque la última vez que me mudé nos dimos cuenta de que por la noche no había quien durmiera. Me había asegurado de todo lo que podía del piso, pero eso se me pasó. No quiero que nadie tenga que pasar por lo mismo.",
            "I started this project because the last time I moved house we realised that at night nobody could sleep. I had checked everything about the flat that I could, but I missed that. I do not want anyone to go through the same thing.",
            "Ich habe dieses Projekt begonnen, weil wir beim letzten Umzug merkten, dass nachts niemand schlafen konnte. Ich hatte alles an der Wohnung geprüft, was ich prüfen konnte, aber das habe ich übersehen. Ich möchte nicht, dass jemand dasselbe erlebt.",
            "Aloitin tämän projektin, koska viimeisimmässä muutossa huomasimme, ettei yöllä kukaan voinut nukkua. Olin tarkistanut asunnosta kaiken minkä voin, mutta tämä jäi huomaamatta. En halua kenenkään joutuvan kokemaan samaa."
          )}
        </p>
        <p style={{ margin: 0 }}>
          {tx(
            lang,
            "Soy una persona sola y he hecho todo el desarrollo yo. Preferiría dejarlo abierto y gratis para que el servicio sea lo más sencillo de usar posible.",
            "I am one person and I have done all of the development myself. I would rather keep it open and free so that the service is as simple to use as possible.",
            "Ich bin allein und habe die gesamte Entwicklung selbst gemacht. Am liebsten halte ich den Dienst offen und kostenlos, damit er so einfach wie möglich zu nutzen ist.",
            "Olen yksin ja olen tehnyt koko kehityksen itse. Haluaisin pitää palvelun avoimena ja ilmaisena, jotta sitä olisi mahdollisimman helppo käyttää."
          )}
        </p>
        <p style={{ margin: 0, fontWeight: 600 }}>
          {tx(lang, "Para ello necesito vuestra ayuda.", "For that, I need your help.", "Dafür brauche ich eure Hilfe.", "Siihen tarvitsen teidän apuanne.")}
        </p>
        <p style={{ margin: 0 }}>
          {tx(
            lang,
            "Una aportación voluntaria, por pequeña que sea, ayuda a pagar los servidores y a seguir añadiendo datos oficiales.",
            "A voluntary contribution, however small, helps pay for the servers and keep adding official data.",
            "Ein freiwilliger Beitrag, wie klein auch immer, hilft, die Server zu bezahlen und weitere amtliche Daten hinzuzufügen.",
            "Vapaaehtoinen tuki, olipa se kuinka pieni tahansa, auttaa maksamaan palvelimet ja lisäämään uusia virallisia tietoja."
          )}
        </p>
      </div>

      <p style={{ margin: "24px 0 0" }}>
        <a
          className="btn btn-cobalt"
          href={DONATE_URL}
          target="_blank"
          rel="nofollow noopener noreferrer"
          onClick={() => track("donate_click", lang, "apoyo_page")}
          style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
        >
          <Heart size={16} aria-hidden="true" />
          {tx(lang, "Apoyar con PayPal", "Support with PayPal", "Mit PayPal unterstützen", "Tue PayPalilla")}
        </a>
      </p>
      <p style={{ margin: "10px 0 0", fontSize: "0.82rem", color: "#64748B", lineHeight: 1.45 }}>
        {tx(
          lang,
          "Aportación voluntaria a un proyecto personal (no es una ONG, no da derecho a deducción fiscal ni incluye funciones de pago).",
          "Voluntary contribution to a personal project (not a charity, not tax deductible and does not unlock paid features).",
          "Freiwilliger Beitrag für ein privates Projekt (keine gemeinnützige Organisation, nicht steuerlich absetzbar, keine bezahlten Zusatzfunktionen).",
          "Vapaaehtoinen tuki henkilökohtaiselle projektille (ei yleishyödyllinen yhdistys, ei verovähennyskelpoinen eikä sisällä maksullisia ominaisuuksia)."
        )}
      </p>

      <section style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid #E2E8F0" }}>
        <h2 style={{ ...serif, fontSize: "1.6rem", margin: "0 0 10px" }}>
          {tx(lang, "Quienes ya han ayudado", "Those who have already helped", "Wer bereits geholfen hat", "He, jotka ovat jo auttaneet")}
        </h2>
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", gap: "8px 22px", fontSize: "1.1rem" }}>
          {SUPPORTERS.map((s) => (
            <li key={s.name} style={{ ...serif, fontSize: "1.25rem" }}>{s.name}</li>
          ))}
        </ul>
        <p style={{ margin: "10px 0 0", color: "#475569" }}>{tx(lang, "Gracias de verdad.", "Thank you, truly.", "Vielen herzlichen Dank.", "Kiitos todella paljon.")}</p>
      </section>

      <section style={{ marginTop: 48, paddingTop: 24, borderTop: "1px solid #E2E8F0" }}>
        <h2 style={{ ...serif, fontSize: "1.6rem", margin: "0 0 10px" }}>
          {tx(lang, "Si has aportado, cuéntame si quieres aparecer", "If you contributed, tell me if you want to appear", "Wenn Sie beigetragen haben, sagen Sie mir, ob Sie genannt werden möchten", "Jos olet tukenut, kerro haluatko näkyä listalla")}
        </h2>
        <p style={{ margin: "0 0 18px", color: "#475569" }}>
          {tx(
            lang,
            "Si enviaste una aportación por PayPal, aquí puedes indicarme si quieres que publique tu nombre en la lista.",
            "If you sent a contribution through PayPal, here you can opt in to have your name listed.",
            "Wenn Sie über PayPal beigetragen haben, können Sie hier zustimmen, dass Ihr Name in der Liste erscheint.",
            "Jos lähetit tuen PayPalin kautta, voit tässä antaa luvan nimesi julkaisemiseen listalla."
          )}
        </p>

        {status === "sent" ? (
          <div role="status" style={{ padding: 18, background: "#F0F9F4", border: "1px solid #86EFAC" }}>
            <strong>{tx(lang, "Recibido, gracias.", "Received, thank you.", "Erhalten, danke.", "Vastaanotettu, kiitos.")}</strong>{" "}
            {tx(
              lang,
              "Lo leeré yo mismo y te pondré en la lista tal y como me has dicho.",
              "I will read it myself and add you to the list just as you asked.",
              "Ich lese es selbst und nehme Sie so in die Liste auf, wie Sie es wünschen.",
              "Luen sen itse ja lisään sinut listalle toiveesi mukaan."
            )}
          </div>
        ) : (
          <form onSubmit={submit} noValidate style={{ display: "grid", gap: 6, maxWidth: 520 }}>
            <label className="fld-label" htmlFor="sup-name">
              {tx(lang, "Tu nombre (opcional salvo si quieres aparecer)", "Your name (optional unless listing publicly)", "Ihr Name (optional, außer bei Veröffentlichung)", "Nimesi (valinnainen, paitsi jos haluat näkyä)")}
            </label>
            <input id="sup-name" className="inp" type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required={publishName} />
            <label style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0 10px" }}>
              <input type="checkbox" checked={publishName} onChange={(e) => setPublishName(e.target.checked)} />
              {tx(lang, "Quiero que mi nombre aparezca en la lista pública de apoyos", "I want my name to appear on the public supporters list", "Ich möchte, dass mein Name in der öffentlichen Unterstützerliste erscheint", "Haluan, että nimeni näkyy julkisella tukijalistalla")}
            </label>

            <label className="fld-label" htmlFor="sup-email">
              {tx(lang, "Tu email (opcional)", "Your email (optional)", "Ihre E-Mail (optional)", "Sähköpostisi (valinnainen)")}
            </label>
            <input id="sup-email" className="inp" type="email" inputMode="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tx(lang, "tu@email.com", "you@email.com", "sie@email.de", "sina@email.fi")} />
            <p style={{ margin: "0 0 10px", fontSize: "0.85rem", color: "#64748B" }}>
              {tx(lang, "Solo para darte las gracias o responderte. No se publica.", "Only to thank you or reply to you. It is never published.", "Nur um Ihnen zu danken oder zu antworten. Wird nie veröffentlicht.", "Vain kiittämiseen tai vastaamiseen. Sitä ei julkaista.")}
            </p>

            <label className="fld-label" htmlFor="sup-msg">
              {tx(lang, "¿Algo que quieras decirme? (opcional)", "Anything you would like to tell me? (optional)", "Möchten Sie mir etwas sagen? (optional)", "Haluatko kertoa jotain? (valinnainen)")}
            </label>
            <textarea
              id="sup-msg"
              className="inp form-textarea"
              rows={4}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={tx(lang, "Una función que te gustaría, un fallo que has visto, cualquier comentario...", "A feature you would like, a problem you spotted, any comment...", "Eine Funktion, die Sie sich wünschen, ein Fehler, den Sie bemerkt haben, jeder Kommentar ...", "Toiminto jonka haluaisit, virhe jonka huomasit, mikä tahansa kommentti...")}
            />

            <button type="submit" className="btn btn-cobalt" disabled={status === "sending"} style={{ marginTop: 10, justifySelf: "start" }}>
              {status === "sending" ? tx(lang, "Enviando...", "Sending...", "Wird gesendet ...", "Lähetetään...") : tx(lang, "Enviar", "Send", "Senden", "Lähetä")}
            </button>
            {needsCheck && status === "sending" && (
              <p className="email-report-hint">{tx(lang, "Marca la casilla de verificación de abajo y se enviará solo.", "Tick the verification box below and it will send on its own.", "Setzen Sie unten das Häkchen zur Prüfung, dann wird automatisch gesendet.", "Rastita alla oleva vahvistusruutu, niin viesti lähtee itsestään.")}</p>
            )}
            <div ref={widgetRef} className="email-report-captcha" />
            {err && <p className="email-report-error" role="alert">{err}</p>}
            <p className="email-report-note">
              {tx(lang, "Responsable: Kyrylo Dubilyer. Finalidad: agradecer tu mensaje y, solo si marcas la casilla, publicar tu nombre. Derechos e info en ", "Controller: Kyrylo Dubilyer. Purpose: acknowledge your message and, only if ticked, publish your name. Rights and info in ", "Verantwortlicher: Kyrylo Dubilyer. Zweck: Dank für Ihre Nachricht und Veröffentlichung Ihres Namens nur mit Häkchen. Rechte unter ", "Rekisterinpitäjä: Kyrylo Dubilyer. Tarkoitus: viestin käsittely ja nimen julkaisu vain rastitettuna. Oikeudet: ")}
              <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>.
            </p>
          </form>
        )}
      </section>
    </main>
  );
};
