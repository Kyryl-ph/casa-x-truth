import React, { useEffect, useRef, useState } from "react";
import { Check, Share2, X } from "lucide-react";
import type { PropertyPayload, TrialSession } from "../types";
import { tx, routePath } from "../i18n";
import type { Lang } from "../i18n";
import { fmtDec, humanizeFloodPeriod, humanizeNoiseLevel, humanizeSeismic, titleCaseAddress } from "../humanize";
import { SearchBox } from "../components/SearchBox";
import {
  OPEN_SAVED_KEY,
  toSavedItem,
  loadLocalSaved,
  saveLocalProperty,
  removeLocalSaved,
  updateLocalAlias,
  clearLocalSaved
} from "../savedStore";
import type { SavedItem } from "../savedStore";

export { OPEN_SAVED_KEY, toSavedItem, loadLocalSaved, saveLocalProperty, removeLocalSaved };
export type { SavedItem };

const DEMO_QUERIES = ["Calle Colón 20, Valencia", "Calle Antic Regne de Valencia 10, Paiporta"];

function shortFlood(period: string, lang: Lang): string {
  switch (period) {
    case "ZFP":
      return tx(lang, "Paso rápido del agua", "Fast water flow", "Schnelle Strömung", "Nopea virtaus");
    case "T10":
      return tx(lang, "10 años", "10-year", "10 Jahre", "10 vuotta");
    case "T100":
      return tx(lang, "100 años", "100-year", "100 Jahre", "100 vuotta");
    case "MarinaT500":
      return tx(lang, "Marea 500 años", "500-year surge", "Sturmflut 500 Jahre", "Myrskytulva 500 v");
    case "T500":
      return tx(lang, "500 años", "500-year", "500 Jahre", "500 vuotta");
    default:
      return "";
  }
}

function shortSeismic(abG: number, lang: Lang): string {
  const v = fmtDec(abG, lang, 2);
  if (abG >= 0.12) return tx(lang, `Alto (${v} g)`, `High (${v} g)`, `Hoch (${v} g)`, `Korkea (${v} g)`);
  if (abG >= 0.08) return tx(lang, `Moderado (${v} g)`, `Moderate (${v} g)`, `Mäßig (${v} g)`, `Kohtalainen (${v} g)`);
  if (abG >= 0.04) return tx(lang, `Leve (${v} g)`, `Low (${v} g)`, `Gering (${v} g)`, `Matala (${v} g)`);
  return tx(lang, "Mínimo (< 0,04 g)", "Minimal (< 0.04 g)", "Minimal (< 0,04 g)", "Vähäinen (< 0,04 g)");
}

function radonLabel(zone: number, lang: Lang): { label: string; cls: string } {
  if (zone === 2) return { label: tx(lang, "Zona II (nivel alto)", "Zone II (high)", "Zone II (hoch)", "Vyöhyke II (korkea)"), cls: "cmp-badge-high" };
  if (zone === 1) return { label: tx(lang, "Zona I (moderado)", "Zone I (moderate)", "Zone I (mäßig)", "Vyöhyke I (kohtalainen)"), cls: "cmp-badge-warn" };
  return { label: tx(lang, "Fuera de lista", "Outside list", "Nicht gelistet", "Ei listalla"), cls: "cmp-badge-ok" };
}

function propertyHref(p: SavedItem, lang: Lang): string {
  const validCoords =
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lon) &&
    p.lat > 27 &&
    p.lat < 44.5 &&
    p.lon > -18.5 &&
    p.lon < 4.7 &&
    !(p.lat === 0 && p.lon === 0);
  return `${routePath(lang, "property")}?rc=${encodeURIComponent(p.rc)}${validCoords ? `&lat=${p.lat}&lon=${p.lon}` : ""}&q=${encodeURIComponent(p.address)}`;
}

function noiseNumeric(p: SavedItem): number {
  return typeof p.noiseMaxLn === "number" ? p.noiseMaxLn : 50;
}

function buildQuickSummary(list: SavedItem[], lang: Lang): string | null {
  if (list.length < 2) return null;
  const tag = (i: number) => {
    const letter = String.fromCharCode(65 + i);
    const alias = list[i].alias?.trim();
    return alias ? `${letter} (${alias})` : letter;
  };
  const parts: string[] = [];

  const clearIdx = list.map((p, i) => (!p.floodAlert ? i : -1)).filter((i) => i >= 0);
  const floodIdx = list.map((p, i) => (p.floodAlert ? i : -1)).filter((i) => i >= 0);
  if (clearIdx.length > 0 && floodIdx.length > 0) {
    parts.push(
      tx(
        lang,
        `${clearIdx.map(tag).join(", ")} fuera de zona inundable; ${floodIdx.map(tag).join(", ")} con aviso oficial.`,
        `${clearIdx.map(tag).join(", ")} outside flood zones; ${floodIdx.map(tag).join(", ")} with official flood notice.`,
        `${clearIdx.map(tag).join(", ")} außerhalb von Hochwasserzonen; ${floodIdx.map(tag).join(", ")} mit amtlichem Hinweis.`,
        `${clearIdx.map(tag).join(", ")} tulva-alueiden ulkopuolella; ${floodIdx.map(tag).join(", ")} virallisella huomautuksella.`
      )
    );
  }

  const noises = list.map(noiseNumeric);
  const minN = Math.min(...noises);
  const maxN = Math.max(...noises);
  if (maxN - minN >= 3) {
    const quietest = noises.map((n, i) => (n === minN ? i : -1)).filter((i) => i >= 0);
    if (quietest.length < list.length) {
      const nText = list[quietest[0]].noiseMaxLn ? `${list[quietest[0]].noiseMaxLn} dB` : "< 55 dB";
      parts.push(
        tx(
          lang,
          `${quietest.map(tag).join(", ")} más tranquila de noche (${nText}).`,
          `${quietest.map(tag).join(", ")} quieter at night (${nText}).`,
          `${quietest.map(tag).join(", ")} nachts ruhiger (${nText}).`,
          `${quietest.map(tag).join(", ")} yöllä hiljaisempi (${nText}).`
        )
      );
    }
  }

  const years = list.map((p) => p.builtYear || 0);
  const validYears = years.filter((y) => y > 0);
  if (validYears.length >= 2) {
    const maxY = Math.max(...validYears);
    const minY = Math.min(...validYears);
    if (maxY - minY >= 5) {
      const newestIdx = years.indexOf(maxY);
      parts.push(
        tx(
          lang,
          `${tag(newestIdx)} es la más reciente (${maxY}).`,
          `${tag(newestIdx)} is the newest (${maxY}).`,
          `${tag(newestIdx)} ist am neuesten (${maxY}).`,
          `${tag(newestIdx)} on uusin (${maxY}).`
        )
      );
    }
  }

  if (parts.length === 0) return null;
  return parts.slice(0, 3).join(" ");
}

interface CriterionRow {
  key: string;
  label: string;
  diffKey: (p: SavedItem) => string;
  bestIndices: (list: SavedItem[]) => Set<number>;
  render: (p: SavedItem, idx: number, isBest: boolean) => React.ReactNode;
}

interface ComparatorPageProps {
  lang: Lang;
  searchParams: URLSearchParams;
  session: TrialSession | null;
  onSessionUpdate: (s: TrialSession | null) => void;
  onNavigate: (path: string) => void;
}

export const ComparatorPage: React.FC<ComparatorPageProps> = ({ lang, searchParams, session, onSessionUpdate, onNavigate }) => {
  const [items, setItems] = useState<SavedItem[]>(() => loadLocalSaved());
  const [hydrating, setHydrating] = useState(false);
  const [adding, setAdding] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const rcsParam = searchParams.get("rcs") || "";

  // Filters, view mode & mobile head-to-head pickers
  const [noFlood, setNoFlood] = useState(false);
  const [noRadon2, setNoRadon2] = useState(false);
  const [minYear1980, setMinYear1980] = useState(false);
  const [onlyDiffs, setOnlyDiffs] = useState(false);
  const [sortBy, setSortBy] = useState<"recent" | "year" | "quiet">("recent");
  const [pairA, setPairA] = useState(0);
  const [pairB, setPairB] = useState(1);

  const loadWorkspace = async () => {
    const local = loadLocalSaved();
    if (!session) {
      setItems(local);
      return;
    }
    try {
      const r = await fetch("/api/workspace", {
        headers: { Authorization: `Bearer ${session.token}` }
      });
      if (r.status === 401) {
        onSessionUpdate(null);
        setItems(local);
        return;
      }
      if (!r.ok) {
        setItems(local);
        return;
      }
      const d = (await r.json()) as {
        email: string;
        daysLeft: number;
        quotaUsed: number;
        quotaLimit: number;
        properties?: SavedItem[];
      };
      const apiItems = d.properties || [];
      const seen = new Set(apiItems.map((x) => x.rc));
      setItems([...apiItems, ...local.filter((x) => !seen.has(x.rc))].slice(0, 5));
      onSessionUpdate({
        token: session.token,
        email: d.email,
        daysLeft: d.daysLeft,
        quotaUsed: d.quotaUsed,
        quotaLimit: d.quotaLimit
      });
    } catch {
      setItems(local);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [session?.token]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!rcsParam) return;
    const requested = Array.from(
      new Set(
        rcsParam
          .split(",")
          .map((s) => s.trim())
          .filter((s) => /^[A-Za-z0-9_.-]{4,36}$/.test(s))
      )
    ).slice(0, 5);
    if (requested.length === 0) return;

    const existingRcs = new Set(loadLocalSaved().map((x) => x.rc));
    const missing = requested.filter((rc) => !existingRcs.has(rc));
    if (missing.length === 0) {
      loadWorkspace();
      return;
    }

    let cancelled = false;
    setHydrating(true);
    Promise.all(
      missing.map(async (rc) => {
        try {
          const r = await fetch(`/api/property?rc=${encodeURIComponent(rc)}&lang=${lang}`);
          if (!r.ok) return null;
          return (await r.json()) as PropertyPayload;
        } catch {
          return null;
        }
      })
    ).then((loaded) => {
      if (cancelled) return;
      for (const p of loaded) {
        if (p && p.rc) saveLocalProperty(p);
      }
      setHydrating(false);
      loadWorkspace();
    });
    return () => {
      cancelled = true;
    };
  }, [rcsParam, lang]);

  const shareOrCopyLink = async () => {
    const rcs = items.slice(0, 5).map((x) => encodeURIComponent(x.rc)).join(",");
    if (!rcs) return;
    const url = `${window.location.origin}${routePath(lang, "comparator")}?rcs=${rcs}`;
    const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    if (isCoarse && typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: tx(lang, "Comparativa de viviendas · Casa × Truth", "Home comparison · Casa × Truth", "Immobilienvergleich · Casa × Truth", "Asuntovertailu · Casa × Truth"),
          url
        });
        return;
      } catch {
        // user cancelled or unsupported; fallback to clipboard
      }
    }
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopiedUrl(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedUrl(false), 3000);
      })
      .catch(() => {});
  };

  const removeProperty = async (rc: string) => {
    removeLocalSaved(rc);
    if (session) {
      await fetch(`/api/workspace/${encodeURIComponent(rc)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.token}` }
      }).catch(() => {});
    }
    setItems((prev) => prev.filter((x) => x.rc !== rc));
    setAddError(null);
  };

  const clearAll = () => {
    clearLocalSaved();
    setItems([]);
    setAddError(null);
    setNoFlood(false);
    setNoRadon2(false);
    setMinYear1980(false);
    setOnlyDiffs(false);
  };

  const handleAliasChange = (rc: string, alias: string) => {
    const updated = updateLocalAlias(rc, alias);
    setItems((prev) => prev.map((x) => (x.rc === rc ? { ...x, alias: updated.find((u) => u.rc === rc)?.alias ?? alias } : x)));
  };

  const fetchPropertyBySel = async (sel: { q: string; id?: string; type?: string; lat?: number; lon?: number }): Promise<{ ok: true; prop: PropertyPayload } | { ok: false; msg: string }> => {
    const sp = new URLSearchParams({ lang });
    if (sel.lat !== undefined && sel.lon !== undefined) {
      sp.set("lat", String(sel.lat));
      sp.set("lon", String(sel.lon));
    } else {
      sp.set("q", sel.q);
      if (sel.id) sp.set("id", sel.id);
      if (sel.type) sp.set("type", sel.type);
    }
    const headers: Record<string, string> = {};
    if (session?.token) headers["Authorization"] = `Bearer ${session.token}`;
    const r = await fetch(`/api/property?${sp.toString()}`, { headers });
    if (!r.ok) {
      const errBody = (await r.json().catch(() => null)) as { message?: string; error?: string } | null;
      return {
        ok: false,
        msg:
          errBody?.message ||
          tx(
            lang,
            "No pudimos añadir esa dirección. Prueba con calle, número y ciudad.",
            "Could not add that address. Try street, number and city.",
            "Konnte diese Adresse nicht hinzufügen. Versuchen Sie Straße, Hausnummer und Ort.",
            "Osoitetta ei voitu lisätä. Kokeile katua, numeroa ja kaupunkia."
          )
      };
    }
    const p = (await r.json()) as PropertyPayload;
    return { ok: true, prop: p };
  };

  const addBySearch = async (sel: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => {
    if (items.length >= 5) {
      setAddError(
        tx(
          lang,
          "Ya tienes 5 viviendas en la comparativa. Quita una para añadir otra.",
          "You already have 5 homes in the comparison. Remove one to add another.",
          "Sie haben bereits 5 Immobilien im Vergleich. Entfernen Sie eine, um eine weitere hinzuzufügen.",
          "Vertailussa on jo 5 asuntoa. Poista yksi lisätäksesi uuden."
        )
      );
      return;
    }
    setAdding(true);
    setAddError(null);
    try {
      const res = await fetchPropertyBySel(sel);
      if (!res.ok) {
        setAddError(res.msg);
        return;
      }
      const p = res.prop;
      if (items.length >= 5 && !items.some((x) => x.rc === p.rc)) {
        setAddError(
          tx(
            lang,
            "Ya tienes 5 viviendas en la comparativa. Quita una para añadir otra.",
            "You already have 5 homes in the comparison. Remove one to add another.",
            "Sie haben bereits 5 Immobilien im Vergleich. Entfernen Sie eine, um eine weitere hinzuzufügen.",
            "Vertailussa on jo 5 asuntoa. Poista yksi lisätäksesi uuden."
          )
        );
        return;
      }
      if (session) {
        await fetch("/api/unlock", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}` },
          body: JSON.stringify({ rc: p.rc, q: p.address, lat: p.lat, lon: p.lon })
        }).catch(() => {});
      }
      saveLocalProperty(p);
      await loadWorkspace();
    } catch {
      setAddError(tx(lang, "Error de conexión al añadir la vivienda.", "Connection error while adding property.", "Verbindungsfehler beim Hinzufügen.", "Yhteysvirhe asuntoa lisättäessä."));
    } finally {
      setAdding(false);
    }
  };

  const addDemo = async () => {
    setDemoLoading(true);
    setAddError(null);
    try {
      const results = await Promise.all(DEMO_QUERIES.map((q) => fetchPropertyBySel({ q })));
      for (const r of results) {
        if (r.ok) saveLocalProperty(r.prop);
      }
      await loadWorkspace();
    } catch {
      setAddError(tx(lang, "Error de conexión al cargar el ejemplo.", "Connection error while loading example.", "Verbindungsfehler beim Laden des Beispiels.", "Yhteysvirhe esimerkkiä ladattaessa."));
    } finally {
      setDemoLoading(false);
    }
  };

  const showFilters = items.length >= 3;
  const filtered = items
    .filter((x) => (!showFilters || !noFlood ? true : !x.floodAlert))
    .filter((x) => (!showFilters || !noRadon2 ? true : x.radonZone < 2))
    .filter((x) => (!showFilters || !minYear1980 ? true : (x.builtYear || 0) >= 1980))
    .sort((a, b) => {
      if (sortBy === "year") return (b.builtYear || 0) - (a.builtYear || 0);
      if (sortBy === "quiet") return noiseNumeric(a) - noiseNumeric(b);
      return 0;
    });

  useEffect(() => {
    if (filtered.length < 2) {
      setPairA(0);
      setPairB(1);
      return;
    }
    setPairA((prev) => (prev >= filtered.length ? 0 : prev));
    setPairB((prev) => {
      const next = prev >= filtered.length ? filtered.length - 1 : prev;
      return next === pairA ? (next === 0 ? 1 : 0) : next;
    });
  }, [filtered.length]);

  const hasAnyTemp = filtered.some((p) => typeof p.tempMeanAnnualC === "number");
  const summaryText = buildQuickSummary(filtered, lang);

  const criteriaRows: CriterionRow[] = [
    {
      key: "flood",
      label: tx(lang, "Zona inundable", "Flood zone", "Hochwassergebiet", "Tulva-alue"),
      diffKey: (p) => (p.floodAlert ? p.floodRisk : "clear"),
      bestIndices: (list) => {
        const hasClear = list.some((p) => !p.floodAlert);
        const hasAlert = list.some((p) => p.floodAlert);
        if (!hasClear || !hasAlert) return new Set();
        return new Set(list.map((p, i) => (!p.floodAlert ? i : -1)).filter((i) => i >= 0));
      },
      render: (p) => (
        <span
          className={`badge ${p.floodAlert ? "cmp-badge-high" : "cmp-badge-ok"}`}
          title={p.floodAlert ? humanizeFloodPeriod(p.floodRisk, lang).title : undefined}
        >
          {p.floodAlert
            ? shortFlood(p.floodRisk, lang) || humanizeFloodPeriod(p.floodRisk, lang).title
            : tx(lang, "Fuera de zona", "Outside zones", "Außerhalb", "Alueen ulkopuolella")}
        </span>
      )
    },
    {
      key: "noise",
      label: tx(lang, "Ruido nocturno", "Night noise", "Nachtlärm", "Yömelu"),
      diffKey: (p) => String(p.noiseMaxLn ?? 0),
      bestIndices: (list) => {
        const vals = list.map(noiseNumeric);
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        if (max - min < 3) return new Set();
        return new Set(vals.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0));
      },
      render: (p) => {
        const db = p.noiseMaxLn;
        const info = humanizeNoiseLevel(db ?? 48, lang);
        const cls = !db || db < 55 ? "cmp-badge-ok" : db < 65 ? "cmp-badge-warn" : "cmp-badge-high";
        return (
          <>
            <span className={`badge ${cls}`}>{db ? `${db} dB` : "< 55 dB"}</span>
            <div className="cmp-sub">
              {info.label}
              {typeof p.noiseMaxLden === "number" && p.noiseMaxLden > 0
                ? ` · ${tx(lang, "Día", "Day", "Tag", "Päivä")} ${p.noiseMaxLden} dB`
                : ""}
            </div>
          </>
        );
      }
    },
    {
      key: "radon",
      label: tx(lang, "Gas radón (CTE)", "Radon (CTE)", "Radon (CTE)", "Radon (CTE)"),
      diffKey: (p) => String(p.radonZone),
      bestIndices: (list) => {
        const min = Math.min(...list.map((p) => p.radonZone));
        const max = Math.max(...list.map((p) => p.radonZone));
        if (min === max) return new Set();
        return new Set(list.map((p, i) => (p.radonZone === min ? i : -1)).filter((i) => i >= 0));
      },
      render: (p) => {
        const r = radonLabel(p.radonZone, lang);
        return <span className={`badge ${r.cls}`}>{r.label}</span>;
      }
    },
    {
      key: "seismic",
      label: tx(lang, "Norma sísmica", "Seismic code", "Erdbebennorm", "Seisminen normi"),
      diffKey: (p) => `${(p.seismAbG || 0).toFixed(2)}-${p.builtYear && p.seismAbG >= 0.04 ? (p.builtYear >= 2002 ? "post" : "pre") : "na"}`,
      bestIndices: (list) => {
        const vals = list.map((p) => p.seismAbG || 0);
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        if (max - min < 0.01) return new Set();
        return new Set(vals.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0));
      },
      render: (p) => {
        const abG = p.seismAbG || 0;
        const post2002 = abG >= 0.04 && p.builtYear ? p.builtYear >= 2002 : null;
        return (
          <>
            <div className="cmp-val-main" title={abG ? humanizeSeismic(abG, lang).label : undefined}>
              {abG ? shortSeismic(abG, lang) : tx(lang, "Mínimo (< 0,04 g)", "Minimal (< 0.04 g)", "Minimal (< 0,04 g)", "Vähäinen (< 0,04 g)")}
            </div>
            {post2002 !== null && (
              <div className="cmp-sub">
                {post2002
                  ? tx(lang, "Posterior a NCSE-02", "Post-2002 code", "Nach Norm 2002", "Normin 2002 jälkeinen")
                  : tx(lang, "Anterior a NCSE-02", "Pre-2002 code", "Vor Norm 2002", "Ennen normia 2002")}
              </div>
            )}
          </>
        );
      }
    },
    {
      key: "building",
      label: tx(lang, "Año y edificio", "Year & building", "Baujahr & Gebäude", "Vuosi ja rakennus"),
      diffKey: (p) => `${p.builtYear || ""}-${p.floorsAboveGround || ""}`,
      bestIndices: (list) => {
        const years = list.map((p) => p.builtYear || 0);
        const valid = years.filter((y) => y > 0);
        if (valid.length < 2) return new Set();
        const max = Math.max(...valid);
        const min = Math.min(...valid);
        if (max - min < 5) return new Set();
        return new Set(years.map((y, i) => (y === max ? i : -1)).filter((i) => i >= 0));
      },
      render: (p) => (
        <>
          <div className="cmp-val-main">{p.builtYear || "-"}</div>
          <div className="cmp-sub">
            {p.floorsAboveGround ? `${p.floorsAboveGround} ${tx(lang, "plantas", "floors", "Geschosse", "kerrosta")}` : "-"}
            {p.footprintM2 ? ` · ${Math.round(p.footprintM2)} m²` : ""}
          </div>
        </>
      )
    },
    {
      key: "sun",
      label: tx(lang, "Luz de día (dic.)", "Dec. daylight", "Tageslicht (Dez.)", "Päivänvalo (jouluk.)"),
      diffKey: (p) => (typeof p.dec21Hours === "number" ? p.dec21Hours.toFixed(1) : "-"),
      bestIndices: (list) => {
        const vals = list.map((p) => p.dec21Hours || 0);
        const max = Math.max(...vals);
        const min = Math.min(...vals);
        if (max - min < 0.2) return new Set();
        return new Set(vals.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0));
      },
      render: (p) => {
        const href = propertyHref(p, lang);
        return (
          <>
            <div className="cmp-val-main">{typeof p.dec21Hours === "number" ? `${fmtDec(p.dec21Hours, lang, 1)} h` : "-"}</div>
            <div className="cmp-sub">
              <a
                className="cmp-open-link"
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
              >
                {tx(lang, "Ver sombras 3D →", "Check 3D shadows →", "3D-Schatten →", "3D-varjot →")}
              </a>
            </div>
          </>
        );
      }
    }
  ];

  if (hasAnyTemp) {
    criteriaRows.push({
      key: "climate",
      label: tx(lang, "Clima medio (AEMET)", "Mean climate (AEMET)", "Klima (AEMET)", "Ilmasto (AEMET)"),
      diffKey: (p) => (typeof p.tempMeanAnnualC === "number" ? p.tempMeanAnnualC.toFixed(1) : "-"),
      bestIndices: () => new Set(),
      render: (p) =>
        typeof p.tempMeanAnnualC === "number" ? (
          <>
            <div className="cmp-val-main">{fmtDec(p.tempMeanAnnualC, lang, 1)} °C</div>
            {typeof p.tempMeanJanC === "number" && typeof p.tempMeanJulC === "number" && (
              <div className="cmp-sub">
                {tx(lang, "Ene", "Jan", "Jan", "Tam")} {fmtDec(p.tempMeanJanC, lang, 1)}° · {tx(lang, "Jul", "Jul", "Jul", "Hei")} {fmtDec(p.tempMeanJulC, lang, 1)}°
              </div>
            )}
          </>
        ) : (
          <span>-</span>
        )
    });
  }

  const visibleRows = onlyDiffs && filtered.length >= 2
    ? criteriaRows.filter((row) => new Set(filtered.map(row.diffKey)).size > 1)
    : criteriaRows;

  const renderColHead = (p: SavedItem, idx: number, compact = false) => {
    const href = propertyHref(p, lang);
    const letter = String.fromCharCode(65 + idx);
    return (
      <>
        <div className="cmp-col-top">
          <div className="cmp-col-id">
            <span className="cmp-letter">{letter}</span>
            <span className="cmp-muni" title={p.municipality}>{p.municipality}</span>
          </div>
          <button
            type="button"
            className="cmp-remove-btn"
            aria-label={tx(lang, `Quitar ${p.address}`, `Remove ${p.address}`, `${p.address} entfernen`, `Poista ${p.address}`)}
            title={tx(lang, "Quitar", "Remove", "Entfernen", "Poista")}
            onClick={() => removeProperty(p.rc)}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
        <a
          className="cmp-addr-link"
          href={href}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(href);
          }}
        >
          {titleCaseAddress(p.address)}
        </a>
        <input
          type="text"
          className="cmp-alias-input"
          value={p.alias || ""}
          maxLength={40}
          placeholder={tx(lang, "Nota corta (ej. 240k €, 3º)", "Short note (e.g. 240k €, 3rd)", "Notiz (z. B. 240k €, 3. OG)", "Muistiinpano (esim. 240k €)")}
          aria-label={tx(lang, `Nota para ${p.address}`, `Note for ${p.address}`, `Notiz für ${p.address}`, `Muistiinpano: ${p.address}`)}
          onChange={(e) => handleAliasChange(p.rc, e.target.value)}
        />
        {!compact && (
          <a
            className="cmp-open-link"
            href={href}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(href);
            }}
          >
            {tx(lang, "Abrir ficha 3D →", "Open 3D report →", "3D-Bericht öffnen →", "Avaa 3D-raportti →")}
          </a>
        )}
      </>
    );
  };

  const bestLabel = tx(lang, "Mejor en esta fila", "Best in row", "Bester Wert", "Paras rivillä");

  return (
    <main className="wrap" style={{ paddingTop: 28 }}>
      <div className="cmp-head">
        <div>
          <h1 className="h1-tool" style={{ marginBottom: 0 }}>
            {tx(lang, "Comparador de viviendas", "Compare homes", "Immobilienvergleich", "Asuntovertailu")}
          </h1>
          <p className="cmp-subtitle">
            {tx(
              lang,
              "Pon hasta 5 direcciones lado a lado para cruzar inundabilidad, ruido, radón, norma sísmica y año.",
              "Put up to 5 addresses side by side to compare flood risk, noise, radon, seismic code and year.",
              "Bis zu 5 Adressen nebeneinander: Hochwasser, Lärm, Radon, Erdbebennorm und Baujahr.",
              "Jopa 5 osoitetta rinnakkain: tulva, melu, radon, maanjäristysnormi ja rakennusvuosi."
            )}
          </p>
        </div>
      </div>

      <div className="card cmp-search-card">
        <div className="cmp-search-top">
          <div style={{ fontWeight: 700 }}>
            {tx(lang, "Añade una dirección", "Add an address", "Adresse hinzufügen", "Lisää osoite")}
          </div>
          <span className="cmp-count-pill">{items.length} / 5</span>
        </div>
        <SearchBox
          lang={lang}
          placeholder={tx(lang, "Calle, número y ciudad...", "Street, number and city...", "Straße, Hausnummer und Ort...", "Katu, numero ja kaupunki...")}
          buttonLabel={adding ? tx(lang, "Añadiendo...", "Adding...", "Wird hinzugefügt...", "Lisätään...") : tx(lang, "Añadir", "Add", "Hinzufügen", "Lisää")}
          onSelectAddress={addBySearch}
        />
        {adding && (
          <p className="cmp-status-inline" role="status">
            {tx(lang, "Consultando datos oficiales de esa dirección...", "Fetching official data for that address...", "Amtliche Daten werden abgerufen...", "Haetaan virallisia tietoja...")}
          </p>
        )}
        {addError && (
          <p style={{ margin: "8px 0 0", color: "#991B1B", fontSize: "0.9rem" }} role="alert">
            {addError}
          </p>
        )}
      </div>

      {items.length > 0 && (
        <div className="cmp-toolbar">
          <div className="cmp-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={shareOrCopyLink}>
              {copiedUrl ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
              <span>
                {copiedUrl
                  ? tx(lang, "Enlace copiado", "Link copied", "Link kopiert", "Linkki kopioitu")
                  : tx(lang, "Compartir comparativa", "Share comparison", "Vergleich teilen", "Jaa vertailu")}
              </span>
            </button>
            {items.length >= 2 && (
              <button
                type="button"
                className={`chip chip-sm ${onlyDiffs ? "btn-primary" : ""}`}
                onClick={() => setOnlyDiffs((v) => !v)}
              >
                {tx(lang, "Solo diferencias", "Differences only", "Nur Unterschiede", "Vain erot")}
              </button>
            )}
            {items.length >= 2 && (
              <button type="button" className="chip chip-sm" onClick={clearAll}>
                {tx(lang, "Vaciar", "Clear all", "Alle leeren", "Tyhjennä")}
              </button>
            )}
          </div>

          {showFilters && (
            <div className="cmp-filters">
              <button type="button" className={`chip chip-sm ${noFlood ? "btn-primary" : ""}`} onClick={() => setNoFlood((v) => !v)}>
                {tx(lang, "Sin inundación", "Flood-clear", "Ohne Hochwasser", "Ei tulvariskiä")}
              </button>
              <button type="button" className={`chip chip-sm ${noRadon2 ? "btn-primary" : ""}`} onClick={() => setNoRadon2((v) => !v)}>
                {tx(lang, "Sin radón II", "No radon II", "Ohne Radon II", "Ei radonia II")}
              </button>
              <button type="button" className={`chip chip-sm ${minYear1980 ? "btn-primary" : ""}`} onClick={() => setMinYear1980((v) => !v)}>
                {tx(lang, "Desde 1980", "1980+", "Ab 1980", "1980+")}
              </button>
              <select
                className="cmp-sort"
                value={sortBy}
                aria-label={tx(lang, "Ordenar", "Sort", "Sortieren", "Järjestä")}
                onChange={(e) => setSortBy(e.target.value as "recent" | "year" | "quiet")}
              >
                <option value="recent">{tx(lang, "Orden: recientes", "Sort: recent", "Sortierung: zuletzt", "Järjestys: uusimmat")}</option>
                <option value="year">{tx(lang, "Orden: más nueva", "Sort: newest", "Sortierung: Baujahr", "Järjestys: rakennusvuosi")}</option>
                <option value="quiet">{tx(lang, "Orden: menos ruido", "Sort: quietest", "Sortierung: leisester", "Järjestys: hiljaisin")}</option>
              </select>
            </div>
          )}
        </div>
      )}

      {summaryText && (
        <div className="cmp-summary" role="region" aria-label={tx(lang, "Resumen rápido", "Quick summary", "Kurzzusammenfassung", "Pikayhteenveto")}>
          <strong>{tx(lang, "Resumen rápido:", "Quick summary:", "Kurzvergleich:", "Pikayhteenveto:")}</strong> {summaryText}
        </div>
      )}

      {hydrating && items.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>{tx(lang, "Cargando comparativa...", "Loading comparison...", "Vergleich wird geladen...", "Ladataan vertailua...")}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: "#334155" }}>
            {tx(
              lang,
              "Aún no has añadido ninguna dirección. Escribe la primera en el buscador de arriba o prueba con un ejemplo real de València y Paiporta.",
              "You have not added any address yet. Search for the first one above or try a real example from Valencia and Paiporta.",
              "Sie haben noch keine Adresse hinzugefügt. Suchen Sie oben die erste oder testen Sie ein Beispiel aus Valencia und Paiporta.",
              "Et ole vielä lisännyt osoitteita. Hae ensimmäinen yllä tai kokeile oikeaa esimerkkiä Valenciasta ja Paiportasta."
            )}
          </p>
          <p style={{ margin: "14px 0 0" }}>
            <button type="button" className="btn btn-cobalt btn-sm" disabled={demoLoading} onClick={addDemo}>
              {demoLoading
                ? tx(lang, "Cargando ejemplo...", "Loading example...", "Beispiel wird geladen...", "Ladataan esimerkkiä...")
                : tx(lang, "Probar con València y Paiporta", "Try Valencia & Paiporta", "Mit Valencia und Paiporta testen", "Kokeile: Valencia ja Paiporta")}
            </button>
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>
            {tx(
              lang,
              "Ninguna de tus viviendas guardadas cumple estos filtros.",
              "None of your saved homes match the active filters.",
              "Keine Ihrer gespeicherten Immobilien entspricht diesen Filtern.",
              "Yksikään tallennetuista asunnoista ei vastaa valittuja suodattimia."
            )}
          </p>
          <p style={{ margin: "12px 0 0" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setNoFlood(false);
                setNoRadon2(false);
                setMinYear1980(false);
              }}
            >
              {tx(lang, "Quitar filtros", "Reset filters", "Filter zurücksetzen", "Poista suodattimet")}
            </button>
          </p>
        </div>
      ) : (
        <>
          {/* DESKTOP: Homes as columns, criteria as rows */}
          <div className="cmp-desktop cmp-matrix-wrap">
            <table className="cmp-matrix">
              <thead>
                <tr>
                  <th className="cmp-crit-col cmp-crit-corner">
                    {tx(lang, "Criterio", "Criterion", "Kriterium", "Kriteeri")}
                  </th>
                  {filtered.map((p, idx) => (
                    <th key={p.rc} className="cmp-col-head">
                      {renderColHead(p, idx)}
                    </th>
                  ))}
                  {filtered.length === 1 && (
                    <th className="cmp-placeholder-col" rowSpan={visibleRows.length + 1}>
                      <div className="cmp-placeholder-box">
                        {tx(
                          lang,
                          "Añade una segunda dirección arriba para compararlas lado a lado.",
                          "Add a second address above to compare them side by side.",
                          "Fügen Sie oben eine zweite Adresse hinzu, um direkt zu vergleichen.",
                          "Lisää toinen osoite yllä verrataksesi niitä rinnakkain."
                        )}
                      </div>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={filtered.length + 1} style={{ textAlign: "center", padding: "20px 14px", color: "#475569" }}>
                      {tx(
                        lang,
                        "Todas las viviendas coinciden en estos criterios.",
                        "All homes match on every criterion.",
                        "Alle Immobilien stimmen bei diesen Kriterien überein.",
                        "Kaikki asunnot ovat näiltä osin samanlaisia."
                      )}{" "}
                      <button type="button" className="link-btn" onClick={() => setOnlyDiffs(false)}>
                        {tx(lang, "Mostrar todo", "Show all", "Alles zeigen", "Näytä kaikki")}
                      </button>
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => {
                    const bestSet = filtered.length >= 2 ? row.bestIndices(filtered) : new Set<number>();
                    return (
                      <tr key={row.key}>
                        <th scope="row" className="cmp-crit-col">
                          {row.label}
                        </th>
                        {filtered.map((p, idx) => {
                          const isBest = bestSet.has(idx);
                          return (
                            <td key={p.rc} className={`cmp-cell ${isBest ? "cmp-cell-best" : ""}`}>
                              {row.render(p, idx, isBest)}
                              {isBest && <div className="cmp-best-tag">{bestLabel}</div>}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* MOBILE: Head-to-head pair view */}
          <div className="cmp-mobile">
            {filtered.length >= 3 && (
              <div className="cmp-pair-pickers">
                <select
                  className="cmp-pair-select"
                  value={pairA}
                  aria-label={tx(lang, "Primera vivienda", "First home", "Erste Immobilie", "Ensimmäinen asunto")}
                  onChange={(e) => setPairA(Number(e.target.value))}
                >
                  {filtered.map((p, i) => (
                    <option key={p.rc} value={i}>
                      {String.fromCharCode(65 + i)}: {p.alias?.trim() || titleCaseAddress(p.address)}
                    </option>
                  ))}
                </select>
                <select
                  className="cmp-pair-select"
                  value={pairB}
                  aria-label={tx(lang, "Segunda vivienda", "Second home", "Zweite Immobilie", "Toinen asunto")}
                  onChange={(e) => setPairB(Number(e.target.value))}
                >
                  {filtered.map((p, i) => (
                    <option key={p.rc} value={i}>
                      {String.fromCharCode(65 + i)}: {p.alias?.trim() || titleCaseAddress(p.address)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {filtered.length === 1 ? (
              <>
                <div className="cmp-pair-head-card" style={{ marginBottom: 10 }}>
                  {renderColHead(filtered[0], 0)}
                </div>
                {visibleRows.map((row) => (
                  <div key={row.key} className="cmp-pair-row">
                    <div className="cmp-pair-label">{row.label}</div>
                    <div className="cmp-pair-cell">{row.render(filtered[0], 0, false)}</div>
                  </div>
                ))}
                <div className="card" style={{ marginTop: 10, fontSize: "0.9rem", color: "#475569" }}>
                  {tx(
                    lang,
                    "Añade una segunda dirección arriba para compararlas lado a lado.",
                    "Add a second address above to compare side by side.",
                    "Fügen Sie oben eine zweite Adresse hinzu, um zu vergleichen.",
                    "Lisää toinen osoite yllä verrataksesi."
                  )}
                </div>
              </>
            ) : (
              (() => {
                const idxA = Math.min(pairA, filtered.length - 1);
                const idxB = filtered.length === 2 ? 1 : Math.min(pairB, filtered.length - 1);
                const pair = [
                  { p: filtered[idxA], origIdx: idxA },
                  { p: filtered[idxB], origIdx: idxB }
                ];
                return (
                  <>
                    <div className="cmp-pair-heads">
                      {pair.map((item, k) => (
                        <div key={`${item.p.rc}-${k}`} className="cmp-pair-head-card">
                          {renderColHead(item.p, item.origIdx, true)}
                        </div>
                      ))}
                    </div>
                    {visibleRows.length === 0 ? (
                      <div className="card">
                        {tx(
                          lang,
                          "Estas dos viviendas coinciden en todos los criterios.",
                          "Both homes match on every criterion.",
                          "Beide Immobilien stimmen bei allen Kriterien überein.",
                          "Molemmat asunnot ovat näiltä osin samanlaisia."
                        )}{" "}
                        <button type="button" className="link-btn" onClick={() => setOnlyDiffs(false)}>
                          {tx(lang, "Mostrar todo", "Show all", "Alles zeigen", "Näytä kaikki")}
                        </button>
                      </div>
                    ) : (
                      visibleRows.map((row) => {
                        const pairItems = pair.map((x) => x.p);
                        const bestPair = row.bestIndices(pairItems);
                        return (
                          <div key={row.key} className="cmp-pair-row">
                            <div className="cmp-pair-label">{row.label}</div>
                            <div className="cmp-pair-grid">
                              {pair.map((item, k) => {
                                const isBest = bestPair.has(k);
                                return (
                                  <div key={`${item.p.rc}-${k}`} className={`cmp-pair-cell ${isBest ? "cmp-cell-best" : ""}`}>
                                    {row.render(item.p, item.origIdx, isBest)}
                                    {isBest && <div className="cmp-best-tag">{bestLabel}</div>}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </>
                );
              })()
            )}
          </div>
        </>
      )}

      <div className="card" style={{ marginTop: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>
          {tx(lang, "Guías y herramientas útiles para decidir", "Useful guides & tools", "Hilfreiche Ratgeber und Werkzeuge für Ihre Entscheidung", "Hyödyllisiä oppaita ja työkaluja päätöksen tueksi")}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <a className="chip" href={tx(lang, "/es/guias/que-comprobar-antes-de-firmar-arras", "/en/guides/buying-property-spain-checklist", "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung", "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja")}>
            {tx(lang, "Qué comprobar antes de firmar arras", "Buying property in Spain checklist", "Was Sie vor dem Anzahlungsvertrag (arras) prüfen sollten", "Mitä tarkistaa ennen varausmaksusopimusta (arras)")}
          </a>
          <a className="chip" href={routePath(lang, "guides")}>
            {tx(lang, "Todas las guías prácticas", "All practical guides", "Alle praktischen Ratgeber", "Kaikki käytännön oppaat")}
          </a>
          <a className="chip" href={routePath(lang, "map")}>
            {tx(lang, "Abrir mapa interactivo", "Open interactive map", "Interaktive Karte öffnen", "Avaa interaktiivinen kartta")}
          </a>
        </div>
      </div>
    </main>
  );
};
