import React, { useState } from "react";
import { tx, type Lang } from "../i18n";

export const McpPage: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const endpoint = "https://casaxtruth.eu/mcp";

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    fetch("/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "mcp_copy", lang, meta: key })
    }).catch(() => {});
    setCopied(key);
    window.setTimeout(() => setCopied(null), 3000);
  };

  const jsonSnippet = JSON.stringify(
    {
      mcpServers: {
        casaxtruth: {
          type: "streamable-http",
          url: endpoint
        }
      }
    },
    null,
    2
  );

  const samplePrompts = lang === "es"
    ? [
        "Comprueba si Calle Antic Regne de Valencia 10 en Paiporta está en zona inundable oficial.",
        "Analiza Camino de Ronda 100 en Granada: sol en diciembre, ruido nocturno y radón.",
        "Compara en tabla estas tres direcciones: Calle Mayor 10 Madrid, Paseo de la Castellana 120 Madrid y Avenida del Puerto 40 Valencia."
      ]
    : lang === "en"
    ? [
        "Check if Calle Antic Regne de Valencia 10 in Paiporta falls inside official Spanish flood zones.",
        "Run a property check on Camino de Ronda 100 in Granada including winter sun, traffic noise and radon.",
        "Compare Calle Mayor 10 Madrid and Avenida del Puerto 40 Valencia side by side."
      ]
    : lang === "de"
    ? [
        "Prüfe, ob Calle Antic Regne de Valencia 10 in Paiporta in einem amtlichen Überschwemmungsgebiet liegt.",
        "Analysiere Camino de Ronda 100 in Granada: Sonne im Dezember, Lärm in der Nacht und Radon.",
        "Vergleiche in einer Tabelle diese drei Adressen: Calle Mayor 10 Madrid, Paseo de la Castellana 120 Madrid und Avenida del Puerto 40 Valencia."
      ]
    : [
        "Tarkista, onko Calle Antic Regne de Valencia 10 Paiportassa virallisella tulva-alueella.",
        "Analysoi osoite Camino de Ronda 100, Granada: aurinko joulukuussa, yömelu ja radon.",
        "Vertaa taulukossa näitä kolmea osoitetta: Calle Mayor 10 Madrid, Paseo de la Castellana 120 Madrid ja Avenida del Puerto 40 Valencia."
      ];

  return (
    <main className="wrap" style={{ paddingTop: 28 }}>
      <h1>{tx(lang, "Conecta Casa × Truth gratis a Claude o ChatGPT", "Connect Casa × Truth to Claude or ChatGPT for free", "Casa × Truth kostenlos mit Claude oder ChatGPT verbinden", "Yhdistä Casa × Truth ilmaiseksi Claudeen tai ChatGPT:hen")}</h1>
      <p style={{ color: "#475569", maxWidth: "68ch" }}>
        {tx(lang, "Sin registro y sin clave técnica (API). Pregúntale a tu asistente de IA por cualquier calle de España y consultará en vivo el Catastro oficial, zonas inundables del Ministerio, mapas de ruido, gas radón, sismicidad y potencial solar europeo.", "No login and no API key required. Ask your AI assistant about any Spanish address and it will query live Cadastre, official flood zones, street noise, radon, seismic and European solar data.", "Ohne Anmeldung und ohne API-Schlüssel. Fragen Sie Ihren KI-Assistenten nach einer beliebigen Adresse in Spanien, und er ruft live das Catastro (spanisches Liegenschaftskataster), amtliche Überschwemmungsgebiete, Straßenlärm, Radon, Erdbebendaten und europäische Solardaten ab.", "Ei kirjautumista eikä API-avainta. Kysy tekoälyavustajaltasi mistä tahansa osoitteesta Espanjassa, niin se hakee reaaliajassa Catastron (Espanjan kiinteistörekisteri) tiedot, viralliset tulva-alueet, katumelun, radonin, maanjäristystiedot ja Euroopan aurinkotiedot.")}
      </p>

      <div className="card" style={{ maxWidth: 680, marginTop: 18 }}>
        <div className="metric-k">{tx(lang, "Dirección web del conector público (MCP)", "Public AI Connector URL (MCP)", "Adresse des öffentlichen KI-Connectors (MCP)", "Julkisen tekoälyliittimen osoite (MCP)")}</div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
          <code style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", padding: "10px 14px", borderRadius: 2, fontSize: "1rem", flex: 1 }}>
            {endpoint}
          </code>
          <button type="button" className="btn btn-accent" onClick={() => copyText(endpoint, "url")}>
            <span>{copied === "url" ? (tx(lang, "Copiado", "Copied", "Kopiert", "Kopioitu")) : (tx(lang, "Copiar URL", "Copy URL", "URL kopieren", "Kopioi URL"))}</span>
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="card">
          <h2 style={{ fontSize: "1.15rem" }}>{tx(lang, "Cómo conectarlo en Claude o ChatGPT", "How to connect in Claude or ChatGPT", "So verbinden Sie ihn mit Claude oder ChatGPT", "Näin yhdistät sen Claudeen tai ChatGPT:hen")}</h2>
          <ol style={{ paddingLeft: 20, margin: 0, color: "#3F3F46" }}>
            <li style={{ marginBottom: 8 }}>
              {tx(lang, "Abre Ajustes > Conectores (en Claude) o Complementos / Apps (en ChatGPT).", "Open Settings > Connectors (Claude) or Apps / Connectors (ChatGPT).", "Öffnen Sie Einstellungen > Konnektoren (Claude) oder Apps / Konnektoren (ChatGPT).", "Avaa Asetukset > Liittimet (Claude) tai Apps / Connectors (ChatGPT).")}
            </li>
            <li style={{ marginBottom: 8 }}>
              {tx(lang, "Pulsa Añadir conector personalizado y pega ", "Click Add custom connector and paste ", "Wählen Sie „Benutzerdefinierten Konnektor hinzufügen“ und fügen Sie diese Adresse ein: ", "Valitse Lisää oma liitin ja liitä tähän osoite: ")}
              <code>{endpoint}</code>.
            </li>
            <li>{tx(lang, "Elige acceso sin inicio de sesión.", "Select no authentication / public access.", "Wählen Sie den Zugriff ohne Anmeldung (öffentlich).", "Valitse pääsy ilman kirjautumista (julkinen).")}</li>
          </ol>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1.15rem" }}>{tx(lang, "4 consultas que puede hacer tu asistente", "4 included queries", "4 Abfragen, die Ihr Assistent stellen kann", "4 kyselyä, joita avustajasi voi tehdä")}</h2>
          <ul style={{ paddingLeft: 20, margin: 0, color: "#3F3F46" }}>
            <li><code>radiografia_vivienda</code>: {tx(lang, "ficha completa por dirección o referencia catastral", "full report by address or Cadastre ID", "vollständiger Objektbericht nach Adresse oder Katasterreferenz (referencia catastral)", "täysi asuntoraportti osoitteen tai kiinteistötunnuksen (referencia catastral) mukaan")}</li>
            <li><code>riesgo_inundacion_direccion</code>: {tx(lang, "paso rápido del agua, crecidas de 10, 100 y 500 años y costa", "flood layers check", "schnelle Wasserströmung, Hochwasser alle 10, 100 und 500 Jahre und Küste", "nopea virtaus, tulvat kerran 10, 100 ja 500 vuodessa sekä rannikko")}</li>
            <li><code>comparar_viviendas</code>: {tx(lang, "de 2 a 5 direcciones de golpe", "compare 2 to 5 homes", "2 bis 5 Adressen auf einmal vergleichen", "2-5 osoitetta kerralla")}</li>
            <li><code>datos_municipio_vivienda</code>: {tx(lang, "alquiler, clima oficial del edificio, zona tensionada y radón", "municipal rent, climate & hazard context", "Miete, amtliches Klima des Gebäudes, angespannter Wohnungsmarkt (zona tensionada) und Radon", "vuokra, rakennuksen virallinen ilmasto, painealue (zona tensionada) ja radon")}</li>
          </ul>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="card">
          <h2 style={{ fontSize: "1.15rem" }}>{tx(lang, "Prompts listos para probar", "Sample prompts", "Fertige Prompts zum Ausprobieren", "Valmiita kehotteita kokeiltavaksi")}</h2>
          <ul style={{ paddingLeft: 18, margin: 0, color: "#3F3F46", fontSize: "0.92rem" }}>
            {samplePrompts.map((p, i) => (
              <li key={i} style={{ marginBottom: 8 }}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="metric-k" style={{ marginBottom: 8 }}>{tx(lang, "Configuración JSON (Claude Desktop / Cursor)", "JSON config (Claude Desktop / Cursor)", "JSON-Konfiguration (Claude Desktop / Cursor)", "JSON-asetukset (Claude Desktop / Cursor)")}</div>
          <pre style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", padding: 12, borderRadius: 2, overflowX: "auto", fontSize: "0.84rem", margin: "0 0 10px" }}>
            {jsonSnippet}
          </pre>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => copyText(jsonSnippet, "json")}>
            <span>{copied === "json" ? (tx(lang, "JSON copiado", "JSON copied", "JSON kopiert", "JSON kopioitu")) : (tx(lang, "Copiar JSON", "Copy JSON", "JSON kopieren", "Kopioi JSON"))}</span>
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
        <span style={{ color: "#3F3F46", fontSize: "0.92rem" }}>
          {tx(lang, "Disponible en ", "Listed on ", "Gelistet bei ", "Listattu palveluissa ")}
          <a href="https://glama.ai/mcp/connectors/eu.casaxtruth/casaxtruth" target="_blank" rel="noopener noreferrer">Glama</a>
          {", "}
          <a href="https://registry.modelcontextprotocol.io/v0/servers?search=eu.casaxtruth" target="_blank" rel="noopener noreferrer">{tx(lang, "el registro oficial de MCP", "the official MCP Registry", "der offiziellen MCP-Registry", "virallisessa MCP-rekisterissä")}</a>
          {tx(lang, " y ", " and ", " und ", " ja ")}
          <a href="https://github.com/Kyryl-ph/casaxtruth-mcp" target="_blank" rel="noopener noreferrer">GitHub</a>.
        </span>
      </div>
    </main>
  );
};
