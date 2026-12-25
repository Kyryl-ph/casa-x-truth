import React, { useEffect, useRef, useState } from "react";
import { tx, type Lang } from "../i18n";
import { humanizeNoiseLevel } from "../humanize";
import { SUPPORTERS, type SupporterTier } from "../supporters";
import { supportPath, track } from "./Support";

const reducedMotion = (): boolean =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs a callback only while the element is on screen. */
function useOnScreen<T extends Element>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

/* ------------------------------------------------------------------ */
/* Hero: rotating wheel of what gets checked                           */
/* ------------------------------------------------------------------ */

export const CheckWheel: React.FC<{ lang: Lang }> = ({ lang }) => {
  // Top 10 de lo que ofrece la ficha (todo sale de datos oficiales o cálculos)
  const words = [
    tx(lang, "Horas de luz", "Hours of sun", "Sonnenstunden", "Auringon tunnit"),
    tx(lang, "Inundaciones", "Flooding", "Hochwasser", "Tulvat"),
    tx(lang, "Ruido de noche", "Night noise", "Lärm in der Nacht", "Yömelu"),
    tx(lang, "Gas radón", "Radon gas", "Radongas", "Radonkaasu"),
    tx(lang, "Fuerza sísmica", "Seismic force", "Erdbebenkraft", "Maanjäristysvoima"),
    tx(lang, "Calidad del aire", "Air quality", "Luftqualität", "Ilmanlaatu"),
    tx(lang, "Sombras en 3D", "3D shadows", "3D-Schatten", "3D-varjot"),
    tx(lang, "Temperatura media", "Average temperature", "Durchschnittstemperatur", "Keskilämpötila"),
    tx(lang, "Tope de alquiler", "Rent cap", "Mietpreisbremse", "Vuokrakatto"),
    tx(lang, "Foto aérea de 1956", "1956 aerial photo", "Luftbild von 1956", "Ilmakuva vuodelta 1956")
  ];
  const n = words.length;
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % n), 2000);
    return () => window.clearInterval(id);
  }, [n]);
  // Slot -1 = just above (appearing), 0 = centre (sharp), 1 = below (fading out), 2 = gone.
  return (
    <div className="check-wheel" aria-label={tx(lang, "Top 10 de lo que comprobamos", "Top 10 of what we check", "Top 10 unserer Prüfpunkte", "Top 10 tarkistuksistamme")}>
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((w, i) => {
        let slot = (idx - i + n) % n; // 0 centre, 1 below, ...
        if (slot === n - 1) slot = -1; // next one waits above
        if (slot > 2) slot = 2; // el resto espera fuera de vista
        return (
          <span key={w} className={`check-wheel-item slot-${slot < 0 ? "up" : slot}`} aria-hidden="true">
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Hero: typed example in the search box                               */
/* ------------------------------------------------------------------ */

export function useTypedExamples(lang: Lang, active: boolean): string {
  const samples = [
    "Calle de Alcalá 100, Madrid",
    "39.4699, -0.3763",
    "https://maps.google.com/?q=39.4699,-0.3763"
  ];
  const [text, setText] = useState(samples[0]);
  useEffect(() => {
    if (!active || reducedMotion()) {
      setText(samples[0]);
      return;
    }
    let s = 0;
    let pos = 0;
    let dir: 1 | -1 = 1;
    let hold = 0;
    setText("");
    const id = window.setInterval(() => {
      const target = samples[s];
      if (hold > 0) {
        hold -= 1;
        return;
      }
      pos += dir;
      if (dir === 1 && pos >= target.length) {
        pos = target.length;
        dir = -1;
        hold = 28; // stays written ~1.7 s
      } else if (dir === -1 && pos <= 0) {
        pos = 0;
        dir = 1;
        s = (s + 1) % samples.length;
        hold = 6;
      }
      setText(samples[s].slice(0, pos));
    }, 60);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, lang]);
  return text;
}

/* ------------------------------------------------------------------ */
/* Supporters plaque (option D)                                        */
/* ------------------------------------------------------------------ */

const tierLabel = (t: SupporterTier, lang: Lang) =>
  t === "oro" ? tx(lang, "Oro", "Gold", "Gold", "Kulta") : t === "plata" ? tx(lang, "Plata", "Silver", "Silber", "Hopea") : tx(lang, "Bronce", "Bronze", "Bronze", "Pronssi");

export const SupportersPlaque: React.FC<{ lang: Lang }> = ({ lang }) => {
  if (SUPPORTERS.length === 0) return null;
  const isExample = SUPPORTERS.some((s) => s.example);
  return (
    <div className="supporters-plaque">
      <span className="sp-lead">{tx(lang, "Con el apoyo de", "Supported by", "Unterstützt von", "Tukijat")}</span>
      {SUPPORTERS.map((s, i) => (
        <React.Fragment key={s.name}>
          {i > 0 && <span className="sp-sep" aria-hidden="true" />}
          <span className="sp-person" title={tierLabel(s.tier, lang)}>
            <span className={`sp-badge tier-${s.tier}`}>nº {i + 1}</span>
            <span className="sp-name">{s.name}</span>
          </span>
        </React.Fragment>
      ))}
      <span className="sp-sep" aria-hidden="true" />
      <a className="sp-cta" href={supportPath(lang)} onClick={() => track("donate_click", lang, "home_plaque")}>
        + {tx(lang, "Apoyar", "Support", "Unterstützen", "Tue")}
      </a>
      {isExample && <span className="sp-example">{tx(lang, "Ejemplo", "Example", "Beispiel", "Esimerkki")}</span>}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Example 1: sun moves by itself, shadows follow                      */
/* ------------------------------------------------------------------ */

const GROUND = 190;
const WIN = { x: 180, y: 162 };
const TOWERS = [
  { x1: 30, x2: 108, top: 40 },
  { x1: 252, x2: 330, top: 30 }
];

function sunAt(t: number) {
  const th = Math.PI * t;
  return { x: 180 - 175 * Math.cos(th), y: 200 - 170 * Math.sin(th) };
}

function windowLit(sx: number, sy: number): boolean {
  if (sy > GROUND - 4) return false;
  for (const b of TOWERS) {
    for (let k = 0; k <= 80; k++) {
      const px = WIN.x + ((sx - WIN.x) * k) / 80;
      const py = WIN.y + ((sy - WIN.y) * k) / 80;
      if (px >= b.x1 && px <= b.x2 && py >= b.top && py <= GROUND) return false;
    }
  }
  return true;
}

export const SunDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [ref, visible] = useOnScreen<HTMLDivElement>();
  const [t, setT] = useState(0.5);
  useEffect(() => {
    if (!visible || reducedMotion()) return;
    let raf = 0;
    let start = performance.now() - t * 14000;
    const loop = (now: number) => {
      const p = ((now - start) % 14000) / 14000;
      setT(0.04 + p * 0.92);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      start = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const sun = sunAt(t);
  const lit = windowLit(sun.x, sun.y);
  const minutes = Math.round(8 * 60 + 10 + t * 9.4 * 60);
  const clock = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

  const shadows = TOWERS.map((b) => {
    const cx = sun.x < (b.x1 + b.x2) / 2 ? b.x2 : b.x1;
    const dy = b.top - sun.y;
    if (dy <= 0.5) return null;
    const gx = cx + ((cx - sun.x) * (GROUND - b.top)) / dy;
    return `${cx},${b.top} ${gx},${GROUND} ${cx},${GROUND}`;
  });

  return (
    <div ref={ref} className="demo-visual">
      <svg viewBox="0 0 360 214" role="img" aria-label={tx(lang, "El sol cruza el cielo y las torres vecinas tapan tu ventana casi todo el día", "The sun crosses the sky and the neighbouring towers block your window most of the day", "Die Sonne wandert über den Himmel und die Nachbartürme verdecken Ihr Fenster fast den ganzen Tag", "Aurinko kulkee taivaan poikki ja naapuritornit peittävät ikkunasi lähes koko päivän")}>
        <defs>
          <clipPath id="sun-clip">
            <rect x="0" y="0" width="360" height={GROUND} />
          </clipPath>
          <clipPath id="towers-clip">
            {TOWERS.map((b, i) => (
              <rect key={i} x={b.x1} y={b.top} width={b.x2 - b.x1} height={GROUND - b.top} />
            ))}
          </clipPath>
          <radialGradient id="sun-glow">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="360" height={GROUND} fill="#EEF6FC" />
        <path d={`M 5 200 A 175 170 0 0 1 355 200`} fill="none" stroke="#CBD5E1" strokeDasharray="3 5" />
        <circle cx={sun.x} cy={sun.y} r="22" fill="url(#sun-glow)" />
        <circle cx={sun.x} cy={sun.y} r="9" fill="#EAB308" />
        {lit && <line x1={sun.x} y1={sun.y} x2={WIN.x} y2={WIN.y} stroke="#EAB308" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 4" />}
        <g clipPath="url(#sun-clip)">
          {shadows.map((p, i) => p && <polygon key={i} points={p} fill="#0B1220" opacity="0.38" />)}
        </g>
        {TOWERS.map((b, i) => (
          <g key={i}>
            <rect x={b.x1} y={b.top} width={b.x2 - b.x1} height={GROUND - b.top} fill="#CBD5E1" stroke="#64748B" />
            {Array.from({ length: 6 }).map((_, r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={b.x1 + 12 + c * 20} y={b.top + 14 + r * 23} width="10" height="12" fill="#94A3B8" />
              ))
            )}
          </g>
        ))}
        {/* Translucent sun behind towers so its position stays visible */}
        <g clipPath="url(#towers-clip)" opacity="0.28">
          <circle cx={sun.x} cy={sun.y} r="20" fill="url(#sun-glow)" />
          <circle cx={sun.x} cy={sun.y} r="9" fill="#EAB308" />
        </g>
        <rect x="150" y="140" width="60" height="50" fill={lit ? "#FFFFFF" : "#64748B"} stroke="#0B1220" strokeWidth="1.4" style={{ transition: "fill 0.35s ease" }} />
        <polygon points="146,140 180,120 214,140" fill={lit ? "#FFFFFF" : "#475569"} stroke="#0B1220" strokeWidth="1.4" style={{ transition: "fill 0.35s ease" }} />
        <rect x="168" y="152" width="24" height="20" className={lit ? "sun-window is-lit" : "sun-window"} stroke="#0B1220" />
        <line x1="0" y1={GROUND} x2="360" y2={GROUND} stroke="#0B1220" strokeWidth="1.5" />
        <text x="180" y="207" textAnchor="middle" fontSize="10" fill="#475569">{tx(lang, "tu casa", "your home", "Ihr Zuhause", "kotisi")}</text>
      </svg>
      <div className="demo-readout" aria-live="off">
        <span className="demo-clock">{clock}</span>
        <span className={lit ? "demo-state is-on" : "demo-state"}>
          {lit ? tx(lang, "Sol en tu ventana", "Sun on your window", "Sonne an Ihrem Fenster", "Aurinkoa ikkunassasi") : tx(lang, "Tu ventana, a la sombra", "Your window in shade", "Ihr Fenster im Schatten", "Ikkunasi varjossa")}
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Example 2: flood, house with official water lines                  */
/* ------------------------------------------------------------------ */

export const FloodDemo: React.FC<{ lang: Lang }> = ({ lang }) => (
  <div className="demo-visual">
    <svg viewBox="0 0 360 214" role="img" aria-label={tx(lang, "Casa con el agua entrando en la planta baja en zona inundable", "Home with water reaching the ground floor in a flood zone", "Haus mit Wasser im Erdgeschoss im Hochwassergebiet", "Talo, jonka pohjakerrokseen tulvii vettä tulva-alueella")}>
      <rect x="0" y="0" width="360" height="214" fill="#F8FAFC" />
      {/* terrain sloping toward the house */}
      <path d="M0 144 L90 156 L360 162 L360 214 L0 214 Z" fill="#CBD5E1" />
      {/* house */}
      <rect x="148" y="66" width="112" height="94" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.6" />
      <polygon points="140,66 204,36 268,66" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.6" />
      {/* floors */}
      <line x1="148" y1="112" x2="260" y2="112" stroke="#CBD5E1" strokeWidth="1.2" />
      <rect x="164" y="78" width="22" height="18" fill="#EFF4FB" stroke="#1446A0" strokeWidth="1.2" />
      <rect x="222" y="78" width="22" height="18" fill="#EFF4FB" stroke="#1446A0" strokeWidth="1.2" />
      <rect x="164" y="124" width="22" height="18" fill="#EFF4FB" stroke="#1446A0" strokeWidth="1.2" />
      <rect x="196" y="126" width="18" height="34" fill="#CBD5E1" stroke="#0B1220" strokeWidth="1.2" />
      {/* flood water covering ground floor */}
      <rect x="0" y="128" width="360" height="36" fill="#0284C7" fillOpacity="0.45" />
      <path d="M0 128 Q 22 122 45 128 T 90 128 T 135 128 T 180 128 T 225 128 T 270 128 T 315 128 T 360 128" fill="none" stroke="#0369A1" strokeWidth="2.4" />
      <rect x="12" y="14" width="146" height="24" fill="#FEF2F2" stroke="#B91C1C" />
      <text x="85" y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B91C1C">{tx(lang, "Zona inundable · 100 años", "Flood zone · 100 years", "Hochwasser · 100 Jahre", "Tulva-alue · 100 v")}</text>
    </svg>
  </div>
);

/* ------------------------------------------------------------------ */
/* Example 3: noise slider and the cat                                 */
/* ------------------------------------------------------------------ */

const NOISE_START = 60;

function catMood(db: number): "sleep" | "stir" | "awake" | "angry" | "scream" {
  if (db < 45) return "sleep";
  if (db < 55) return "stir";
  if (db < 65) return "awake";
  if (db < 78) return "angry";
  return "scream";
}

const CatScream: React.FC = () => {
  const fur = "#F4A26B";
  return (
    <svg viewBox="0 0 220 150" className="cat cat-scream" aria-hidden="true">
      <ellipse cx="110" cy="128" rx="96" ry="16" fill="#E0E7FF" />
      <path className="cat-tail" d="M146 120 Q200 118 192 78 Q188 58 172 66" fill="none" stroke={fur} strokeWidth="11" strokeLinecap="round" />
      {/* hind feet and body, standing up */}
      <ellipse cx="94" cy="126" rx="14" ry="7" fill={fur} />
      <ellipse cx="126" cy="126" rx="14" ry="7" fill={fur} />
      <ellipse cx="110" cy="98" rx="31" ry="34" fill={fur} />
      <ellipse cx="110" cy="106" rx="17" ry="24" fill="#FBD9B5" />
      <g className="cat-scream-head">
        {/* ears */}
        <polygon points="80,40 84,10 104,30" fill={fur} />
        <polygon points="116,30 136,10 140,40" fill={fur} />
        <polygon points="85,34 87,19 97,30" fill="#F9C9D4" />
        <polygon points="123,30 133,19 135,34" fill="#F9C9D4" />
        {/* head */}
        <ellipse cx="110" cy="54" rx="33" ry="27" fill={fur} />
        {/* squeezed eyes */}
        <path d="M92 47 L102 52 L92 57" stroke="#0B1220" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M128 47 L118 52 L128 57" stroke="#0B1220" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* red eyebrows */}
        <path d="M86 38 L104 45" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
        <path d="M134 38 L116 45" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
        {/* tears */}
        <path d="M90 62 q-3 6 0 9 q3 -3 0 -9 z" fill="#60A5FA" />
        <path d="M130 62 q-3 6 0 9 q3 -3 0 -9 z" fill="#60A5FA" />
        {/* nose and screaming mouth */}
        <polygon points="106,60 114,60 110,65" fill="#E57391" />
        <ellipse cx="110" cy="76" rx="14" ry="12" fill="#7F1D1D" />
        <ellipse cx="110" cy="82" rx="8" ry="4.5" fill="#F87171" />
        <polygon points="99,67 102,75 106,67" fill="#FFFFFF" />
        <polygon points="114,67 118,75 121,67" fill="#FFFFFF" />
        <path d="M80 62 L64 58 M80 66 L64 68 M140 62 L156 58 M140 66 L156 68" stroke="#7C5A45" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      {/* arms up, paws on the ears */}
      <path d="M92 90 Q56 72 74 38 L82 28" fill="none" stroke={fur} strokeWidth="12" strokeLinecap="round" />
      <path d="M128 90 Q164 72 146 38 L138 28" fill="none" stroke={fur} strokeWidth="12" strokeLinecap="round" />
      <circle cx="84" cy="25" r="9" fill={fur} />
      <circle cx="136" cy="25" r="9" fill={fur} />
      <circle cx="84" cy="27" r="3.4" fill="#F9C9D4" />
      <circle cx="136" cy="27" r="3.4" fill="#F9C9D4" />
      <text className="cat-scream-text" x="150" y="54" fontSize="16" fontWeight="800" fill="#B91C1C" transform="rotate(8 150 54)">AAAH!</text>
      <text className="cat-scream-text" x="12" y="54" fontSize="16" fontWeight="800" fill="#B91C1C" transform="rotate(-8 12 54)">AAAH!</text>
    </svg>
  );
};

const Cat: React.FC<{ mood: ReturnType<typeof catMood> }> = ({ mood }) => {
  if (mood === "scream") return <CatScream />;
  const fur = mood === "angry" ? "#F4A26B" : "#F6B47F";
  return (
    <svg viewBox="0 0 220 150" className={`cat cat-${mood}`} aria-hidden="true">
      {/* cushion */}
      <ellipse cx="110" cy="128" rx="96" ry="16" fill="#E0E7FF" />
      {/* tail */}
      <path className="cat-tail" d="M168 112 Q205 110 196 84 Q190 70 176 78" fill="none" stroke={fur} strokeWidth="11" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="122" cy="104" rx="62" ry="28" fill={fur} />
      <path d="M100 82 Q110 90 104 100 M124 78 Q132 88 126 98 M148 82 Q154 92 148 100" stroke="#E08E55" strokeWidth="4" fill="none" strokeLinecap="round" />
      {mood === "angry" && <path d="M86 78 l6 -10 l5 9 l6 -11 l5 10 l6 -11 l5 10 l6 -10 l5 9" fill="none" stroke="#E08E55" strokeWidth="3" strokeLinejoin="round" />}
      {/* front paws */}
      <ellipse cx="82" cy="124" rx="14" ry="7" fill={fur} />
      {/* head */}
      <g className="cat-head">
        <polygon className="cat-ear cat-ear-l" points="44,62 52,34 70,56" fill={fur} />
        <polygon className="cat-ear cat-ear-r" points="80,52 96,32 100,62" fill={fur} />
        <polygon points="50,58 54,44 63,55" fill="#F9C9D4" />
        <polygon points="85,53 94,42 95,58" fill="#F9C9D4" />
        <ellipse cx="72" cy="80" rx="34" ry="28" fill={fur} />
        {/* eyes */}
        {mood === "sleep" && (
          <>
            <path d="M54 78 Q60 84 66 78" stroke="#0B1220" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M78 78 Q84 84 90 78" stroke="#0B1220" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        )}
        {mood === "stir" && (
          <>
            <path d="M54 78 Q60 84 66 78" stroke="#0B1220" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <ellipse cx="84" cy="78" rx="4.5" ry="3" fill="#0B1220" />
          </>
        )}
        {mood === "awake" && (
          <>
            <circle cx="60" cy="77" r="6" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.6" />
            <circle cx="84" cy="77" r="6" fill="#FFFFFF" stroke="#0B1220" strokeWidth="1.6" />
            <circle cx="60" cy="78" r="3" fill="#0B1220" />
            <circle cx="84" cy="78" r="3" fill="#0B1220" />
          </>
        )}
        {mood === "angry" && (
          <>
            <path d="M50 70 L67 77" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M94 70 L77 77" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
            <ellipse cx="60" cy="81" rx="4" ry="3.2" fill="#0B1220" />
            <ellipse cx="84" cy="81" rx="4" ry="3.2" fill="#0B1220" />
          </>
        )}
        {/* nose and mouth */}
        <polygon points="69,88 75,88 72,92" fill="#E57391" />
        {mood === "angry" ? (
          <>
            <path d="M63 96 Q72 108 81 96 Z" fill="#7F1D1D" />
            <polygon points="66,97 68.5,103 70.5,97" fill="#FFFFFF" />
            <polygon points="74,97 76,103 78.5,97" fill="#FFFFFF" />
          </>
        ) : mood === "awake" ? (
          <path d="M65 98 L79 98" stroke="#0B1220" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M66 95 Q69 98 72 95 Q75 98 78 95" stroke="#0B1220" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        )}
        {/* whiskers */}
        <path d="M46 90 L30 86 M46 94 L30 96 M98 90 L114 86 M98 94 L114 96" stroke="#7C5A45" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      {mood === "sleep" && (
        <g className="cat-zzz" fill="#1446A0" fontFamily="Newsreader, Georgia, serif" fontWeight="600">
          <text x="104" y="44" fontSize="15">z</text>
          <text x="116" y="30" fontSize="19">z</text>
          <text x="132" y="14" fontSize="23">Z</text>
        </g>
      )}
      {mood === "awake" && <text x="108" y="40" fontSize="24" fontWeight="700" fill="#B45309">?!</text>}
      {mood === "angry" && <text x="104" y="40" fontSize="28" fontWeight="800" fill="#B91C1C">!!</text>}
    </svg>
  );
};

export const NoiseCatDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [db, setDb] = useState(NOISE_START);
  const mood = catMood(db);
  const status = {
    sleep: tx(lang, "Se duerme con la ventana entreabierta", "You can sleep with the window ajar", "Schlafen bei gekipptem Fenster möglich", "Voi nukkua ikkuna raollaan"),
    stir: tx(lang, "Se duerme, pero se oye la calle", "You can sleep, but you hear the street", "Schlafen geht, aber die Straße ist hörbar", "Nukkua voi, mutta katu kuuluu"),
    awake: tx(lang, "Mucho ruido: toca cerrar la ventana", "Loud: the window has to stay shut", "Viel Lärm: Fenster muss zu bleiben", "Paljon melua: ikkuna pitää sulkea"),
    angry: tx(lang, "Inaguantable", "Unbearable", "Unerträglich", "Sietämätöntä"),
    scream: tx(lang, "Inaguantable: hasta el gato chilla", "Unbearable: even the cat screams", "Unerträglich: sogar die Katze schreit", "Sietämätöntä: kissakin huutaa")
  }[mood];
  const analogy = humanizeNoiseLevel(db, lang).analogy;
  const pct = ((db - 30) / 50) * 100;
  return (
    <div className="demo-visual noise-demo">
      <div className="noise-top">
        <span className={`noise-db mood-${mood}`}>{db} dB</span>
        <span className={`noise-status mood-${mood}`}>{status}</span>
      </div>
      <p className="noise-analogy">{analogy}</p>
      <Cat mood={mood} />
      <div className="noise-slider-row">
        <input
          type="range"
          min={30}
          max={80}
          step={1}
          value={db}
          onChange={(e) => setDb(Number(e.target.value))}
          aria-label={tx(lang, "Nivel de ruido exterior de noche", "Outdoor night noise level", "Außenlärm in der Nacht", "Ulkomelu yöllä")}
          style={{ ["--pct" as string]: `${pct}%` }}
        />
        <div className="noise-scale" aria-hidden="true">
          <span>30 dB</span>
          <span className="noise-mark" style={{ left: `${((60 - 30) / 50) * 100}%` }}>{tx(lang, "este piso: 60 dB", "this flat: 60 dB", "diese Wohnung: 60 dB", "tämä asunto: 60 dB")}</span>
          <span>80 dB</span>
        </div>
      </div>
      <button type="button" className="noise-reset" onClick={() => setDb(NOISE_START)} disabled={db === NOISE_START}>
        ↺ {tx(lang, "Volver", "Reset", "Zurück", "Palauta")}
      </button>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Example 4: what else the report gives, by priority                  */
/* ------------------------------------------------------------------ */

export const MoreList: React.FC<{ lang: Lang }> = ({ lang }) => {
  const items = [
    [tx(lang, "Fuerza sísmica", "Seismic force", "Erdbebenkraft", "Maanjäristysvoima"), tx(lang, "Según la norma sismorresistente", "Spanish seismic code", "Spanische Erdbebennorm", "Maanjäristysnormi")],
    [tx(lang, "Gas radón", "Radon gas", "Radongas", "Radonkaasu"), tx(lang, "Nivel oficial del terreno", "Official ground level", "Amtliche Bodenstufe", "Virallinen maaperätaso")],
    [tx(lang, "Temperatura media", "Average temperature", "Durchschnittstemperatur", "Keskilämpötila"), tx(lang, "Media anual, enero y julio", "Annual, Jan and Jul means", "Jahr, Jan und Jul", "Vuosi, tammi ja heinä")],
    [tx(lang, "Calidad de aire", "Air quality", "Luftqualität", "Ilmanlaatu"), tx(lang, "Índice AQI, PM2,5 y NO₂", "AQI, PM2.5 and NO₂", "AQI, PM2,5 und NO₂", "AQI, PM2,5 ja NO₂")],
    [tx(lang, "Tope de alquiler", "Rent cap", "Mietpreisbremse", "Vuokrakatto"), tx(lang, "Zonas tensionadas e índice", "Stressed areas & index", "Angespannte Märkte", "Säännellyt alueet")]
  ];
  return (
    <div className="demo-visual more-list">
      <ul>
        {items.map(([title, src]) => (
          <li key={title}>
            <span className="more-bullet" aria-hidden="true">•</span>
            <span>
              <strong>{title}</strong>
              <small>{src}</small>
            </span>
          </li>
        ))}
      </ul>
      <p className="more-etc">
        {tx(lang, "Además: foto aérea de 1956, año de construcción y placas solares.", "Also: 1956 aerial photo, year built and solar potential.", "Außerdem: Luftbild 1956, Baujahr und Solarpotenzial.", "Lisäksi: ilmakuva 1956, rakennusvuosi ja aurinkopotentiaali.")}
      </p>
    </div>
  );
};
