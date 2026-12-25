import React, { useEffect, useRef, useState } from "react";

const THEMES = {
  dark: {
    surface: "rgba(17, 27, 46, 0.84)",
    border: "rgba(56, 189, 248, 0.24)",
    shadow: "0 24px 60px rgba(0, 0, 0, 0.44)",
    light: "#38BDF8",
    fill: 0.9,
    edge: 1
  },
  light: {
    surface: "#FFFFFF",
    border: "#DCE2EC",
    shadow: "0 10px 28px rgba(11, 18, 32, 0.05)",
    light: "#1446A0",
    fill: 0.22,
    edge: 0.7
  }
};

const NOISE_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function radialFalloff(color: string, softness: number): string {
  const soft = clamp(softness, 0, 1);
  const core = (1 - soft) ** 1.5 * 0.85;
  const stop = (alpha: number, at: number) =>
    `color-mix(in srgb, ${color} ${(alpha * 100).toFixed(2)}%, transparent) ${(at * 100).toFixed(2)}%`;
  const stops = [stop(1, 0)];
  for (let i = 0; i <= 14; i++) {
    const t = core + ((1 - core) * i) / 14;
    const g = (t - core) / Math.max(0.001, 1 - core);
    const smooth = 1 - g * g * (3 - 2 * g);
    const glow = Math.exp(-4.6 * g * g) * (1 - g ** 6);
    stops.push(stop(smooth + (glow - smooth) * soft, t));
  }
  return stops.join(", ");
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  theme?: "dark" | "light";
  spotlightColor?: string;
  intensity?: number;
  spotlightSize?: number;
  softness?: number;
  borderGlow?: number;
  proximity?: number;
  ambient?: boolean;
  grain?: number;
}

/**
 * Cursor-tracking spotlight card adapted from DavidHDev/react-bits SpotlightCard.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = "",
  style,
  spotlightColor,
  intensity = 0.14,
  spotlightSize = 260,
  softness = 0.72,
  borderGlow = 0.58,
  proximity = 85,
  ambient = false,
  grain = 0.08,
  theme = "dark",
  ...rest
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLSpanElement>(null);
  const grainRef = useRef<HTMLSpanElement>(null);
  const edgeRef = useRef<HTMLSpanElement>(null);

  const palette = THEMES[theme];
  const color = spotlightColor ?? palette.light;
  const settingsRef = useRef({
    fill: radialFalloff(color, softness),
    edge: radialFalloff(color, 1),
    size: Math.max(40, spotlightSize),
    intensity: clamp(intensity, 0, 1) * palette.fill,
    borderGlow: clamp(borderGlow, 0, 1) * palette.edge,
    proximity: Math.max(0, proximity),
    ambient,
    grain: clamp(grain, 0, 1)
  });

  useEffect(() => {
    const root = rootRef.current;
    const light = lightRef.current;
    const gEl = grainRef.current;
    const edge = edgeRef.current;
    if (!root || !light || !gEl || !edge) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const state = { x: 140, y: 100, presence: 0, time: Math.random() * 40, visible: true };
    const pointer = { x: 0, y: 0, active: false };
    let raf = 0;
    let last = performance.now();
    let alive = true;

    const paint = () => {
      const s = settingsRef.current;
      const fill = `radial-gradient(circle ${s.size.toFixed(0)}px at ${state.x.toFixed(1)}px ${state.y.toFixed(1)}px, ${s.fill})`;
      const rim = `radial-gradient(circle ${(s.size * 0.65).toFixed(0)}px at ${state.x.toFixed(1)}px ${state.y.toFixed(1)}px, ${s.edge})`;
      light.style.background = fill;
      edge.style.background = rim;
      light.style.opacity = String(Math.min(1, state.presence * s.intensity));
      edge.style.opacity = String(Math.min(1, state.presence * s.borderGlow));
      gEl.style.opacity = String(Math.min(0.18, state.presence * s.grain));
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !state.visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = settingsRef.current;
      const rect = root.getBoundingClientRect();
      let inside = false;
      let dist = Infinity;
      let tx = state.x;
      let ty = state.y;

      if (pointer.active && rect.width > 0) {
        const lx = pointer.x - rect.left;
        const ly = pointer.y - rect.top;
        inside = lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height;
        const dx = lx < 0 ? -lx : lx > rect.width ? lx - rect.width : 0;
        const dy = ly < 0 ? -ly : ly > rect.height ? ly - rect.height : 0;
        dist = Math.hypot(dx, dy);
        if (inside || dist < s.proximity) {
          tx = lx;
          ty = ly;
        }
      } else if (s.ambient && !reduce && rect.width > 0) {
        state.time += dt * 0.7;
        tx = rect.width * (0.5 + 0.35 * Math.cos(state.time));
        ty = rect.height * (0.5 + 0.3 * Math.sin(state.time * 1.2));
      }

      const target = inside ? 1 : dist < s.proximity ? Math.max(0.2, 1 - dist / s.proximity) : s.ambient ? 0.35 : 0;
      const ease = 1 - Math.exp(-dt * 12);
      state.x += (tx - state.x) * ease;
      state.y += (ty - state.y) * ease;
      state.presence += (target - state.presence) * ease;
      if (Math.abs(target - state.presence) < 0.003) state.presence = target;
      paint();

      if (Math.abs(target - state.presence) > 0.004 || (s.ambient && state.visible && !reduce)) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (state.presence > 0 || settingsRef.current.proximity > 0 || root.contains(e.target as Node)) wake();
    };
    const onOut = () => {
      pointer.active = false;
      wake();
    };

    const obs = new IntersectionObserver((entries) => {
      state.visible = entries.some((en) => en.isIntersecting);
      if (state.visible) wake();
    });
    obs.observe(root);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onOut);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onOut);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`spotlight-card${className ? ` ${className}` : ""}`}
      style={
        {
          "--spotlight-card-surface": palette.surface,
          "--spotlight-card-border": palette.border,
          "--spotlight-card-shadow": palette.shadow,
          ...style
        } as React.CSSProperties
      }
      {...rest}
    >
      <span ref={lightRef} className="spotlight-card__light" aria-hidden="true" />
      <span ref={grainRef} className="spotlight-card__grain" style={{ backgroundImage: NOISE_SVG }} aria-hidden="true" />
      {children}
      <span className="spotlight-card__border" aria-hidden="true" />
      <span ref={edgeRef} className="spotlight-card__edge" aria-hidden="true" />
    </div>
  );
};

interface ShineBorderProps {
  borderWidth?: number;
  duration?: number;
  shineColor?: string | string[];
  className?: string;
}

/**
 * Animated radial border beam adapted from magicuidesign/magicui ShineBorder.
 */
export const ShineBorder: React.FC<ShineBorderProps> = ({
  borderWidth = 2,
  duration = 12,
  shineColor = ["#38BDF8", "#1446A0", "#0F766E"],
  className = ""
}) => {
  const gradColors = Array.isArray(shineColor) ? shineColor.join(", ") : shineColor;
  return (
    <span
      aria-hidden="true"
      className={`shine-border-ring${className ? ` ${className}` : ""}`}
      style={
        {
          "--sb-width": `${borderWidth}px`,
          "--sb-duration": `${duration}s`,
          backgroundImage: `radial-gradient(transparent, transparent, ${gradColors}, transparent, transparent)`
        } as React.CSSProperties
      }
    />
  );
};

interface NumberTickerProps {
  value: number;
  decimals?: number;
  locale?: string;
  suffix?: string;
}

/**
 * Animated KPI counter adapted from magicuidesign/magicui NumberTicker.
 */
export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  decimals = 0,
  locale = "es-ES",
  suffix = ""
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || !Number.isFinite(value)) return;
    let raf = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const startVal = decimals > 0 ? Math.max(0, value * 0.4) : Math.max(0, Math.round(value * 0.55));
      const t0 = performance.now();
      const dur = 680;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = startVal + (value - startVal) * eased;
        setDisplay(cur);
        if (p < 1) raf = requestAnimationFrame(step);
        else setDisplay(value);
      };
      raf = requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        run();
        obs.disconnect();
      }
    });
    obs.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, [value, decimals]);

  const formatted = Intl.NumberFormat(locale, {
    useGrouping: value >= 10000 || decimals > 0,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(decimals > 0 ? Number(display.toFixed(decimals)) : Math.round(display));

  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {formatted}
      {suffix}
    </span>
  );
};

interface AnimatedCircularProgressBarProps {
  max?: number;
  value?: number;
  primaryColor: string;
  secondaryColor?: string;
  size?: number;
}

/**
 * Segmented circular gauge adapted from magicuidesign/magicui AnimatedCircularProgressBar.
 */
export const AnimatedCircularProgressBar: React.FC<AnimatedCircularProgressBarProps> = ({
  max = 100,
  value = 0,
  primaryColor,
  secondaryColor = "#DCE2EC",
  size = 64
}) => {
  const circumference = 2 * Math.PI * 42;
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  const dash = (pct / 100) * circumference;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={secondaryColor}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={primaryColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{
            transform: "rotate(-90deg)",
            transformOrigin: "50% 50%",
            transition: "stroke-dasharray 0.9s cubic-bezier(0.22, 1, 0.36, 1)"
          }}
        />
      </svg>
      <span
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: "0.95rem",
          fontVariantNumeric: "tabular-nums",
          color: "#0E1726"
        }}
      >
        {value}
      </span>
    </div>
  );
};

/**
 * Thin viewport scroll indicator inspired by magicuidesign/magicui ScrollProgress.
 */
export const ScrollProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
  <div className="scroll-progress-track" aria-hidden="true">
    <div className="scroll-progress-fill" style={{ width: `${Math.max(0, Math.min(100, progress * 100)).toFixed(1)}%` }} />
  </div>
);
