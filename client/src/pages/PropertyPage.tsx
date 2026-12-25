import { guideUrl } from "../../../src/guide-slugs";
import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { PropertyPayload, TrialSession } from "../types";
import { tx, routePath, LOCALES, PSEO_SLUGS } from "../i18n";
import type { Lang } from "../i18n";
import { CompassSvg } from "../components/CompassSvg";
import { SearchBox } from "../components/SearchBox";
import { DaylightAnnualChart, FloodElevationDiagram, NoiseSpectrumMeter, SolarYieldChart, SubsoilAndAirGauges, WaterNoiseComparisonChart } from "../components/VisualTelemetry";
import { NumberTicker } from "../components/DesignPrimitives";
import { cleanProvinceName, fmtDec, titleCaseAddress, formatAlertSummaryItem, getAlertHelp, humanizeClimateZone, humanizeFloodPeriod, humanizeTempNormals } from "../humanize";
import { loadLocalSaved, saveLocalItem, saveLocalProperty, toSavedItem } from "../savedStore";
import type { SavedItem } from "../savedStore";
import { BugReportLink } from "../components/ContactForms";
import { CoordsHelpLink } from "../components/CoordsHelp";
import { BackButton } from "../components/BackButton";
import { MapPin, Share2 } from "lucide-react";
import { EmailReportForm, SupportCard, registerSearch } from "../components/Support";
import { registerNewsletterSearch } from "../components/ContactForms";
import { useTurnstile } from "../components/useTurnstile";
import { legalHref } from "../../../src/legal-paths";

interface AddressSuggestion {
  id: string;
  type: string;
  label: string;
  muni: string;
  province: string;
  postalCode: string;
  distM?: number;
}

const Sun3DViewer = lazy(() => import("../components/Sun3DViewer").then((m) => ({ default: m.Sun3DViewer })));
const FloodNoiseMap = lazy(() => import("../components/FloodNoiseMap").then((m) => ({ default: m.FloodNoiseMap })));

interface PropertyPageProps {
  lang: Lang;
  searchParams: URLSearchParams;
  isJuntaMode?: boolean;
  isAnonCardMode?: boolean;
  session: TrialSession | null;
  onSessionUpdate: (s: TrialSession) => void;
  onNavigate: (path: string) => void;
}

const RiskIcon: React.FC<{ kind: string }> = ({ kind }) => {
  const common = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (kind === "flood") return <svg {...common}><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z" /><path d="M9 15a3 3 0 0 0 3 3" /></svg>;
  if (kind === "noise") return <svg {...common}><path d="M4 10v4h3l4 4V6L7 10H4z" /><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></svg>;
  if (kind === "radon") return <svg {...common}><path d="M3 8h18" /><path d="M3 13h18" /><path d="M3 18h18" /><path d="M8 8v5M15 13v5" /></svg>;
  if (kind === "seismicity") return <svg {...common}><path d="M2 12h4l2-5 3 10 3-8 2 3h6" /></svg>;
  return <svg {...common}><path d="M5 19c0-8 6-14 15-14-1 9-6 15-14 15" /><path d="M5 19l7-7" /></svg>;
};

// Regla 1900 a hoy: el edificio frente a la media urbana española
function isValidSpainCoord(latStr: string, lonStr: string): boolean {
  if (!latStr.trim() || !lonStr.trim()) return false;
  const a = Number(latStr);
  const b = Number(lonStr);
  return Number.isFinite(a) && Number.isFinite(b) && a > 27 && a < 44.5 && b > -18.5 && b < 4.7 && !(a === 0 && b === 0);
}

const RECENT_PROPS_KEY = "cxt_recent_props_v1";

function loadRecentSessionProps(): SavedItem[] {
  try {
    const raw = sessionStorage.getItem(RECENT_PROPS_KEY);
    return raw ? (JSON.parse(raw) as SavedItem[]) : [];
  } catch {
    return [];
  }
}

function recordRecentSessionProp(p: PropertyPayload): SavedItem | null {
  if (!p.rc || !Number.isFinite(p.lat) || !Number.isFinite(p.lon) || (p.lat === 0 && p.lon === 0)) return null;
  const prev = loadRecentSessionProps();
  const other = prev.find((x) => x.rc !== p.rc) || null;
  const item = toSavedItem(p);
  const next = [item, ...prev.filter((x) => x.rc !== item.rc)].slice(0, 3);
  try {
    sessionStorage.setItem(RECENT_PROPS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return other;
}

const YearRuler: React.FC<{ year: number; avg: number; lang: Lang }> = ({ year, avg, lang }) => {
  const now = new Date().getFullYear();
  const min = Math.min(1900, Math.floor(year / 10) * 10);
  const x = (y: number) => 6 + ((Math.max(min, Math.min(now, y)) - min) / (now - min)) * 188;
  const diff = year - avg;
  return (
    <div className="year-ruler">
      <svg viewBox="0 0 200 34" width="100%" height="34" role="img" aria-label={tx(lang, `Construido en ${year}; media ${avg}`, `Built in ${year}; average ${avg}`, `Gebaut ${year}; Durchschnitt ${avg}`, `Rakennettu ${year}; keskiarvo ${avg}`)}>
        <line x1="6" y1="16" x2="194" y2="16" stroke="#CBD5E1" strokeWidth="2" />
        <line x1={x(avg)} y1="9" x2={x(avg)} y2="23" stroke="#94A3B8" strokeWidth="2" />
        <circle cx={x(year)} cy="16" r="5" fill="#1446A0" />
        <text x="6" y="32" fontSize="8.5" fill="#475569">{min}</text>
        <text x="194" y="32" fontSize="8.5" fill="#475569" textAnchor="end">{tx(lang, "hoy", "today", "heute", "tänään")}</text>
        <text x={x(avg)} y="7" fontSize="8.5" fill="#475569" textAnchor="middle">{tx(lang, "media", "avg", "Ø", "keski")} {avg}</text>
      </svg>
      <div className="metric-sub">
        {diff === 0
          ? tx(lang, "Del mismo año que la media urbana", "Same year as the urban average", "Gleiches Baujahr wie der Stadtdurchschnitt", "Sama vuosi kuin kaupunkien keskiarvo")
          : diff > 0
            ? tx(lang, `${diff} años más reciente que la media urbana`, `${diff} years newer than the urban average`, `${diff} Jahre neuer als der Stadtdurchschnitt`, `${diff} vuotta uudempi kuin kaupunkien keskiarvo`)
            : tx(lang, `${-diff} años más antiguo que la media urbana`, `${-diff} years older than the urban average`, `${-diff} Jahre älter als der Stadtdurchschnitt`, `${-diff} vuotta vanhempi kuin kaupunkien keskiarvo`)}
      </div>
    </div>
  );
};

/** Comparador de hasta 5 viviendas (reactivado el 18/12/2026). */
const SHOW_COMPARATOR = true;

interface JuntaFormProps {
  lang: Lang;
  prop: PropertyPayload;
  defaultEmail: string;
}

const JuntaForm: React.FC<JuntaFormProps> = ({ lang, prop, defaultEmail }) => {
  const [jName, setJName] = useState("");
  const [jEmail, setJEmail] = useState(defaultEmail);
  const [jRole, setJRole] = useState("owner");
  const [jUnits, setJUnits] = useState(prop.building.dwellings ? String(prop.building.dwellings) : "");
  const [jDate, setJDate] = useState("");
  const [jTopic, setJTopic] = useState("solar");
  const [jBusy, setJBusy] = useState(false);
  const [jError, setJError] = useState<string | null>(null);
  const [jShareUrl, setJShareUrl] = useState<string | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const { getToken, reset, needsCheck } = useTurnstile(lang, widgetRef, prop.rc);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (jBusy) return;
        setJBusy(true);
        setJError(null);
        const token = await getToken();
        if (!token) {
          setJError(tx(lang, "No hemos podido comprobar que no eres un robot. Recarga e inténtalo de nuevo.", "Verification failed. Please reload and try again.", "Prüfung fehlgeschlagen. Bitte Seite neu laden.", "Vahvistus epäonnistui. Lataa sivu uudelleen."));
          setJBusy(false);
          reset();
          return;
        }
        try {
          const r = await fetch("/api/junta", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: jName.trim(),
              email: jEmail.trim(),
              role: jRole,
              units: jUnits,
              meeting_date: jDate,
              topic: jTopic,
              rc: prop.rc,
              address: prop.address,
              lat: prop.lat,
              lon: prop.lon,
              lang,
              token
            })
          });
          const d = (await r.json()) as { ok?: boolean; shareUrl?: string; error?: string };
          if (!r.ok || !d.ok || !d.shareUrl) throw new Error(d.error || "Error");
          setJShareUrl(d.shareUrl);
        } catch (err) {
          setJError(err instanceof Error ? err.message : "Error");
          reset();
        } finally {
          setJBusy(false);
        }
      }}
    >
      <div className="field-row">
        <div>
          <label className="fld-label" htmlFor="prop-junta-name">{tx(lang, "Tu nombre (opcional)", "Your name (optional)", "Ihr Name (optional)", "Nimesi (valinnainen)")}</label>
          <input className="inp" id="prop-junta-name" type="text" maxLength={120} value={jName} onChange={(e) => setJName(e.target.value)} placeholder="Carlos Navarro" />
        </div>
        <div>
          <label className="fld-label" htmlFor="prop-junta-email">{tx(lang, "Tu correo (opcional)", "Your email (optional)", "Ihre E-Mail (optional)", "Sähköpostisi (valinnainen)")}</label>
          <input className="inp" id="prop-junta-email" type="email" maxLength={254} value={jEmail} onChange={(e) => setJEmail(e.target.value)} placeholder="nombre@correo.es" />
        </div>
      </div>
      <label className="fld-label">{tx(lang, "Tu papel en el edificio", "Your role", "Ihre Rolle im Gebäude", "Roolisi rakennuksessa")}</label>
      <div className="radio-group">
        {[
          { val: "owner", es: "Vecino o comprador", en: "Owner / buyer", de: "Eigentümer oder Käufer", fi: "Asukas tai ostaja" },
          { val: "president", es: "Presidente", en: "President", de: "Vorsitzender", fi: "Puheenjohtaja" },
          { val: "manager", es: "Administrador de fincas", en: "Building manager", de: "Hausverwaltung", fi: "Isännöitsijä" }
        ].map((opt) => (
          <label key={opt.val} className="radio-item">
            <input type="radio" name="prop-junta-role" value={opt.val} checked={jRole === opt.val} onChange={(e) => setJRole(e.target.value)} />
            <span>{tx(lang, opt.es, opt.en, opt.de, opt.fi)}</span>
          </label>
        ))}
      </div>
      <div className="field-row">
        <div>
          <label className="fld-label" htmlFor="prop-junta-units">{tx(lang, "Viviendas", "Units", "Wohnungen", "Asunnot")}</label>
          <input className="inp" id="prop-junta-units" type="number" min="2" value={jUnits} onChange={(e) => setJUnits(e.target.value)} />
        </div>
        <div>
          <label className="fld-label" htmlFor="prop-junta-date">{tx(lang, "Fecha junta (opcional)", "Meeting date (optional)", "Datum der Versammlung (optional)", "Kokouksen päivä (valinnainen)")}</label>
          <input className="inp" id="prop-junta-date" type="date" value={jDate} onChange={(e) => setJDate(e.target.value)} />
        </div>
      </div>
      <div style={{ marginBottom: 14 }}>
        <label className="fld-label" htmlFor="prop-junta-topic">{tx(lang, "Qué queréis decidir", "Topic", "Worüber soll entschieden werden?", "Mistä halutaan päättää")}</label>
        <select className="inp" id="prop-junta-topic" value={jTopic} onChange={(e) => setJTopic(e.target.value)}>
          <option value="solar">{tx(lang, "Placas solares en cubierta", "Rooftop solar panels", "Solaranlage auf dem Dach", "Aurinkopaneelit katolle")}</option>
          <option value="windows">{tx(lang, "Cambio de ventanas o fachada", "Windows or facade insulation", "Austausch der Fenster oder Fassade", "Ikkunoiden tai julkisivun uusiminen")}</option>
          <option value="flood">{tx(lang, "Protección de garaje frente a lluvias", "Garage flood barrier", "Schutz der Garage vor Starkregen", "Autotallin suojaus sadevedeltä")}</option>
        </select>
      </div>
      <button type="submit" className="btn btn-cobalt" disabled={jBusy}>
        {jBusy ? (tx(lang, "Creando enlace...", "Creating...", "Link wird erstellt ...", "Luodaan linkkiä...")) : (tx(lang, "Generar enlace para la junta", "Generate neighbors link", "Link für die Versammlung erstellen", "Luo linkki kokoukselle"))}
      </button>
      {needsCheck && jBusy && (
        <p className="email-report-hint">{tx(lang, "Marca la casilla de verificación de abajo y se enviará solo.", "Tick the verification box below and it will send on its own.", "Setzen Sie unten das Häkchen zur Prüfung, dann wird automatisch gesendet.", "Rastita alla oleva vahvistusruutu, niin linkki luodaan.")}</p>
      )}
      <div ref={widgetRef} className="email-report-captcha" />
      {jError && <p style={{ color: "#B91C1C", marginTop: 10 }}>{jError}</p>}
      <p className="email-report-note">
        {tx(lang, "Responsable: Kyrylo Dubilyer. Nombre y correo son opcionales. Finalidad: generar el enlace de la junta. Derechos e info en ", "Controller: Kyrylo Dubilyer. Name and email are optional. Purpose: generate the meeting link. Rights and info in ", "Verantwortlicher: Kyrylo Dubilyer. Name und E-Mail sind optional. Zweck: Link für die Versammlung erstellen. Rechte unter ", "Rekisterinpitäjä: Kyrylo Dubilyer. Nimi ja sähköposti ovat valinnaisia. Tarkoitus: kokouslinkin luonti. Oikeudet: ")}
        <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>.
      </p>
      {jShareUrl && (
        <div className="junta-result">
          <strong>{tx(lang, "Enlace listo para enviar al grupo de vecinos", "Shareable neighbors link ready", "Link bereit zum Versenden an die Nachbargruppe", "Linkki on valmis lähetettäväksi naapuriryhmälle")}</strong>
          <div className="junta-link-box">{jShareUrl}</div>
        </div>
      )}
    </form>
  );
};

export const PropertyPage: React.FC<PropertyPageProps> = ({
  lang,
  searchParams,
  isJuntaMode = false,
  isAnonCardMode = false,
  session,
  onSessionUpdate,
  onNavigate
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errInfo, setErrInfo] = useState<{
    code: string;
    officialStreet?: string | null;
    suggestions: AddressSuggestion[];
    googleText?: string | null;
    near?: { lat: number; lon: number; zoom: number; label: string } | null;
  } | null>(null);
  const [prop, setProp] = useState<PropertyPayload | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(12);
  const [waterOverlay, setWaterOverlay] = useState(false);
  const [savedInComp, setSavedInComp] = useState(false);
  const [recentCompareWith, setRecentCompareWith] = useState<SavedItem | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [activeSec, setActiveSec] = useState("sec-resumen");
  const [rentSize, setRentSize] = useState(80);
  const indexRef = useRef<HTMLElement | null>(null);

  const [email, setEmail] = useState(session?.email || "");
  const [cityInterest, setCityInterest] = useState("");
  const [intentType, setIntentType] = useState("buy_6m");
  const [wouldPay, setWouldPay] = useState("yes_14");
  const [submitting, setSubmitting] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const [juntaOpen, setJuntaOpen] = useState(false);

  const mapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sunSectionRef = useRef<HTMLDivElement | null>(null);
  const shareDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const summaryDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const propRef = useRef<PropertyPayload | null>(null);
  propRef.current = prop;

  const q = searchParams.get("q") || "";
  const id = searchParams.get("id") || "";
  const type = searchParams.get("type") || "";
  const rc = searchParams.get("rc") || "";
  const rawLat = searchParams.get("lat") || "";
  const rawLon = searchParams.get("lon") || "";
  const hasValidCoords = isValidSpainCoord(rawLat, rawLon);
  const lat = hasValidCoords ? rawLat : "";
  const lon = hasValidCoords ? rawLon : "";
  const propKey = `${q}|${id}|${type}|${rc}|${lat}|${lon}`;
  const prevKeyRef = useRef<string>("");

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      for (const r of [shareDetailsRef, summaryDetailsRef]) {
        if (r.current?.open && !r.current.contains(e.target as Node)) r.current.open = false;
      }
    };
    document.addEventListener("click", onDocClick);
    return () => {
      document.removeEventListener("click", onDocClick);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const keyChanged = prevKeyRef.current !== propKey;
    prevKeyRef.current = propKey;
    if (keyChanged) {
      setWaterOverlay(false);
      setShowEmailForm(false);
      setJuntaOpen(false);
      setUnlockError(null);
      setCityInterest("");
    } else if (propRef.current && (!propRef.current.locked || !session?.token)) {
      return;
    }

    if (!q && !rc && (!lat || !lon)) {
      setLoading(false);
      setError(tx(lang, "Introduce una dirección para analizarla.", "Enter an address to inspect it.", "Geben Sie eine Adresse ein, um sie zu prüfen.", "Anna osoite tarkistettavaksi."));
      return;
    }
    const ctrl = new AbortController();
    if (keyChanged || !propRef.current) setLoading(true);
    setError(null);
    setErrInfo(null);
    const sp = new URLSearchParams({ lang });
    if (q) sp.set("q", q);
    if (id) sp.set("id", id);
    if (type) sp.set("type", type);
    if (rc) sp.set("rc", rc);
    if (lat && lon) {
      sp.set("lat", lat);
      sp.set("lon", lon);
    }

    const headers: Record<string, string> = {};
    if (session?.token) headers["Authorization"] = `Bearer ${session.token}`;

    fetch(`/api/property?${sp.toString()}`, { headers, signal: ctrl.signal })
      .then(async (r) => {
        const d = (await r.json()) as PropertyPayload & {
          error?: string;
          message?: string;
          officialStreet?: string | null;
          suggestions?: AddressSuggestion[];
          googleText?: string | null;
          near?: { lat: number; lon: number; zoom: number; label: string } | null;
        };
        if (!r.ok) {
          if (d.error && d.message) setErrInfo({ code: d.error, officialStreet: d.officialStreet, suggestions: d.suggestions || [], googleText: d.googleText || null, near: d.near || null });
          throw new Error(d.message || d.error || "Error loading property");
        }
        return d as PropertyPayload;
      })
      .then((data) => {
        if (ctrl.signal.aborted) return;
        setProp(data);
        if (!isAnonCardMode && !isJuntaMode) {
          registerSearch(data.rc);
          registerNewsletterSearch(data.rc);
        }
        setSavedInComp(SHOW_COMPARATOR ? loadLocalSaved().some((x) => x.rc === data.rc) : false);
        setRecentCompareWith(!SHOW_COMPARATOR || isAnonCardMode ? null : recordRecentSessionProp(data));
        setCityInterest(data.municipality || "");
        setLoading(false);
      })
      .catch((e) => {
        if (ctrl.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Error");
        setLoading(false);
      });
    return () => ctrl.abort();
  }, [propKey, lang, session?.token]);

  // Índice: marca la sección que se está leyendo
  useEffect(() => {
    if (!prop || loading) return;
    const secs = Array.from(document.querySelectorAll<HTMLElement>("[id^='sec-']"));
    if (secs.length === 0) return;
    const updateActive = () => {
      const limit = window.innerHeight * 0.4;
      const passed = secs.filter((el) => el.getBoundingClientRect().top < limit);
      setActiveSec((passed[passed.length - 1] || secs[0])?.id || "sec-resumen");
    };
    const io = new IntersectionObserver(updateActive, { rootMargin: "-80px 0px -55% 0px", threshold: 0 });
    secs.forEach((el) => io.observe(el));
    updateActive();
    return () => io.disconnect();
  }, [prop, loading]);

  useEffect(() => {
    const nav = indexRef.current;
    if (!nav) return;
    const el = nav.querySelector<HTMLElement>(`a[data-sec="${activeSec}"]`);
    if (el) nav.scrollTo({ left: Math.max(0, el.offsetLeft - 16), behavior: "smooth" });
  }, [activeSec]);

  const handleUnlockExistingSession = async () => {
    if (!session || !prop) return;
    setSubmitting(true);
    setUnlockError(null);
    try {
      const r = await fetch("/api/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`
        },
        body: JSON.stringify({ rc: prop.rc, q: prop.address, lat: prop.lat, lon: prop.lon })
      });
      const d = (await r.json()) as { ok?: boolean; error?: string; quotaUsed?: number; quotaLimit?: number; daysLeft?: number; property?: PropertyPayload };
      if (!r.ok) throw new Error(d.error || "Error unlocking property");
      if (d.property) setProp(d.property);
      onSessionUpdate({
        token: session.token,
        email: session.email,
        daysLeft: d.daysLeft ?? session.daysLeft,
        quotaUsed: d.quotaUsed ?? session.quotaUsed,
        quotaLimit: d.quotaLimit ?? session.quotaLimit
      });
    } catch (e) {
      setUnlockError(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterAndUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prop) return;
    setSubmitting(true);
    setUnlockError(null);
    try {
      const reg = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          city_interest: cityInterest,
          intent_type: intentType,
          would_pay: wouldPay,
          lang
        })
      });
      const regData = (await reg.json()) as { token?: string; email?: string; daysLeft?: number; quotaUsed?: number; quotaLimit?: number; error?: string };
      if (!reg.ok || !regData.token) throw new Error(regData.error || "Registration failed");

      const unl = await fetch("/api/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${regData.token}`
        },
        body: JSON.stringify({ rc: prop.rc, q: prop.address, lat: prop.lat, lon: prop.lon })
      });
      const unlData = (await unl.json()) as { property?: PropertyPayload; quotaUsed?: number; quotaLimit?: number; daysLeft?: number; error?: string };
      if (!unl.ok) throw new Error(unlData.error || "Unlock failed");

      if (unlData.property) setProp(unlData.property);
      onSessionUpdate({
        token: regData.token,
        email: regData.email || email,
        daysLeft: unlData.daysLeft ?? regData.daysLeft ?? 30,
        quotaUsed: unlData.quotaUsed ?? regData.quotaUsed ?? 1,
        quotaLimit: unlData.quotaLimit ?? regData.quotaLimit ?? 5
      });
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const showCopyNotice = (msg: string, ms = 3000) => {
    setCopiedMsg(msg);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedMsg(null), ms);
  };

  // Encarga ya la imagen de vista previa del enlace (src/og-ficha.ts) para que esté lista cuando WhatsApp o X la pidan.
  const warmShareImage = (mode: "ficha", search: string) => {
    const sp = new URLSearchParams(search);
    sp.set("m", mode);
    sp.set("lang", lang);
    sp.set("warm", "1");
    fetch(`/api/og/ficha.png?${sp.toString()}`).catch(() => {});
  };

  const copyDirectShareLink = async () => {
    if (!prop) return;
    const shareUrl = window.location.href;
    warmShareImage("ficha", window.location.search);
    const track = (how: "native" | "copy") =>
      fetch("/api/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_type: "share_ficha", lang, meta: how })
      }).catch(() => {});
    // En el móvil abre la ventana nativa del sistema (copiar enlace, WhatsApp, Telegram, correo...).
    if (navigator.share) {
      try {
        await navigator.share({
          title: prop.address,
          text: tx(
            lang,
            "Informe de esta vivienda: sol, inundabilidad, ruido y más, con datos oficiales.",
            "Property check for this home: sun, flood risk, noise and more, from official data.",
            "Objektcheck für diese Wohnung: Sonne, Hochwasser, Lärm und mehr, aus amtlichen Daten.",
            "Tämän asunnon tarkistus: aurinko, tulvariski, melu ja muuta virallisista tiedoista."
          ),
          url: shareUrl
        });
        track("native");
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    // Sin menú nativo (ordenador): copia el enlace.
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        track("copy");
        showCopyNotice(tx(lang, "Enlace de la ficha copiado", "Property link copied", "Link zum Objektbericht kopiert", "Asuntoraportin linkki kopioitu"));
      })
      .catch(() => {});
  };

  const goToAddress = (p: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => {
    setShowSearch(false);
    if (p.lat !== undefined && p.lon !== undefined) {
      const sp = new URLSearchParams({ lat: String(p.lat), lon: String(p.lon) });
      onNavigate(`${routePath(lang, "property")}?${sp.toString()}`);
      return;
    }
    const sp = new URLSearchParams({ q: p.q });
    if (p.id) sp.set("id", p.id);
    if (p.type) sp.set("type", p.type);
    onNavigate(`${routePath(lang, "property")}?${sp.toString()}`);
  };

  const copyAnonShareLink = () => {
    if (!prop) return;
    if (shareDetailsRef.current) shareDetailsRef.current.open = false;
    const sp = new URLSearchParams({
      muni: prop.municipality || prop.province,
      yr: String(prop.building.builtYear || "-"),
      fl: String(prop.building.floorsAboveGround || "-"),
      dec: String(prop.building.sunSummary.dec21Hours),
      jun: String(prop.building.sunSummary.jun21Hours),
      al: String(prop.alertsCount),
      lat: prop.lat.toFixed(2),
      lon: prop.lon.toFixed(2)
    });
    const url = `${window.location.origin}${routePath(lang, "card")}?${sp.toString()}`;
    navigator.clipboard
      .writeText(url)
      .then(() => showCopyNotice(tx(lang, "Enlace sin calle copiado para compartir", "Street-free link copied", "Link ohne Straße kopiert", "Linkki ilman katuosoitetta kopioitu"), 3500))
      .catch(() => {});
    fetch("/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "share_card", lang, meta: prop.municipality })
    }).catch(() => {});
  };

  const openJuntaPage = () => {
    if (!prop) return;
    if (shareDetailsRef.current) shareDetailsRef.current.open = false;
    fetch("/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "junta_page", rc: prop.rc, lang })
    }).catch(() => {});
    const sp = new URLSearchParams({ rc: prop.rc, lat: String(prop.lat), lon: String(prop.lon), q: prop.address });
    onNavigate(`${routePath(lang, "junta")}?${sp.toString()}`);
  };

  if (isAnonCardMode) {
    const muni = searchParams.get("muni") || "España";
    const yr = searchParams.get("yr") || "-";
    const fl = searchParams.get("fl") || "-";
    const dec = searchParams.get("dec") || "-";
    const jun = searchParams.get("jun") || "-";
    const al = Number(searchParams.get("al") || 0);
    return (
      <main className="wrap" style={{ paddingTop: 28 }}>
        <div className="card" style={{ maxWidth: 680, margin: "0 auto", padding: 26 }}>
          <h1 style={{ fontSize: "2rem", marginBottom: 6 }}>{tx(lang, `Edificio en ${muni}`, `Building in ${muni}`, `Gebäude in ${muni}`, `Rakennus, ${muni}`)}</h1>
          <p style={{ color: "#475569", fontSize: "1rem", marginTop: 0 }}>
            {tx(
              lang,
              "Este enlace oculta a propósito la calle y la referencia catastral para compartirlo sin exponer la dirección exacta.",
              "This card omits exact street and parcel numbers so it can be shared safely.",
              "Dieser Link blendet Straße und Katasterreferenz bewusst aus, damit Sie ihn teilen können, ohne die genaue Adresse preiszugeben.",
              "Tämä linkki jättää tarkoituksella pois kadun ja kiinteistötunnuksen, joten sen voi jakaa paljastamatta tarkkaa osoitetta."
            )}
          </p>
          <div className="grid-4" style={{ marginTop: 18 }}>
            <div className="card card-muted"><div className="metric-k">{tx(lang, "Año de construcción", "Built year", "Baujahr", "Rakennusvuosi")}</div><div className="metric-v">{yr}</div></div>
            <div className="card card-muted"><div className="metric-k">{tx(lang, "Plantas por encima de la calle", "Floors", "Geschosse über Straßenniveau", "Kerrokset katutason yläpuolella")}</div><div className="metric-v">{fl}</div></div>
            <div className="card card-muted"><div className="metric-k">{tx(lang, "Luz diciembre / junio", "Daylight Dec / Jun", "Tageslicht Dez. / Juni", "Päivänvalo joulu-/kesäkuussa")}</div><div className="metric-v">{dec} h / {jun} h</div></div>
            <div className="card card-muted">
              <div className="metric-k">{tx(lang, "Alertas detectadas", "Active alerts", "Erkannte Hinweise", "Havaitut huomautukset")}</div>
              <div className="metric-v" style={{ marginTop: 6 }}>
                <span className={`badge ${al === 0 ? "badge-ok" : "badge-high"}`}>
                  {al === 0 ? (tx(lang, "Sin alertas", "Clear", "Keine Hinweise", "Ei huomautuksia")) : `${al} ${tx(lang, "alertas", "flags", "Hinweise", "huomautusta")}`}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 22 }}>
            <SearchBox
              lang={lang}
              placeholder={tx(lang, "Analiza tu propia dirección...", "Inspect your own street...", "Prüfen Sie Ihre eigene Adresse ...", "Tarkista oma osoitteesi...")}
              onSelectAddress={goToAddress}
            />
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="wrap" style={{ paddingTop: 32 }}>
        <div className="card">
          <h2 style={{ marginBottom: 6 }}>{tx(lang, "Construyendo la maqueta 3D y consultando fuentes oficiales...", "Building 3D model and querying public records...", "3D-Modell wird erstellt, amtliche Quellen werden abgefragt ...", "Rakennetaan 3D-mallia ja haetaan virallisia lähteitä...")}</h2>
          <p style={{ color: "#475569", margin: 0 }}>
            {q || rc || (lat && lon ? tx(lang, `Punto del mapa ${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`, `Map point ${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`, `Kartenpunkt ${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`, `Karttapiste ${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`) : "")}
          </p>
        </div>
      </main>
    );
  }

  if (error || !prop) {
    return (
      <main className="wrap" style={{ paddingTop: 32 }}>
        <div className="card" style={{ maxWidth: 640 }}>
          <h2>
            {errInfo?.code === "link_confirm"
              ? tx(lang, "¿Cuál de estas es tu casa?", "Which of these is your house?", "Welches davon ist Ihr Haus?", "Mikä näistä on talosi?")
              : tx(lang, "No pudimos localizar esa dirección", "Address not found", "Adresse nicht gefunden", "Osoitetta ei löytynyt")}
          </h2>
          <p style={{ color: "#475569" }}>
            {errInfo?.code === "address_not_found"
              ? tx(
                  lang,
                  "No figura así en el callejero oficial. Pasa mucho en pueblos y aldeas, donde el nombre oficial de la calle o el número no coinciden con los de Google Maps.",
                  "It is not listed this way in the official street register. This is common in villages, where the official street name or number differs from Google Maps.",
                  "So steht sie nicht im amtlichen Straßenverzeichnis. Das ist in Dörfern häufig, wo der amtliche Straßenname oder die Hausnummer von Google Maps abweicht.",
                  "Osoitetta ei löydy näin virallisesta katurekisteristä. Tämä on yleistä kylissä, joissa virallinen kadunnimi tai numero poikkeaa Google Mapsista."
                )
              : errInfo?.code === "link_confirm"
                ? tx(
                    lang,
                    `El enlace de Google Maps no trae el punto exacto, solo la dirección que calcula Google: «${errInfo.googleText || ""}». A veces es la de al lado, así que elige la tuya.`,
                    `The Google Maps link does not carry the exact point, only the address Google estimates: "${errInfo.googleText || ""}". Sometimes it is the house next door, so pick yours.`,
                    `Der Google-Maps-Link enthält nicht den genauen Punkt, nur die von Google geschätzte Adresse: „${errInfo.googleText || ""}“. Manchmal ist es das Nachbarhaus, wählen Sie also Ihres.`,
                    `Google Maps -linkissä ei ole tarkkaa pistettä, vain Googlen arvioima osoite: ”${errInfo.googleText || ""}”. Joskus se on naapuritalo, joten valitse omasi.`
                  )
              : errInfo?.code === "link_unreadable"
                ? tx(
                    lang,
                    "Ese enlace no lleva la ubicación de la casa. En Google Maps, mantén el dedo sobre el tejado hasta que salga el pin rojo, pulsa Compartir y pega ese enlace. También puedes escribir la dirección.",
                    "That link does not include the location of the house. In Google Maps, press and hold on the roof until the red pin appears, tap Share and paste that link. You can also type the address.",
                    "Dieser Link enthält den Standort des Hauses nicht. Halten Sie in Google Maps den Finger auf das Dach, bis die rote Stecknadel erscheint, tippen Sie auf Teilen und fügen Sie diesen Link ein. Sie können auch die Adresse eingeben.",
                    "Linkissä ei ole talon sijaintia. Pidä Google Mapsissa sormea katon päällä, kunnes punainen nasta ilmestyy, napauta Jaa ja liitä se linkki. Voit myös kirjoittaa osoitteen."
                  )
                : errInfo?.code === "geocoder_unavailable"
                  ? tx(
                      lang,
                      "El callejero oficial no responde ahora mismo. Inténtalo de nuevo en unos minutos.",
                      "The official street register is not responding right now. Please try again in a few minutes.",
                      "Das amtliche Straßenverzeichnis antwortet gerade nicht. Bitte versuchen Sie es in einigen Minuten erneut.",
                      "Virallinen katurekisteri ei vastaa juuri nyt. Yritä uudelleen muutaman minuutin kuluttua."
                    )
                  : error}
          </p>
          {(errInfo?.code === "address_not_found" || errInfo?.code === "link_unreadable" || errInfo?.code === "link_confirm") && (
            <p style={{ margin: "0 0 14px", padding: "10px 14px", background: "#F5F8FF", border: "1px solid #C7D6EA" }}>
              <strong>
                {tx(lang, "Si no la encuentras, pega las coordenadas.", "If you cannot find it, paste the coordinates.", "Wenn Sie es nicht finden, fügen Sie die Koordinaten ein.", "Jos et löydä sitä, liitä koordinaatit.")}
              </strong>{" "}
              <CoordsHelpLink lang={lang} />
            </p>
          )}
          <div style={{ display: "flex", flexDirection: "column" }}>
          {errInfo?.near && (
            <div style={{ margin: "4px 0 16px", padding: "14px 16px", border: "1px solid #1446A0", borderRadius: 2, background: "#F5F8FF" }}>
              <p style={{ margin: "0 0 10px", color: "#0B1220" }}>
                {errInfo.code === "link_confirm" ? tx(
                  lang,
                  "¿No está en la lista? Tócala en el mapa y abrimos su ficha.",
                  "Not in the list? Tap it on the map and we will open its report.",
                  "Nicht in der Liste? Tippen Sie es auf der Karte an, dann öffnen wir den Bericht.",
                  "Eikö listalla? Napauta sitä kartalla, niin avaamme raportin."
                ) : tx(
                  lang,
                  `Sabemos la zona: ${errInfo.near.label}. Toca tu casa en el mapa y abrimos su ficha.`,
                  `We know the area: ${errInfo.near.label}. Tap your house on the map and we will open its report.`,
                  `Wir kennen die Gegend: ${errInfo.near.label}. Tippen Sie auf der Karte auf Ihr Haus, dann öffnen wir den Bericht.`,
                  `Tunnemme alueen: ${errInfo.near.label}. Napauta taloasi kartalla, niin avaamme sen raportin.`
                )}
              </p>
              <a
                className="btn btn-accent"
                href={`${routePath(lang, "map")}?lat=${errInfo.near.lat}&lon=${errInfo.near.lon}&z=${errInfo.near.zoom}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`${routePath(lang, "map")}?lat=${errInfo.near!.lat}&lon=${errInfo.near!.lon}&z=${errInfo.near!.zoom}`);
                }}
              >
                {tx(lang, "Marcar mi casa en el mapa", "Mark my house on the map", "Mein Haus auf der Karte markieren", "Merkitse taloni kartalle")}
              </a>
            </div>
          )}
          {errInfo?.officialStreet && (
            <p style={{ color: "#475569" }}>
              {tx(lang, "En esa zona la vía figura oficialmente como", "In that area the official street name is", "In dieser Gegend lautet der amtliche Straßenname", "Alueen virallinen kadunnimi on")}{" "}
              <strong>{errInfo.officialStreet}</strong>.
            </p>
          )}
          {errInfo && errInfo.suggestions.length > 0 && (
            <div style={{ margin: "4px 0 16px", order: errInfo.code === "link_confirm" ? -1 : 0 }}>
              <div className="metric-k" style={{ marginBottom: 6 }}>
                {errInfo.code === "link_confirm"
                  ? tx(lang, "Casas oficiales junto a esa dirección", "Official addresses next to that address", "Amtliche Adressen neben dieser Adresse", "Viralliset osoitteet tämän osoitteen vieressä")
                  : tx(lang, "Direcciones oficiales parecidas", "Similar official addresses", "Ähnliche amtliche Adressen", "Samankaltaisia virallisia osoitteita")}
              </div>
              <div className="suggestions" style={{ position: "static" }} role="list">
                {errInfo.suggestions.map((s, idx) => (
                  <button key={`${s.id}-${s.type}-${idx}`} type="button" className="suggestion-item" onClick={() => goToAddress({ q: s.label, id: s.id, type: s.type })}>
                    <span>
                      <strong>{s.label}</strong>
                    </span>
                    <span style={{ color: "#71717A", fontSize: "0.8rem" }}>
                      {typeof s.distM === "number" ? (s.distM <= 2 ? tx(lang, "aquí", "here", "hier", "tässä") : `${s.distM} m`) : s.postalCode}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          </div>
          {(errInfo?.code === "link_confirm" || errInfo?.code === "link_unreadable") && (
            <p style={{ margin: "0 0 16px", fontSize: "0.9rem", color: "#334155" }}>
              {tx(
                lang,
                "Para acertar a la primera: en Google Maps toca el tejado de tu casa hasta que salga el pin rojo, copia el código que aparece con forma de «CJVF+VH València» y pégalo aquí. Ese código marca el punto exacto.",
                "To get it right first time: in Google Maps, press on the roof of your house until the red pin appears, copy the code that looks like \"CJVF+VH València\" and paste it here. That code marks the exact point.",
                "So klappt es beim ersten Mal: Halten Sie in Google Maps auf das Dach Ihres Hauses, bis die rote Stecknadel erscheint, kopieren Sie den Code im Stil „CJVF+VH València“ und fügen Sie ihn hier ein. Dieser Code markiert den genauen Punkt.",
                "Osuaksesi heti oikeaan: paina Google Mapsissa talosi kattoa, kunnes punainen nasta ilmestyy, kopioi koodi, joka näyttää tältä: ”CJVF+VH València”, ja liitä se tähän. Koodi merkitsee tarkan pisteen."
              )}
            </p>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "0 0 14px" }}>
            {q && !/^https?:\/\//i.test(q.trim()) && (
              <a
                className="btn btn-outline btn-sm"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${q} España`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {tx(lang, `Buscar "${q}" en Google Maps ↗`, `Search "${q}" on Google Maps ↗`, `"${q}" auf Google Maps suchen ↗`, `Hae "${q}" Google Mapsista ↗`)}
              </a>
            )}
            <a
              className="btn btn-outline btn-sm"
              href={routePath(lang, "map")}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(routePath(lang, "map"));
              }}
            >
              {tx(lang, "Buscar en el mapa interactivo", "Search on the interactive map", "Auf der interaktiven Karte suchen", "Etsi interaktiiviselta kartalta")}
            </a>
          </div>
          <SearchBox lang={lang} onSelectAddress={goToAddress} />
          <BugReportLink lang={lang} ctx={{ query: q, rc }} />
          <div style={{ marginTop: 12, padding: "12px 14px", background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 2, fontSize: "0.86rem", color: "#334155" }}>
            <div style={{ fontWeight: 700, color: "#0B1220" }}>
              {tx(
                lang,
                "Cómo copiar el enlace de la casa desde Google Maps",
                "How to copy the building link from Google Maps",
                "So kopieren Sie den Link des Hauses aus Google Maps",
                "Näin kopioit talon linkin Google Mapsista"
              )}
            </div>
            <ol style={{ margin: "6px 0 0", paddingLeft: 18, lineHeight: 1.55 }}>
              <li>
                {tx(
                  lang,
                  "Abre Google Maps y coloca el puntero sobre el edificio (en el móvil, mantén el dedo pulsado encima del tejado).",
                  "Open Google Maps and tap the exact building (on mobile, press and hold on the roof).",
                  "Öffnen Sie Google Maps und tippen Sie direkt auf das Gebäude (auf dem Handy kurz auf das Dach gedrückt halten).",
                  "Avaa Google Maps ja napauta suoraan rakennusta (puhelimella paina pitkään katon päällä)."
                )}
              </li>
              <li>
                {tx(
                  lang,
                  "Pulsa Compartir y elige Copiar enlace (en el ordenador también sirve copiar la dirección de la barra de arriba).",
                  "Tap Share and choose Copy link (on desktop you can also copy the URL from the browser bar).",
                  "Tippen Sie auf Teilen und wählen Sie Link kopieren (am Computer geht auch die URL aus der Adresszeile).",
                  "Valitse Jaa ja Kopioi linkki (tietokoneella käy myös selaimen osoiterivin linkki)."
                )}
              </li>
              <li>
                {tx(
                  lang,
                  "Pégalo en el buscador de arriba y pulsa Ver edificio.",
                  "Paste it into the search box above and press Run 3D check.",
                  "Fügen Sie den Link oben ein und klicken Sie auf 3D-Check starten.",
                  "Liitä se yllä olevaan hakukenttään ja paina tarkista."
                )}
              </li>
            </ol>
          </div>
        </div>
      </main>
    );
  }

  const isUnlocked = !prop.locked;
  const climateHuman = humanizeClimateZone(prop.solarAndClimate.cteWinterZone, prop.solarAndClimate.cteSummerZone, lang);
  const communityName = searchParams.get("comunidad");
  const cleanProv = cleanProvinceName(prop.province);
  const decDiffMin = Math.round((prop.building.sunSummary.dec21Hours - 9.2) * 60);
  const avg80m2Match = prop.municipalityContext.alquilerInfo?.match(/(\d+(?:[.,]\d+)?)\s*€\s*\/\s*m/i);
  const pricePerM2 = avg80m2Match ? Number(avg80m2Match[1].replace(",", ".")) : null;
  const formatThousands = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, tx(lang, ".", ",", ".", " "));

  const displayAddress = titleCaseAddress(prop.address);

  // Teselas del resumen: mismo orden que alertsSummary; la inundación con aviso siempre en rojo.
  const tiles = prop.alertsSummary.map((a) => {
    const sev: "high" | "medium" | "ok" | "unknown" = a.key === "flood" && prop.flood.hasAlert ? "high" : a.severity;
    const rich = formatAlertSummaryItem(a.key, prop, lang);
    const help = getAlertHelp(a.key, prop, lang);
    const href = a.key === "flood" ? "#sec-inundacion" : a.key === "noise" ? "#sec-ruido" : "#sec-subsuelo";
    const shortName =
      a.key === "flood" ? (tx(lang, "Agua", "Flood", "Wasser", "Vesi"))
        : a.key === "noise" ? (tx(lang, "Ruido", "Noise", "Lärm", "Melu"))
          : a.key === "radon" ? (tx(lang, "Radón", "Radon", "Radon", "Radon"))
            : a.key === "seismicity" ? (tx(lang, "Sismo", "Seismic", "Erdbeben", "Maanjäristys"))
              : tx(lang, "Aire", "Air", "Luft", "Ilma");
    return { key: a.key, sev, rich, help, href, shortName };
  });
  const flaggedCount = tiles.filter((t) => t.sev === "high" || t.sev === "medium").length;
  const unknownCount = tiles.filter((t) => t.sev === "unknown").length;
  const sevLabel = (s: "high" | "medium" | "ok" | "unknown") =>
    s === "ok"
      ? tx(lang, "Sin aviso", "Clear", "Ohne Hinweis", "Ei huomautusta")
      : s === "unknown"
        ? tx(lang, "Sin dato", "No data", "Keine Angabe", "Ei tietoa")
        : s === "medium"
          ? tx(lang, "Atención", "Notice", "Beachten", "Huomioitava")
          : tx(lang, "Aviso", "Flagged", "Hinweis", "Huomautus");

  const noiseBad = tiles.some((t) => t.key === "noise" && (t.sev === "high" || t.sev === "medium"));
  const subsoilBad = tiles.some((t) => (t.key === "radon" || t.key === "seismicity" || t.key === "air") && (t.sev === "high" || t.sev === "medium"));
  const riskBlocks = [
    { id: "sec-inundacion", label: tx(lang, "Inundación", "Flood", "Hochwasser", "Tulva"), bad: prop.flood.hasAlert },
    { id: "sec-ruido", label: tx(lang, "Ruido", "Noise", "Lärm", "Melu"), bad: noiseBad },
    { id: "sec-subsuelo", label: tx(lang, "Radón, sismo y aire", "Radon, seismic, air", "Radon, Erdbeben, Luft", "Radon, maanjäristys, ilma"), bad: subsoilBad }
  ];
  const sections: Array<{ id: string; label: string; alert?: boolean }> = [
    { id: "sec-resumen", label: tx(lang, "Resumen", "Summary", "Überblick", "Yhteenveto") },
    ...riskBlocks.filter((b) => b.bad).map((b) => ({ id: b.id, label: b.label, alert: true })),
    { id: "sec-edificio", label: tx(lang, "Sol y edificio", "Sun and building", "Sonne und Gebäude", "Aurinko ja rakennus") },
    ...riskBlocks.filter((b) => !b.bad).map((b) => ({ id: b.id, label: b.label })),
    ...(isUnlocked
      ? [
          { id: "sec-mapa", label: tx(lang, "Mapa y 1956", "Map and 1956", "Karte und 1956", "Kartta ja 1956") },
          { id: "sec-precios", label: tx(lang, "Alquiler y renta", "Rent and income", "Miete und Einkommen", "Vuokra ja tulot") }
        ]
      : []),
    { id: "sec-sol", label: tx(lang, "Luz del año y placas", "Daylight & solar", "Tageslicht & Solar", "Päivänvalo ja aurinkopaneelit") }
  ];
  const eyebrow = (id: string) => {
    const idx = sections.findIndex((s) => s.id === id);
    if (idx < 0) return null;
    return <div className="sec-eyebrow">{String(idx + 1).padStart(2, "0")} · {sections[idx].label}</div>;
  };

  const riskNode = (id: string) => {
    const baseMapPath = `${routePath(lang, "map")}?lat=${prop.lat}&lon=${prop.lon}&z=16`;
    if (id === "sec-inundacion")
      return (
        <section key={id} id={id} className="ficha-sec">
          {eyebrow(id)}
          <FloodElevationDiagram property={prop} lang={lang} mapHref={baseMapPath} onOpenMap={onNavigate} />
        </section>
      );
    if (id === "sec-ruido")
      return (
        <section key={id} id={id} className="ficha-sec">
          {eyebrow(id)}
          <NoiseSpectrumMeter
            maxLdenDb={prop.noise.maxLdenDb}
            maxLnDb={prop.noise.maxLnDb}
            whoNightDb={prop.benchmarks?.whoNightNoiseDb}
            cityAvgDb={prop.benchmarks?.cityAvgNoiseDb}
            lang={lang}
            mapHref={`${baseMapPath}&layer=noise`}
            onOpenMap={onNavigate}
          />
        </section>
      );
    return (
      <section key={id} id={id} className="ficha-sec">
        {eyebrow(id)}
        <SubsoilAndAirGauges property={prop} lang={lang} />
      </section>
    );
  };

  const spainAvgYear = prop.benchmarks?.spainAvgBuiltYear ?? 1978;
  const monthNameEs = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const monthNameEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNameDe = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const monthNameFi = ["tammikuu", "helmikuu", "maaliskuu", "huhtikuu", "toukokuu", "kesäkuu", "heinäkuu", "elokuu", "syyskuu", "lokakuu", "marraskuu", "joulukuu"];
  const floorsN = prop.building.floorsAboveGround ?? 0;
  const floorsBand = floorsN <= 3 ? 0 : floorsN <= 5 ? 1 : 2;

  return (
    <main className="wrap" style={{ paddingTop: 18 }}>
      {isJuntaMode && (
        <div className="card card-muted" style={{ marginBottom: 14, borderTop: "2px solid #1446A0" }}>
          <h2 style={{ fontSize: "1.35rem", margin: "0 0 6px" }}>
            {tx(
              lang,
              `Hoja para la junta de propietarios${communityName ? ` · ${communityName}` : ""}`,
              `Owners Meeting Summary${communityName ? ` · ${communityName}` : ""}`,
              `Unterlage für die Eigentümerversammlung${communityName ? ` · ${communityName}` : ""}`,
              `Taloyhtiökokouksen tiivistelmä${communityName ? ` · ${communityName}` : ""}`
            )}
          </h2>
          <p style={{ margin: 0, color: "#334155" }}>
            {tx(
              lang,
              "Vista abierta para vecinos sin registro previo: incluye maqueta solar 3D, exposición anual de cubierta, aviso de inundabilidad y ruido exterior con datos públicos oficiales.",
              "Open view for neighbors without registration: includes 3D solar model, annual rooftop solar exposure, flood flags and street noise metrics from official records.",
              "Offene Ansicht für Nachbarn ohne vorherige Registrierung: mit 3D-Solarmodell, jährlicher Sonneneinstrahlung auf dem Dach, Hinweis zur Hochwassergefährdung und Außenlärm aus amtlichen öffentlichen Daten.",
              "Avoin näkymä naapureille ilman rekisteröitymistä: sisältää 3D-aurinkomallin, katon vuotuisen auringonsäteilyn, tulvavaarahuomautuksen ja ulkomelun virallisista julkisista tiedoista."
            )}
          </p>
        </div>
      )}

      {/* Cabecera compacta: dirección, buscar otra y dos acciones */}
      <BackButton lang={lang} onNavigate={onNavigate} />
      <div className="prop-header">
        <div style={{ minWidth: 0, flex: "1 1 420px" }}>
          <h1 className="prop-h1" style={{ margin: "0 0 4px" }}>{displayAddress}</h1>
          <div style={{ color: "#475569", fontSize: "1rem" }}>
            {prop.municipality}{cleanProv && cleanProv.toLowerCase() !== prop.municipality.toLowerCase() ? ` (${cleanProv})` : ""} ·{" "}
            {prop.rc.startsWith("COORD_")
              ? <>{tx(lang, "Punto del mapa", "Map point", "Kartenpunkt", "Karttapiste")} <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600, color: "#0B1220" }}>{fmtDec(prop.lat, lang, 4)}, {fmtDec(prop.lon, lang, 4)}</span></>
              : <>{tx(lang, "Referencia catastral", "Cadastre ID", "Katasterreferenz", "Kiinteistötunnus")}{" "}
                <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600, color: "#0B1220" }}>{prop.rc}</span></>}
          </div>
          <button type="button" className="wrong-addr-btn" aria-expanded={showSearch} onClick={() => setShowSearch((v) => !v)}>
            <MapPin size={15} aria-hidden="true" />
            <span>{tx(lang, "¿No es la dirección que buscabas?", "Not the address you were looking for?", "Nicht die gesuchte Adresse?", "Eikö tämä ole etsimäsi osoite?")}</span>
          </button>
          {showSearch && (
            <div style={{ marginTop: 10, maxWidth: 720 }}>
              <SearchBox lang={lang} onSelectAddress={goToAddress} showLinkHint />
            </div>
          )}
        </div>

        <div className="prop-actions">
          {(isUnlocked || !isAnonCardMode) && (
            <details ref={summaryDetailsRef} className="share-menu is-primary">
              <summary className="btn btn-cobalt btn-sm">{tx(lang, "Obtener resumen", "Get summary", "Zusammenfassung erhalten", "Hae yhteenveto")}</summary>
              <div className="share-menu-panel">
                {isUnlocked && (
                  <button
                    type="button"
                    onClick={() => {
                      if (summaryDetailsRef.current) summaryDetailsRef.current.open = false;
                      fetch("/api/event", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ event_type: "pdf_download", rc: prop.rc, lang })
                      }).catch(() => {});
                      import("../pdfExport").then((m) => m.downloadPropertyPdf(prop, lang, mapCanvasRef.current));
                    }}
                  >
                    {tx(lang, "Descargar PDF", "Download PDF", "PDF herunterladen", "Lataa PDF")}
                  </button>
                )}
                {!isAnonCardMode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (summaryDetailsRef.current) summaryDetailsRef.current.open = false;
                      setShowEmailForm(true);
                    }}
                  >
                    {tx(lang, "Recibir por email", "Email me this", "Per E-Mail erhalten", "Lähetä sähköpostiin")}
                  </button>
                )}
              </div>
            </details>
          )}
          <a
            className="btn btn-outline btn-sm"
            href={`${routePath(lang, "map")}?lat=${prop.lat}&lon=${prop.lon}&z=16`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`${routePath(lang, "map")}?lat=${prop.lat}&lon=${prop.lon}&z=16`);
            }}
          >
            {tx(lang, "Mostrar mapa", "Show map", "Karte anzeigen", "Näytä kartta")}
          </a>
          {SHOW_COMPARATOR && (savedInComp ? (
            <a className="btn btn-outline btn-sm" href={routePath(lang, "comparator")} onClick={(e) => { e.preventDefault(); onNavigate(routePath(lang, "comparator")); }}>
              {tx(lang, `Ver comparador (${loadLocalSaved().length} de 5)`, `Open comparator (${loadLocalSaved().length} of 5)`, `Vergleich öffnen (${loadLocalSaved().length} von 5)`, `Avaa vertailu (${loadLocalSaved().length}/5)`)}
            </a>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                saveLocalProperty(prop);
                setSavedInComp(true);
                if (session) {
                  fetch("/api/unlock", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
                    body: JSON.stringify({ rc: prop.rc, q: prop.address, lat: prop.lat, lon: prop.lon })
                  }).catch(() => {});
                }
              }}
            >
              {tx(lang, "Guardar en comparador", "Save to compare", "Im Vergleich speichern", "Tallenna vertailuun")}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: 7 }}
            onClick={copyDirectShareLink}
          >
            <Share2 size={16} strokeWidth={2.2} aria-hidden="true" />
            {tx(lang, "Compartir", "Share", "Teilen", "Jaa")}
          </button>
        </div>
      </div>

      {showEmailForm && !isAnonCardMode && (
        <EmailReportForm
          lang={lang}
          prop={prop}
          params={Object.fromEntries(Object.entries({ q, id, type, rc, lat, lon }).filter(([, v]) => v))}
          onClose={() => setShowEmailForm(false)}
          getPdf={async () => {
            const m = await import("../pdfExport");
            const { doc, filename } = m.buildPropertyPdf(prop, lang, mapCanvasRef.current);
            const bytes = new Uint8Array(doc.output("arraybuffer"));
            let bin = "";
            for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            return { base64: btoa(bin), filename };
          }}
        />
      )}

      {SHOW_COMPARATOR && recentCompareWith && !isAnonCardMode && (
        <div
          className="card card-muted"
          style={{
            marginBottom: 12,
            padding: "8px 14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            fontSize: "0.92rem"
          }}
        >
          <span>
            {tx(lang, "Anterior:", "Previous:", "Vorher:", "Edellinen:")}{" "}
            <strong>{titleCaseAddress(recentCompareWith.address)}</strong>
            {typeof recentCompareWith.dec21Hours === "number" ? ` · ${fmtDec(recentCompareWith.dec21Hours, lang, 1)} h ${tx(lang, "sol dic.", "Dec. sun", "Sonne Dez.", "aurinko jouluk.")}` : ""}
            {recentCompareWith.noiseMaxLn ? ` · ${recentCompareWith.noiseMaxLn} dB` : ""}
          </span>
          <a
            href={routePath(lang, "comparator")}
            onClick={(e) => {
              e.preventDefault();
              saveLocalItem(recentCompareWith);
              saveLocalProperty(prop);
              setSavedInComp(true);
              onNavigate(routePath(lang, "comparator"));
            }}
            style={{ color: "#1446A0", fontWeight: 700, textDecoration: "none" }}
          >
            {tx(lang, "Comparar ambas cara a cara →", "Compare both side by side →", "Beide direkt vergleichen →", "Vertaile molempia rinnakkain →")}
          </a>
        </div>
      )}

      <nav className="ficha-index" ref={indexRef} aria-label={tx(lang, "Secciones de la ficha", "Report sections", "Abschnitte des Berichts", "Raportin osiot")}>
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            data-sec={s.id}
            className={`${s.alert ? "has-alert" : ""} ${activeSec === s.id ? "is-active" : ""}`}
            aria-current={activeSec === s.id ? "location" : undefined}
          >
            {s.label}
          </a>
        ))}
      </nav>

      {copiedMsg && (
        <div className="badge badge-ok" style={{ marginBottom: 14, padding: "6px 12px" }}>
          {copiedMsg}
        </div>
      )}

      {prop.isForal && (
        <div className="card card-muted" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{tx(lang, "Territorio foral", "Foral territory", "Foralgebiet", "Foraalialue")}</div>
          <p style={{ margin: 0, color: "#334155" }}>
            {tx(
              lang,
              "País Vasco y Navarra gestionan sus datos fiscales del catastro aparte (año de obra o número de viviendas); la maqueta 3D del edificio y su entorno se muestra con cartografía abierta junto a todas las capas oficiales de agua, ruido, radón, clima y riesgo sísmico.",
              "Regional tax cadastre is managed separately (build year and unit count); the 3D building and surrounding neighborhood still render from open cartography alongside all official flood, noise, radon, climate and seismic layers.",
              "Das Baskenland und Navarra verwalten ihre steuerlichen Katasterdaten (Baujahr oder Anzahl der Wohnungen) getrennt. Das 3D-Modell des Gebäudes und seiner Umgebung wird dennoch mit offenem Kartenmaterial zusammen mit allen amtlichen Ebenen zu Wasser, Lärm, Radon, Klima und Erdbebengefährdung angezeigt.",
              "Baskimaa ja Navarra hallinnoivat kiinteistöverotukseen liittyviä katastritietojaan erikseen (rakennusvuosi tai asuntojen määrä). Rakennuksen ja sen ympäristön 3D-malli näytetään silti avoimella karttapohjalla yhdessä kaikkien virallisten vesi-, melu-, radon-, ilmasto- ja maanjäristyskerrosten kanssa."
            )}
          </p>
        </div>
      )}

      {/* 01 RESUMEN: marcador de 5 teselas */}
      <section id="sec-resumen" className={`card risk-summary ${flaggedCount > 0 ? "has-alert" : "is-clean"}`}>
        {eyebrow("sec-resumen")}
        <div className="risk-summary-head">
          <div className="title-with-tag">
            <h2 style={{ margin: 0 }}>
              {flaggedCount > 0
                ? tx(lang, `${flaggedCount} de 5 comprobaciones con aviso`, `${flaggedCount} of 5 checks flagged`, `${flaggedCount} von 5 Prüfungen mit Hinweis`, `${flaggedCount}/5 tarkistuksessa huomautus`)
                : unknownCount > 0
                  ? tx(lang, `${5 - unknownCount} de 5 comprobaciones sin aviso (${unknownCount} sin dato)`, `${5 - unknownCount} of 5 checks clear (${unknownCount} unavailable)`, `${5 - unknownCount} von 5 Prüfungen ohne Hinweis (${unknownCount} ohne Angabe)`, `${5 - unknownCount}/5 tarkistusta ilman huomautuksia (${unknownCount} ilman tietoa)`)
                  : tx(lang, "5 de 5 comprobaciones sin aviso", "5 of 5 checks clear", "5 von 5 Prüfungen ohne Hinweis", "5/5 tarkistusta ilman huomautuksia")}
            </h2>
            <span className="src-tag src-oficial">{tx(lang, "Dato oficial", "Official data", "Amtliche Daten", "Virallinen tieto")}</span>
          </div>
          <p className="risk-summary-verdict">
            {prop.flood.hasAlert
              ? tx(
                lang,
                <>{`Zona inundable oficial en ${prop.municipality || cleanProv}. `}<a href="#sec-inundacion">Ver qué zona y qué revisar</a></>,
                <>{`Official flood zone in ${prop.municipality || cleanProv}. `}<a href="#sec-inundacion">See which zone and what to check</a></>,
                <>{`Überschwemmungsgebiet laut amtlicher Karte in ${prop.municipality || cleanProv}. `}<a href="#sec-inundacion">Zone ansehen und worauf zu achten ist</a></>,
                <>{`Virallinen tulva-alue: ${prop.municipality || cleanProv}. `}<a href="#sec-inundacion">Katso vyöhyke ja mitä tarkistaa</a></>
              )
              : flaggedCount > 0
                ? tx(lang, "Pulsa la casilla marcada para ver el detalle.", "Tap the flagged tile for details.", "Tippen Sie auf die markierte Kachel für Details.", "Napauta merkittyä ruutua nähdäksesi tiedot.")
                : unknownCount > 0
                  ? tx(lang, "Alguna fuente oficial no respondió ahora mismo; revisa los bloques con etiqueta gris.", "Some official sources did not respond just now; check the grey tiles.", "Einige amtliche Quellen haben gerade nicht geantwortet; prüfen Sie die grauen Kacheln.", "Jokin virallinen lähde ei vastannut juuri nyt; tarkista harmaat ruudut.")
                  : tx(
                      lang,
                      "Sin avisos oficiales de inundación, ruido intenso, radón alto, sismo fuerte ni aire contaminado.",
                      "Clear of mapped floods, loud traffic noise, high radon, strong seismic risk and poor air.",
                      "Keine amtlichen Hinweise auf Hochwasser, starken Lärm, hohes Radon, starke Erdbebengefährdung oder schlechte Luft.",
                      "Ei virallisia huomautuksia tulvasta, voimakkaasta melusta, korkeasta radonista, merkittävästä maanjäristysvaarasta tai huonosta ilmanlaadusta."
                    )}
          </p>
        </div>
        <div className="risk-tiles">
          {tiles.map((t) => (
            <a key={t.key} href={t.href} className={`risk-tile is-${t.sev}`}>
              <span className="risk-tile-top">
                <RiskIcon kind={t.key} />
                <span className="risk-tile-name">{t.shortName}</span>
              </span>
              <span className="risk-tile-val">{t.rich.anchorValue}</span>
              <span className={`risk-tile-sev sev-${t.sev}`}>{sevLabel(t.sev)}</span>
              <span className="risk-tile-head">{t.rich.headline}</span>
            </a>
          ))}
        </div>
        <details className="visit-checklist" open={flaggedCount > 0}>
          <summary>{tx(lang, "Qué mirar en la visita (5 puntos)", "What to check on the visit (5 points)", "Worauf Sie bei der Besichtigung achten sollten (5 Punkte)", "Mitä tarkistaa katselmuksessa (5 kohtaa)")}</summary>
          <ul>
            {[...tiles].sort((a, b) => (a.sev === "ok" ? 1 : 0) - (b.sev === "ok" ? 1 : 0)).map((t) => (
              <li key={t.key} className={t.sev !== "ok" ? "is-flagged" : ""}>
                <strong>{t.rich.category}.</strong> {t.help.visitTip}{" "}
                <a href={t.rich.guideHref} className="guide-inline-link">{t.rich.guideLabel} →</a>
              </li>
            ))}
          </ul>
        </details>
        <div className="src-legend" role="note">
          <span>{tx(lang, "Cómo leer la ficha:", "How to read it:", "So lesen Sie den Bericht:", "Näin luet raportin:")}</span>
          <span><span className="src-tag src-oficial">{tx(lang, "Dato oficial", "Official data", "Amtliche Daten", "Virallinen tieto")}</span> {tx(lang, "registro público", "public record", "öffentliches Register", "julkinen rekisteri")}</span>
          <span><span className="src-tag src-calculo">{tx(lang, "Cálculo", "Calculation", "Berechnung", "Laskelma")}</span> {tx(lang, "estimado para este edificio con su geometría 3D", "estimated for this building with 3D geometry", "geschätzt für dieses Gebäude mittels 3D-Geometrie", "arvioitu tälle rakennukselle 3D-geometrian avulla")}</span>
          <span><span className="src-tag src-ejemplo">{tx(lang, "Ejemplo", "Example", "Beispiel", "Esimerkki")}</span> {tx(lang, "dibujo para imaginarlo, no es tu dato", "a drawing to picture it, not your data", "Zeichnung zur Veranschaulichung, nicht Ihr Wert", "havainnekuva, ei sinun tietosi")}</span>
        </div>
      </section>

      {/* Lo que tiene aviso va justo después del resumen */}
      {riskBlocks.filter((b) => b.bad).map((b) => riskNode(b.id))}

      {/* SOL Y EDIFICIO: maqueta a la izquierda, datos y orientación a la derecha */}
      <section id="sec-edificio" className="ficha-sec" ref={sunSectionRef}>
        {eyebrow("sec-edificio")}
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card" style={{ borderTop: "2px solid #0B1220" }}>
            <div style={{ marginBottom: 10 }}>
              <div className="title-with-tag">
                <h3 style={{ margin: 0 }}>{tx(lang, "Sol y sombras en 3D", "Sun and shadows in 3D", "Sonne und Schatten in 3D", "Aurinko ja varjot 3D:nä")}</h3>
                <span className="src-tag src-calculo">{tx(lang, "Cálculo", "Calculation", "Berechnung", "Laskelma")}</span>
              </div>
              <p className="hint">
                {tx(
                  lang,
                  "Volúmenes de Catastro y posición real del sol: las sombras se calculan para este edificio.",
                  "Cadastre volumes and the real sun position: shadows are calculated for this building.",
                  "Volumina aus dem Catastro und der tatsächliche Sonnenstand: Die Schatten werden für dieses Gebäude berechnet.",
                  "Catastron rakennusmassat ja auringon todellinen asema: varjot lasketaan tälle rakennukselle."
                )}
              </p>
            </div>
            <Suspense fallback={<div className="map-frame" aria-hidden="true" />}>
            <Sun3DViewer
              property={prop}
              lang={lang}
              canvasRef={mapCanvasRef}
              month={selectedMonth}
              onMonthChange={setSelectedMonth}
              waterOverlay={waterOverlay}
              onWaterOverlayChange={setWaterOverlay}
            />
            </Suspense>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="grid-4 kpi-grid">
              <div className="card">
                <div className="metric-k">{tx(lang, "Año de construcción", "Year built", "Baujahr", "Rakennusvuosi")}</div>
                <div className="metric-v">
                  {prop.building.builtYear ? <NumberTicker value={prop.building.builtYear} locale={LOCALES[lang]} /> : "-"}
                </div>
                {prop.building.builtYear ? (
                  <YearRuler year={prop.building.builtYear} avg={spainAvgYear} lang={lang} />
                ) : (
                  <div className="metric-sub">{prop.building.useLabel || (tx(lang, "Edificio residencial", "Residential", "Wohngebäude", "Asuinrakennus"))}</div>
                )}
              </div>
              <div className="card">
                <div className="metric-k">{tx(lang, "Plantas totales", "Total floors", "Geschosse gesamt", "Kerroksia yhteensä")}</div>
                <div className="metric-v">
                  {prop.building.floorsAboveGround ? <NumberTicker value={prop.building.floorsAboveGround} /> : "-"}
                </div>
                <div className="metric-sub">
                  {prop.building.floorsAboveGround
                    ? tx(
                      lang,
                      `${["Edificio bajo (media urbana: 4 a 5 plantas)", "En la media urbana (4 a 5 plantas)", "Más alto que la media urbana (4 a 5 plantas)"][floorsBand]}${prop.building.dwellings ? ` · ${prop.building.dwellings} viviendas` : ""}`,
                      `${["Low-rise vs 4 to 5 floor avg", "Matches 4 to 5 floor avg", "Above 4 to 5 floor avg"][floorsBand]}${prop.building.dwellings ? ` · ${prop.building.dwellings} units` : ""}`,
                      `${["Niedriges Gebäude (Stadtdurchschnitt: 4 bis 5 Geschosse)", "Im Stadtdurchschnitt (4 bis 5 Geschosse)", "Höher als der Stadtdurchschnitt (4 bis 5 Geschosse)"][floorsBand]}${prop.building.dwellings ? ` · ${prop.building.dwellings} Wohnungen` : ""}`,
                      `${["Matala rakennus (kaupunkien keskiarvo: 4-5 kerrosta)", "Kaupunkien keskiarvon tasolla (4-5 kerrosta)", "Keskiarvoa korkeampi (4-5 kerrosta)"][floorsBand]}${prop.building.dwellings ? ` · ${prop.building.dwellings} asuntoa` : ""}`
                    )
                    : tx(lang, "Plantas por encima de la calle", "Floors above ground", "Geschosse über Straßenniveau", "Kerrokset katutason yläpuolella")}
                </div>
              </div>
              <div className="card">
                <div className="metric-k">{tx(lang, "Parcela del edificio", "Building plot", "Gebäudegrundstück", "Rakennuksen tontti")}</div>
                <div className="metric-v">
                  {prop.building.footprintM2 ? <NumberTicker value={prop.building.footprintM2} suffix=" m²" /> : "-"}
                </div>
                <div className="metric-sub">
                  {prop.building.footprintM2
                    ? tx(
                      lang,
                      prop.building.footprintM2 < 200
                        ? `Parcela compacta (media bloque urbano ~350 m²)`
                        : `${prop.building.builtAreaM2 ? `${prop.building.builtAreaM2.toLocaleString("es-ES")} m² construidos · ` : ""}media urbana ~350 m²`,
                      `${prop.building.builtAreaM2 ? `${prop.building.builtAreaM2.toLocaleString("en-US")} m² built · ` : ""}vs ~350 m² avg`,
                      prop.building.footprintM2 < 200
                        ? `Kompaktes Grundstück (städtischer Block im Schnitt ca. 350 m²)`
                        : `${prop.building.builtAreaM2 ? `${prop.building.builtAreaM2.toLocaleString("de-DE")} m² bebaut · ` : ""}Stadtdurchschnitt ca. 350 m²`,
                      prop.building.footprintM2 < 200
                        ? `Kompakti tontti (kaupunkikorttelin keskiarvo noin 350 m²)`
                        : `${prop.building.builtAreaM2 ? `${prop.building.builtAreaM2.toLocaleString("fi-FI")} m² rakennettu · ` : ""}kaupunkien keskiarvo noin 350 m²`
                    )
                    : tx(lang, "Medición oficial de Catastro", "Official Cadastre figure", "Amtliche Angabe des Catastro", "Catastron virallinen mitta")}
                </div>
              </div>
              <div className="card">
                <div className="metric-k">{tx(lang, "Luz en diciembre / junio", "Daylight Dec / Jun", "Tageslicht im Dezember / Juni", "Päivänvalo joulu-/kesäkuussa")}</div>
                <div className="metric-v">
                  {fmtDec(prop.building.sunSummary.dec21Hours, lang, 1)}&nbsp;h / {fmtDec(prop.building.sunSummary.jun21Hours, lang, 1)}&nbsp;h
                </div>
                <div className="metric-sub">
                  {tx(lang, "Horas de luz del día, de amanecer a atardecer (el sol directo está en la maqueta)", "Daylight hours, sunrise to sunset (direct sun is in the 3D model)", "Tageslichtstunden von Sonnenaufgang bis Sonnenuntergang (die direkte Sonne sehen Sie im 3D-Modell)", "Päivänvalon tunnit auringonnoususta laskuun (suora auringonpaiste näkyy 3D-mallissa)")}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="title-with-tag">
                <h3 style={{ margin: 0 }}>{tx(lang, "Orientación de las fachadas", "Facade orientation", "Ausrichtung der Fassaden", "Julkisivujen ilmansuunta")}</h3>
                <span className="src-tag src-calculo">{tx(lang, "Cálculo", "Calculation", "Berechnung", "Laskelma")}</span>
              </div>
              <p className="hint" style={{ marginBottom: 10 }}>{tx(lang, "Pulsa una fachada para ver a qué horas le da el sol", "Tap a facade to see when it gets sun", "Tippen Sie auf eine Fassade, um zu sehen, wann sie Sonne bekommt", "Napauta julkisivua nähdäksesi, milloin siihen paistaa aurinko")}</p>
              <CompassSvg footprint={prop.building.footprintGeoJson} facades={prop.building.facades} lang={lang} />
            </div>
          </div>
        </div>
      </section>

      {/* Riesgos sin aviso, antes de las gráficas anuales */}
      {riskBlocks.filter((b) => !b.bad).map((b) => riskNode(b.id))}

      {/* JUNTA OPEN SUMMARY STRIP OR UNLOCK GATE OR FULL UNLOCKED MAP + 1956 AERIAL + MUNICIPAL + PDF */}
      {isJuntaMode && !isUnlocked ? (
        <section className="card card-muted" style={{ marginTop: 24, borderTop: "2px solid #1446A0" }}>
          <h2 style={{ fontSize: "1.45rem", margin: "0 0 8px" }}>
            {tx(lang, "¿Quieres comprobar tu propia vivienda con la foto aérea de 1956 y descargar el PDF?", "Want to check your own apartment with 1956 aerial maps & export PDF?", "Möchten Sie Ihre eigene Wohnung mit dem Luftbild von 1956 prüfen und das PDF herunterladen?", "Haluatko tarkistaa oman asuntosi vuoden 1956 ilmakuvalla ja ladata PDF-raportin?")}
          </h2>
          <p style={{ margin: "0 0 14px", color: "#334155" }}>
            {tx(
              lang,
              "Este enlace para vecinos deja abiertos los datos del bloque sin pedir correo ni registro. Si quieres comparar hasta 5 viviendas personales o ver la foto aérea de 1956, abre la ficha individual gratuita.",
              "This community link keeps building telemetry open with no registration required. Open the personal property view to unlock 1956 imagery and PDF export.",
              "Dieser Link für Nachbarn zeigt die Daten des Gebäudes offen, ohne E-Mail oder Registrierung. Wenn Sie bis zu 5 eigene Wohnungen vergleichen oder das Luftbild von 1956 sehen möchten, öffnen Sie den kostenlosen persönlichen Objektbericht.",
              "Tämä naapureille tarkoitettu linkki näyttää rakennuksen tiedot avoimesti ilman sähköpostia tai rekisteröitymistä. Jos haluat vertailla enintään 5 omaa asuntoa tai nähdä vuoden 1956 ilmakuvan, avaa ilmainen henkilökohtainen asuntoraportti."
            )}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-cobalt btn-sm"
              onClick={() => onNavigate(`${routePath(lang, "property")}?rc=${encodeURIComponent(prop.rc)}&lat=${prop.lat}&lon=${prop.lon}&q=${encodeURIComponent(prop.address)}`)}
            >
              {tx(lang, "Abrir ficha completa personal", "Open personal full dossier", "Persönlichen Objektbericht öffnen", "Avaa henkilökohtainen asuntoraportti")}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate(`/${lang}/`)}>
              {tx(lang, "Analizar otra dirección", "Search another address", "Andere Adresse prüfen", "Tarkista toinen osoite")}
            </button>
          </div>
        </section>
      ) : !isUnlocked ? (
        <section className="paywall-box">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
            <div>
              <div className="badge badge-medium" style={{ marginBottom: 10 }}>
                {tx(lang, "Acceso de prueba 30 días sin tarjeta ni renovación automática", "30-day free trial · No card, no auto-renewal", "30 Tage kostenlos testen, ohne Karte und ohne automatische Verlängerung", "30 päivän kokeilu ilman korttia ja automaattista uusiutumista")}
              </div>
              <h2 style={{ fontSize: "1.7rem", marginBottom: 6 }}>
                {tx(
                  lang,
                  "Desbloquea el mapa calle a calle de inundación, la foto aérea de 1956 y el dossier PDF",
                  "Unlock the street-level flood map, 1956 aerial timeline & 3-page Executive PDF",
                  "Schalten Sie die straßengenaue Hochwasserkarte, das Luftbild von 1956 und das PDF-Dossier frei",
                  "Avaa katutason tulvakartta, vuoden 1956 ilmakuva ja PDF-raportti"
                )}
              </h2>
              <p style={{ margin: 0, color: "#475569", maxWidth: "68ch", fontSize: "1rem" }}>
                {tx(
                  lang,
                  "Comprueba directamente en el mapa qué calles rodean la parcela, desliza la foto aérea de 1956 sobre la actual, guarda hasta 5 pisos en el comparador y descarga el PDF.",
                  "Inspect street-level official water maps around this block, drag the 1956 aerial photo over today, compare up to 5 homes and export the 3-page PDF dossier.",
                  "Prüfen Sie direkt auf der Karte, welche Straßen das Grundstück umgeben, schieben Sie das Luftbild von 1956 über das aktuelle, speichern Sie bis zu 5 Wohnungen im Vergleich und laden Sie das PDF herunter.",
                  "Katso kartalta, mitkä kadut ympäröivät tonttia, liu'uta vuoden 1956 ilmakuva nykyisen päälle, tallenna enintään 5 asuntoa vertailuun ja lataa PDF-raportti."
                )}
              </p>
            </div>
          </div>

          <div className="blurred-preview">
            <div className="blurred-content grid-3">
              <div>{tx(lang, "Mapa exacto del agua (10, 100 y 500 años)", "Street Flood Layers (10, 100 & 500-year polygons)", "Genaue Wasserkarte (10, 100 und 500 Jahre)", "Tarkka vesikartta (10, 100 ja 500 vuotta)")}</div>
              <div>{tx(lang, "Fotografía histórica de 1956 frente a hoy", "1956 Aerial Survey interactive before/after slider", "Historisches Luftbild von 1956 im Vergleich zu heute", "Historiallinen kuva vuodelta 1956 verrattuna nykyiseen")}</div>
              <div>{tx(lang, "Dossier ejecutivo de 3 páginas con gráficas", "3-Page Executive PDF dossier with vector charts", "3-seitiges Kurz-Dossier mit Grafiken", "3-sivuinen tiivis raportti kaavioineen")}</div>
            </div>
          </div>

          {session ? (
            <div style={{ marginTop: 18 }}>
              <p style={{ margin: "0 0 10px", fontSize: "1rem" }}>
                {tx(
                  lang,
                  `Sesión activa (${session.email}) · Quedan ${session.daysLeft} días · Has desbloqueado ${session.quotaUsed} de ${session.quotaLimit} viviendas.`,
                  `Active trial (${session.email}) · ${session.daysLeft} days left · ${session.quotaUsed} of ${session.quotaLimit} homes unlocked.`,
                  `Aktive Sitzung (${session.email}) · Noch ${session.daysLeft} Tage · ${session.quotaUsed} von ${session.quotaLimit} Wohnungen freigeschaltet.`,
                  `Istunto aktiivinen (${session.email}) · ${session.daysLeft} päivää jäljellä · ${session.quotaUsed}/${session.quotaLimit} asuntoa avattu.`
                )}
              </p>
              <button type="button" className="btn btn-cobalt" disabled={submitting} onClick={handleUnlockExistingSession}>
                {submitting
                  ? tx(lang, "Desbloqueando...", "Unlocking...", "Wird freigeschaltet ...", "Avataan...")
                  : tx(lang, "Desbloquear esta vivienda (usa 1 de 5 incluidas)", "Unlock this property (uses 1 of 5 free)", "Diese Wohnung freischalten (1 von 5 inklusive)", "Avaa tämä asunto (käyttää 1 sisältyvästä 5:stä)")}
              </button>
              {unlockError && <p style={{ color: "#B91C1C", marginTop: 10 }}>{unlockError}</p>}
            </div>
          ) : (
            <form onSubmit={handleRegisterAndUnlock} style={{ marginTop: 18 }}>
              <div className="form-grid">
                <div className="field">
                  <label>{tx(lang, "Tu correo (desbloqueo inmediato en este navegador)", "Your email (instant browser unlock)", "Ihre E-Mail (sofortige Freischaltung in diesem Browser)", "Sähköpostisi (avaus heti tässä selaimessa)")}</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@correo.com" />
                </div>
                <div className="field">
                  <label>{tx(lang, "¿En qué ciudad buscas vivienda?", "Which city are you searching in?", "In welcher Stadt suchen Sie eine Wohnung?", "Missä kaupungissa etsit asuntoa?")}</label>
                  <input type="text" required value={cityInterest} onChange={(e) => setCityInterest(e.target.value)} placeholder={prop.municipality || "Valencia"} />
                </div>
                <div className="field">
                  <label>{tx(lang, "¿Qué vas a hacer en los próximos 6 meses?", "Your plan in the next 6 months?", "Was haben Sie in den nächsten 6 Monaten vor?", "Mitä aiot tehdä seuraavien 6 kuukauden aikana?")}</label>
                  <select value={intentType} onChange={(e) => setIntentType(e.target.value)}>
                    <option value="buy_6m">{tx(lang, "Comprar vivienda", "Buy a property", "Wohnung kaufen", "Ostaa asunto")}</option>
                    <option value="rent_6m">{tx(lang, "Alquilar piso", "Rent an apartment", "Wohnung mieten", "Vuokrata asunto")}</option>
                    <option value="owner_check">{tx(lang, "Comprobar mi casa actual", "Check my current home", "Meine aktuelle Wohnung prüfen", "Tarkistaa nykyinen kotini")}</option>
                    <option value="pro_agent">{tx(lang, "Trabajo en inmobiliaria / asesoría", "Real estate / advisor", "Ich arbeite in der Immobilien- oder Beratungsbranche", "Työskentelen kiinteistö- tai neuvonta-alalla")}</option>
                  </select>
                </div>
                <div className="field">
                  <label>{tx(lang, "Si tras probarla lanzamos plan de pago, ¿qué preferirías?", "If paid plans launch later, which model fits better?", "Falls wir nach dem Test einen Bezahlplan einführen: Was würden Sie bevorzugen?", "Jos kokeilun jälkeen tulee maksullinen paketti, mikä sopisi sinulle parhaiten?")}</label>
                  <select value={wouldPay} onChange={(e) => setWouldPay(e.target.value)}>
                    <option value="yes_14">{tx(lang, "~15 €/mes mientras busco", "~15 €/mo while searching", "ca. 15 €/Monat während der Suche", "~15 €/kk etsinnän ajan")}</option>
                    <option value="only_one_time">{tx(lang, "Pago único por vivienda", "One-off per property", "Einmalzahlung pro Wohnung", "Kertamaksu asuntoa kohden")}</option>
                    <option value="only_free">{tx(lang, "Solo versión gratuita", "Free version only", "Nur kostenlose Version", "Vain ilmainen versio")}</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <button type="submit" className="btn btn-cobalt" disabled={submitting}>
                  {submitting
                    ? tx(lang, "Activando...", "Activating...", "Wird aktiviert ...", "Aktivoidaan...")
                    : tx(lang, "Desbloquear mapa 1956 y PDF gratis", "Unlock 1956 map & PDF for free", "Karte 1956 und PDF kostenlos freischalten", "Avaa kartta 1956 ja PDF ilmaiseksi")}
                </button>
                <span style={{ fontSize: "1rem", color: "#475569" }}>
                  {tx(lang, "Sin tarjeta ni suscripción. Incluye 5 viviendas durante 30 días.", "No credit card or billing. Includes 5 homes for 30 days.", "Ohne Karte und ohne Abo. Enthält 5 Wohnungen für 30 Tage.", "Ei korttia eikä tilausta. Sisältää 5 asuntoa 30 päiväksi.")}
                </span>
              </div>
              {unlockError && <p style={{ color: "#B91C1C", marginTop: 10 }}>{unlockError}</p>}
            </form>
          )}
        </section>
      ) : (
        <section style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card" id="sec-mapa">
            {eyebrow("sec-mapa")}
            <div className="title-with-tag" style={{ marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>
              {tx(lang, "Mapa calle a calle", "Street by street map", "Karte Straße für Straße", "Kartta katu kerrallaan")}
            </h2>
            <span className="src-tag src-oficial">{tx(lang, "Dato oficial", "Official data", "Amtliche Daten", "Virallinen tieto")}</span>
            </div>
            <Suspense fallback={<div className="map-frame map-frame-embed" aria-hidden="true" />}>
              <FloodNoiseMap lat={prop.lat} lon={prop.lon} lang={lang} />
            </Suspense>
          </div>

          <div className="card" id="sec-precios">
            {eyebrow("sec-precios")}
            <div className="title-with-tag" style={{ marginBottom: 12 }}>
              <h2 style={{ margin: 0 }}>{tx(lang, `Alquiler y renta en ${prop.municipality}`, `Rent and income in ${prop.municipality}`, `Miete und Einkommen in ${prop.municipality}`, `Vuokra ja tulot: ${prop.municipality}`)}</h2>
              <span className="src-tag src-oficial">{tx(lang, "Oficial y mercado", "Official & market", "Amtlich & Markt", "Virallinen & markkina")}</span>
            </div>
            <div className="rent-grid">
              <div className="rent-cell">
                <div className="metric-k">{tx(lang, "Zona tensionada de alquiler", "Rent-capped zone", "Angespannter Wohnungsmarkt (zona tensionada)", "Painealue (zona tensionada)")}</div>
                <div className="rent-val">
                  {prop.municipalityContext.zonaTensionadaParcial
                    ? tx(lang, "Solo en parte del municipio", "Only in part of the municipality", "Nur in einem Teil der Gemeinde", "Vain osassa kuntaa")
                    : prop.municipalityContext.zonaTensionada
                    ? tx(lang, "Sí, con tope legal", "Yes, capped", "Ja, mit gesetzlicher Obergrenze", "Kyllä, laillinen enimmäisvuokra")
                    : tx(lang, "No declarada", "Not declared", "Nicht ausgewiesen", "Ei määritelty")}
                </div>
                <div className="metric-sub">
                  {prop.municipalityContext.zonaTensionadaParcial
                    ? tx(lang, "Mira si tu calle está en la resolución", "Check if your street is in the resolution", "Prüfen Sie, ob Ihre Straße erfasst ist", "Tarkista, kuuluuko katusi päätökseen")
                    : prop.municipalityContext.zonaTensionada
                    ? tx(lang, "Hay tope legal al precio del alquiler", "Legal cap on rent prices", "Es gilt eine gesetzliche Mietobergrenze", "Vuokralle on laillinen enimmäishinta")
                    : tx(lang, "Sin tope legal de alquiler", "No legal rent cap", "Keine gesetzliche Mietobergrenze", "Ei laillista vuokrakattoa")}
                </div>
              </div>
              {prop.municipalityContext.alquilerInfo && (
                <div className="rent-cell rent-calc">
                  <div className="metric-k">{tx(lang, "Alquiler de referencia", "Rental benchmark", "Referenzmiete", "Viitevuokra")}</div>
                  {pricePerM2 ? (
                    <>
                      <div className="rent-val">
                        {fmtDec(pricePerM2, lang, 2)} €/m² × {rentSize} m² = {formatThousands(Math.round(pricePerM2 * rentSize))} {tx(lang, "€/mes", "€/mo", "€/Monat", "€/kk")}
                      </div>
                      <div className="rent-sizes" role="group" aria-label={tx(lang, "Superficie", "Floor area", "Fläche", "Pinta-ala")}>
                        {[60, 80, 100].map((m2) => (
                          <button key={m2} type="button" className={`chip chip-sm ${rentSize === m2 ? "btn-primary" : ""}`} aria-pressed={rentSize === m2} onClick={() => setRentSize(m2)}>
                            {m2} m²
                          </button>
                        ))}
                      </div>
                      <div className="metric-sub">{prop.municipalityContext.alquilerInfo}</div>
                    </>
                  ) : (
                    <div className="rent-val">{prop.municipalityContext.alquilerInfo}</div>
                  )}
                </div>
              )}
              {prop.municipalityContext.rentaNetaMedia && (
                <div className="rent-cell">
                  <div className="metric-k">{tx(lang, "Renta neta media por persona", "Average net annual income", "Durchschnittliches Nettoeinkommen pro Person", "Keskimääräiset nettotulot henkilöä kohden")}</div>
                  <div className="rent-val">{formatThousands(prop.municipalityContext.rentaNetaMedia)} €</div>
                  <div className="metric-sub">
                    {Math.round(((prop.municipalityContext.rentaNetaMedia - (prop.benchmarks?.spainAvgNetIncome ?? 15036)) / (prop.benchmarks?.spainAvgNetIncome ?? 15036)) * 100) >= 0 ? "+" : ""}
                    {Math.round(((prop.municipalityContext.rentaNetaMedia - (prop.benchmarks?.spainAvgNetIncome ?? 15036)) / (prop.benchmarks?.spainAvgNetIncome ?? 15036)) * 100)} % {tx(lang, "frente a España", "vs Spain", "gegenüber Spanien", "verrattuna Espanjaan")}
                  </div>
                </div>
              )}
              {prop.municipalityContext.iravPct && (
                <div className="rent-cell">
                  <div className="metric-k">{tx(lang, "Índice de actualización de alquiler (IRAV)", "Official rent index (IRAV)", "Index zur Mietanpassung (IRAV)", "Vuokrien tarkistusindeksi (IRAV)")}</div>
                  <div className="rent-val">{fmtDec(prop.municipalityContext.iravPct, lang, 1)} %</div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
              <button type="button" className="btn btn-cobalt btn-sm" onClick={() => onNavigate(routePath(lang, "comparator"))}>
                {tx(lang, "Abrir comparador de 5 viviendas", "Open 5-home comparator", "Vergleich für 5 Wohnungen öffnen", "Avaa 5 asunnon vertailu")}
              </button>
            </div>
          </div>

          <details className="card detail-fold">
            <summary>
              <span className="title-with-tag">
                <span>{tx(lang, "Detalle técnico de agua y ruido", "Technical flood and noise detail", "Technische Details zu Wasser und Lärm", "Veden ja melun tekniset tiedot")}</span>
                <span className="src-tag src-oficial">{tx(lang, "Oficial y mercado", "Official & market", "Amtlich & Markt", "Virallinen & markkina")}</span>
              </span>
            </summary>
            <div style={{ marginTop: 12 }}>
            <WaterNoiseComparisonChart property={prop} lang={lang} />
            {prop.flood.matches.length > 0 ? (
              <div className="alert-list" style={{ marginBottom: 12 }}>
                {prop.flood.matches.map((m, idx) => {
                  const hf = humanizeFloodPeriod(m.period, lang);
                  return (
                    <div key={`${m.period}-${m.layer}-${idx}`} style={{ padding: "8px 0", borderBottom: "1px solid #E2E8F0" }}>
                      <div style={{ fontWeight: 700, color: "#0B1220" }}>{hf.title}</div>
                      {Boolean(m.riverOrArea || m.zoneName) && (
                        <div style={{ fontSize: "1rem", color: "#1446A0" }}>{m.riverOrArea || m.zoneName}</div>
                      )}
                      <div style={{ color: "#475569", fontSize: "1rem" }}>{hf.detail}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ margin: "0 0 12px", color: "#0F766E", fontWeight: 600 }}>
                {tx(
                  lang,
                  `Sin afección en los mapas oficiales de inundación a fecha ${new Date().toISOString().slice(0, 10)}.`,
                  `No intersection in official national flood maps as of ${new Date().toISOString().slice(0, 10)}.`,
                  `Keine Betroffenheit in den amtlichen Hochwasserkarten (Stand: ${new Date().toISOString().slice(0, 10)}).`,
                  `Ei merkintää virallisilla tulvakartoilla (tilanne ${new Date().toISOString().slice(0, 10)}).`
                )}
              </p>
            )}

            {prop.noise.matches.length > 0 ? (
              <div className="alert-list">
                {prop.noise.matches.map((n, idx) => (
                  <div key={`${n.source}-${n.emitter || ""}-${idx}`} style={{ padding: "7px 0", borderBottom: "1px solid #E2E8F0" }}>
                    <span style={{ fontWeight: 600, textTransform: "capitalize" }}>{n.source}</span>
                    {" · "}
                    {n.ldenDb ? `${n.ldenDb} dB ${tx(lang, "día", "day", "Tag", "päivä")}` : ""}
                    {n.ldenDb && n.lnDb ? " / " : ""}
                    {n.lnDb ? `${n.lnDb} dB ${tx(lang, "noche", "night", "Nacht", "yö")}` : ""}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, color: "#475569", fontSize: "1rem" }}>
                {tx(lang, "Sin fuente de ruido intenso (igual o superior a 55 dB) registrada.", "No traffic noise contour >= 55 dB recorded.", "Keine starke Lärmquelle (ab 55 dB) registriert.", "Voimakasta melulähdettä (vähintään 55 dB) ei ole rekisteröity.")}
              </p>
            )}
            <p style={{ margin: "12px 0 0", fontSize: "0.875rem", color: "#475569" }}>
              {tx(
                lang,
                "Información orientativa de registros públicos (puede haber cauces menores sin cartografiar). No sustituye tasación ni inspección técnica.",
                "Informative public data only (minor unmapped streams may exist). Does not replace an appraisal or survey.",
                "Orientierende Angaben aus öffentlichen Registern (kleinere Wasserläufe sind möglicherweise nicht kartiert). Ersetzt weder eine Bewertung noch eine technische Prüfung.",
                "Suuntaa antavaa tietoa julkisista rekistereistä (pienempiä vesiuomia ei välttämättä ole kartoitettu). Ei korvaa arviointia eikä teknistä tarkastusta."
              )}
            </p>
            </div>
          </details>
        </section>
      )}

      {/* LUZ DEL AÑO Y PLACAS: después de los riesgos y el mapa */}
      <section id="sec-sol" className="ficha-sec">
        {eyebrow("sec-sol")}
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div>
            <DaylightAnnualChart
              lat={prop.lat}
              provinceName={cleanProv}
              provinceAvgLat={prop.benchmarks?.provinceAvgLat}
              municipalityName={prop.municipality}
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
              lang={lang}
            />
            <p className="hint" style={{ marginTop: 8 }}>
              {tx(lang, `Maqueta 3D puesta en ${monthNameEs[selectedMonth - 1]}. `, `3D model set to ${monthNameEn[selectedMonth - 1]}. `, `3D-Modell eingestellt auf ${monthNameDe[selectedMonth - 1]}. `, `3D-malli asetettu: ${monthNameFi[selectedMonth - 1]}. `)}
              <a href="#sec-edificio">{tx(lang, "Ver sombras", "See shadows", "Schatten ansehen", "Näytä varjot")}</a>
            </p>
          </div>
          <SolarYieldChart
            monthlyKwh={prop.solarAndClimate.monthlyKwhPerKwp}
            annualKwhPerKwp={prop.solarAndClimate.annualKwhPerKwp}
            estimatedAnnualKwh={prop.solarAndClimate.estimatedAnnualKwh}
            recommendedKwp={prop.solarAndClimate.recommendedKwp}
            spainSolarAvgKwh={prop.benchmarks?.spainSolarAvgKwh}
            climateZoneText={climateHuman}
            tempText={humanizeTempNormals(prop.solarAndClimate, lang)}
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
            lang={lang}
          />
        </div>
      </section>

      {/* SHARE DIRECTLY BEFORE JUNTA */}
      <section className="card" style={{ marginTop: 22, borderTop: "2px solid #1446A0", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
        <div style={{ flex: "1 1 320px" }}>
          <h2 style={{ fontSize: "1.3rem", margin: "0 0 6px" }}>
            {tx(lang, "¿Compartes este piso con tu pareja, familia o asesor?", "Sharing this property with your partner, family or advisor?", "Teilen Sie diese Wohnung mit Partner, Familie oder Berater?", "Jaatko tämän asunnon kumppanin, perheen tai neuvonantajan kanssa?")}
          </h2>
          <p style={{ margin: 0, color: "#475569", fontSize: "0.96rem" }}>
            {tx(lang, "Envía un enlace directo con esta ficha sin formularios ni registro.", "Send a direct link with this full dossier with no sign-up or forms.", "Senden Sie direkt den Link zu diesem Bericht ohne Formular oder Registrierung.", "Lähetä suora linkki tähän raporttiin ilman lomakkeita tai rekisteröitymistä.")}
          </p>
        </div>
        <button type="button" className="btn btn-cobalt" onClick={copyDirectShareLink}>
          <Share2 size={16} style={{ verticalAlign: "-2px", marginRight: 6 }} />
          {tx(lang, "Compartir esta ficha por WhatsApp o enlace", "Share this report via WhatsApp or link", "Bericht per WhatsApp oder Link teilen", "Jaa raportti WhatsAppissa tai linkillä")}
        </button>
      </section>

      {/* CONTEXTUAL LINKS TO MUNICIPALITY REPORT & GUIDES */}
      <section className="card" style={{ marginTop: 22, borderTop: "2px solid #0B1220" }}>
        <h2 style={{ margin: "0 0 10px" }}>
          {tx(lang, `Más sobre ${prop.municipality} y guías relacionadas`, `More on ${prop.municipality} and related guides`, `Mehr zu ${prop.municipality} und passende Ratgeber`, `Lisää: ${prop.municipality} ja aiheeseen liittyvät oppaat`)}
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {prop.municipalityContext.slug && (
            <>
              <a
                className="chip"
                href={`/${lang}/${PSEO_SLUGS.flood[lang]}/${prop.municipalityContext.slug}`}
              >
                {tx(lang, `Mapa inundable en ${prop.municipality}`, `Flood map in ${prop.municipality}`, `Hochwasserkarte für ${prop.municipality}`, `Tulvakartta: ${prop.municipality}`)}
              </a>
              <a
                className="chip"
                href={`/${lang}/${PSEO_SLUGS.property[lang]}/${prop.municipalityContext.slug}`}
              >
                {tx(lang, `Resumen de vivienda en ${prop.municipality}`, `Property guide in ${prop.municipality}`, `Immobilien-Check für ${prop.municipality}`, `Asuntotarkistus: ${prop.municipality}`)}
              </a>
            </>
          )}
          {(lang === "es"
            ? [
                ...(prop.flood.hasAlert
                  ? [
                      { href: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", label: "Guía: qué hacer si está en zona inundable" },
                      { href: "/es/guias/foto-aerea-1956-vuelo-americano-terreno", label: "Cómo interpretar la foto aérea de 1956" }
                    ]
                  : []),
                ...((prop.noise.maxLnDb || 0) >= 55
                  ? [{ href: "/es/guias/como-saber-si-una-calle-es-ruidosa", label: "Guía: qué revisar si la calle tiene ruido" }]
                  : []),
                ...(prop.radon.zone >= 1
                  ? [{ href: "/es/guias/mapa-gas-radon-espana-viviendas", label: "Guía: gas radón según la planta del piso" }]
                  : []),
                { href: "/es/guias/mejor-orientacion-piso-sol-invierno", label: "Guía: orientación y sombras de edificios vecinos" },
                { href: "/es/guias/que-comprobar-antes-de-firmar-arras", label: "Checklist antes de firmar arras" }
              ]
            : lang === "en"
              ? [
                  ...(prop.flood.hasAlert
                    ? [{ href: "/en/guides/spain-flood-map-explained", label: "Guide: Spain flood risk layers explained" }]
                    : []),
                  { href: "/en/guides/buying-property-spain-checklist", label: "Guide: buying property in Spain checklist" },
                  { href: "/en/guides", label: "All English housing guides" }
                ]
              : [
                  ...(prop.flood.hasAlert
                    ? [
                        { href: guideUrl(lang, "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", ""), label: tx(lang, "", "", "Ratgeber: Was tun, wenn die Immobilie im Überschwemmungsgebiet liegt", "Opas: mitä tehdä, jos asunto on tulva-alueella") },
                        { href: guideUrl(lang, "/es/guias/foto-aerea-1956-vuelo-americano-terreno", ""), label: tx(lang, "", "", "So lesen Sie das Luftbild von 1956", "Näin luet vuoden 1956 ilmakuvaa") }
                      ]
                    : []),
                  ...((prop.noise.maxLnDb || 0) >= 55
                    ? [{ href: guideUrl(lang, "/es/guias/como-saber-si-una-calle-es-ruidosa", ""), label: tx(lang, "", "", "Ratgeber: Was prüfen, wenn die Straße laut ist", "Opas: mitä tarkistaa, jos katu on meluisa") }]
                    : []),
                  ...(prop.radon.zone >= 1
                    ? [{ href: guideUrl(lang, "/es/guias/mapa-gas-radon-espana-viviendas", ""), label: tx(lang, "", "", "Ratgeber: Radon je nach Stockwerk", "Opas: radon kerroksen mukaan") }]
                    : []),
                  { href: guideUrl(lang, "/es/guias/mejor-orientacion-piso-sol-invierno", ""), label: tx(lang, "", "", "Ratgeber: Ausrichtung und Schatten der Nachbargebäude", "Opas: ilmansuunta ja naapurirakennusten varjot") },
                  { href: guideUrl(lang, "/es/guias/que-comprobar-antes-de-firmar-arras", ""), label: tx(lang, "", "", "Checkliste vor dem Anzahlungsvertrag (arras)", "Tarkistuslista ennen varausmaksusopimusta (arras)") },
                  { href: routePath(lang, "guides"), label: tx(lang, "", "", "Alle Ratgeber zu Wohnen in Spanien", "Kaikki Espanjan asumisoppaat") }
                ]
          )
            .slice(0, 5)
            .map((g) => (
              <a key={g.href} className="chip" href={g.href}>
                {g.label}
              </a>
            ))}
        </div>
      </section>

      {/* DEDICATED JUNTA COMMUNITY FORM FOR THIS BUILDING */}
      {!isJuntaMode && (
        <details className="card detail-fold junta-fold" style={{ marginTop: 22 }} open={juntaOpen} onToggle={(e) => setJuntaOpen(e.currentTarget.open)}>
          <summary>{tx(lang, "¿Lo vais a llevar a la junta de vecinos? Prepara un enlace para compartir", "Taking it to the owners meeting? Prepare a link to share", "Nehmen Sie es mit zur Eigentümerversammlung? Erstellen Sie einen Link zum Teilen", "Viekö tämä taloyhtiökokoukseen? Tee jaettava linkki")}</summary>
          <div className="junta-grid" style={{ marginTop: 14 }}>
            <div>
              <h2 style={{ fontSize: "1.4rem", margin: "0 0 10px" }}>
                {tx(lang, "Enlace para la junta de vecinos", "Link for the owners meeting", "Link für die Eigentümerversammlung", "Linkki taloyhtiökokoukselle")}
              </h2>
              <p style={{ color: "#334155", margin: 0 }}>
                {tx(
                  lang,
                  `Prepara un enlace limpio para compartir con los propietarios de ${prop.address} con el sol de cubierta y el estado de agua y ruido, sin exigir registro a quien lo abra.`,
                  `Generate a clean shared link for owners at ${prop.address} covering roof solar potential, exterior noise and flood check without sign-up.`,
                  `Erstellen Sie einen sauberen Link, den Sie mit den Eigentümern von ${prop.address} teilen können: mit Dachsonne sowie Status zu Wasser und Lärm, ohne dass sich jemand registrieren muss.`,
                  `Tee siisti linkki jaettavaksi kohteen ${prop.address} omistajille: katon aurinko sekä veden ja melun tilanne, ilman rekisteröitymistä.`
                )}
              </p>
            </div>
            {juntaOpen && <JuntaForm key={prop.rc} lang={lang} prop={prop} defaultEmail={session?.email || ""} />}
          </div>
        </details>
      )}
      {!isAnonCardMode && (
        <p style={{ margin: "14px 0 4px", fontSize: "0.82rem", color: "#64748B", lineHeight: 1.45 }}>
          {tx(
            lang,
            "Información orientativa a partir de registros públicos (puede haber cauces, ruidos o incidencias sin cartografiar). No sustituye informe técnico, tasación ni nota simple. ",
            "Informative guidance from public records (unmapped streams, local noise or issues may exist). Does not replace a technical survey, valuation or Land Registry extract. ",
            "Orientierende Angaben aus öffentlichen Registern (nicht kartierte Wasserläufe oder lokaler Lärm möglich). Ersetzt weder Gutachten, Bewertung noch Grundbuchauszug. ",
            "Suuntaa antavaa tietoa julkisista rekistereistä (kartoittamattomia uomia tai paikallista melua voi esiintyä). Ei korvaa kuntotarkastusta, arviota eikä rekisteriotetta. "
          )}
          <a href={`${legalHref("legal", lang)}#limites-datos`} style={{ color: "#475569" }}>
            {tx(lang, "Ver fuentes y límites", "Sources and limits", "Quellen und Grenzen", "Lähteet ja rajoitukset")}
          </a>
        </p>
      )}
      {!isAnonCardMode && <BugReportLink lang={lang} ctx={{ address: displayAddress, rc: prop.rc.startsWith("COORD_") ? "" : prop.rc, query: q }} />}
      {!isAnonCardMode && <SupportCard lang={lang} />}
    </main>
  );
};
