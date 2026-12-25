import React, { useState } from "react";
import { SearchBox } from "../components/SearchBox";
import { routePath, tx, type Lang } from "../i18n";

export const WidgetPage: React.FC<{ lang: Lang; isEmbed?: boolean; onNavigate: (p: string) => void }> = ({
  lang,
  isEmbed = false,
  onNavigate
}) => {
  const [copied, setCopied] = useState<string | null>(null);

  const iframeCode = `<iframe src="https://casaxtruth.eu/widget?embed=1&lang=${lang}" width="100%" height="340" style="border:1px solid #CBD5E1;border-radius:2px;" loading="lazy" title="Casa x Truth"></iframe>`;
  const badgeCode = `<a href="https://casaxtruth.eu/${lang}/?utm_source=badge" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid #CBD5E1;border-radius:2px;background:#FFFFFF;color:#0B1220;text-decoration:none;font-family:system-ui,sans-serif;font-size:13px;font-weight:600;"><span style="width:18px;height:18px;border-radius:2px;background:#0B1220;color:#FFFFFF;display:inline-flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:11px;">C</span><span>${tx(lang, "Datos públicos en Casa × Truth", "Public data on Casa × Truth", "Amtliche Daten auf Casa × Truth", "Julkiset tiedot: Casa × Truth")}</span></a>`;

  const copySnippet = (txt: string, key: string) => {
    navigator.clipboard.writeText(txt).catch(() => {});
    setCopied(key);
    window.setTimeout(() => setCopied(null), 2500);
  };

  const widgetCard = (
    <div className="card" style={{ maxWidth: 680, margin: isEmbed ? "0 auto" : undefined }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: 6 }}>
        {tx(lang, "Comprueba si tu calle es zona inundable y cuántas horas de sol tiene", "Check if a Spanish street is in a flood zone & inspect 3D sunlight", "Prüfen Sie, ob eine Straße in Spanien im Überschwemmungsgebiet liegt, und sehen Sie die Sonne in 3D", "Tarkista, onko katu Espanjassa tulva-alueella, ja tutki auringonvaloa 3D:nä")}
      </h2>
      <p style={{ margin: "0 0 12px", fontSize: "0.9rem", color: "#475569" }}>
        {tx(lang, "Datos oficiales de Catastro, Ministerio para la Transición Ecológica, Instituto Geográfico Nacional y calculadora solar europea.", "Official Spanish Cadastre, Ministry for Ecological Transition, National Geographic Institute and EU solar data.", "Amtliche Daten von Catastro (spanisches Liegenschaftskataster), MITECO (spanisches Ministerium für ökologischen Wandel), IGN (spanisches Geografisches Institut) und der europäischen Solarberechnung.", "Viralliset tiedot: Catastro (Espanjan kiinteistörekisteri), MITECO (Espanjan ekologisen siirtymän ministeriö), IGN (Espanjan maantieteellinen instituutti) ja Euroopan aurinkolaskuri.")}
      </p>
      <SearchBox
        lang={lang}
        onSelectAddress={(p) => {
          const sp = new URLSearchParams();
          if (p.lat !== undefined && p.lon !== undefined) {
            sp.set("lat", String(p.lat));
            sp.set("lon", String(p.lon));
          } else {
            sp.set("q", p.q);
          }
          const base = `${routePath(lang, "property")}?${sp.toString()}`;
          if (isEmbed) {
            window.open(`https://casaxtruth.eu${base}&utm_source=widget`, "_blank", "noopener,noreferrer");
          } else {
            onNavigate(base);
          }
        }}
      />
    </div>
  );

  if (isEmbed) {
    return <div style={{ padding: 10 }}>{widgetCard}</div>;
  }

  return (
    <main className="wrap" style={{ paddingTop: 28 }}>
      <h1>{tx(lang, "Incrusta el buscador de inundabilidad y sol 3D en tu web", "Embed the Spanish property & flood checker on your site", "Binden Sie die Hochwasser- und Sonnenprüfung für Spanien in Ihre Website ein", "Upota espanjalainen asunto- ja tulvatarkistus omalle sivustollesi")}</h1>
      <p style={{ color: "#475569", maxWidth: "66ch" }}>
        {tx(lang, "Gratis para periódicos locales, blogs de barrio y agencias. El recuadro embebido (iframe) tiene 340 px de alto para desplegar el autocompletado sin recortes.", "Free for local newsrooms, community sites and property blogs. Height is set to 340px so address autocomplete fits cleanly.", "Kostenlos für Lokalzeitungen, Stadtteil-Websites und Immobilienblogs. Der eingebettete Rahmen (iframe) ist 340 px hoch, damit die Adressvorschläge ohne Beschnitt Platz haben.", "Ilmainen paikallislehdille, asuinalueiden sivustoille ja asuntoblogeille. Upotettu kehys (iframe) on 340 px korkea, jotta osoiteehdotukset mahtuvat ilman leikkautumista.")}
      </p>
      <p style={{ maxWidth: "66ch" }}>
        <a href={lang === "es" ? "/es/widget-municipio" : "/en/municipality-widget"}>
          {tx(lang, "¿Prefieres una ficha fija con los datos oficiales de tu municipio (radón, sismicidad, zona tensionada)? Elige municipio y copia el código.", "Prefer a fixed card with official data for one municipality (radon, seismic code, rent-capped zone)? Pick a town and copy the code.", "Lieber eine feste Karte mit amtlichen Daten einer Gemeinde (Radon, Erdbebennorm, angespannter Wohnungsmarkt)? Gemeinde wählen und Code kopieren.", "Haluatko kiinteän kortin yhden kunnan virallisista tiedoista (radon, maanjäristysnormi, painealue)? Valitse kunta ja kopioi koodi.")}
        </a>
      </p>
      {widgetCard}
      <div className="grid-2" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="metric-k">{tx(lang, "Código HTML para incrustar el buscador (iframe)", "HTML Iframe (search box)", "HTML-Code zum Einbetten der Suche (iframe)", "HTML-koodi haun upottamiseen (iframe)")}</div>
          <pre style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", padding: 12, borderRadius: 2, overflowX: "auto", fontSize: "0.82rem" }}>{iframeCode}</pre>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => copySnippet(iframeCode, "iframe")}>
            {copied === "iframe" ? (tx(lang, "Código copiado", "Snippet copied", "Code kopiert", "Koodi kopioitu")) : (tx(lang, "Copiar código del buscador", "Copy iframe code", "Code der Suche kopieren", "Kopioi haun koodi"))}
          </button>
        </div>

        <div className="card">
          <div className="metric-k">{tx(lang, "Insignia HTML verificada (sin recuadro)", "HTML Verification Badge", "Verifizierte HTML-Plakette (ohne Rahmen)", "Vahvistettu HTML-merkki (ilman kehystä)")}</div>
          <div style={{ margin: "12px 0" }} dangerouslySetInnerHTML={{ __html: badgeCode }} />
          <pre style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", padding: 12, borderRadius: 2, overflowX: "auto", fontSize: "0.82rem" }}>{badgeCode}</pre>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => copySnippet(badgeCode, "badge")}>
            {copied === "badge" ? (tx(lang, "Insignia copiada", "Badge copied", "Plakette kopiert", "Merkki kopioitu")) : (tx(lang, "Copiar insignia HTML", "Copy HTML badge", "HTML-Plakette kopieren", "Kopioi HTML-merkki"))}
          </button>
        </div>
      </div>
    </main>
  );
};
