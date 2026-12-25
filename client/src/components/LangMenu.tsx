import React from "react";
import { LANGS, LANG_LABEL, LANG_SHORT, tx, type Lang } from "../i18n";

interface LangMenuProps {
  lang: Lang;
  hrefFor: (target: Lang) => string;
  onNavigate: (path: string) => void;
}

/** Compact 4-language selector. Native <details>, so it works on a 390 px phone without extra code. */
export const LangMenu: React.FC<LangMenuProps> = ({ lang, hrefFor, onNavigate }) => {
  const ref = React.useRef<HTMLDetailsElement>(null);

  React.useEffect(() => {
    const close = (e: MouseEvent) => {
      const el = ref.current;
      if (el && el.open && !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <details className="lang-menu" ref={ref}>
      <summary
        aria-label={tx(lang, "Idioma", "Language", "Sprache", "Kieli")}
      >
        {LANG_SHORT[lang]}
        <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true">
          <path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </summary>
      <div className="lang-menu-list" role="menu">
        {LANGS.map((l) => (
          <a
            key={l}
            href={hrefFor(l)}
            lang={l}
            hrefLang={l}
            role="menuitem"
            aria-current={l === lang ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault();
              if (ref.current) ref.current.open = false;
              onNavigate(hrefFor(l));
            }}
          >
            <b>{LANG_SHORT[l]}</b> {LANG_LABEL[l]}
          </a>
        ))}
      </div>
    </details>
  );
};
