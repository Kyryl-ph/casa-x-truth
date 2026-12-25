// Server-rendered language selector shared by the guides and the municipality pages.
// Native <details>: no JavaScript, works on a 390 px phone.
import { LANGS, LANG_LABEL, LANG_SHORT, type Lang } from "./langs";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export const LANG_MENU_CSS = `
  .lang-menu { position: relative; }
  .lang-menu > summary { list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line); border-radius: 2px; padding: 5px 10px; font-size: 0.85rem; font-weight: 600; line-height: 1.2; color: var(--muted); user-select: none; }
  .lang-menu > summary::-webkit-details-marker { display: none; }
  .lang-menu[open] > summary { border-color: var(--accent); color: var(--accent); }
  .lang-menu-list { position: absolute; right: 0; top: calc(100% + 6px); z-index: 60; min-width: 150px; display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid var(--line); box-shadow: 0 10px 28px rgba(11, 18, 32, 0.18); }
  .nav .lang-menu-list a { display: block; padding: 11px 14px; font-size: 0.92rem; font-weight: 500; color: var(--ink); text-align: left; text-decoration: none; }
  .nav .lang-menu-list a b { display: inline-block; min-width: 26px; color: var(--muted); font-weight: 700; }
  .nav .lang-menu-list a:hover { background: #F1F5F9; color: var(--accent); }
  .nav .lang-menu-list a[aria-current="true"] { font-weight: 700; color: var(--accent); background: #F8FAFC; }
`;

export const hreflangCode = (l: Lang): string => (l === "es" ? "es-ES" : l);

export function renderLangMenu(current: Lang, hrefs: Record<Lang, string>, label: string): string {
  const items = LANGS.map(
    (l) =>
      `<a href="${esc(hrefs[l])}" lang="${l}" hreflang="${hreflangCode(l)}"${l === current ? ' aria-current="true"' : ""}><b>${LANG_SHORT[l]}</b> ${LANG_LABEL[l]}</a>`
  ).join("");
  return `<details class="lang-menu"><summary aria-label="${esc(label)}">${LANG_SHORT[current]}<svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></summary><div class="lang-menu-list">${items}</div></details>`;
}

/** hreflang <link> block for the languages present in `urls` (absolute URLs). x-default is Spanish. */
export function hreflangLinks(urls: Partial<Record<Lang, string>>): string {
  const out: string[] = [];
  for (const l of LANGS) {
    const u = urls[l];
    if (u) out.push(`<link rel="alternate" hreflang="${hreflangCode(l)}" href="${esc(u)}" />`);
  }
  const def = urls.es || urls.en;
  if (def) out.push(`<link rel="alternate" hreflang="x-default" href="${esc(def)}" />`);
  return out.join("\n  ");
}
