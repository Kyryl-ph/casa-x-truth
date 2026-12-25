import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Lang } from "../i18n";

const TURNSTILE_SITEKEY = "0x4AAAAAAGrBpHXQnrSDM6Jd";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstilePromise: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstilePromise) return turnstilePromise;
  turnstilePromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    s.onerror = () => {
      turnstilePromise = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return turnstilePromise;
}

/**
 * Turnstile invisible (solo pide marcar si dudan). getToken() devuelve el token ya listo o espera
 * 20 s (120 s si la persona tiene que marcar la casilla). Un token vale una sola vez: llama a reset() tras usarlo.
 * `renderKey` vuelve a pintar el widget si cambia.
 */
export function useTurnstile(lang: Lang, containerRef: RefObject<HTMLElement | null>, renderKey = "") {
  const [needsCheck, setNeedsCheck] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const widgetId = useRef<string | null>(null);
  const tokenRef = useRef("");
  const needsCheckRef = useRef(false);
  const waiters = useRef<Array<(t: string | null) => void>>([]);
  const timers = useRef<number[]>([]);

  const flushWaiters = (t: string | null) => {
    const list = waiters.current;
    waiters.current = [];
    list.forEach((w) => w(t));
  };

  const setCheck = (v: boolean) => {
    needsCheckRef.current = v;
    setNeedsCheck(v);
  };

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then((ts) => {
        if (cancelled || !containerRef.current) return;
        widgetId.current = ts.render(containerRef.current, {
          sitekey: TURNSTILE_SITEKEY,
          size: "flexible",
          appearance: "interaction-only",
          language: lang,
          callback: (t: string) => {
            tokenRef.current = t;
            flushWaiters(t);
          },
          "expired-callback": () => {
            tokenRef.current = "";
          },
          "error-callback": () => {
            tokenRef.current = "";
            setCheck(false);
          },
          "before-interactive-callback": () => setCheck(true),
          "after-interactive-callback": () => setCheck(false)
        });
      })
      .catch(() => setLoadError(true));
    return () => {
      cancelled = true;
      timers.current.forEach((x) => window.clearTimeout(x));
      timers.current = [];
      flushWaiters(null);
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, renderKey]);

  const waitForToken = () =>
    new Promise<string | null>((resolve) => {
      const start = Date.now();
      let timer = 0;
      const done = (t: string | null) => {
        window.clearTimeout(timer);
        timers.current = timers.current.filter((x) => x !== timer);
        waiters.current = waiters.current.filter((w) => w !== done);
        resolve(t);
      };
      const tick = () => {
        const elapsed = Date.now() - start;
        if (elapsed >= 120000 || (elapsed >= 20000 && !needsCheckRef.current)) return done(null);
        timer = window.setTimeout(tick, 1000);
        timers.current.push(timer);
      };
      waiters.current.push(done);
      timer = window.setTimeout(tick, 1000);
      timers.current.push(timer);
    });

  const getToken = useCallback(async (): Promise<string | null> => tokenRef.current || (await waitForToken()), []);

  const reset = useCallback(() => {
    tokenRef.current = "";
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, []);

  return { getToken, reset, needsCheck, loadError };
}
