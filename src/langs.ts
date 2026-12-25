// Shared by the Worker (src/) and the React client (client/src/). No imports on purpose.
export type Lang = "es" | "en" | "de" | "fi";

export const LANGS: readonly Lang[] = ["es", "en", "de", "fi"] as const;

export const LANG_LABEL: Record<Lang, string> = { es: "Español", en: "English", de: "Deutsch", fi: "Suomi" };
export const LANG_SHORT: Record<Lang, string> = { es: "ES", en: "EN", de: "DE", fi: "FI" };
// en keeps en-US so English output stays identical to what it was before de/fi existed.
export const LOCALES: Record<Lang, string> = { es: "es-ES", en: "en-US", de: "de-DE", fi: "fi-FI" };

export type RouteKey = "property" | "comparator" | "map" | "guides" | "junta" | "card" | "mcp" | "diario" | "apoyo";

// URL slug of each section per language. junta, tarjeta and mcp keep the same slug in all languages.
export const ROUTE_SLUGS: Record<RouteKey, Record<Lang, string>> = {
  property: { es: "vivienda", en: "property", de: "immobilie", fi: "asunto" },
  comparator: { es: "comparador", en: "comparator", de: "vergleich", fi: "vertailu" },
  map: { es: "mapa", en: "map", de: "karte", fi: "kartta" },
  guides: { es: "guias", en: "guides", de: "ratgeber", fi: "oppaat" },
  junta: { es: "junta", en: "junta", de: "junta", fi: "junta" },
  card: { es: "tarjeta", en: "tarjeta", de: "tarjeta", fi: "tarjeta" },
  mcp: { es: "mcp", en: "mcp", de: "mcp", fi: "mcp" },
  diario: { es: "diario-de-mejoras", en: "changelog", de: "aenderungen", fi: "muutosloki" },
  apoyo: { es: "apoyar", en: "support", de: "unterstuetzen", fi: "tuki" }
};

// Municipality pages rendered by the Worker.
export const PSEO_SLUGS: Record<"flood" | "property", Record<Lang, string>> = {
  flood: { es: "zona-inundable", en: "spain-flood-map", de: "hochwasserkarte", fi: "tulvakartta" },
  property: { es: "radiografia-vivienda", en: "spain-property-check", de: "immobilien-check", fi: "asuntotarkistus" }
};

/** Índice de todos los municipios con ficha (src/municipios-index.ts). */
export const MUNI_INDEX_PATHS: Record<Lang, string> = { es: "/es/municipios", en: "/en/municipalities", de: "/de/gemeinden", fi: "/fi/kunnat" };

export function routeSlug(lang: Lang, key: RouteKey): string {
  return ROUTE_SLUGS[key][lang];
}

/** "/de/immobilie" */
export function routePath(lang: Lang, key: RouteKey): string {
  return `/${lang}/${ROUTE_SLUGS[key][lang]}`;
}

/** Which section (if any) a pathname belongs to, in any language. */
export function detectRoute(pathname: string): { lang: Lang | null; key: RouteKey | null } {
  const m = pathname.match(/^\/(es|en|de|fi)(?:\/([^/?#]*))?/);
  if (!m) return { lang: null, key: null };
  const lang = m[1] as Lang;
  const seg = m[2] || "";
  for (const key of Object.keys(ROUTE_SLUGS) as RouteKey[]) {
    if (ROUTE_SLUGS[key][lang] === seg) return { lang, key };
  }
  return { lang, key: null };
}

export function isLang(x: unknown): x is Lang {
  return x === "es" || x === "en" || x === "de" || x === "fi";
}

/** Language from the first path segment or ?lang=, default Spanish. */
export function langFromPath(pathname: string, queryLang?: string | null): Lang {
  const m = pathname.match(/^\/(es|en|de|fi)(?:\/|$)/);
  if (m) return m[1] as Lang;
  if (isLang(queryLang)) return queryLang;
  return "es";
}

/**
 * Pick the text for a language. Spanish and English are required; German and Finnish
 * fall back to English when they are missing so nothing ever renders empty.
 */
export function tx<T>(lang: Lang, es: T, en: T, de?: T, fi?: T): T {
  if (lang === "es") return es;
  if (lang === "de") return de !== undefined ? de : en;
  if (lang === "fi") return fi !== undefined ? fi : en;
  return en;
}

/** Same as tx but with an object, e.g. tr(lang, { es: "a", en: "b", de: "c", fi: "d" }). */
export function tr<T>(lang: Lang, v: { es: T; en: T; de?: T; fi?: T }): T {
  return tx(lang, v.es, v.en, v.de, v.fi);
}

/** Locale-aware number. de/fi use a decimal comma; es/en keep their previous output. */
export function fmtNum(n: number, lang: Lang, decimals = 0): string {
  return n.toLocaleString(LOCALES[lang], { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
