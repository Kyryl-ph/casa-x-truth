import type { GuideDef } from "./guides";

const SVG_FLUJO_DE = `<figure class="diagram-card"><figcaption class="diagram-cap">Unterschied zwischen stehendem Wasser und schneller Strömung in der Abflusszone</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Vergleich zwischen ruhigem Stauwasser und schneller Strömung in der Zona de Flujo Preferente"><rect width="720" height="170" fill="#FFFFFF"/><rect x="26" y="24" width="320" height="122" fill="#F8FAFC" stroke="#475569"/><text x="42" y="48" font-size="12" font-weight="700" fill="#1446A0">Ferne Ebene (langsames Wasser)</text><text x="42" y="70" font-size="11" fill="#475569"><tspan x="42" dy="0">Das Wasser steigt langsam wie in einem Becken;</tspan><tspan x="42" dy="16">betroffen sind vor allem Garagen und Hausrat.</tspan></text><rect x="374" y="24" width="320" height="122" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.6"/><text x="390" y="48" font-size="12" font-weight="700" fill="#B91C1C">Schnelle Strömung (Hauptstrom)</text><text x="390" y="70" font-size="11" fill="#0B1220"><tspan x="390" dy="0">Strömung, die Autos mitreißen kann und</tspan><tspan x="390" dy="16">Umbauten sowie Wohnnutzung im Erdgeschoss begrenzt.</tspan></text><path d="M392 116 L512 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="512,111 522,116 512,121" fill="#B91C1C"/><path d="M542 116 L662 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="662,111 672,116 662,121" fill="#B91C1C"/></svg></figure>`;

const SVG_SEISMIC_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Amtliche Skala der Erdbebenbeschleunigung in Spanien (als Bruchteil der Erdbeschleunigung g)</figcaption>
  <svg viewBox="0 0 720 205" class="guide-svg" role="img" aria-label="Amtliche Skala der Erdbebenbeschleunigung von unter 0,04 g bis über 0,12 g">
    <rect x="0" y="0" width="720" height="205" fill="#FFFFFF" />
    <rect x="28" y="28" width="155" height="24" fill="#0F766E" />
    <rect x="187" y="28" width="165" height="24" fill="#1446A0" />
    <rect x="356" y="28" width="165" height="24" fill="#3730A3" />
    <rect x="525" y="28" width="165" height="24" fill="#B91C1C" />
    <text x="105" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">&lt; 0,04 g · Minimal</text>
    <text x="269" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,04 bis 0,07 g · Gering</text>
    <text x="438" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,08 bis 0,11 g · Mäßig</text>
    <text x="607" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,12+ g · Hoch</text>

    <line x1="354" y1="18" x2="354" y2="82" stroke="#0B1220" stroke-width="2" />
    <text x="354" y="98" text-anchor="middle" font-size="11.2" font-weight="700" fill="#0B1220">Linie bei 0,08 g: ab hier gilt die Erdbebennorm immer</text>

    <rect x="28" y="116" width="324" height="72" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="40" y="137" font-size="11.5" font-weight="700" fill="#0F766E">Zentrum und Norden (Madrid, Bilbao, Zaragoza)</text>
    <text x="40" y="156" font-size="11" fill="#475569">
      <tspan x="40" dy="0">Sehr stabiler Untergrund unter 0,04 g:</tspan>
      <tspan x="40" dy="16">Erschütterung in Gebäuden kaum spürbar.</tspan>
    </text>

    <rect x="366" y="116" width="324" height="72" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="378" y="137" font-size="11.5" font-weight="700" fill="#1446A0">Mittelmeerraum und Süden (València, Alicante)</text>
    <text x="378" y="156" font-size="11" fill="#475569">
      <tspan x="378" dy="0">Zwischen 0,06 g und 0,23 g: ab 0,08 g prüfen,</tspan>
      <tspan x="378" dy="16">ob das Gebäude nach 2002 gebaut wurde.</tspan>
    </text>
  </svg>
</figure>`;

const SVG_AIR_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Europäischer Luftqualitätsindex (0 ist reine Luft, 100 ist stark belastete Luft)</figcaption>
  <svg viewBox="0 0 720 185" class="guide-svg" role="img" aria-label="Europäische Luftqualitätsskala von 0 bis 100 im Vergleich zum städtischen Durchschnitt">
    <rect x="0" y="0" width="720" height="185" fill="#FFFFFF" />
    <rect x="30" y="34" width="165" height="24" fill="#0F766E" />
    <rect x="199" y="34" width="165" height="24" fill="#0284C7" />
    <rect x="368" y="34" width="150" height="24" fill="#3730A3" />
    <rect x="522" y="34" width="168" height="24" fill="#B91C1C" />
    <text x="112" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0 bis 25 · Sehr sauber</text>
    <text x="281" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">26 bis 50 · Gut</text>
    <text x="443" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">51 bis 65 · Mäßig</text>
    <text x="606" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">66 bis 100 · Schlecht</text>

    <line x1="265" y1="22" x2="265" y2="86" stroke="#0B1220" stroke-width="2" stroke-dasharray="4 3" />
    <text x="265" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Üblicher Durchschnitt spanischer Städte (ca. 35 von 100)</text>

    <rect x="30" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="42" y="140" font-size="11.2" font-weight="700" fill="#0F766E">Unter 25: sehr saubere Luft</text>
    <text x="42" y="157" font-size="10.8" fill="#475569">Schlafzimmer lassen sich zu jeder Zeit lüften.</text>

    <rect x="370" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="382" y="140" font-size="11.2" font-weight="700" fill="#B91C1C">Über 60: viele Partikel, viel Verkehr</text>
    <text x="382" y="157" font-size="10.8" fill="#475569">Zum Hof oder in verkehrsarmen Zeiten lüften.</text>
  </svg>
</figure>`;

export const GUIDES_DE_4: GuideDef[] = [
  {
    slug: "/de/ratgeber/schnelle-stroemung-abflusszone",
    lang: "de",
    title: "Schnelle Strömung (Zona de Flujo Preferente): die strengste Hochwasserschicht Spaniens",
    seoTitle: "Zona de Flujo Preferente: schnelle Strömung am Haus",
    description:
      "Was die Zona de Flujo Preferente des Ministeriums ist, warum sie Wassertiefe und Strömungsgeschwindigkeit verbindet und welche baurechtlichen Einschränkungen beim Kauf oder Umbau dort gelten.",
    category: "Wasser und Hochwasser",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Prüfen Sie, ob das Grundstück in der Abflusszone liegt",
    directAnswer:
      "Die schnelle Strömung (amtlich Zona de Flujo Preferente, also Abflusszone mit schneller Strömung) zeigt, wo bei einem Hochwasser der Hauptstrom mit Wucht und Geschwindigkeit abfließt. Sie ist die Schicht mit dem höchsten physischen Risiko und den strengsten rechtlichen Auflagen der spanischen Verordnung über das öffentliche Wassergut (Reglamento del Dominio Público Hidráulico): Sie schränkt Anbauten, neue Keller und Nutzungsänderungen im Erdgeschoss ein.",
    heroImage: {
      webp: "/img/guias/flujo-preferente.webp",
      jpg: "/img/guias/flujo-preferente.jpg",
      alt: "Isometrischer Schnitt eines schnellen Flusskanals neben niedrigen Häusern und einer Gartenmauer",
      caption: "Schnelle Hauptströmung direkt neben niedrigen Gebäuden und Grundstücken."
    },
    diagramHtml: SVG_FLUJO_DE,
    sectionsHtml: `
      <h2>Nicht nur stehendes Wasser: eine Strömung mit Druck</h2>
      <p>In einer flachen Straße abseits des Flussbetts steigt das Wasser langsam wie in einem Becken. In der Abflusszone mit schneller Strömung verbindet sich die Wassertiefe dagegen mit einer Geschwindigkeit, die Fahrzeuge mitreißen, Bodenbeläge anheben und gegen Außenwände im Erdgeschoss drücken kann. Deshalb wird sie im amtlichen Kartenviewer zusammen mit der 100-Jahre-Fläche als vorrangige Sicherheitszone dargestellt.</p>
      <p>Liegt ein Grundstück oder Landhaus in dieser Schicht, sollten Sie vor jeder Anzahlung die kommunale Bauvorschrift prüfen. Lesen Sie dazu den <a href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">vollständigen Hochwasser-Ratgeber</a> und den Ratgeber zum <a href="/de/ratgeber/luftbild-1956-amerikanischer-bildflug">Luftbild von 1956</a>, um den historischen Verlauf des Flussbetts zu sehen.</p>

      <h2>Was gilt beim Kauf eines Landhauses oder Chalets in der Abflusszone</h2>
      <p>Im konsolidierten städtischen Gebiet bleiben ältere Gebäude bestehen. Jede Erweiterung der Grundfläche, das Schließen einer Veranda oder die Umwandlung eines Ladenlokals in eine Wohnung stößt jedoch häufig auf ablehnende Gutachten der Flussgebietsbehörde (Confederación Hidrográfica). Auf Grundstücken außerhalb des Baugebiets (suelo rústico) oder ohne vollständige Genehmigung sind das rechtliche Risiko und das Versicherungsrisiko am größten.</p>
    `,
    checklistTitle: "Vor der Reservierung, wenn die schnelle Strömung angezeigt wird",
    checklistItems: [
      { title: "Städtebauliche Auskunft bei der Gemeinde einholen", detail: "Lassen Sie sich schriftlich bestätigen, ob die Immobilie vollständig legal ist und welche Arbeiten erlaubt sind." },
      { title: "Bewohnte Souterrainräume und Keller ohne Gutachten meiden", detail: "Bei dieser Fließgeschwindigkeit sind Schlafräume unter oder auf Straßenniveau besonders gefährdet." },
      { title: "Flussgebietsbehörde befragen", detail: "Prüfen Sie, ob frühere Verfahren oder genehmigte Pläne zum Ausbau des Flussbetts vorliegen." },
      { title: "Zufahrt und Garagenausfahrt prüfen", detail: "Klären Sie, ob die Straße bei Starkregen durch überflutbare Unterführungen abgeschnitten werden kann." }
    ],
    faqs: [
      { q: "Darf ich ein Ladenlokal im Erdgeschoss in ein Loft umwandeln, wenn es in der Abflusszone liegt?", a: "Flussgebietsbehörden und Gemeinden raten von der Umwandlung in Wohnnutzung in der Zona de Flujo Preferente häufig ab." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Abflusszone in Paiporta", kind: "flood" },
      { slug: "lorca", label: "Abflusszone in Lorca", kind: "flood" },
      { slug: "orihuela", label: "Abflusszone in Orihuela", kind: "flood" },
      { slug: "valencia", label: "Abflusszone in València", kind: "flood" }
    ],
    relatedSlugs: ["/de/ratgeber/haeufiges-hochwasser-10-jahre", "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung"]
  },
  {
    slug: "/de/ratgeber/erdbebenrisiko-baugrund-spanien",
    lang: "de",
    title: "Erdbebenrisiko des Baugrunds in Spanien: was der g-Wert und das Jahr 2002 bedeuten",
    seoTitle: "Erdbebengefährdung in Spanien: g-Wert nach Gemeinde lesen",
    description:
      "So lesen Sie die amtliche Erdbebenbeschleunigung (0,04 g, 0,07 g, 0,08 g oder 0,15 g) beim Wohnungskauf in Spanien, der Vergleich zwischen Städten und was sich bei Gebäuden nach 2002 ändert.",
    category: "Untergrund und Statik",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Erdbebenwert Ihrer Gemeinde und Straße abrufen",
    directAnswer:
      "Die spanische Erdbebennorm gibt an, wie stark der Boden bei einem wahrscheinlichen Erdbeben seitlich beschleunigt würde, als Bruchteil der Erdbeschleunigung (g). Unter 0,04 g ist die Gefährdung minimal, zwischen 0,04 und 0,07 g gering. Ab 0,08 g (vor allem im Südosten und in Granada) gilt die Erdbebennorm immer (sie gilt ab 0,04 g, nimmt unter 0,08 g aber viele normale Wohngebäude aus).",
    heroImage: {
      webp: "/img/guias/riesgo-sismico.webp",
      jpg: "/img/guias/riesgo-sismico.jpg",
      alt: "Isometrischer Schnitt eines Altbaus und eines modernen Stahlbetongebäudes über seismischen Bodenwellen",
      caption: "Altbau und modernes Stahlbetongebäude über Erdbebenwellen im Untergrund."
    },
    diagramHtml: SVG_SEISMIC_DE,
    sectionsHtml: `
      <h2>Was 0,07 g bedeutet, ohne Ingenieurformeln</h2>
      <p>Stellen Sie sich die normale Erdbeschleunigung (1,00 g) vor, die Sie am Boden hält. Eine Erdbebenbeschleunigung von 0,07 g heißt: Beim Bemessungserdbeben für diese Stadt entspricht die maximale seitliche Erschütterung 7 % des Gebäudegewichts. Im größten Teil des Mittelmeerbogens (etwa in <a href="/de/immobilien-check/valencia">València</a> mit 0,06 bis 0,07 g) ist das ein geringes Niveau, während Madrid oder Bilbao nicht einmal den Mindestwert von 0,04 g überschreiten.</p>
      <p>Die entscheidende Grenze der spanischen Erdbebennorm (NCSE-02, Norma de Construcción Sismorresistente) liegt bei <strong>0,08 g</strong>. Gemeinden wie <a href="/de/immobilien-check/alicante">Alicante</a>, <a href="/de/immobilien-check/murcia">Murcia</a>, Lorca oder Granada liegen darüber (zwischen 0,10 g und 0,23 g), was zusätzliche Stahlbewehrung in Stützen und Knotenpunkten verlangt.</p>

      <h2>Warum das Baujahr ab 0,08 g so wichtig ist</h2>
      <p>Casa × Truth verknüpft den Erdbebenwert der Gemeinde mit dem tatsächlichen Baujahr des Gebäudes im Catastro (spanisches Liegenschaftskataster). Liegt die Zone über 0,08 g und wurde das Gebäude nach 2002 errichtet, gilt bereits die heutige Norm. Bei einem Gebäude aus der Zeit vor den 1980er-Jahren in einer Zone mit mäßiger oder hoher Beschleunigung lohnt ein Blick in die Inspección Técnica del Edificio (ITE, technische Gebäudeprüfung), ebenso wie die Frage, ob Stützen in Erdgeschoss-Läden verändert wurden.</p>
    `,
    checklistTitle: "Was Sie prüfen sollten, wenn Ihre Gemeinde 0,08 g oder mehr anzeigt",
    checklistItems: [
      { title: "Baujahr des Gebäudes mit 2002 vergleichen", detail: "Seit Oktober 2002 gilt die Erdbebennorm NCSE-02 mit höheren Anforderungen an Stützen." },
      { title: "Gewerbeflächen im Erdgeschoss beachten", detail: "Offene Erdgeschosse mit wenigen Trennwänden verhalten sich in älteren Gebäuden schlechter, wenn sie seitlich nicht gut verstärkt sind." },
      { title: "Die Inspección Técnica del Edificio (ITE oder IEE) anfordern", detail: "Bei Gebäuden über 50 Jahren prüfen Sie, ob das Tragwerk aus Beton oder tragenden Wänden die Inspektion ohne Mängel bestanden hat." },
      { title: "Eine gültige Wohngebäude- oder Hausratversicherung behalten", detail: "Mit einer gültigen privaten Police deckt der Consorcio de Compensación de Seguros (staatlicher Entschädigungsfonds) Erdbebenschäden in ganz Spanien." }
    ],
    faqs: [
      { q: "Ist das Wohnen in einer Stadt mit 0,06 oder 0,07 g wie València oder Málaga bedenklich?", a: "Nein. Es handelt sich um eine geringe Erdbebengefährdung, unter der Schwelle von 0,08 g, ab der Spanien besondere erdbebensichere Bauweise vorschreibt." },
      { q: "Deckt die spanische Hausratversicherung Erdbeben ab?", a: "Ja. Wie bei Überschwemmungen übernimmt der Consorcio de Compensación de Seguros Erdbebenschäden, wenn eine private Police in Kraft ist." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Erdbebengefährdung in València", kind: "property" },
      { slug: "alicante", label: "Erdbebengefährdung in Alicante", kind: "property" },
      { slug: "murcia", label: "Erdbebengefährdung in Murcia", kind: "property" },
      { slug: "granada", label: "Erdbebengefährdung in Granada", kind: "property" }
    ],
    relatedSlugs: ["/de/ratgeber/radon-karte-spanien-wohnungen", "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung"]
  },
  {
    slug: "/de/ratgeber/luftqualitaet-index-spanien",
    lang: "de",
    title: "Luftqualität bei der Wohnungswahl: so lesen Sie den europäischen Index von 0 bis 100",
    seoTitle: "Luftqualität (0 bis 100) beim Wohnungskauf in Spanien lesen",
    description:
      "Warum im europäischen Luftqualitätsindex 0 für reine und 100 für stark belastete Luft steht, wie sich das Wohnen an großen Straßen auswirkt und wie Sie besser lüften.",
    category: "Gesundheit und Umfeld",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Luftindex von heute in Ihrer Straße abrufen",
    directAnswer:
      "Der Europäische Luftqualitätsindex funktioniert andersherum als eine Schulnote: Je näher an 0, desto sauberer die Luft. Unter 25 bedeutet sehr saubere Luft, 26 bis 50 ist gut (der übliche städtische Durchschnitt in Spanien liegt bei etwa 35), und ab 60 sollten Sie die Lüftungszeiten beachten, wenn die Wohnung zu einer großen Hauptstraße liegt.",
    heroImage: {
      webp: "/img/guias/calidad-aire.webp",
      jpg: "/img/guias/calidad-aire.jpg",
      alt: "Straßenschnitt einer spanischen Allee mit Verkehr unten und saubereren Luftströmen in den oberen Stockwerken",
      caption: "Feinstaub auf Straßenhöhe gegenüber sauberer Luft in höheren Etagen."
    },
    diagramHtml: SVG_AIR_DE,
    sectionsHtml: `
      <h2>Was diese Zahl tatsächlich misst</h2>
      <p>Der Wert kombiniert Feinstaub in der Luft (PM2,5 und PM10), Stickstoffdioxid aus dem Dieselverkehr und bodennahes Ozon. In Vierteln am Meer oder mit stetiger Brise, wie in großen Teilen von <a href="/de/immobilien-check/valencia">València</a> oder <a href="/de/immobilien-check/palma">Palma</a>, liegt er an normalen Tagen meist zwischen 15 und 30. An windstillen Tagen in großen Ballungsräumen wie <a href="/de/immobilien-check/madrid">Madrid</a> oder <a href="/de/immobilien-check/barcelona">Barcelona</a> kann er über 50 steigen.</p>

      <h2>Der Zusammenhang mit Lärm und Ausrichtung</h2>
      <p>Eine Straße mit viel Verkehr bringt häufig zwei Belastungen zugleich: mehr als 60 dB <a href="/de/ratgeber/wie-laut-ist-die-strasse">Außenlärm</a> und mehr Feinstaub auf den Fensterbänken. Wenn Sie an einer Hauptstraße kaufen, suchen Sie Wohnungen mit Fenstern zur Straße und zum Innenhof, um die Luft über die Rückseite zu erneuern.</p>
    `,
    checklistTitle: "Worauf Sie bei der Besichtigung hinsichtlich der Wohnungsluft achten sollten",
    checklistItems: [
      { title: "Querlüftung zum Innenhof", detail: "So lässt sich die Luft erneuern, ohne direkt zu Busspuren oder Ampeln hin zu öffnen." },
      { title: "Ruß an den Außenrahmen", detail: "Ein Finger über dem Balkongeländer zeigt in Sekunden, wie viel Verkehrsstaub bis in dieses Stockwerk gelangt." },
      { title: "Abstand zu Ampelkreuzungen", detail: "Anfahrende Autos erzeugen Spitzen von Stickstoffdioxid, vor allem im ersten und zweiten Stock." },
      { title: "Werktag und Sonntag vergleichen", detail: "Wenn Sie die Wohnung am Wochenende besichtigen, kommen Sie an einem Dienstagmorgen noch einmal, um den echten Verkehr zu erleben." }
    ],
    faqs: [
      { q: "Ist ein Wert von 25 von 100 eine schlechte Note?", a: "Im Gegenteil: 0 steht für reine Luft, 100 für stark belastete Luft. Ein Wert von 25 von 100 bedeutet sehr saubere Luft." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Luft und Lärm in Madrid", kind: "property" },
      { slug: "barcelona", label: "Luft und Lärm in Barcelona", kind: "property" },
      { slug: "valencia", label: "Luft und Lärm in València", kind: "property" }
    ],
    relatedSlugs: ["/de/ratgeber/wie-laut-ist-die-strasse", "/de/ratgeber/wohnungsausrichtung-sonne-winter"]
  }
];
