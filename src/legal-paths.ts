// Paths of the legal pages. Shared by the Worker and the React client. No imports on purpose.
import type { Lang } from "./langs";

export const LEGAL_PATHS: Record<"legal" | "privacy", Record<Lang, string>> = {
  legal: {
    es: "/es/aviso-legal",
    en: "/en/legal-notice",
    de: "/de/impressum",
    fi: "/fi/oikeudellinen-huomautus"
  },
  privacy: {
    es: "/es/privacidad",
    en: "/en/privacy",
    de: "/de/datenschutz",
    fi: "/fi/tietosuoja"
  }
} as const;

export type LegalDoc = keyof typeof LEGAL_PATHS;

/** Footer link in any language. */
export function legalHref(doc: LegalDoc, lang: string): string {
  if (lang === "es" || lang === "en" || lang === "de" || lang === "fi") {
    return LEGAL_PATHS[doc][lang];
  }
  return LEGAL_PATHS[doc].en;
}
