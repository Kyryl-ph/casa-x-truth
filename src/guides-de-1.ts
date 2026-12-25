import type { GuideDef } from "./guides";

const SVG_FLOOD_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Wie die fünf amtlichen Hochwasserszenarien auf ein Wohngebäude wirken</figcaption>
  <svg viewBox="0 0 720 260" class="guide-svg" role="img" aria-label="Vergleichsschema der fünf amtlichen SNCZI-Hochwasserszenarien für Tiefgarage und Erdgeschoss">
    <rect x="0" y="0" width="720" height="260" fill="#FFFFFF" />
    <line x1="20" y1="184" x2="700" y2="184" stroke="#0B1220" stroke-width="2" />
    <rect x="52" y="184" width="160" height="54" fill="#F1F5F9" stroke="#475569" stroke-width="1.5" />
    <text x="132" y="215" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Garage / Keller</text>
    <rect x="52" y="116" width="160" height="68" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="154" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Erdgeschoss / Eingang</text>
    <rect x="52" y="54" width="160" height="62" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="88" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Erstes Obergeschoss</text>
    <polygon points="44,54 132,20 220,54" fill="#0B1220" />
    <rect x="248" y="160" width="444" height="24" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="260" y="176" font-size="11" font-weight="600" fill="#1446A0">Häufiges Hochwasser (alle 10 Jahre): wenig Wasser auf Straße, Rampen</text>

    <rect x="248" y="128" width="444" height="26" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.3" />
    <text x="260" y="145" font-size="11" font-weight="700" fill="#0B1220">Großes Hochwasser (alle 100 Jahre): Referenz für Versicherung, Bank</text>

    <rect x="248" y="96" width="444" height="26" fill="#F8FAFC" stroke="#475569" stroke-width="1" stroke-dasharray="4 3" />
    <text x="260" y="113" font-size="11" font-weight="600" fill="#475569">Außergewöhnliches Hochwasser (500 Jahre), extreme Küstensturmflut</text>

    <rect x="248" y="42" width="444" height="44" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5" />
    <text x="260" y="61" font-size="11.8" font-weight="700" fill="#B91C1C">Abflusszone mit schneller Strömung (Hauptstrom)</text>
    <text x="260" y="78" font-size="11" fill="#475569">Hohe Strömung und Wassertiefe: begrenzt Anbauten, Fundamente prüfen</text>
  </svg>
</figure>`;

const SVG_NOISE_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Reale Nachtlärmwerte an der Fassade im Vergleich zum Richtwert der Weltgesundheitsorganisation (45 dB)</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Durchgehende Dezibelskala von Grün bis Rot mit dem nächtlichen WHO-Richtwert von 45 dB">
    <defs>
      <linearGradient id="noiseGradGuideDe" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#15803D" />
        <stop offset="35%" stop-color="#0F766E" />
        <stop offset="68%" stop-color="#1446A0" />
        <stop offset="100%" stop-color="#B91C1C" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <text x="36" y="34" font-size="12" font-weight="700" fill="#15803D">35 dB</text>
    <text x="180" y="34" font-size="12" font-weight="700" fill="#0F766E">45 dB (WHO-Nachtrichtwert)</text>
    <text x="390" y="34" font-size="12" font-weight="700" fill="#1446A0">55 dB</text>
    <text x="535" y="34" font-size="12" font-weight="700" fill="#B91C1C">65 dB</text>
    <text x="646" y="34" font-size="12" font-weight="700" fill="#B91C1C">75+ dB</text>
    <rect x="36" y="48" width="648" height="22" rx="2" fill="url(#noiseGradGuideDe)" />
    <line x1="230" y1="42" x2="230" y2="96" stroke="#0B1220" stroke-width="2" />
    <text x="236" y="92" font-size="11.5" font-weight="700" fill="#0B1220">Gesunder Richtwert zum Schlafen bei gekipptem Fenster</text>

    <rect x="36" y="114" width="204" height="54" fill="#ECFDF5" stroke="#15803D" stroke-width="1" />
    <text x="48" y="136" font-size="12" font-weight="700" fill="#15803D">Ruhige Straße (bis 49 dB)</text>
    <text x="48" y="155" font-size="11" fill="#475569">Normales Fenster genügt</text>

    <rect x="258" y="114" width="204" height="54" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="270" y="136" font-size="12" font-weight="700" fill="#1446A0">Mäßiger Verkehr (50-62 dB)</text>
    <text x="270" y="155" font-size="11" fill="#475569">Doppelverglasung nötig</text>

    <rect x="480" y="114" width="204" height="54" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1" />
    <text x="492" y="136" font-size="12" font-weight="700" fill="#B91C1C">Ringstraße (ab 63 dB)</text>
    <text x="492" y="155" font-size="11" fill="#475569">Schallschutz-Verbundglas nötig</text>
  </svg>
</figure>`;

const SVG_SUN_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Warum eine Südwohnung im unteren Geschoss die Wintersonne verlieren kann</figcaption>
  <svg viewBox="0 0 720 245" class="guide-svg" role="img" aria-label="Vergleich des Sonnenstands zwischen Juni mit 73 Grad und Dezember mit 27 Grad vor einem Nachbargebäude">
    <rect x="0" y="0" width="720" height="245" fill="#FFFFFF" />
    <line x1="24" y1="205" x2="696" y2="205" stroke="#0B1220" stroke-width="2" />
    <rect x="130" y="74" width="90" height="131" fill="#E2E8F0" stroke="#475569" stroke-width="1.5" />
    <text x="175" y="142" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Nachbarblock</text>
    <text x="175" y="158" text-anchor="middle" font-size="10.5" fill="#475569">(7 Etagen)</text>

    <rect x="330" y="88" width="110" height="117" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <line x1="330" y1="145" x2="440" y2="145" stroke="#CBD5E1" stroke-width="1" />
    <line x1="330" y1="175" x2="440" y2="175" stroke="#CBD5E1" stroke-width="1" />
    <rect x="330" y="175" width="32" height="30" fill="#EFF6FF" />
    <text x="385" y="120" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">Obere Etagen</text>
    <text x="385" y="194" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">EG/1. OG: Schatten</text>

    <line x1="255" y1="22" x2="365" y2="175" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3" />
    <circle cx="255" cy="24" r="9" fill="#0F766E" />
    <text x="272" y="29" font-size="11.5" font-weight="700" fill="#0F766E">Junisonne (~73°): fällt über den Block hinweg</text>

    <line x1="56" y1="104" x2="130" y2="128" stroke="#1446A0" stroke-width="2.5" />
    <line x1="130" y1="128" x2="330" y2="193" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="4 4" />
    <circle cx="52" cy="102" r="8" fill="#1446A0" />
    <text x="466" y="114" font-size="11.5" font-weight="700" fill="#0B1220">Dezembersonne (~27°)</text>
    <text x="466" y="132" font-size="11" fill="#475569">Da die Sonne tiefer am Horizont steht,</text>
    <text x="466" y="148" font-size="11" fill="#475569">verdeckt der Block gegenüber das Licht</text>
    <text x="466" y="164" font-size="11" fill="#475569">in den unteren Etagen an fast vier</text>
    <text x="466" y="180" font-size="11" fill="#475569">Monaten im Jahr.</text>
  </svg>
</figure>`;

export const GUIDES_DE_1: GuideDef[] = [
  {
    slug: "/de/ratgeber/hochwasserzone-haus-pruefen-spanien",
    lang: "de",
    title: "So prüfen Sie, ob ein Haus oder Grundstück in Spanien in einem Überschwemmungsgebiet liegt",
    seoTitle: "Hochwasserzone in Spanien prüfen: Liegt das Haus darin?",
    description:
      "Praktischer Ratgeber, um mit der amtlichen Karte des spanischen Ministeriums für ökologischen Wandel kostenlos zu prüfen, ob eine Wohnung, Garage oder ein Haus in Spanien in einem Hochwassergebiet mit 10, 100 oder 500 Jahren Wiederkehrzeit liegt.",
    category: "Wasser und Hochwasser",
    readTime: "5 Min. Lesezeit",
    updatedIso: "2026-12-08",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Straße und Ort eingeben (z. B. Calle Antic Regne Valencia 10, Paiporta)",
    directAnswer:
      "Um zu wissen, ob eine Immobilie hochwassergefährdet ist, muss man ihre genaue Katasterreferenz (referencia catastral) mit den fünf amtlichen Karten der Überschwemmungsgebiete des spanischen Ministeriums für ökologischen Wandel abgleichen (System SNCZI): Abflusszone mit schneller Strömung, Hochwasser alle 10, 100 und 500 Jahre sowie extreme Küstensturmflut.",
    heroImage: {
      webp: "/img/guias/casa-inundable.webp",
      jpg: "/img/guias/casa-inundable.jpg",
      alt: "Architektonische Illustration eines spanischen Wohnhauses neben einem trockenen Flussbett mit Hochwasser auf Straße, Garagenrampe und Erdgeschoss",
      caption: "Straße, Garage und Erdgeschoss im Hochwasser; die oberen Etagen bleiben trocken."
    },
    diagramHtml: SVG_FLOOD_DE,
    sectionsHtml: `
      <h2>Warum ein Blick auf den nächsten Fluss nicht genügt</h2>
      <p>Viele Siedlungen und ganze Stadtviertel wurden über Jahrzehnte auf ehemaligen trockenen Flussbetten (ramblas), Schwemmebenen oder Gemüsegartenflächen (huerta) gebaut, die heute vollständig asphaltiert sind. Auf den ersten Blick sehen Sie nur ebene Bürgersteige, Unterführungen und Garagenrampen. Wenn Starkregen fällt oder weiter oberhalb eine Schlucht über die Ufer tritt, folgt das Wasser dem Gefälle des ursprünglichen Geländes, ganz gleich, wo heute die Hauseingänge liegen.</p>
      <p>Deshalb reicht die Karte eines Immobilienportals nie aus. Die amtliche Referenz in Spanien veröffentlicht das Ministerium für ökologischen Wandel (MITECO) in seinem nationalen Kartenwerk der Überschwemmungsgebiete (SNCZI). Den Kartenviewer mit seinen Ebenen zu bedienen setzt aber voraus, dass man weiß, was jede Fläche bedeutet und welche Folgen sie für Hypothek und Hausratversicherung haben kann. Wenn Sie zuerst ein ganzes Viertel erkunden möchten, bevor Sie Portale durchsehen, öffnen Sie die <a href="/de/karte">interaktive Hochwasser- und Lärmkarte</a> oder prüfen Sie einzelne Gemeinden wie <a href="/de/hochwasserkarte/valencia">València</a> und <a href="/de/hochwasserkarte/paiporta">Paiporta</a>.</p>

      <h2>Was jede der fünf amtlichen Karten bedeutet</h2>
      <p>Wenn Sie bei Casa × Truth eine Adresse eingeben oder den staatlichen Viewer aufrufen, sehen Sie fünf Szenarien, geordnet von der höchsten zur niedrigsten Schwere:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Amtliches Szenario</th>
              <th>Was in der Praxis geschieht</th>
              <th>Übliche Auswirkung beim Kauf</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Abflusszone mit schneller Strömung (zona de flujo preferente)</td>
              <td>Strömung mit hoher Geschwindigkeit und Wassertiefe in der Nähe des aktiven Flussbetts.</td>
              <td>Strenge Einschränkungen für Neubauten, Keller und Nutzungsänderungen im städtischen Flächennutzungsplan der Gemeinde (PGOU).</td>
            </tr>
            <tr>
              <td>Häufiges Hochwasser (alle 10 Jahre)</td>
              <td>Hochwasser mit hoher Wahrscheinlichkeit, das zuerst tiefer liegende Straßen und Garagen betrifft.</td>
              <td>Wiederkehrendes Schadensrisiko für Fahrzeuge und Technikräume im Keller.</td>
            </tr>
            <tr>
              <td>Großes Hochwasser (alle 100 Jahre)</td>
              <td>Referenzszenario der Stadtplanung in ganz Spanien und Europa.</td>
              <td>Bankgutachter verlangen häufig eine ausdrückliche Prüfung und einen Vermerk.</td>
            </tr>
            <tr>
              <td>Außergewöhnliches Hochwasser (alle 500 Jahre)</td>
              <td>Größte Ausdehnung bei historisch außergewöhnlichen Ereignissen.</td>
              <td>Bestehende Wohnnutzung ist zulässig, doch empfiehlt es sich, Stromverteiler im Erdgeschoss höher zu legen.</td>
            </tr>
            <tr>
              <td>Extreme Küstensturmflut (alle 500 Jahre)</td>
              <td>Extremer Wellengang und vorübergehender Anstieg des Meeresspiegels an Promenaden und in der ersten Reihe.</td>
              <td>Salzbelastung und Wassereintritt über verbundene Garagen nahe dem Meeresspiegel.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Was sich ändert, je nachdem, ob Sie eine Garage, ein Erdgeschoss oder eine hohe Wohnung kaufen</h2>
      <p>In einem Hochwassergebiet mit 100 Jahren Wiederkehrzeit zu liegen, betrifft nicht alle Käufer gleich. In einer Wohnung im dritten oder fünften Stock mit erhöhtem Hauseingang liegt das größte praktische Risiko bei den Aufzügen (Schacht im Keller), den Zählerräumen und dem Garagenstellplatz. In einem Einfamilienhaus oder einer Erdgeschosswohnung auf Straßenhöhe dagegen kann ein Anstieg um 60 Zentimeter Trennwände, Haushaltsgeräte und Innentüren zerstören.</p>
      <p>Bevor Sie in einer betroffenen Gemeinde wie <a href="/de/hochwasserkarte/catarroja">Catarroja</a> oder <a href="/de/hochwasserkarte/zaragoza">Zaragoza</a> einen Reservierungsvertrag unterschreiben, vergleichen Sie die aktuelle Fläche am besten immer mit dem <a href="/de/ratgeber/luftbild-1956-amerikanischer-bildflug">historischen Luftbild des amerikanischen Bildflugs von 1956</a>. Ein Blick darauf, was vor der Bebauung dort war, zeigt in zehn Sekunden, ob das Gebäude auf einem alten Flussarm steht oder ob der natürliche Abfluss der Straße genau über die Garagenrampe verläuft.</p>

      <h2>Was eine saubere Karte allein nicht ausschließt</h2>
      <p>Wenn eine Adresse außerhalb der fünf amtlichen Karten liegt, ist das ein sehr gutes Zeichen, doch beachten Sie einen wichtigen Punkt: Die staatliche Karte erfasst die großen Flüsse, ramblas und bereits untersuchten Küstenbereiche. In kleinen städtischen Schluchten oder Tieflagen, in denen Regenwasser abfließt, ohne dass eine amtliche Untersuchung vorliegt, lohnt es sich zusätzlich, die Eingangsstufen der Nachbarhäuser anzusehen, die Hausverwaltung nach Kanalverstopfungen zu fragen und diese <a href="/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung">Checkliste vor der Unterschrift unter den Anzahlungsvertrag (arras)</a> durchzugehen.</p>
    `,
    checklistTitle: "Was Sie vor Ort prüfen sollten, wenn die Lage nahe an einem Wasserlauf ist",
    checklistItems: [
      {
        title: "Gefälle der Garagenrampe",
        detail: "Prüfen Sie, ob der Bürgersteig vor der Abfahrt eine Schutzschwelle hat oder ob die Straße direkt zur Kellertür hin entwässert."
      },
      {
        title: "Höhe von Stromraum und Aufzug",
        detail: "Wenn die Zähler noch im ersten Untergeschoss sitzen, kann ein Wassereintritt von einem halben Meter den Strom der gesamten Eigentümergemeinschaft für Tage unterbrechen."
      },
      {
        title: "Gebäudeversicherung und Consorcio",
        detail: "In Spanien entschädigt das Consorcio de Compensación de Seguros (staatliche Versicherungsausgleichsstelle) außergewöhnliche Hochwasserschäden, sofern die private Police bezahlt und ausreichend abgeschlossen ist."
      },
      {
        title: "Historisches Luftbild von 1956",
        detail: "Blenden Sie die Luftaufnahme von vor 70 Jahren ein, um zu sehen, ob unter dem Häuserblock ein Bewässerungskanal, eine Schlucht oder ein Hohlweg verlief."
      }
    ],
    faqs: [
      {
        q: "Kann man eine Hypothek bekommen, wenn die Immobilie im Gebiet mit 100 Jahren Wiederkehrzeit liegt?",
        a: "Ja, Banken finanzieren rechtmäßig bestehende Wohnungen in Siedlungsgebieten, doch der Gutachter hält das Risiko im Bericht fest. Prüfen Sie vorher, welche Deckung die verlangte Gebäudeversicherung enthält."
      },
      {
        q: "Ist Wasser im Gebäude ausgeschlossen, wenn es in allen Karten unauffällig ist?",
        a: "Die amtliche Karte bildet Überschwemmungen durch Flüsse, ramblas und Küste ab, die das Ministerium für ökologischen Wandel modelliert hat. Sie schützt jedoch nicht vor Rohrbrüchen oder örtlichem Starkregen in Gassen ohne ausreichende Entwässerung."
      }
    ],
    cityLinks: [
      { slug: "valencia", label: "Hochwasserkarte València", kind: "flood" },
      { slug: "paiporta", label: "Hochwasserkarte Paiporta", kind: "flood" },
      { slug: "catarroja", label: "Hochwasserkarte Catarroja", kind: "flood" },
      { slug: "zaragoza", label: "Hochwasserkarte Zaragoza", kind: "flood" },
      { slug: "malaga", label: "Hochwasserkarte Málaga", kind: "flood" },
      { slug: "murcia", label: "Hochwasserkarte Murcia", kind: "flood" }
    ],
    relatedSlugs: [
      "/de/ratgeber/luftbild-1956-amerikanischer-bildflug",
      "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung"
    ]
  },
  {
    slug: "/de/ratgeber/wie-laut-ist-die-strasse",
    lang: "de",
    title: "So erkennen Sie vor Kauf oder Miete, wie laut eine Straße wirklich ist",
    seoTitle: "Wie laut ist die Straße? Lärm vor dem Kauf in Spanien prüfen",
    description:
      "Wie Sie die amtlichen Lärmkarten (Tag und Nacht) lesen, was 45, 55 oder 65 Dezibel nach der Weltgesundheitsorganisation bedeuten und warum ein Besichtigungstermin am Sonntag täuscht.",
    category: "Lärm und Ruhe",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-08",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Dezibel (dB) Ihrer Straße prüfen (z. B. Camino de Ronda 100, Granada)",
    directAnswer:
      "Gleichen Sie die Adresse mit den strategischen Lärmkarten des spanischen Ministeriums für ökologischen Wandel ab (System SICA) und achten Sie vor allem auf den mittleren Nachtlärm. Liegt er über den von der Weltgesundheitsorganisation empfohlenen 45 Dezibel (dB) oder bei städtischen Straßen über 55 dB, ist Schlafen bei geöffnetem Fenster ohne Schallschutz kaum möglich.",
    heroImage: {
      webp: "/img/guias/calle-ruidosa.webp",
      jpg: "/img/guias/calle-ruidosa.jpg",
      alt: "Schnitt durch eine spanische Stadtstraße bei Nacht mit Schallwellen von Verkehr und Terrasse in Richtung Wohnungsfenster",
      caption: "Straßenlärm bei Nacht: Die stärksten Schallwellen treffen auf das Erdgeschoss und erste Etagen."
    },
    diagramHtml: SVG_NOISE_DE,
    sectionsHtml: `
      <h2>Der klassische Trick: Besichtigung am Sonntag bei geschlossenen Fenstern</h2>
      <p>Die meisten Besichtigungen finden am späten Nachmittag oder an einem Samstagvormittag statt, bei gut geschlossenen Doppelglasfenstern. Zehn Minuten im Gespräch mit dem Makler, und Sie nehmen kaum mehr als ein Grundrauschen wahr. Das Problem zeigt sich am ersten Werktag um 7:30 Uhr oder im Juli, wenn Sie die Rollläden öffnen müssen, um zu schlafen, und merken, dass auf der Allee Stadtbusse sowie Be- und Entladen zusammenkommen.</p>
      <p>Statt sich auf subjektive Eindrücke zu verlassen, stehen in Spanien amtliche Lärmkarten des Ministeriums (SICA) zur Verfügung, die den mittleren Jahrespegel an der Fassade für Tag und Nacht erfassen. Wenn Sie ganze Straßenzüge in Städten wie <a href="/de/immobilien-check/madrid">Madrid</a> oder <a href="/de/immobilien-check/barcelona">Barcelona</a> vergleichen möchten, können Sie in unserer <a href="/de/karte">interaktiven Risikokarte</a> auch die Lärmebene einblenden.</p>

      <h2>Wie Sie Dezibel (dB) an einer Fassade deuten</h2>
      <p>Dezibel (dB) steigen nicht linear, sondern auf einer logarithmischen Skala: Je 3 dB mehr verdoppeln die Schallenergie, bedeuten aber nicht, dass Sie den Lärm doppelt so laut hören. Damit das menschliche Ohr etwa die doppelte Lautstärke wahrnimmt, braucht es rund 10 dB mehr: Von 50 dB auf 60 dB sind also nicht zwanzig Prozent mehr Lärm, sondern ungefähr die doppelte wahrgenommene Lautstärke.</p>
      <p>Die Weltgesundheitsorganisation (WHO) nennt 45 dB als empfehlenswerten Höchstwert in der Nacht, um ohne kurzzeitige Aufwachreaktionen zu schlafen. Zwischen 46 und 54 dB funktioniert eine Wohnung mit guten Dreh- oder Kippfenstern bei geschlossenen Fenstern gut. Bei mehr als 62 dB nachts, wie an Ringstraßen oder großen Verkehrsachsen, schlafen Sie nur dann ruhig, wenn die Fassade Spezial-Schallschutzglas mit Kammer und einen gedämmten Rollladenkasten hat. Wenn Sie mehrere Wohnungen in der engeren Wahl haben, können Sie sie im <a href="/de/vergleich">Vergleich für 5 Immobilien</a> nebeneinanderstellen, zusammen mit der <a href="/de/ratgeber/wohnungsausrichtung-sonne-winter">Sonneneinstrahlung im Winter</a>.</p>

      <h2>Warum für kleine Straßen auf der staatlichen Karte Daten fehlen</h2>
      <p>Die europäische Richtlinie verpflichtet dazu, große Verkehrsachsen, Bahnlinien, Flughäfen und Städte mit mehr als 100.000 Einwohnern zu kartieren. Erscheint eine kleine Wohnstraße ohne Verkehrsfläche, ist das beim Schwerverkehr meist ein gutes Zeichen. Die amtliche Karte erfasst allerdings nicht den punktuellen Lärm von Gastronomie-Terrassen oder nächtlicher Müllabfuhr. Gehen Sie vor einer Reservierung außerdem unseren <a href="/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung">Ratgeber zu den Prüfpunkten vor dem Anzahlungsvertrag (arras)</a> durch.</p>
    `,
    checklistTitle: "Vier Lärmtests beim zweiten Besichtigungstermin",
    checklistItems: [
      {
        title: "Gehen Sie um 8:30 Uhr und um 23:30 Uhr an der Ecke vorbei",
        detail: "Prüfen Sie, ob die Fassade an einer Ampel am Hang oder an einer Bushaltestelle liegt, wo das Anfahren die nächtlichen Spitzen vervielfacht."
      },
      {
        title: "Achten Sie auf den Rollladenkasten, nicht nur auf das Glas",
        detail: "Ein hochwertiges Doppelglas verliert die Hälfte seiner Wirkung, wenn der Rollladenkasten hohl ist und direkt zur Straße hin offen steht."
      },
      {
        title: "Unterscheiden Sie Schlafzimmer zur Straße oder zum Innenhof",
        detail: "In Wohnungen an Straßen mit mehr als 60 dB verändern Schlafzimmer zum Innenhof die Schlafqualität grundlegend."
      },
      {
        title: "Prüfen Sie, ob Metallcontainer oder Gewerbe unter dem Schlafzimmer liegen",
        detail: "Die Verkehrskarte erfasst weder das Entleeren von Glascontainern um Mitternacht noch Klimageräte von Geschäften im Zwischengeschoss."
      }
    ],
    faqs: [
      {
        q: "Welcher nächtliche Lärmpegel gilt in der Stadt als gut?",
        a: "Unter 45 oder 50 dB nachts gilt in einer spanischen Stadt als ruhige Wohnumgebung. Ab 55 dB empfiehlt es sich, in dicht schließende Fenster zu investieren."
      },
      {
        q: "Ist es im siebten Stock leiser als im ersten?",
        a: "Im ersten Stock sind Stöße und nahe Auspuffe stärker zu hören. In engen Straßen mit hohen Gebäuden wirft der Schluchteffekt den Lärm von Verkehr und Motorrädern jedoch bis in die oberen Etagen zurück."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Lärm und Sonne in Madrid", kind: "property" },
      { slug: "barcelona", label: "Lärm und Sonne in Barcelona", kind: "property" },
      { slug: "valencia", label: "Lärm und Sonne in València", kind: "property" },
      { slug: "sevilla", label: "Lärm und Sonne in Sevilla", kind: "property" },
      { slug: "bilbao", label: "Lärm und Sonne in Bilbao", kind: "property" },
      { slug: "alicante", label: "Lärm und Sonne in Alicante", kind: "property" }
    ],
    relatedSlugs: [
      "/de/ratgeber/wohnungsausrichtung-sonne-winter",
      "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung"
    ]
  },
  {
    slug: "/de/ratgeber/wohnungsausrichtung-sonne-winter",
    lang: "de",
    title: "Beste Ausrichtung einer Wohnung und warum im Winter die Verschattung durch Nachbargebäude entscheidet",
    seoTitle: "Beste Wohnungsausrichtung in Spanien: Sonne und Schatten",
    description:
      "Praktische Unterschiede zwischen Süd-, Ost-, West- und Nordausrichtung in Spanien je nach Klima Ihrer Stadt und wie Sie in 3D prüfen, ob der Block gegenüber Ihnen die Sonne nimmt.",
    category: "Sonne und Komfort",
    readTime: "5 Min. Lesezeit",
    updatedIso: "2026-12-08",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Sonne und Nachbargebäude in 3D simulieren (z. B. Ihre Straße)",
    directAnswer:
      "Eine Ausrichtung nach Süden oder Südosten ist in weiten Teilen Spaniens meist die ausgewogenste, weil sie die tiefe Wintersonne zum Temperieren der Wohnung nutzt und die Überhitzung im Sommer begrenzt. Dennoch kann eine Südwohnung unterhalb des vierten Geschosses den ganzen Winter im Schatten liegen, wenn der Block gegenüber gleich hoch ist.",
    heroImage: {
      webp: "/img/guias/orientacion-sol-invierno.webp",
      jpg: "/img/guias/orientacion-sol-invierno.jpg",
      alt: "Isometrischer Schnitt eines Wohnblocks mit tiefem Wintersonnenstand und langem Schatten eines höheren Nachbargebäudes",
      caption: "Tiefe Wintersonne: Ein höheres Gebäude gegenüber verschattet die unteren Stockwerke."
    },
    diagramHtml: SVG_SUN_DE,
    sectionsHtml: `
      <h2>Warum die Anzeige „komplett außenliegend und sehr hell“ verspricht und Sie im Dezember um vier Uhr das Licht einschalten</h2>
      <p>Fast alle Käufer schauen auf den Kompass im Handy, sehen, dass das Wohnzimmer nach Süden zeigt, und gehen davon aus, das ganze Jahr Sonne zu haben. Das stimmt nur, wenn der Himmel zum Horizont hin frei ist. Im Juni steigt die Sonne in Spanien auf über 70 Grad Höhe: Die Strahlen fallen fast senkrecht und erreichen sogar enge Straßen. Im Dezember und Januar erreicht die Sonne mittags nur etwa 25 bis 30 Grad.</p>
      <p>Bei so flachem Einfallswinkel wirft jeder Wohnblock gegenüber einen langen Schatten, der Erdgeschoss sowie erste und zweite Etage drei bis vier Monate am Stück bedeckt. Wer die tatsächlichen Gebäude des Häuserblocks in 3D ansieht und den Monat auf Dezember stellt, erkennt sofort, ob das im Sommer lichtdurchflutete Wohnzimmer im Winter zu einem kalten Raum wird. Das ist besonders in dicht bebauten Altstädten wie <a href="/de/immobilien-check/madrid">Madrid</a>, <a href="/de/immobilien-check/valencia">València</a> oder <a href="/de/immobilien-check/bilbao">Bilbao</a> wichtig.</p>

      <h2>Was Sie je nach Klima von jeder Ausrichtung erwarten können</h2>
      <p>Die beste Ausrichtung unterscheidet sich zwischen der Mittelmeerküste oder dem Guadalquivir-Tal und den kühleren Städten im Norden oder auf der Hochebene (meseta). In Klimazonen mit langem, feuchtem Sommer ist eine reine Westausrichtung nachmittags sehr belastend, weil sich die Wand von 14:00 Uhr an aufheizt und die Wärme bis kurz vor dem Schlafengehen abgibt. Neben dem Licht sollten Sie die Ausrichtung auch mit dem <a href="/de/ratgeber/wie-laut-ist-die-strasse">Außenlärm der Straße</a> abgleichen, bevor Sie Etage oder Innenhof wählen.</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Ausrichtung</th>
              <th>Wann die Sonne scheint</th>
              <th>Wo sie am besten passt</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Süd / Südost</td>
              <td>Mittags und über weite Teile des Wintertags.</td>
              <td>Die vielseitigste Wahl für die Winterwärme, im Sommer mit Markise gut regulierbar.</td>
            </tr>
            <tr>
              <td>Ost</td>
              <td>Kühler Vormittag vom Sonnenaufgang bis mittags.</td>
              <td>Sehr angenehm an warmen Küsten wie València, Málaga oder Palma.</td>
            </tr>
            <tr>
              <td>West</td>
              <td>Intensiver Nachmittag vom frühen Nachmittag bis zum Sonnenuntergang.</td>
              <td>Nützlich in kühlen oder sehr bewölkten Regionen im Norden. Im Süden und Osten der Halbinsel braucht sie eine gute Markise.</td>
            </tr>
            <tr>
              <td>Nord</td>
              <td>Gleichmäßig diffuses Licht ohne direkte Sonne an der Fassade.</td>
              <td>Nur gefragt, wenn Sie sommerliche Kühle oder ein Atelier mit blendfreiem Licht suchen, bei guter Dämmung.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Solaranlagen und die Eigentümerversammlung</h2>
      <p>Wenn eine Eigentümergemeinschaft Solarmodule auf dem Dach plant, genügt es nicht, die Kilowatt nach der Dachfläche zu berechnen. Man muss prüfen, welchen Schatten Aufzugsaufbauten und höhere Nachbargebäude in den kurzen Wintermonaten werfen. Mit unserem 3D-Rechner können Sie das ganze Gebäude drehen und ein sauberes Blatt für die Eigentümerversammlung ausgeben. Die Schritte beim Kauf finden Sie außerdem in unserer <a href="/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung">Checkliste vor der Unterschrift unter den Anzahlungsvertrag (arras)</a>.</p>
    `,
    checklistTitle: "Was Sie vor dem Kauf zu Sonne und Energiekosten prüfen sollten",
    checklistItems: [
      {
        title: "Simulieren Sie immer 12:30 Uhr im Dezember und 17:30 Uhr im August",
        detail: "Das sind die beiden Extreme des Jahres: tiefer Winterstand mit Verschattungsrisiko durch Nachbarn und heißer Sommernachmittag an der Westfassade."
      },
      {
        title: "Prüfen Sie, ob die Wohnung Querlüftung hat",
        detail: "Eine durchgehende Wohnung mit zwei gegenüberliegenden Fassaden kühlt im Sommer nachts kostenlos ab, ohne zwölf Stunden von der Klimaanlage abzuhängen."
      },
      {
        title: "Vergleichen Sie die Straßenbreite mit der Höhe des Gebäudes gegenüber",
        detail: "Als Faustregel in Spanien gilt: Ist der Block gegenüber höher als die Straße breit, nimmt er in den unteren Etagen die Wintersonne."
      },
      {
        title: "Verwechseln Sie Himmelshelligkeit nicht mit direkter Sonne",
        detail: "An einem sonnigen Tag kommt durch den blauen Himmel viel diffuses Licht, doch nur der direkte Sonnenstrahl heizt das Wohnzimmer im Januar auf."
      }
    ],
    faqs: [
      {
        q: "Wie viele Stunden Unterschied gibt es im Winter zwischen Nord- und Südspanien?",
        a: "Im Dezember haben die Städte im Süden täglich mehr als eine halbe Stunde mehr Tageslicht als die im Norden und zudem mittags eine um einige Grad höhere Sonne."
      },
      {
        q: "Kann man vor der Besichtigung erkennen, ob ein Nachbargebäude die Sonne nimmt?",
        a: "Ja. Mit der amtlichen Geometrie des Catastro (spanisches Liegenschaftskataster) für das Grundstück und die angrenzenden Parzellen im 3D-Viewer sehen Sie die Schatten Monat für Monat und Stunde für Stunde."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "3D-Sonnenviewer in Madrid", kind: "property" },
      { slug: "barcelona", label: "3D-Sonnenviewer in Barcelona", kind: "property" },
      { slug: "valencia", label: "3D-Sonnenviewer in València", kind: "property" },
      { slug: "malaga", label: "3D-Sonnenviewer in Málaga", kind: "property" },
      { slug: "palma", label: "3D-Sonnenviewer in Palma", kind: "property" },
      { slug: "bilbao", label: "3D-Sonnenviewer in Bilbao", kind: "property" }
    ],
    relatedSlugs: [
      "/de/ratgeber/wie-laut-ist-die-strasse",
      "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung"
    ]
  }
];
