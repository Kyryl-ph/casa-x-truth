import React, { Suspense, lazy, useEffect, useState } from "react";
import { TEXT, detectRoute, langFromPath, routePath, tx, type Lang, type RouteKey } from "./i18n";
import { LangMenu } from "./components/LangMenu";
import { seoFor, type SeoKey } from "../../src/seo-text";
import { legalHref } from "../../src/legal-paths";
import type { TrialSession } from "./types";
import { HomePage } from "./pages/HomePage";
import { loadLocalSaved } from "./savedStore";
import { DonatePrompt, SupportNavLink } from "./components/Support";
import { FormModals, openBugReport, openContact } from "./components/ContactForms";

const PropertyPage = lazy(() => import("./pages/PropertyPage").then((m) => ({ default: m.PropertyPage })));
const ComparatorPage = lazy(() => import("./pages/ComparatorPage").then((m) => ({ default: m.ComparatorPage })));
const ReverseMapPage = lazy(() => import("./pages/ReverseMapPage").then((m) => ({ default: m.ReverseMapPage })));
const McpPage = lazy(() => import("./pages/McpPage").then((m) => ({ default: m.McpPage })));
const SupportPage = lazy(() => import("./pages/SupportPage").then((m) => ({ default: m.SupportPage })));
const ChangelogPage = lazy(() => import("./pages/ChangelogPage").then((m) => ({ default: m.ChangelogPage })));
const WidgetPage = lazy(() => import("./pages/WidgetPage").then((m) => ({ default: m.WidgetPage })));
import "./styles-ronda5-herramientas.css";
import "./styles-idiomas.css";

const SESSION_KEY = "cxt_trial_session_v1";

function loadSession(): TrialSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as TrialSession) : null;
  } catch {
    return null;
  }
}

export const App: React.FC = () => {
  const [loc, setLoc] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search
  }));
  const [session, setSession] = useState<TrialSession | null>(() => loadSession());
  const [savedCount, setSavedCount] = useState(() => loadLocalSaved().length);

  useEffect(() => {
    const refresh = () => setSavedCount(loadLocalSaved().length);
    window.addEventListener("cxt-saved-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("cxt-saved-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    const onPop = () => setLoc({ pathname: window.location.pathname, search: window.location.search });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = (to: string) => {
    const u = new URL(to, window.location.origin);
    if (detectRoute(u.pathname).key === "guides") {
      window.location.assign(u.pathname + u.search + u.hash);
      return;
    }
    window.history.pushState({ inApp: true }, "", to);
    setLoc({ pathname: u.pathname, search: u.search });
    setSavedCount(loadLocalSaved().length);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (u.hash === "#buscar") {
      window.setTimeout(() => window.dispatchEvent(new Event("hashchange")), 120);
    }
  };

  const updateSession = (s: TrialSession | null) => {
    setSession(s);
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(loc.search);
    const vipKey = params.get("vip") || params.get("codigo") || params.get("code");
    if (!vipKey) return;
    params.delete("vip");
    params.delete("codigo");
    params.delete("code");
    const cleanSearch = params.toString();
    const cleanUrl = `${loc.pathname}${cleanSearch ? `?${cleanSearch}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", cleanUrl);
    setLoc({ pathname: loc.pathname, search: cleanSearch ? `?${cleanSearch}` : "" });

    fetch("/api/vip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: vipKey })
    })
      .then(async (r) => {
        if (!r.ok) return null;
        return (await r.json()) as {
          ok?: boolean;
          token?: string;
          email?: string;
          daysLeft?: number;
          quotaUsed?: number;
          quotaLimit?: number;
        };
      })
      .then((d) => {
        if (d?.ok && d.token && d.email) {
          updateSession({
            token: d.token,
            email: d.email,
            daysLeft: d.daysLeft ?? 3650,
            quotaUsed: d.quotaUsed ?? 0,
            quotaLimit: d.quotaLimit ?? 999
          });
        }
      })
      .catch(() => {});
  }, [loc.search, loc.pathname]);

  const sp = new URLSearchParams(loc.search);
  const lang: Lang = langFromPath(loc.pathname, sp.get("lang"));
  const routeKey = detectRoute(loc.pathname).key;
  const t = TEXT[lang];
  const isEmbed = loc.pathname === "/widget" && sp.get("embed") === "1";

  const isHome = loc.pathname === "/" || /^\/(es|en|de|fi)\/?$/.test(loc.pathname);

  useEffect(() => {
    document.documentElement.lang = lang;
    const isMcp = routeKey === "mcp";
    const isWidget = loc.pathname.startsWith("/widget");
    const isComp = routeKey === "comparator";
    const isMap = routeKey === "map";

    const seoKey: SeoKey = isMcp ? "mcp" : isWidget ? "widget" : isComp ? "comparator" : isMap ? "map" : routeKey === "property" ? "property" : "home";
    const { title, desc } = seoFor(lang, seoKey);
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", desc);
    const wLang = new URLSearchParams(loc.search).get("lang");
    const canonicalPath =
      loc.pathname === "/"
        ? "/es/"
        : isWidget && wLang && ["es", "en", "de", "fi"].includes(wLang)
          ? `/widget?lang=${wLang}`
          : loc.pathname;
    let canonLink = document.querySelector('link[rel="canonical"]');
    if (!canonLink) {
      canonLink = document.createElement("link");
      canonLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonLink);
    }
    canonLink.setAttribute("href", `https://casaxtruth.eu${canonicalPath}`);
  }, [lang, loc.pathname, loc.search, routeKey]);

  const guidesPath = routePath(lang, "guides");
  const mapPath = routePath(lang, "map");
  const compPath = routePath(lang, "comparator");
  const isMapRoute = routeKey === "map";
  const isCompRoute = routeKey === "comparator";
  const isGuidesRoute = routeKey === "guides";
  const footerGuides: Array<{ href: string; title: string }> =
    lang === "de"
      ? [
          { href: "/de/ratgeber/hochwasserzone-haus-pruefen-spanien", title: "Wie Sie prüfen, ob ein Haus oder Grundstück in Spanien im Überschwemmungsgebiet liegt" },
          { href: "/de/ratgeber/wie-laut-ist-die-strasse", title: "Wie laut ist eine Straße wirklich? Prüfen vor Kauf oder Miete" },
          { href: "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung", title: "Was Sie vor der Anzahlung (arras) beim Immobilienkauf in Spanien prüfen sollten" },
          { href: "/de/ratgeber/wohnungsausrichtung-sonne-winter", title: "Beste Ausrichtung einer Wohnung und warum Nachbargebäude im Winter den Ausschlag geben" }
        ]
      : lang === "fi"
      ? [
          { href: "/fi/oppaat/onko-talo-tulva-alueella-espanja", title: "Näin selvität, onko talo tai tontti tulva-alueella Espanjassa" },
          { href: "/fi/oppaat/onko-katu-meluisa", title: "Onko katu oikeasti meluisa? Tarkista ennen ostoa tai vuokrausta" },
          { href: "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja", title: "Mitä tarkistaa ennen varausmaksusopimusta (arras) asuntokaupassa Espanjassa" },
          { href: "/fi/oppaat/asunnon-ilmansuunta-talviaurinko", title: "Asunnon paras ilmansuunta ja miksi naapurirakennusten varjot ratkaisevat talvella" }
        ]
      : lang === "es"
      ? [
          { href: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", title: "Cómo saber si una casa o parcela está en zona inundable en España" },
          { href: "/es/guias/como-saber-si-una-calle-es-ruidosa", title: "Cómo saber si una calle es ruidosa de verdad antes de comprar o alquilar" },
          { href: "/es/guias/que-comprobar-antes-de-firmar-arras", title: "Qué comprobar antes de firmar arras al comprar un piso o una casa en España" },
          { href: "/es/guias/mejor-orientacion-piso-sol-invierno", title: "Mejor orientación de un piso y por qué las sombras vecinas mandan en invierno" }
        ]
      : [
          { href: "/en/guides/spain-flood-map-explained", title: "Spain flood risk maps explained for home buyers (official Ministry guide)" },
          { href: "/en/guides/buying-property-spain-checklist", title: "Buying property in Spain: environmental and technical checks before paying a deposit" },
          { href: "/en/guides/major-flood-100-years", title: "Major flood zone (100-year cycle) in Spain: mortgages, insurance and real odds" },
          { href: "/en/guides/seismic-risk-ground-spain-homes", title: "Seismic ground risk in Spain: what 'g' values and the 2002 building code mean" }
        ];
  const spaLink = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(path);
  };

  const langHref = (target: Lang): string => {
    if (loc.pathname.startsWith("/widget")) {
      const wp = new URLSearchParams(loc.search);
      wp.set("lang", target);
      return `/widget?${wp.toString()}`;
    }
    const key: RouteKey | null = routeKey;
    if (key === "property" || key === "comparator" || key === "map" || key === "junta" || key === "card") {
      return `${routePath(target, key)}${loc.search}`;
    }
    if (key === "mcp") return routePath(target, "mcp");
    if (key === "diario") return routePath(target, "diario");
    if (key === "apoyo") return routePath(target, "apoyo");
    if (key === "guides") return routePath(target, "guides");
    return `/${target}/`;
  };

  let content: React.ReactNode = <HomePage lang={lang} onNavigate={navigate} />;

  if (routeKey === "property") {
    content = (
      <PropertyPage
        lang={lang}
        searchParams={sp}
        session={session}
        onSessionUpdate={updateSession}
        onNavigate={navigate}
      />
    );
  } else if (routeKey === "junta") {
    content = (
      <PropertyPage
        lang={lang}
        searchParams={sp}
        isJuntaMode
        session={session}
        onSessionUpdate={updateSession}
        onNavigate={navigate}
      />
    );
  } else if (routeKey === "card") {
    content = (
      <PropertyPage
        lang={lang}
        searchParams={sp}
        isAnonCardMode
        session={session}
        onSessionUpdate={updateSession}
        onNavigate={navigate}
      />
    );
  } else if (routeKey === "comparator") {
    content = (
      <ComparatorPage lang={lang} searchParams={sp} session={session} onSessionUpdate={updateSession} onNavigate={navigate} />
    );
  } else if (routeKey === "map") {
    content = <ReverseMapPage lang={lang} searchParams={sp} onNavigate={navigate} />;
  } else if (routeKey === "mcp") {
    content = <McpPage lang={lang} />;
  } else if (routeKey === "diario") {
    content = <ChangelogPage lang={lang} />;
  } else if (routeKey === "apoyo") {
    content = <SupportPage lang={lang} />;
  } else if (loc.pathname.startsWith("/widget")) {
    content = <WidgetPage lang={lang} isEmbed={isEmbed} onNavigate={navigate} />;
  }

  const lazyContent = <Suspense fallback={<div style={{ minHeight: "70vh" }} aria-hidden="true" />}>{content}</Suspense>;

  if (isEmbed) {
    return lazyContent;
  }

  return (
    <div>
      <header className={`topbar ${isHome ? "topbar-light" : ""}`}>
        <div className="wrap topbar-inner">
          <a
            className="brand"
            href={`/${lang}/`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/${lang}/`);
            }}
          >
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="7" fill="#1446A0" />
              <path d="M7.5 15L16 8.2L24.5 15" fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9.8 14.2V23.5H22.2V14.2" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M13.6 23.5V18.2C13.6 17.2 14.5 16.5 16 16.5C17.5 16.5 18.4 17.2 18.4 18.2V23.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>{t.brand}</span>
          </a>

          <nav className="nav">
            <a href={routePath(lang, "diario")} aria-current={routeKey === "diario" ? "page" : undefined} onClick={spaLink(routePath(lang, "diario"))}>
              {tx<React.ReactNode>(lang, <>Diario<span className="nav-long"> de mejoras</span></>, "Changelog", "Änderungen", "Muutosloki")}
            </a>
            <a href={guidesPath} aria-current={isGuidesRoute ? "page" : undefined}>{t.navGuides}</a>
            <a
              href={routePath(lang, "mcp")}
              aria-current={routeKey === "mcp" ? "page" : undefined}
              onClick={spaLink(routePath(lang, "mcp"))}
              title={t.navMcp}
            >
              MCP
            </a>
            <SupportNavLink lang={lang} />
            <button type="button" onClick={() => openContact()}>
              {tx(lang, "Contacto", "Contact", "Kontakt", "Yhteys")}
            </button>
            <LangMenu lang={lang} hrefFor={langHref} onNavigate={navigate} />
          </nav>
        </div>
      </header>

      {lazyContent}
      <DonatePrompt lang={lang} />
      <FormModals lang={lang} />

      <footer className="footer">
        <div className="wrap">
          <div className="footer-cols">
            <nav className="footer-col" aria-label={tx(lang, "Explorar", "Explore", "Entdecken", "Tutustu")}>
              <h2 className="footer-col-title">{tx(lang, "Explorar", "Explore", "Entdecken", "Tutustu")}</h2>
              <a href={`/${lang}/#buscar`} onClick={spaLink(`/${lang}/#buscar`)}>
                {tx(lang, "Buscar dirección", "Search address", "Adresse suchen", "Hae osoite")}
              </a>
              <a href={mapPath} onClick={spaLink(mapPath)}>{tx(lang, "Mapa", "Map", "Karte", "Kartta")}</a>
              <a href={compPath} onClick={spaLink(compPath)}>{tx(lang, "Comparador", "Comparator", "Vergleich", "Vertailu")}</a>
              <a href={{ es: "/es/municipios", en: "/en/municipalities", de: "/de/gemeinden", fi: "/fi/kunnat" }[lang]}>
                {tx(lang, "Todos los municipios", "All municipalities", "Alle Gemeinden", "Kaikki kunnat")}
              </a>
              <a href={lang === "es" ? "/es/datos/radon-municipios-espana" : "/en/data/radon-spain-municipalities"}>
                {tx(lang, "Ranking de radón por provincia", "Radon ranking by province", "Radon-Ranking nach Provinz (EN)", "Radon-ranking maakunnittain (EN)")}
              </a>
              <a href={lang === "es" ? "/es/prensa" : "/en/press"}>
                {tx(lang, "Prensa y datos abiertos", "Press and open data", "Presse und offene Daten (EN)", "Media ja avoin data (EN)")}
              </a>
              <button type="button" className="footer-link-btn" onClick={() => openContact()}>
                {tx(lang, "Contactar", "Contact", "Kontakt", "Ota yhteyttä")}
              </button>
              <button type="button" className="footer-link-btn" onClick={() => openBugReport()}>
                {tx(lang, "Reportar un fallo", "Report a problem", "Fehler melden", "Ilmoita virheestä")}
              </button>
            </nav>
            <nav className="footer-col" aria-label={tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat")}>
              <h2 className="footer-col-title">{tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat")}</h2>
              {footerGuides.map((g) => (
                <a key={g.href} href={g.href}>{g.title}</a>
              ))}
              <a href={guidesPath} className="footer-col-all">{tx(lang, "Todas las guías", "All guides", "Alle Ratgeber", "Kaikki oppaat")}</a>
            </nav>
            <nav className="footer-col" aria-label={tx(lang, "Proyecto", "Project", "Projekt", "Projekti")}>
              <h2 className="footer-col-title">{tx(lang, "Proyecto", "Project", "Projekt", "Projekti")}</h2>
              <a href={routePath(lang, "mcp")} onClick={spaLink(routePath(lang, "mcp"))}>{t.navMcp}</a>
              <a href="/widget" onClick={spaLink("/widget")}>{t.navWidget}</a>
              <a href={routePath(lang, "diario")} onClick={spaLink(routePath(lang, "diario"))}>
                {tx(lang, "Diario de mejoras", "Changelog", "Änderungen", "Muutosloki")}
              </a>
              <a href={routePath(lang, "apoyo")} onClick={spaLink(routePath(lang, "apoyo"))}>
                {tx(lang, "Apoyar el proyecto", "Support the project", "Projekt unterstützen", "Tue projektia")}
              </a>
            </nav>
          </div>
          <p style={{ margin: "0 0 8px" }}>
            {tx(
              lang,
              "Fuentes oficiales: Dirección General del Catastro, Instituto Geográfico Nacional, Ministerio para la Transición Ecológica (mapas de inundabilidad y ruido), AEMET, calculadora solar de la Comisión Europea (PVGIS), código térmico y sísmico oficial, Open-Meteo, Instituto Nacional de Estadística y © OpenStreetMap contributors. Sin datos de titular ni valor fiscal. Información orientativa.",
              "Official Spanish public records: Cadastre, National Geographic Institute, Ministry for Ecological Transition flood and noise maps, AEMET, EU solar calculator (PVGIS), Open-Meteo, National Statistics Institute and © OpenStreetMap contributors. No owner or tax data shown. Informative use only.",
              "Amtliche spanische Quellen: Catastro (Liegenschaftskataster), Instituto Geográfico Nacional, Hochwasser- und Lärmkarten des MITECO, AEMET, Solarrechner der Europäischen Kommission (PVGIS), Open-Meteo, Statistikamt (INE) und © OpenStreetMap contributors. Keine Angaben zu Eigentümern und kein Steuerwert. Nur zur Orientierung.",
              "Viralliset espanjalaiset lähteet: Catastro (kiinteistörekisteri), Instituto Geográfico Nacional, MITECO:n tulva- ja melukartat, AEMET, Euroopan komission aurinkolaskuri (PVGIS), Open-Meteo, tilastokeskus (INE) ja © OpenStreetMap contributors. Ei omistaja- eikä verotustietoja. Vain suuntaa antava tieto."
            )}
          </p>
          <p style={{ margin: 0 }}>
            © {new Date().getFullYear()} Casa × Truth (casaxtruth.eu) ·{" "}
            <a href={legalHref("legal", lang)}>{tx(lang, "Aviso legal", "Legal notice", "Impressum", "Oikeudellinen huomautus")}</a> ·{" "}
            <a href={legalHref("privacy", lang)}>{tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a>
          </p>
        </div>
      </footer>
    </div>
  );
};
