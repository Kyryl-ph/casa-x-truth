import React, { useEffect, useRef, useState } from "react";
import { tx, routePath, type Lang } from "../i18n";
import { CoordsHelpLink } from "./CoordsHelp";

interface Candidate {
  id: string;
  type: string;
  label: string;
  muni: string;
  province: string;
  postalCode: string;
  isForal: boolean;
}

const CC_CANDIDATES = "https://www.cartociudad.es/geocoder/api/geocoder/candidates";
const FORAL_PREFIXES = ["01", "20", "31", "48"];
const COORDS_RE = /^\s*(-?\d{1,2}\.\d{2,})\s*[,;\s]\s*(-?\d{1,3}\.\d{2,})\s*$/;
const BARE_NUMBER_RE = /^\d{1,4}[a-z]?$/i;
const URL_RE = /https?:\/\/\S+/i;
const suggestionCache = new Map<string, Candidate[]>();

function looksLikeCoords(val: string): boolean {
  const s = val
    .replace(/[\u0000-\u001F\u007F\uE000-\uF8FF\u200B-\u200F\uFEFF]/g, " ")
    .trim()
    .replace(/^[\(\[]\s*|\s*[\)\]]$/g, "")
    .trim();
  if (!s) return false;
  if (COORDS_RE.test(s)) return true;
  if (/^-?\d{1,2},\d{3,}\s*[,;\s]+\s*-?\d{1,3},\d{3,}$/.test(s)) return true;
  if (/^-?\d{1,2}[.,\s]\d{4,}\s*[,;]\s*-?\d{1,3}[.,\s]\d{4,}$/.test(s)) return true;
  if (/[°º]\s*['’′]?.*[NS].*[EWO]/i.test(s) || /^[NS]\s*\d.*[EWO]\s*\d/i.test(s)) return true;
  return false;
}

function normPlain(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function isInSpainCoords(lat: number, lon: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lon) && lat > 27 && lat < 44.5 && lon > -18.5 && lon < 4.7 && !(lat === 0 && lon === 0);
}

function formatCandidateQuery(c: Candidate): string {
  const lbl = c.label.trim();
  const muni = c.muni.trim();
  const prov = c.province.trim();
  if (c.type === "municipio" || c.type === "poblacion") {
    const base = muni || lbl;
    if (!base) return prov;
    if (prov && !normPlain(base).includes(normPlain(prov))) return `${base}, ${prov}`;
    return base;
  }
  const parts: string[] = [];
  if (lbl) {
    parts.push(lbl);
    if (muni && !normPlain(lbl).includes(normPlain(muni))) parts.push(muni);
  } else if (muni) {
    parts.push(muni);
  }
  const joined = normPlain(parts.join(" "));
  if (prov && !joined.includes(normPlain(prov))) parts.push(prov);
  return parts.filter(Boolean).join(", ");
}

/**
 * Las sugerencias se piden directamente al callejero oficial desde el navegador: cada pulsación
 * que pasaba por nuestro Worker gastaba el límite diario de peticiones. Si falla o no devuelve nada
 * en búsquedas largas, recurre al Worker (que resuelve localidades como Pola de Siero -> Siero).
 */
async function fetchSuggestions(q: string, signal: AbortSignal): Promise<Candidate[]> {
  const hit = suggestionCache.get(q);
  if (hit) return hit;
  let list: Candidate[];
  try {
    const r = await fetch(`${CC_CANDIDATES}?q=${encodeURIComponent(q)}&limit=8`, { signal });
    if (!r.ok) throw new Error(`CartoCiudad ${r.status}`);
    const raw = (await r.json()) as Array<Record<string, unknown>>;
    list = raw.map((d) => {
      const code = String(d.provinceCode || String(d.muniCode || "").slice(0, 2) || String(d.postalCode || "").slice(0, 2) || "").padStart(2, "0");
      return {
        id: String(d.id || ""),
        type: String(d.type || ""),
        label: String(d.address || ""),
        muni: String(d.muni || ""),
        province: String(d.province || ""),
        postalCode: String(d.postalCode || ""),
        isForal: FORAL_PREFIXES.includes(code)
      };
    });
    if (list.length === 0 && q.trim().length >= 8 && /\s/.test(q.trim())) {
      const rApi = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, { signal });
      if (rApi.ok) list = ((await rApi.json()) as { results?: Candidate[] }).results || [];
    }
  } catch (e) {
    if (signal.aborted) throw e;
    const r = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, { signal });
    list = ((await r.json()) as { results?: Candidate[] }).results || [];
  }
  if (list.length) suggestionCache.set(q, list);
  return list;
}

interface NearbyItem {
  rc: string;
  label: string;
  distM: number;
}

interface SearchBoxProps {
  lang: Lang;
  initialValue?: string;
  placeholder?: string;
  buttonLabel?: string;
  showLinkHint?: boolean;
  onOpenMap?: () => void;
  onSelectAddress: (params: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => void;
  /** Segundo botón junto al principal: envía la misma búsqueda a otra acción (p. ej. "Ver edificio"). */
  secondaryAction?: {
    label: string;
    onSelect: (params: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => void;
  };
}

export const SearchBox: React.FC<SearchBoxProps> = ({
  lang,
  initialValue = "",
  placeholder,
  buttonLabel,
  showLinkHint = false,
  onOpenMap,
  onSelectAddress,
  secondaryAction
}) => {
  const secondaryModeRef = useRef(false);
  const [query, setQuery] = useState(initialValue);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [pickHint, setPickHint] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearby, setNearby] = useState<{ lat: number; lon: number; items: NearbyItem[] } | null>(null);
  const nearbyReqRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pickedStreetRef = useRef<{ text: string; id: string; type: string } | null>(null);
  const lastPickedContextRef = useRef<{ streetPart: string; muniPart: string } | null>(null);
  const lastSubmitRef = useRef<{ sig: string; ts: number }>({ sig: "", ts: 0 });
  const hasGeolocation = typeof navigator !== "undefined" && "geolocation" in navigator;

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
        setNearby(null);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => {
      document.removeEventListener("click", onDocClick);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const emitSelect = (params: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => {
    const useSecondary = secondaryModeRef.current && !!secondaryAction;
    const sig = `${useSecondary ? "2" : "1"}|${params.q}|${params.id || ""}|${params.lat ?? ""}|${params.lon ?? ""}`;
    const now = Date.now();
    if (lastSubmitRef.current.sig === sig && now - lastSubmitRef.current.ts < 900) return;
    lastSubmitRef.current = { sig, ts: now };
    if (useSecondary && secondaryAction) secondaryAction.onSelect(params);
    else onSelectAddress(params);
  };

  const pickCandidate = (c: Candidate) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    abortRef.current?.abort();
    setSearching(false);
    setCandidates([]);
    setOpen(false);
    setNoResults(false);
    setActiveIdx(-1);
    setGeoError(null);

    if (c.type === "municipio" || c.type === "poblacion") {
      pickedStreetRef.current = null;
      lastPickedContextRef.current = null;
      const city = formatCandidateQuery(c) || c.muni || c.label;
      const nextVal = city ? `, ${city}` : query.trim();
      setQuery(nextVal);
      setPickHint(
        tx(
          lang,
          "Escribe la calle y el número delante de la ciudad.",
          "Type the street and number before the city.",
          "Geben Sie Straße und Hausnummer vor der Stadt ein.",
          "Kirjoita katu ja numero ennen kaupunkia."
        )
      );
      window.setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.setSelectionRange(0, 0);
        }
      }, 0);
      return;
    }

    const full = formatCandidateQuery(c) || query.trim();
    if (c.type === "callejero" && c.label) {
      // "Calle Mayor, Paterna" con el cursor detrás de la calle: el número cae en su sitio
      // (antes se escribía al final, "..., València/Valencia 1", y la búsqueda fallaba).
      const streetPart = c.label.split(",")[0].trim();
      const muniPart = c.muni.trim();
      const text = muniPart && !normPlain(streetPart).includes(normPlain(muniPart)) ? `${streetPart}, ${muniPart}` : streetPart || full;
      pickedStreetRef.current = c.id ? { text, id: c.id, type: c.type } : null;
      lastPickedContextRef.current = streetPart ? { streetPart, muniPart } : null;
      setQuery(text);
      window.setTimeout(() => {
        if (inputRef.current) {
          const pos = streetPart ? streetPart.length : text.length;
          inputRef.current.focus();
          inputRef.current.setSelectionRange(pos, pos);
        }
      }, 0);
      setPickHint(
        tx(
          lang,
          "Escribe el número del portal (el cursor ya está en su sitio) o pulsa Ver edificio.",
          "Type the house number (the cursor is already in place) or press Run 3D check.",
          "Geben Sie die Hausnummer ein (der Cursor steht schon richtig) oder starten Sie die Prüfung.",
          "Kirjoita talon numero (kursori on jo oikeassa kohdassa) tai paina tarkista."
        )
      );
      inputRef.current?.focus();
      return;
    }

    pickedStreetRef.current = c.id ? { text: full, id: c.id, type: c.type } : null;
    lastPickedContextRef.current = null;
    setPickHint(null);
    setQuery(full);
    emitSelect({ q: full, id: c.id, type: c.type });
  };

  const onChange = (val: string) => {
    setQuery(val);
    setNoResults(false);
    setActiveIdx(-1);
    setPickHint(null);
    setGeoError(null);
    pickedStreetRef.current = null;
    const trimmed = val.trim();
    if (lastPickedContextRef.current) {
      const keep =
        trimmed === "" ||
        BARE_NUMBER_RE.test(trimmed) ||
        normPlain(trimmed).includes(normPlain(lastPickedContextRef.current.streetPart));
      if (!keep) lastPickedContextRef.current = null;
    }
    if (timerRef.current) window.clearTimeout(timerRef.current);
    abortRef.current?.abort();
    if (trimmed.length < 4 || URL_RE.test(trimmed) || looksLikeCoords(trimmed)) {
      setCandidates([]);
      setSearching(false);
      setOpen(false);
      return;
    }
    timerRef.current = window.setTimeout(async () => {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setSearching(true);
      try {
        const list = await fetchSuggestions(trimmed, ctrl.signal);
        if (ctrl.signal.aborted) return;
        setCandidates(list);
        setOpen(true);
        setNoResults(list.length === 0);
      } catch {
        if (!ctrl.signal.aborted) {
          setCandidates([]);
          setNoResults(false);
        }
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 350);
  };

  /** Pregunta cuál de las direcciones oficiales cercanas es la casa; si no hay lista, usa el punto GPS como antes. */
  const askWhichHouse = async (lat: number, lon: number, acc?: number) => {
    const label = `${lat}, ${lon}`;
    const reqId = ++nearbyReqRef.current;
    setNearbyLoading(true);
    let items: NearbyItem[] = [];
    try {
      const accParam = acc !== undefined && Number.isFinite(acc) && acc > 0 ? `&acc=${Math.round(acc)}` : "";
      const r = await fetch(`/api/nearby?lat=${lat}&lon=${lon}${accParam}`, { signal: AbortSignal.timeout(9000) });
      if (r.ok) {
        const d = (await r.json()) as { results?: NearbyItem[] };
        items = (d.results || [])
          .filter((x) => x && typeof x.rc === "string" && typeof x.label === "string" && Number.isFinite(Number(x.distM)))
          .slice(0, 20);
      }
    } catch {
      items = [];
    }
    if (reqId !== nearbyReqRef.current) return;
    setNearbyLoading(false);
    if (items.length === 0) {
      setQuery(label);
      emitSelect({ q: label, lat, lon });
      return;
    }
    setNearby({ lat, lon, items });
  };

  const pickNearby = (it: NearbyItem) => {
    setNearby(null);
    setQuery(it.label);
    emitSelect({ q: it.label, id: it.rc, type: "rc" });
  };

  const pickNearbyNone = () => {
    if (!nearby) return;
    const href = `${routePath(lang, "map")}?lat=${nearby.lat}&lon=${nearby.lon}&z=18`;
    setNearby(null);
    window.location.assign(href);
  };

  const handleUseLocation = () => {
    if (!hasGeolocation || geoLoading || nearbyLoading) return;
    setGeoLoading(true);
    setGeoError(null);
    setOpen(false);
    setNearby(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lon = Number(pos.coords.longitude.toFixed(6));
        if (!isInSpainCoords(lat, lon)) {
          setGeoError(
            tx(
              lang,
              "Tu ubicación actual está fuera de España (los datos oficiales cubren territorio español).",
              "Your current location is outside Spain (official data covers Spanish territory).",
              "Ihr aktueller Standort liegt außerhalb Spaniens.",
              "Nykyinen sijaintisi on Espanjan ulkopuolella."
            )
          );
          return;
        }
        void askWhichHouse(lat, lon, pos.coords.accuracy);
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === 1) {
          setGeoError(
            tx(
              lang,
              "Permiso de ubicación denegado en el navegador.",
              "Location permission was denied in your browser.",
              "Standortberechtigung im Browser verweigert.",
              "Sijaintilupa evättiin selaimessa."
            )
          );
        } else {
          setGeoError(
            tx(
              lang,
              "No pudimos obtener tu ubicación ahora mismo. Escribe tu calle o pégala desde Google Maps.",
              "Could not read your location right now. Type the street or paste a Google Maps link.",
              "Standort konnte nicht ermittelt werden. Geben Sie die Straße ein.",
              "Sijaintia ei saatu haettua juuri nyt. Kirjoita katuosoite."
            )
          );
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSubmit();
  };

  const runSubmit = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    abortRef.current?.abort();
    setSearching(false);

    if (open && activeIdx >= 0 && candidates[activeIdx]) {
      const c = candidates[activeIdx];
      setCandidates([]);
      setOpen(false);
      emitSelect({ q: formatCandidateQuery(c) || trimmed, id: c.id, type: c.type });
      return;
    }
    if (open && candidates[0] && candidates[0].type === "portal" && candidates[0].id) {
      const c = candidates[0];
      setCandidates([]);
      setOpen(false);
      emitSelect({ q: formatCandidateQuery(c) || trimmed, id: c.id, type: c.type });
      return;
    }
    setOpen(false);

    const coordMatch = trimmed.match(COORDS_RE);
    if (coordMatch) {
      const lat = Number(coordMatch[1]);
      const lon = Number(coordMatch[2]);
      if (isInSpainCoords(lat, lon)) {
        emitSelect({ q: `${lat}, ${lon}`, lat, lon });
        return;
      }
    }

    const urlMatch = trimmed.match(URL_RE);
    if (urlMatch && !coordMatch) {
      emitSelect({ q: urlMatch[0] });
      return;
    }

    if (BARE_NUMBER_RE.test(trimmed)) {
      const ctx = lastPickedContextRef.current;
      if (ctx) {
        const combined = `${ctx.streetPart} ${trimmed}${ctx.muniPart ? `, ${ctx.muniPart}` : ""}`;
        lastPickedContextRef.current = null;
        setQuery(combined);
        emitSelect({ q: combined });
        return;
      }
      setPickHint(
        tx(
          lang,
          "Escribe la calle y el municipio junto al número (p. ej. Calle Mayor 16, Madrid).",
          "Enter the street and city with the number (e.g. Calle Mayor 16, Madrid).",
          "Geben Sie Straße und Ort zur Hausnummer ein (z. B. Calle Mayor 16, Madrid).",
          "Kirjoita katu ja kunta numeron kanssa (esim. Calle Mayor 16, Madrid)."
        )
      );
      inputRef.current?.focus();
      return;
    }

    if (pickedStreetRef.current && pickedStreetRef.current.text === trimmed) {
      emitSelect({ q: trimmed, id: pickedStreetRef.current.id, type: pickedStreetRef.current.type });
      return;
    }
    emitSelect({ q: trimmed });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || candidates.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % candidates.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i <= 0 ? candidates.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className="search-panel">
      <form className="search-row" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          className="search-input"
          type="text"
          maxLength={1000}
          autoComplete="off"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => candidates.length > 0 && setOpen(true)}
          placeholder={placeholder || (tx(lang, "Escribe calle, número y ciudad", "Enter street, number and city in Spain", "Straße, Hausnummer und Ort eingeben", "Kirjoita katu, numero ja kaupunki"))}
          aria-label={tx(lang, "Dirección en España", "Address in Spain", "Adresse in Spanien", "Osoite Espanjassa")}
          required
        />
        <button className="btn btn-accent" type="submit">
          <span>{buttonLabel || (tx(lang, "Ver edificio", "Run 3D check", "3D-Check starten", "Tee 3D-tarkistus"))}</span>
        </button>
        {secondaryAction && (
          <button
            className="btn"
            type="button"
            onClick={() => {
              secondaryModeRef.current = true;
              try {
                runSubmit();
              } finally {
                secondaryModeRef.current = false;
              }
            }}
          >
            <span>{secondaryAction.label}</span>
          </button>
        )}
      </form>
      {searching && (
        <p className="search-hint" style={{ margin: 0, padding: "2px 16px 4px", fontSize: "0.8rem", color: "#475569" }}>
          {tx(lang, "Buscando en el callejero oficial...", "Searching official street register...", "Suche im amtlichen Straßenverzeichnis...", "Haetaan virallisesta katurekisteristä...")}
        </p>
      )}
      {pickHint && (
        <p className="search-hint" style={{ margin: 0, padding: "4px 16px 6px", fontSize: "0.82rem", color: "#1446A0", fontWeight: 500 }}>
          {pickHint}
        </p>
      )}
      {(hasGeolocation || onOpenMap || showLinkHint) && (
        <div className="search-actions-row">
          {(hasGeolocation || onOpenMap) && (
            <div className="search-actions-btns">
              {hasGeolocation && (
                <button type="button" className="search-geo-btn" disabled={geoLoading || nearbyLoading} onClick={handleUseLocation}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                    <circle cx="12" cy="12" r="8" />
                  </svg>
                  <span>
                    {geoLoading
                      ? tx(lang, "Localizando...", "Locating...", "Standort wird ermittelt...", "Paikannetaan...")
                      : nearbyLoading
                      ? tx(lang, "Buscando direcciones cercanas...", "Finding nearby addresses...", "Adressen in der Nähe werden gesucht...", "Haetaan lähellä olevia osoitteita...")
                      : tx(lang, "Usar mi ubicación ahora", "Use my location now", "Meinen Standort nutzen", "Käytä sijaintiani nyt")}
                  </span>
                </button>
              )}
              {onOpenMap && (
                <button type="button" className="search-geo-btn search-map-btn" onClick={onOpenMap}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
                    <path d="M9 4v14M15 6v14" />
                  </svg>
                  <span>{tx(lang, "Buscar en el mapa", "Search on the map", "Auf der Karte suchen", "Hae kartalta")}</span>
                </button>
              )}
            </div>
          )}
          {showLinkHint && (
            <span className="search-hint-inline">
              {tx(
                lang,
                "¿El buscador no encuentra el número? Pega la referencia catastral o las coordenadas.",
                "Search cannot find the number? Paste the cadastral reference or coordinates.",
                "Hausnummer nicht gefunden? Katasterreferenz oder Koordinaten einfügen.",
                "Eikö numeroa löydy? Liitä kiinteistötunnus tai koordinaatit."
              )}{" "}
              <CoordsHelpLink lang={lang} />
            </span>
          )}
        </div>
      )}
      {geoError && (
        <p role="alert" style={{ margin: 0, padding: "4px 16px 8px", fontSize: "0.82rem", color: "#B91C1C" }}>
          {geoError}
        </p>
      )}

      {nearby && (
        <div
          className="suggestions"
          role="group"
          aria-label={tx(lang, "¿Cuál de estas es tu casa?", "Which of these is your home?", "Welche davon ist Ihr Haus?", "Mikä näistä on kotisi?")}
          style={{ maxHeight: "360px", overflowY: "auto" }}
        >
          <div style={{ position: "sticky", top: 0, zIndex: 1, background: "#FFFFFF", borderBottom: "1px solid #E2E8F0", padding: "10px 14px 6px", fontSize: "0.85rem", fontWeight: 600, color: "#0F172A" }}>
            {`${tx(lang, "¿Cuál de estas es tu casa?", "Which of these is your home?", "Welche davon ist Ihr Haus?", "Mikä näistä on kotisi?")} (${nearby.items.length})`}
          </div>
          {nearby.items.map((it) => (
            <button key={it.rc} type="button" className="suggestion-item" onClick={() => pickNearby(it)}>
              <span>
                <strong>{it.label}</strong>
              </span>
              <span style={{ color: "#71717A", fontSize: "0.8rem", whiteSpace: "nowrap" }}>{`${Math.round(Number(it.distM))} m`}</span>
            </button>
          ))}
          <button
            type="button"
            className="suggestion-item"
            onClick={pickNearbyNone}
            style={{ position: "sticky", bottom: 0, zIndex: 1, background: "#F8FAFC", borderTop: "1px solid #CBD5E1" }}
          >
            <span>
              <strong>{tx(lang, "Ninguna: marcarla en el mapa", "None of these: mark it on the map", "Keine davon: auf der Karte markieren", "Ei mikään: merkitse se kartalle")}</strong>
            </span>
          </button>
        </div>
      )}

      {open && (candidates.length > 0 || noResults) && (
        <div className="suggestions" role="listbox">
          {candidates.length > 0 ? (
            candidates.map((c, idx) => (
              <button
                key={`${c.id}-${c.type}-${idx}`}
                type="button"
                role="option"
                aria-selected={idx === activeIdx}
                className="suggestion-item"
                style={idx === activeIdx ? { background: "#EFF6FF" } : undefined}
                onClick={() => pickCandidate(c)}
              >
                <span>
                  <strong>{c.label || c.muni}</strong>
                  {c.label && c.muni && !normPlain(c.label).includes(normPlain(c.muni)) ? `, ${c.muni}` : ""}{" "}
                  {c.province && !normPlain(`${c.label} ${c.muni}`).includes(normPlain(c.province)) ? `(${c.province})` : ""}
                </span>
                <span style={{ color: "#71717A", fontSize: "0.8rem" }}>{c.postalCode || c.type}</span>
              </button>
            ))
          ) : (
            <div style={{ padding: "10px 14px", fontSize: "0.85rem", color: "#475569" }}>
              {tx(
                lang,
                "Sin sugerencias exactas: prueba con calle, número y municipio, o pega la referencia catastral o las coordenadas.",
                "No exact suggestions: try street, number and city, or paste the cadastral reference or coordinates.",
                "Keine exakten Treffer: versuchen Sie Straße, Hausnummer und Ort, oder fügen Sie Katasterreferenz bzw. Koordinaten ein.",
                "Ei tarkkoja osumia: kokeile katua, numeroa ja kuntaa tai liitä kiinteistötunnus tai koordinaatit."
              )}{" "}
              <CoordsHelpLink lang={lang} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
