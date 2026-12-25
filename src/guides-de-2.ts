import type { GuideDef } from "./guides";

const SVG_RADON_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Wo das Radongas je nach Wohnungsebene in ein Gebäude eindringt</figcaption>
  <svg viewBox="0 0 720 220" class="guide-svg" role="img" aria-label="Eindringen von Radongas aus dem Granituntergrund in Keller, Erdgeschoss und obere Geschosse">
    <rect x="0" y="0" width="720" height="220" fill="#FFFFFF" />
    <rect x="24" y="156" width="672" height="46" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <text x="42" y="184" font-size="11.5" font-weight="600" fill="#475569">Natürlicher Untergrund (höhere Konzentration in Granit- und Schieferböden)</text>
    <rect x="86" y="34" width="210" height="122" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <line x1="86" y1="76" x2="296" y2="76" stroke="#CBD5E1" stroke-width="1.2" />
    <line x1="86" y1="116" x2="296" y2="116" stroke="#CBD5E1" stroke-width="1.2" />
    <rect x="88" y="117" width="206" height="38" fill="#FEF2F2" />
    <text x="191" y="60" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0F766E">Ab 3. Etage: stark verdünnt</text>
    <text x="191" y="100" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1446A0">1. Etage: leicht zu lüften</text>
    <text x="191" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B91C1C">EG / Keller: höchste Anreicherung</text>
    <path d="M130 170 L130 144 M191 170 L191 144 M252 170 L252 144" stroke="#B91C1C" stroke-width="2" />
    <text x="330" y="64" font-size="12" font-weight="700" fill="#0B1220">Was die Zonen des Código Técnico bedeuten</text>
    <text x="330" y="88" font-size="11" fill="#475569">Nicht auf der Liste: keine Anforderung.</text>
    <text x="330" y="110" font-size="11" fill="#1446A0">Zone I: Schutz im Neubau.</text>
    <text x="330" y="132" font-size="11" font-weight="600" fill="#B91C1C">Zone II: verstärkter Schutz im Neubau.</text>
  </svg>
</figure>`;

const SVG_1956_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Was der amerikanische Bildflug von 1956 verrät, wenn Sie ihn über das aktuelle Luftbild schieben</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Schematischer Vergleich zwischen Huerta und Trockenflussbett (rambla) im Jahr 1956 und moderner Bebauung">
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <rect x="28" y="24" width="318" height="142" fill="#F8FAFC" stroke="#475569" stroke-width="1.5" />
    <text x="44" y="48" font-size="12.5" font-weight="700" fill="#0B1220">Luftbild von 1956</text>
    <path d="M44 102 Q140 72 220 112 T330 96" fill="none" stroke="#1446A0" stroke-width="4" stroke-dasharray="6 4" />
    <text x="44" y="132" font-size="11" fill="#475569">Natürliches Bett, Flussschleife einer Rambla,</text>
    <text x="44" y="148" font-size="11" fill="#475569">feuchtes Gelände oder unregulierte Huerta.</text>

    <rect x="374" y="24" width="318" height="142" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="390" y="48" font-size="12.5" font-weight="700" fill="#1446A0">Aktuelles Luftbild</text>
    <rect x="422" y="72" width="106" height="44" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.5" />
    <rect x="546" y="72" width="106" height="44" fill="#F1F5F9" stroke="#475569" stroke-width="1.2" />
    <text x="475" y="98" text-anchor="middle" font-size="11" font-weight="700" fill="#1446A0">Straße, Garagen</text>
    <text x="390" y="138" font-size="11" fill="#475569">Der Asphalt überdeckt den historischen Verlauf,</text>
    <text x="390" y="154" font-size="11" fill="#475569">doch das Wasser sucht die ursprüngliche Senke.</text>
  </svg>
</figure>`;

export const GUIDES_DE_2: GuideDef[] = [
  {
    slug: "/de/ratgeber/radon-karte-spanien-wohnungen",
    lang: "de",
    title: "Radongas in Wohnungen in Spanien: Wann es je nach Gemeinde und Etage eine Rolle spielt",
    seoTitle: "Radonkarte Spanien: Stufe Ihrer Gemeinde prüfen",
    description:
      "Was Radongas ist, was die Stufen 0, 1 und 2 in den 4.049 vom Código Técnico de la Edificación (spanische Bauordnung) eingestuften Gemeinden bedeuten und in welchen Etagen es sich ansammelt.",
    category: "Untergrund und Gesundheit",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-08",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Prüfen, ob Ihre Gemeinde auf der amtlichen Radon-Liste steht",
    directAnswer:
      "Radon ist ein natürliches Gas, das aus bestimmten Gesteinsarten im Untergrund aufsteigt und sich in Kellern, Erdgeschossen und Häusern ohne belüfteten Hohlraum ansammeln kann. In Spanien stehen 4.049 Gemeinden auf der Radon-Liste des Código Técnico de la Edificación (CTE, spanische Bauordnung), in Zone I oder II; dort verlangt die Norm Schutz für Neubauten. Ab der zweiten oder dritten Etage verdünnt sich das Gas in der Regel fast vollständig.",
    heroImage: {
      webp: "/img/guias/radon-viviendas.webp",
      jpg: "/img/guias/radon-viviendas.jpg",
      alt: "Bodenschnitt unter einem spanischen Wohnhaus mit feinen Radongaslinien aus dem Untergrund bis in Keller und Erdgeschoss",
      caption: "Radon aus dem Untergrund steigt vor allem in Keller und Erdgeschosse auf."
    },
    diagramHtml: SVG_RADON_DE,
    sectionsHtml: `
      <h2>Warum Radon beim Immobilienkauf immer häufiger zur Sprache kommt</h2>
      <p>Radon riecht man nicht, sieht man nicht, und es hängt nicht davon ab, ob eine Wohnung alt oder schlecht gepflegt ist: Es entsteht auf natürliche Weise im Untergrund, vor allem in Granit- und Schieferböden oder bei natürlichem Uranvorkommen. Galicien (<a href="/de/immobilien-check/vigo">Vigo</a>, <a href="/de/immobilien-check/a-coruna">A Coruña</a>, <a href="/de/immobilien-check/ourense">Ourense</a>), weite Teile von Kastilien und León, <a href="/de/immobilien-check/madrid">Madrid</a>, die Extremadura sowie Teile Kataloniens und Westandalusiens machen den Großteil der amtlich eingestuften Gemeinden aus.</p>
      <p>Die Radonschutzvorgabe des Código Técnico de la Edificación (Abschnitt DB HS 6) verpflichtet bereits dazu, Neubauten und größere Sanierungen zu schützen, wenn die Gemeinde in den amtlichen Tabellen des Consejo de Seguridad Nuclear (CSN, spanischer Rat für nukleare Sicherheit) aufgeführt ist. Millionen von Bestandswohnungen, die vor dieser Vorgabe entstanden sind, haben jedoch keine Sperrschicht in der Betonbodenplatte (solera).</p>

      <h2>Die Zone der Gemeinde richtig einordnen, ohne sich unnötig zu sorgen</h2>
      <p>Wenn die Übersicht von Casa × Truth Zone I oder Zone II zeigt, ist das Haus dadurch nicht unbewohnbar, und es bedeutet auch nicht, dass Ihre Wohnung im fünften Stock belastet ist. Die Angabe sagt nur, dass die Norm Schutz für Neubauten in der Gemeinde verlangt (in Zone II mit mehr Maßnahmen); den Wert einer konkreten Wohnung kennt man nur durch eine Messung von mindestens 3 Monaten (CSN).</p>
      <p>Bei einer Wohnung in höheren Etagen verringern das tägliche Lüften und der Abstand zum Boden jede aus dem Untergrund stammende Konzentration deutlich. Wirklich Aufmerksamkeit verdienen Reihen- oder Einzelhäuser, bewohnte Souterrainräume und Erdgeschosse in älteren Gebäuden, die direkt auf dem Erdreich stehen, ohne belüfteten Luftraum darunter. Wenn Sie zwischen einer Erdgeschosswohnung und einer Wohnung in einem oberen Stockwerk schwanken, können Sie den <a href="/de/vergleich">Vergleich für bis zu 5 Objekte</a> nutzen und sich auch den <a href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">Ratgeber zu Überschwemmungsgebieten</a> ansehen.</p>

      <h2>Einfache Lösungen, wenn Ihnen eine Erdgeschosswohnung in Zone II gefällt</h2>
      <p>Eine Messung vor oder kurz nach dem Kauf kostet wenig: Zugelassene einfache Messgeräte werden im Winter zwei bis drei Monate lang eingesetzt. Liegt das Ergebnis über 300 Becquerel pro Kubikmeter (Bq/m³, die Einheit für die Radonmenge in der Luft), dem Referenzwert, der nicht überschritten werden sollte und kein gesetzlicher Grenzwert für bestehende Wohnungen ist, genügt oft eine bessere Belüftung unter dem Boden, das Abdichten von Rohrdurchführungen im Keller oder ein kleiner, dauerhaft laufender Absaugventilator im unteren Hohlraum. Nehmen Sie diese Prüfung in Ihre <a href="/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung">Checkliste vor der Unterzeichnung eines Anzahlungsvertrags (arras)</a> auf.</p>
    `,
    checklistTitle: "Wann es sich lohnt, eine Messung zu verlangen oder den unteren Bodenaufbau zu prüfen",
    checklistItems: [
      {
        title: "Sie kaufen ein Haus oder eine Erdgeschosswohnung in Zone I oder Zone II",
        detail: "Durch den direkten Kontakt mit dem Fundament sind dies die einzigen Objekte, bei denen sich Radon aus dem Untergrund tatsächlich ansammeln kann."
      },
      {
        title: "Gebäude, die vor 2020 gebaut wurden, ohne belüfteten Hohlraum",
        detail: "Fragen Sie den Bauleiter (arquitecto técnico) oder den Eigentümer, ob unter dem Boden der Wohnung ein belüfteter Luftraum (forjado sanitario) vorhanden ist."
      },
      {
        title: "Keller, die zum Wohn- oder Arbeitszimmer umgebaut wurden",
        detail: "Wenn Sie täglich sechs Stunden in einem Souterrain mit wenig natürlicher Lüftung in einer Gemeinde der Radon-Liste verbringen wollen, messen Sie zuerst."
      },
      {
        title: "Ab der dritten Etage zählt vor allem das Lüften",
        detail: "In Wohnungen in oberen Geschossen moderner Gebäude mit belüfteter Gemeinschaftsgarage darunter erreicht das Gas die Wohngeschosse kaum."
      }
    ],
    faqs: [
      {
        q: "Muss beim Verkauf einer gebrauchten Wohnung in Spanien ein Radonzertifikat vorgelegt werden?",
        a: "Nein. Die spanischen Vorschriften verlangen baulichen Schutz bei Neubauten und bestimmten Sanierungen in Gemeinden der Zonen I und II, schreiben aber für den Verkauf einer gebrauchten Wohnung kein vorheriges Radonzertifikat vor."
      },
      {
        q: "Muss ich etwas unternehmen, wenn meine Gemeinde nicht auf der Radon-Liste steht?",
        a: "In Gemeinden außerhalb der Liste des Código Técnico de la Edificación verlangt die Norm für Neubauten keinen besonderen Radonschutz. Das sagt nichts über den Wert einer konkreten Wohnung, den man nur durch Messen kennt."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Radon und Erdbebengefährdung in Madrid", kind: "property" },
      { slug: "vigo", label: "Radon und Erdbebengefährdung in Vigo", kind: "property" },
      { slug: "a-coruna", label: "Radon und Erdbebengefährdung in A Coruña", kind: "property" },
      { slug: "ourense", label: "Radon und Erdbebengefährdung in Ourense", kind: "property" },
      { slug: "pontevedra", label: "Radon und Erdbebengefährdung in Pontevedra", kind: "property" },
      { slug: "salamanca", label: "Radon und Erdbebengefährdung in Salamanca", kind: "property" }
    ],
    relatedSlugs: [
      "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung",
      "/de/ratgeber/hochwasserzone-haus-pruefen-spanien"
    ]
  },
  {
    slug: "/de/ratgeber/luftbild-1956-amerikanischer-bildflug",
    lang: "de",
    title: "So nutzen Sie das Luftbild von 1956 (amerikanischer Bildflug), um zu sehen, was vor Ihrem Gebäude dort war",
    seoTitle: "Luftbild Spanien 1956: Was früher auf dem Grundstück war",
    description:
      "Wie Sie das historische Luftbild von 1956 mit der aktuellen Karte vergleichen, um vor dem Kauf alte Trockenflussbetten (ramblas), Feuchtgebiete, verfüllte Teiche oder Fabriken zu erkennen.",
    category: "Geschichte des Geländes",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-08",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Schieben Sie 1956 und heute in jeder Straße Spaniens gegeneinander",
    directAnswer:
      "Der amerikanische Bildflug Serie B (1956-1957) des Instituto Geográfico Nacional (IGN, spanisches Geografisches Institut) zeigt große Teile Spaniens, nicht aber die Kanaren, mit genug Detail, um das Gelände vor dem großen Immobilienboom zu sehen. Schieben Sie sie über das aktuelle Bild, erkennen Sie in Sekunden zugeschüttete Trockenflussbetten, feuchte Huertas, verfüllte Deponien oder alte Industriehallen unter dem heutigen Gebäude.",
    heroImage: {
      webp: "/img/guias/foto-aerea-1956.webp",
      jpg: "/img/guias/foto-aerea-1956.jpg",
      alt: "Luftbildvergleich zwischen einem historischen Flussbett von 1956 und dem heutigen städtischen Häuserblock",
      caption: "Links: historisches Flussbett von 1956. Rechts: heutige Bebauung auf derselben Fläche."
    },
    diagramHtml: SVG_1956_DE,
    sectionsHtml: `
      <h2>Was der amerikanische Bildflug ist und warum er für Käufer so wertvoll bleibt</h2>
      <p>Zwischen 1956 und 1957 fotografierte der Kartendienst der US-Armee große Teile Spaniens aus der Luft, bevor in den sechziger, siebziger und Nullerjahren die Städte wuchsen. Heute stellt das Instituto Geográfico Nacional (IGN) diese Senkrechtaufnahmen (Orthofotos genannt) offen und geländegenau entzerrt bereit, sodass sie sich Meter für Meter über die heutigen Stadtviertel legen lassen.</p>
      <p>Wenn Sie heute auf eine asphaltierte Straße schauen, lässt sich kaum erahnen, was den Boden vor siebzig Jahren trug. Mit der Ebene von 1956 sehen Sie selbst, ob die Wohnanlage, in die Sie Ihre Ersparnisse stecken wollen, damals auf festem Trockenland stand oder mitten in einer Senke, in die das halbe Gemeindegebiet entwässerte, wie es in vielen Gebieten von <a href="/de/hochwasserkarte/paiporta">Paiporta</a>, <a href="/de/hochwasserkarte/alfafar">Alfafar</a> oder <a href="/de/hochwasserkarte/valencia">València</a> der Fall war.</p>

      <h2>Vier Merkmale, nach denen Sie im alten Luftbild suchen sollten</h2>
      <p>Sie müssen kein Landvermesser sein, um das historische Luftbild zu nutzen. Achten Sie beim Verschieben des Vergleichsreglers im Objektbericht von Casa × Truth auf vier klare Hinweise:</p>
      <div class="checklist-grid">
        <div class="check-box">
          <h3>Langgezogene Vegetations- oder Kiesbänder</h3>
          <p>In Schwarzweiß erscheinen alte Trockenflussbetten (ramblas) und Bäche als unregelmäßige Bänder ohne rechteckige Parzellen, die ländliche Wege durchschneiden.</p>
        </div>
        <div class="check-box">
          <h3>Bewässerungsgräben, Marschland und sehr dunkle Parzellen</h3>
          <p>Natürlich vernässtes Gelände erscheint dunkler und in schmalen Streifen parzelliert, wie es für feuchte Huerta oder frühere Reisfelder typisch ist.</p>
        </div>
        <div class="check-box">
          <h3>Alte Steinbrüche, Teiche oder Schutthalden</h3>
          <p>Geschlossene Mulden, die später zum Bauen verfüllt wurden, können mit den Jahren ungleichmäßige Setzungen des Bodens und Risse in Erdgeschossen oder Garagen verursachen.</p>
        </div>
        <div class="check-box">
          <h3>Chemiehallen oder alte Werkstätten</h3>
          <p>Zeigte das Grundstück 1956 Industrietanks und wurde es Jahrzehnte später umgewidmet, lohnt sich ein genauer Blick in die städtebauliche Geschichte des Grundstücks.</p>
        </div>
      </div>

      <h2>1956 mit der aktuellen Hochwasserkarte kombinieren</h2>
      <p>Das Foto von 1956 zeigt sehr gut, wie sich das Viertel verändert hat: Wenn ein altes Flussbett, ein Bewässerungsgraben oder eine Senke zu sehen ist, nutzen Sie es als Hinweis darauf, wo Sie auf den <a href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">fünf amtlichen Überschwemmungsebenen</a> genauer hinsehen sollten. Oft decken sie sich auf den Meter genau: Die Straße, auf der heute Autos parken, folgt exakt der Krümmung des 1956 sichtbaren Schluchtarms. In anderen Fällen liefert es einen zusätzlichen Prüfpunkt für die Besichtigung, wenn ein kleiner Nebenlauf nie in der amtlichen Karte eingezeichnet wurde. Sie können die betroffenen Viertel direkt auf der <a href="/de/karte">interaktiven Karte</a> erkunden oder alles Nötige in unserem <a href="/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung">Ratgeber vor der Unterzeichnung eines Anzahlungsvertrags (arras)</a> nachlesen.</p>
    `,
    checklistTitle: "So lesen Sie den Vergleich 1956 und heute in 60 Sekunden",
    checklistItems: [
      {
        title: "Schauen Sie hundert Meter um das Gebäude, nicht nur auf das Grundstück",
        detail: "Eine Schlucht, die 1956 genau hinter dem Häuserblock abbog, erklärt, warum Wasser in eine bestimmte Garage eindringt."
      },
      {
        title: "Achten Sie auf alte Brücken und Durchlässe",
        detail: "Wo die Straße von 1956 eine kleine Brücke oder eine Furt zeigte, floss häufig Wasser durch."
      },
      {
        title: "Prüfen Sie, ob es alte Bahnlinien oder Fabriken gab",
        detail: "Das hilft sowohl, Bodenauffüllungen zu verstehen, als auch zu beurteilen, wie das Viertel vor der heutigen Wohnbebauung genutzt wurde."
      },
      {
        title: "Legen Sie den Screenshot zum PDF-Dossier",
        detail: "Beide Bilder zur Besichtigung mitzunehmen hilft, den Verkäufer oder den Vorsitzenden der Eigentümergemeinschaft mit objektiven Daten in der Hand zu befragen."
      }
    ],
    faqs: [
      {
        q: "Deckt das Luftbild von 1956 ganz Spanien einschließlich der Inseln ab?",
        a: "Nein. Wir haben im Dezember 2026 das Zentrum der 152 Gemeinden geprüft, die wir verfolgen: Für die 143 auf dem Festland und den Balearen gibt es ein Bild, für die 9 auf den Kanaren nicht."
      },
      {
        q: "Wenn 1956 ein kleiner Bewässerungsgraben verlief, ist das heute noch ein Risiko?",
        a: "Viele landwirtschaftliche Gräben wurden ordnungsgemäß verrohrt und führen kein Oberflächenwasser mehr. Die tiefer liegenden Bereiche, in die das Gelände entwässert, sammeln bei extremen Unwettern aber weiterhin Regenwasser."
      }
    ],
    cityLinks: [
      { slug: "paiporta", label: "1956 und Hochwasser in Paiporta ansehen", kind: "flood" },
      { slug: "alfafar", label: "1956 und Hochwasser in Alfafar ansehen", kind: "flood" },
      { slug: "alzira", label: "1956 und Hochwasser in Alzira ansehen", kind: "flood" },
      { slug: "valencia", label: "1956 und Hochwasser in València ansehen", kind: "flood" },
      { slug: "orihuela", label: "1956 und Hochwasser in Orihuela ansehen", kind: "flood" },
      { slug: "lorca", label: "1956 und Hochwasser in Lorca ansehen", kind: "flood" }
    ],
    relatedSlugs: [
      "/de/ratgeber/hochwasserzone-haus-pruefen-spanien",
      "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung"
    ]
  },
  {
    slug: "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung",
    lang: "de",
    title: "Was Sie vor der Unterzeichnung eines Anzahlungsvertrags (arras) beim Kauf einer Wohnung oder eines Hauses in Spanien prüfen sollten",
    seoTitle: "Arras-Vertrag Spanien: Was der Grundbuchauszug nicht zeigt",
    description:
      "Praktische Liste technischer, rechtlicher und umweltbezogener Prüfungen, bevor Sie in Spanien die Anzahlung für arras penitenciales leisten: Catastro, Hochwasser, Lärm, Sonne, Sonderumlagen und Bewohnbarkeitsbescheinigung (cédula).",
    category: "Immobilienkauf",
    readTime: "6 Min. Lesezeit",
    updatedIso: "2026-12-08",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Objektbericht des Hauses kostenlos abrufen, bevor Sie die Anzahlung leisten",
    directAnswer:
      "Bevor Sie arras penitenciales unterzeichnen (ein Anzahlungsvertrag, bei dem Sie die Anzahlung verlieren, wenn Sie zurücktreten), sollten Sie zwei gleich wichtige Bereiche prüfen: die Grundbuch- und Gemeinschaftsunterlagen (Nota simple ohne Belastungen, beschlossene Sonderumlagen und tatsächliche Wohnfläche) und das amtlich erfasste physische Umfeld der Immobilie (winterliche Sonne mit Nachbargebäuden in 3D, fünf Hochwasserebenen, nächtlicher Lärm und Zustand des Untergrunds).",
    heroImage: {
      webp: "/img/guias/antes-de-firmar-arras.webp",
      jpg: "/img/guias/antes-de-firmar-arras.jpg",
      alt: "Schreibtisch mit Vertrag, Hausschlüsseln, kleinem Gebäudemodell und Lupe über einem Grundstücksplan",
      caption: "Vor der Anzahlung (arras): Unterlagen, Grundstücksplan und Vorabprüfungen."
    },
    diagramHtml: "",
    sectionsHtml: `
      <h2>Der teuerste Fehler bei der Reservierung: nur in die Wohnung hineinschauen</h2>
      <p>Wenn Ihnen eine Wohnung gefällt und der Makler auf einen weiteren Interessenten hinweist, drängt die Eile zur Unterzeichnung des Anzahlungsvertrags (arras), nachdem man nur die renovierte Küche und einen schnellen Grundbuchauszug (Nota simple) geprüft hat. Gravierende Mängel eines Kaufs lassen sich jedoch selten mit neuen Fliesen beheben: Stellen Sie später fest, dass das Wohnzimmer zwischen November und Februar keinen Sonnenstrahl bekommt, dass die Straße nachts 66 Dezibel (dB) misst oder dass die Garagenrampe in einem Gebiet mit Hochwasser alle 100 Jahre liegt, haben Sie bereits zehn- bis dreißigtausend Euro angezahlt.</p>

      <h2>Umweltprüfungen in zwei Minuten, bevor Sie zur Unterzeichnung gehen</h2>
      <p>Mit der genauen Adresse oder der Katasterreferenz (referencia catastral) können Sie kostenlos amtliche Quellen prüfen, für die man vor fünf Jahren noch fünf verschiedene Ministeriumsportale öffnen musste. Haben Sie mehrere Wohnungen in der engeren Wahl, legen Sie sie im <a href="/de/vergleich">Vergleich für bis zu 5 Objekte</a> nebeneinander oder rufen Sie Städte wie <a href="/de/immobilien-check/madrid">Madrid</a> und <a href="/de/immobilien-check/valencia">València</a> direkt auf:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Was zu prüfen ist</th>
              <th>Amtliche Quelle in Spanien</th>
              <th>Warnsignal vor dem Anzahlungsvertrag</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Tatsächliches Baujahr, Geschosse und m² des Grundstücks</td>
              <td>Dirección General del Catastro (spanisches Liegenschaftskataster)</td>
              <td>Große Abweichung zwischen den vom Makler angegebenen Quadratmetern und dem tatsächlichen Katastereintrag.</td>
            </tr>
            <tr>
              <td><a href="/de/ratgeber/wohnungsausrichtung-sonne-winter">Sonne und Schatten der Nachbargebäude</a></td>
              <td>Gebäudegeometrie des Catastro und Sonnenverlauf</td>
              <td>Höheres Gebäude unmittelbar im Süden oder Südwesten, das im Winter niedrige Fenster verschattet.</td>
            </tr>
            <tr>
              <td><a href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">Wasser und Hochwasser</a></td>
              <td>Spanisches Ministerium für ökologischen Wandel (MITECO, 5 Ebenen) und <a href="/de/ratgeber/luftbild-1956-amerikanischer-bildflug">Luftbild von 1956</a></td>
              <td>Garage oder Erdgeschoss liegt in der Fläche für Hochwasser alle 10 oder 100 Jahre oder in der Abflusszone mit schneller Strömung.</td>
            </tr>
            <tr>
              <td><a href="/de/ratgeber/wie-laut-ist-die-strasse">Nächtlicher Lärm an der Fassade</a></td>
              <td>Amtliche Verkehrslärmkarten</td>
              <td>Mittlerer nächtlicher Lärm über 55 dB, wenn die Schlafzimmer zur Straße liegen und die Fenster alt sind.</td>
            </tr>
            <tr>
              <td><a href="/de/ratgeber/radon-karte-spanien-wohnungen">Radon und Erdbebenstärke</a></td>
              <td>Código Técnico de la Edificación und amtliche Erdbebenkarte</td>
              <td>Erdgeschoss oder Einfamilienhaus in Radon-Zone II oder Gebäude von vor 2002 in einer Zone mit hoher Erdbebengefährdung.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Was weiterhin Unterlagen direkt vom Verkäufer und vom Verwalter erfordert</h2>
      <p>Casa × Truth bündelt die öffentlichen amtlichen Kartendaten, ohne personenbezogene Daten oder Eigentumsverhältnisse anzuzeigen. Um den Kauf mit vollständiger Ruhe abzuschließen, bitten Sie den Verkäufer vor der Unterzeichnung des privaten Vertrags um diese ergänzenden Unterlagen:</p>
      <p>Fordern Sie einen aktuellen Grundbuchauszug (Nota simple) des Registro de la Propiedad (spanisches Grundbuch) an, um Eigentum, bestehende Hypotheken oder Pfändungen zu prüfen. Verlangen Sie die Bescheinigung, dass die Eigentümergemeinschaft keine offenen Forderungen hat, sowie die letzten drei Protokolle der Eigentümerversammlung, um zu erfahren, ob Sonderumlagen für Aufzug oder Fassade beschlossen wurden. Vergleichen Sie die Nutz- und Gesamtflächen einschließlich Gemeinschaftsanteilen und prüfen Sie bei Gebäuden von mehr als 50 Jahren, ob eine positive Inspección Técnica de Edificios (ITE, technische Gebäudeinspektion) oder ein Informe de Evaluación del Edificio vorliegt. Wenn Sie sich das ganze Viertel vor der Besichtigung auf der Karte ansehen möchten, öffnen Sie die <a href="/de/karte">interaktive Karte zu Wasser und Lärm</a>.</p>
    `,
    checklistTitle: "Abschlussliste für Ihre Kaufmappe, bevor Sie die Anzahlung überweisen",
    checklistItems: [
      {
        title: "Arras-Klausel mit Vorbehalt der Wertermittlung oder eines schweren verborgenen Mangels",
        detail: "Wenn Sie auf eine Hypothek angewiesen sind, verhandeln Sie eine ausreichende Frist und unterzeichnen Sie keine arras ohne Spielraum für die Wertermittlung."
      },
      {
        title: "Grundbuchauszug (Nota simple) im Abgleich mit der Katasterreferenz",
        detail: "Prüfen Sie, ob Grundbuchbeschreibung, Anteile für Garage oder Abstellraum und Flächen übereinstimmen."
      },
      {
        title: "Die letzten drei Protokolle der Eigentümergemeinschaft",
        detail: "Eine vor der Unterzeichnung beschlossene Sonderumlage von 8.000 Euro für Fassade oder Fallrohre wird in der Regel zum Kostenfaktor, wenn nicht vereinbart ist, wer sie trägt."
      },
      {
        title: "3D-Umfelddossier als PDF gespeichert",
        detail: "Laden Sie den dreiseitigen Objektbericht von Casa × Truth herunter und vergleichen Sie ihn mit bis zu fünf Wohnungen in der engeren Wahl, bevor Sie sich entscheiden."
      }
    ],
    faqs: [
      {
        q: "Ist der Kauf sicher, wenn die Wohnung in der Hochwasserkarte unauffällig ist und keine Grundbuchbelastungen hat?",
        a: "Auf der Umwelt- und Dokumentenebene decken Sie die großen öffentlichen Risiken ab. Bei älteren Wohnungen lohnt es sich dennoch immer, Feuchtigkeit, aktualisierten Sicherungskasten, Wasserdruck und Fallrohre vor Ort zu prüfen."
      },
      {
        q: "Ist Casa × Truth nützlich, wenn ich im Baskenland oder in Navarra kaufe?",
        a: "Im Baskenland und in Navarra verwalten die Foralkataster die 3D-Geometrie getrennt vom staatlichen Gemeinkataster. Sie sehen daher die Hinweise zu Hochwasser, Lärm, Radon, Erdbebengefährdung und Klima, jedoch ohne 3D-Darstellung des Gebäudeblocks."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Wohnung in Madrid prüfen", kind: "property" },
      { slug: "barcelona", label: "Wohnung in Barcelona prüfen", kind: "property" },
      { slug: "valencia", label: "Wohnung in València prüfen", kind: "property" },
      { slug: "malaga", label: "Wohnung in Málaga prüfen", kind: "property" },
      { slug: "sevilla", label: "Wohnung in Sevilla prüfen", kind: "property" },
      { slug: "palma", label: "Wohnung in Palma prüfen", kind: "property" }
    ],
    relatedSlugs: [
      "/de/ratgeber/hochwasserzone-haus-pruefen-spanien",
      "/de/ratgeber/wie-laut-ist-die-strasse",
      "/de/ratgeber/wohnungsausrichtung-sonne-winter"
    ]
  }
];
