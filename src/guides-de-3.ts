import type { GuideDef } from "./guides";

const SVG_COSTA_DE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">So dringt die extreme Küstensturmflut (500-Jahre-Zyklus) vom Meer in Garagen und Erdgeschosse ein</figcaption>
  <svg viewBox="0 0 720 225" class="guide-svg" role="img" aria-label="Schema eines vorübergehenden Anstiegs des Meeresspiegels und extremen Wellengangs an der ersten Küstenlinie">
    <rect x="0" y="0" width="720" height="225" fill="#FFFFFF" />
    <!-- Meeresspiegel normal und Sturmflut -->
    <rect x="20" y="136" width="210" height="68" fill="#E0F2FE" />
    <path d="M20 136 Q65 124 110 136 T200 136 L230 120 L230 166 L20 166 Z" fill="#0284C7" fill-opacity="0.35" />
    <text x="115" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">Meer bei Extremsturm</text>
    <!-- Promenade und Straße -->
    <rect x="230" y="148" width="468" height="56" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <line x1="230" y1="148" x2="698" y2="148" stroke="#0B1220" stroke-width="2" />
    <text x="305" y="170" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Strandpromenade</text>
    <!-- Gebäude mit Tiefgarage -->
    <rect x="405" y="54" width="170" height="94" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <rect x="405" y="148" width="170" height="44" fill="#E0F2FE" stroke="#0B1220" stroke-width="1.6" />
    <text x="490" y="174" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B91C1C">Garage unter Meeresniveau</text>
    <text x="490" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Erdgeschoss / Eingang</text>
    <text x="490" y="76" text-anchor="middle" font-size="11" fill="#0F766E">Obere Geschosse trocken</text>
    <!-- Reichweite des Wassers -->
    <path d="M20 124 Q140 116 260 130 T405 138" fill="none" stroke="#1446A0" stroke-width="2.5" stroke-dasharray="6 3" />
    <text x="300" y="106" text-anchor="middle" font-size="10.8" font-weight="700" fill="#1446A0">Meerwasser alle 500 Jahre (ca. 0,8 m am Gehweg)</text>
  </svg>
</figure>`;

const SVG_500_DE = `<figure class="diagram-card"><figcaption class="diagram-cap">Reichweite des 500-jährlichen Hochwassers im Vergleich zu häufigeren Hochwassern</figcaption><svg viewBox="0 0 720 175" class="guide-svg" role="img" aria-label="Vergleich von 10, 100 und 500 Jahren"><rect width="720" height="175" fill="#FFFFFF"/><rect x="28" y="30" width="205" height="110" fill="#FEF2F2" stroke="#B91C1C"/><text x="130" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#B91C1C">Alle 10 oder 100 Jahre</text><text x="130" y="84" text-anchor="middle" font-size="11" fill="#475569">Übliches Risiko, entscheidend</text><text x="130" y="102" text-anchor="middle" font-size="11" fill="#475569">für Banken und Versicherer.</text><rect x="255" y="30" width="210" height="110" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.8"/><text x="360" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="#1446A0">Alle 500 Jahre (dieser Ratgeber)</text><text x="360" y="84" text-anchor="middle" font-size="11" fill="#0B1220">Historisches Maximum bei</text><text x="360" y="102" text-anchor="middle" font-size="11" fill="#0B1220">außergewöhnlichem Regen.</text><rect x="487" y="30" width="205" height="110" fill="#ECFDF5" stroke="#0F766E"/><text x="589" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">Außerhalb der 500 Jahre</text><text x="589" y="84" text-anchor="middle" font-size="11" fill="#475569">Grundstück trocken in allen fünf</text><text x="589" y="102" text-anchor="middle" font-size="11" fill="#475569">Szenarien des Ministeriums.</text></svg></figure>`;

const SVG_10_DE = `<figure class="diagram-card"><figcaption class="diagram-cap">So dringt ein halber Meter Wasser eines häufigen Hochwassers in Garagen und Keller ein</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Schema eines häufigen Hochwassers (alle 10 Jahre), das über die Garagenrampe eindringt"><rect width="720" height="170" fill="#FFFFFF"/><line x1="20" y1="98" x2="700" y2="98" stroke="#0B1220" stroke-width="2"/><rect x="44" y="98" width="632" height="56" fill="#F1F5F9" stroke="#CBD5E1"/><rect x="250" y="42" width="210" height="56" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8"/><rect x="250" y="98" width="210" height="44" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/><rect x="20" y="76" width="230" height="22" fill="#0284C7" fill-opacity="0.32"/><text x="135" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#0369A1">ca. 0,5 m auf Gehweg und Rampe</text><text x="355" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Garage und Keller überflutet</text><text x="355" y="74" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Erdgeschoss / Eingang</text><text x="580" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C"><tspan x="580" dy="0">ca. 96 % Wahrscheinlichkeit</tspan><tspan x="580" dy="14">in 30 Jahren</tspan></text></svg></figure>`;

export const GUIDES_DE_3: GuideDef[] = [
  {
    slug: "/de/ratgeber/extreme-sturmflut-500-jahre",
    lang: "de",
    title: "Extreme Küstensturmflut (alle 500 Jahre): was sie für Garagen und die erste Meereslinie bedeutet",
    seoTitle: "Extreme Küstensturmflut alle 500 Jahre: Risiko in Spanien",
    description:
      "Was die amtliche Kartenebene der extremen Küstensturmflut in Spanien zeigt, warum sie zuerst Garagen in erster Strandlinie betrifft und was Sie vor dem Kauf am Meer prüfen sollten.",
    category: "Wasser und Hochwasser",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Prüfen Sie, ob eine Küstenstraße in die extreme Sturmflut fällt",
    directAnswer:
      "Die extreme Küstensturmflut (alle 500 Jahre) zeigt, wie weit das Meer bei einem außergewöhnlichen Seesturm in Verbindung mit Springflut und Luftdruckabfall reichen kann. In Spanien bringt sie selten ein höheres Gebäude zum Einsturz, setzt aber Tiefgaragen, Kellerabteile und niedrig gelegene Läden an Strandpromenaden mit Salzwasser unter Wasser.",
    heroImage: {
      webp: "/img/guias/marea-costera.webp",
      jpg: "/img/guias/marea-costera.jpg",
      alt: "Schnitt durch eine Mittelmeer-Strandpromenade und ein Wohnhaus mit Sturmflut an der Tiefgaragenrampe",
      caption: "Sturmflut erreicht die Garagenrampe an der Promenade; obere Wohnungen bleiben trocken."
    },
    diagramHtml: SVG_COSTA_DE,
    sectionsHtml: `
      <h2>Warum das Meer eindringen kann, auch wenn kein Fluss in der Nähe ist</h2>
      <p>Viele Käufer prüfen, ob in der Nähe der Wohnung ein Bachbett (barranco) verläuft, und vergessen das Meer. In flachen Orten am Mittelmeer, am Mar Menor, an der Küste von Cádiz oder in den galicischen Rías liegt die Promenade oft nur ein bis eineinhalb Meter über dem mittleren Meeresspiegel. Treffen tiefe Tiefdruckgebiete auf lange Wellen, springt das Wasser über die Promenadenmauer und sucht die tiefsten Stellen: Garagenrampen und Aufzugsschächte.</p>
      <p>Die genaue Einstufung können Sie für jedes Gebäude in <a href="/de/hochwasserkarte/valencia">València</a>, <a href="/de/hochwasserkarte/malaga">Málaga</a> oder <a href="/de/hochwasserkarte/alicante">Alicante</a> abrufen und alle fünf Ebenen gemeinsam im <a href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">allgemeinen Ratgeber zu Überschwemmungsgebieten</a> ansehen.</p>

      <h2>Was gilt, wenn die Wohnung im dritten Stock liegt, der Stellplatz aber im Keller</h2>
      <p>Salzwasser schadet Automotoren, Elektroinstallationen und Baustahl deutlich stärker als süßes Regenwasser. Wenn der Objektbericht eine Betroffenheit durch die extreme Küstensturmflut ausweist, bleibt die obere Wohnung trocken. Es lohnt sich aber, den Verwalter oder Präsidenten der Eigentümergemeinschaft (comunidad de propietarios) zu fragen, ob die Garagenrampe eine abnehmbare Schutzschwelle hat, ob Pumpen mit Notstrom vorhanden sind und wo die Stromzähler liegen.</p>
    `,
    checklistTitle: "Vier Dinge, die Sie bei Gebäuden direkt am Meer prüfen sollten",
    checklistItems: [
      { title: "Höhe der Rampenkante", detail: "Eine kleine Schwelle von 25 cm am Gehweg hält einen großen Teil des überschwappenden Wassers ab." },
      { title: "Zählerraum außerhalb des Kellers", detail: "Liegen die Schaltschränke in einem erhöhten Erdgeschoss, fällt nach einem Sturm nicht der Strom aus." },
      { title: "Korrosion an den Garagenpfeilern", detail: "Achten Sie auf weiße Salzausblühungen oder rostigen Stahl am Fuß der unterirdischen Pfeiler." },
      { title: "Gebäudeversicherung gegen außergewöhnliche Risiken", detail: "Prüfen Sie, ob die Police des Hauses gültig ist, damit das Consorcio de Compensación de Seguros (staatlicher Entschädigungsfonds) greifen kann." }
    ],
    faqs: [
      { q: "Heißt alle 500 Jahre, dass es nur einmal in fünf Jahrhunderten vorkommt?", a: "Nein. Gemeint ist eine statistische Wahrscheinlichkeit von 0,2 % pro Jahr: Das Ereignis kann in zwei Wintern hintereinander eintreten oder jahrzehntelang ausbleiben." },
      { q: "Betrifft es auch eine Wohnung im fünften Stock an der Promenade?", a: "Die Wohnung in der Höhe bleibt trocken, doch Aufzüge, Eingangsbereich und Tiefgarage leiden, wenn Wasser von der Straße eindringt." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Sturmflut und Wasser in València", kind: "flood" },
      { slug: "malaga", label: "Sturmflut und Wasser in Málaga", kind: "flood" },
      { slug: "alicante", label: "Sturmflut und Wasser in Alicante", kind: "flood" },
      { slug: "palma", label: "Sturmflut und Wasser in Palma", kind: "flood" }
    ],
    relatedSlugs: ["/de/ratgeber/hochwasserzone-haus-pruefen-spanien", "/de/ratgeber/aussergewoehnliches-hochwasser-500-jahre"]
  },
  {
    slug: "/de/ratgeber/aussergewoehnliches-hochwasser-500-jahre",
    lang: "de",
    title: "Außergewöhnliches Hochwasser (alle 500 Jahre): was es ist und wann es beim Kauf relevant wird",
    seoTitle: "500-jährliches Hochwasser in Spanien: Haus und Hypothek",
    description:
      "Was es bedeutet, wenn ein Gebäude in der amtlichen Ebene für Hochwasser alle 500 Jahre liegt, wie sie sich von der 100-Jahres-Ebene unterscheidet und was sich im Erdgeschoss oder in oberen Stockwerken ändert.",
    category: "Wasser und Hochwasser",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Prüfen Sie, ob Ihr Gebäude in die 500-Jahres-Ebene fällt",
    directAnswer:
      "Das außergewöhnliche Hochwasser (alle 500 Jahre) zeigt die größte Wasserausdehnung, die ein seltenes historisches Großhochwasser erreichen kann (Wahrscheinlichkeit von 0,2 % pro Jahr). Anders als bei den 10- oder 100-Jahres-Zonen ist hier die Bebauung in bestehendem Stadtgebiet meist erlaubt. Bei einem außergewöhnlichen Hochwasser kann das Wasser auf der Straße jedoch mehr als eineinhalb Meter erreichen.",
    heroImage: {
      webp: "/img/guias/inundacion-500-anos.webp",
      jpg: "/img/guias/inundacion-500-anos.jpg",
      alt: "Architektonisches Schnittmodell mit breiter, flacher 500-Jahres-Wasserfläche rund um das Sockelgeschoss",
      caption: "Tiefgarage und Schacht im Wasser; die Wohnungen darüber bleiben trocken."
    },
    diagramHtml: SVG_500_DE,
    sectionsHtml: `
      <h2>Warum es sich lohnt, 500 Jahre von 100 Jahren zu unterscheiden</h2>
      <p>Viele sehen den Hinweis Überschwemmungsgebiet und scheiden eine Wohnung aus, ohne zu prüfen, auf welchen Zeitraum sich die Karte bezieht. Liegt ein Grundstück nur in der rosa Fläche für 500 Jahre (und ist bei 10 Jahren, 100 Jahren und schneller Strömung frei), reicht das Wasser nur bei historisch extremen Regenfällen bis zu diesem Häuserblock.</p>
      <p>In flachen Gemeinden wie <a href="/de/hochwasserkarte/paiporta">Paiporta</a>, <a href="/de/hochwasserkarte/catarroja">Catarroja</a> oder <a href="/de/hochwasserkarte/valencia">València</a> deckt die 500-Jahres-Ebene ganze alte Stadtviertel ab. Sinnvoll ist auch ein Blick auf das <a href="/de/ratgeber/luftbild-1956-amerikanischer-bildflug">Luftbild von 1956</a>: So sehen Sie, ob an Ihrem Block ein natürlicher Abfluss verlief oder ob dort einfach offenes Flachland lag.</p>

      <h2>Wie Sie vorgehen, wenn nur die 500-Jahres-Ebene betroffen ist</h2>
      <p>Kaufen Sie eine Wohnung in einem oberen Stockwerk (ab dem zweiten), liegt das Hauptrisiko beim Auto in der Garage und beim gemeinschaftlichen Stromverteiler, falls er noch im Keller sitzt. Bei einer Erdgeschosswohnung oder einem Haus auf betroffenem Grundstück sollten Sie Steckdosen höher setzen, eine wasserdichte Tür einplanen und die tatsächliche Geschichte des Viertels mit Nachbarn aus der Straße besprechen.</p>
    `,
    checklistTitle: "Was Sie prüfen sollten, wenn nur die 500-Jahres-Ebene erscheint",
    checklistItems: [
      { title: "Zuerst die Ebenen für 10 und 100 Jahre ausschließen", detail: "Nur in der 500-Jahres-Zone zu liegen, senkt die Wahrscheinlichkeit deutlich gegenüber den 10- oder 100-Jahres-Zonen." },
      { title: "Höhe des Eingangs über dem Gehweg", detail: "Drei oder vier Stufen am Eingang machen bei einem außergewöhnlichen Hochwasser den Unterschied." },
      { title: "Lenzpumpen der Eigentümergemeinschaft", detail: "Fragen Sie in den Protokollen nach, ob die Garage doppelte Pumpen hat, die jährlich geprüft werden." },
      { title: "Vergleich mit anderen Wohnungen in der Gegend", detail: "Öffnen Sie die Straßenkarte und sehen Sie nach, ob Sie zwei Häuserblocks weiter schon ganz außerhalb der Fläche liegen." },
      { title: "Kosten der Hausratversicherung erfragen", detail: "Holen Sie vorab ein Angebot Ihres Versicherers ein und geben Sie Erdgeschoss oder Garage an, um nach der Anzahlung (arras) keine Überraschungen zu erleben." }
    ],
    faqs: [
      { q: "Vergeben Banken in einer 500-Jahres-Zone eine Hypothek?", a: "Ja, in rechtmäßig bestehendem Stadtgebiet verhindert das in der Regel keine Hypothek, auch wenn der Gutachter es im Bericht erwähnen kann." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "500-Jahres-Karte Paiporta", kind: "flood" },
      { slug: "catarroja", label: "500-Jahres-Karte Catarroja", kind: "flood" },
      { slug: "valencia", label: "500-Jahres-Karte València", kind: "flood" },
      { slug: "zaragoza", label: "500-Jahres-Karte Zaragoza", kind: "flood" }
    ],
    relatedSlugs: ["/de/ratgeber/grosses-hochwasser-100-jahre", "/de/ratgeber/hochwasserzone-haus-pruefen-spanien"]
  },
  {
    slug: "/de/ratgeber/grosses-hochwasser-100-jahre",
    lang: "de",
    title: "Großes Hochwasser (alle 100 Jahre): der Maßstab von Banken und Versicherern",
    seoTitle: "100-jährliches Hochwasser in Spanien: Haus und Hypothek",
    description:
      "Warum der 100-Jahres-Zeitraum die Schlüsselgrenze der spanischen Stadtplanung ist, was er für die Bankbewertung bedeutet und wie hoch das Wasser in Souterrain und Garagen steigt.",
    category: "Wasser und Hochwasser",
    readTime: "5 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Prüfen Sie, ob das Haus in die 100-Jahres-Ebene fällt",
    directAnswer:
      "Das große Hochwasser (alle 100 Jahre) ist in Spanien und in ganz Europa der amtliche Maßstab: Es steht für ein Hochwasser mit einer Wahrscheinlichkeit von 1 % pro Jahr (mehr als 26 % Wahrscheinlichkeit während einer Hypothek über 30 Jahre). Diese Stufe prüfen Bankgutachter, die kommunale Stadtplanung und die Versicherer.",
    heroImage: {
      webp: "/img/guias/inundacion-100-anos.webp",
      jpg: "/img/guias/inundacion-100-anos.jpg",
      alt: "Schnittmodell durch ein spanisches Wohnhaus mit 100-Jahres-Hochwasser an Rampe und Erdgeschoss",
      caption: "Bei 100-jährlichem Hochwasser füllen sich zuerst Garagenrampen und Untergeschosse."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Kumulierte Wahrscheinlichkeit während einer 30-jährigen Hypothek</figcaption><div class="prob-bars"><p class="prob-title">In 30 Jahren im Haus:</p><div class="prob-row"><div class="prob-label">Alle 10 Jahre: ca. 96 % Wahrscheinlichkeit, es mindestens einmal zu erleben</div><div class="prob-track"><div class="prob-fill is-red" style="width:96%"></div></div></div><div class="prob-row"><div class="prob-label">Alle 100 Jahre: ca. 26 % Wahrscheinlichkeit während der Hypothek</div><div class="prob-track"><div class="prob-fill is-blue" style="width:26%"></div></div></div><div class="prob-row"><div class="prob-label">Alle 500 Jahre: ca. 6 % Wahrscheinlichkeit in 30 Jahren</div><div class="prob-track"><div class="prob-fill is-grey" style="width:6%"></div></div></div></div></figure>`,
    sectionsHtml: `
      <h2>Warum alle 100 Jahre nicht bedeutet, ein Jahrhundert zu warten</h2>
      <p>Der häufigste Irrtum bei alle 100 Jahre ist die Annahme, nach einem Hochwasser vor zehn Jahren seien die nächsten neunzig Jahre ruhig. Die Statistik hat kein Gedächtnis: Bei einer normalen Hypothek über dreißig Jahre bedeutet die Lage in der 100-Jahres-Ebene ungefähr eine Wahrscheinlichkeit von eins zu vier, ein großes Hochwasser zu erleben, während Sie das Haus abbezahlen.</p>
      <p>In der Praxis füllt das Wasser bei einem Grundstück in dieser Ebene (lila Farbe auf der Karte von Casa × Truth) meist die Tiefgarage und erreicht im Erdgeschoss zwischen einem halben und mehr als einem Meter. Ganze Gemeinden können Sie in <a href="/de/hochwasserkarte/valencia">València</a>, <a href="/de/hochwasserkarte/murcia">Murcia</a> oder <a href="/de/hochwasserkarte/zaragoza">Zaragoza</a> prüfen.</p>

      <h2>Was sich bei Bewertung, Versicherung und Preisverhandlung ändert</h2>
      <p>Der Gutachter, der das Haus für die Bank besichtigt, hält im Bericht meist fest, ob das Grundstück in der 100-Jahres-Zone liegt. Das blockiert eine rechtmäßige Stadtwohnung nicht automatisch, ist aber ein solides Argument, den Preis zu überdenken, wenn Sie eine Erdgeschosswohnung oder ein Haus kaufen, und unsere <a href="/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung">Checkliste vor der Unterschrift unter den Anzahlungsvertrag (arras)</a> zu lesen.</p>
    `,
    checklistTitle: "So schützen Sie sich, wenn die Immobilie in der 100-Jahres-Zone liegt",
    checklistItems: [
      { title: "Protokolle der Eigentümergemeinschaft der letzten 3 Jahre verlangen", detail: "Sie zeigen Sonderumlagen für Feuchtigkeit im Keller, einen überfluteten Aufzug, der ersetzt wurde, oder Wasserpumpen." },
      { title: "Das Gebäude zum tatsächlichen Wert versichern", detail: "Das Consorcio (staatlicher Entschädigungsfonds) zahlt nach der privat vereinbarten Versicherungssumme: Setzen Sie sie nicht zu niedrig an, um 40 Euro zu sparen." },
      { title: "Eine Wohnung in höheren Stockwerken wählen, wenn Ihnen das Viertel gefällt", detail: "Im dritten Stock sinken die Schäden an der Wohnung, auch wenn Auto und Aufzug weiter unten bleiben." },
      { title: "Das Luftbild von 1956 ansehen", detail: "Verlief genau unter dem Grundstück ein Bachbett, sind besondere Vorkehrungen bei Garagen angebracht." }
    ],
    faqs: [
      { q: "Darf ich ein Erdgeschoss in der 100-Jahres-Zone umbauen?", a: "Normale Innenumbauten sind meist erlaubt. Garagen zu Wohnraum umzubauen kann dagegen städtebaulichen Einschränkungen unterliegen." }
    ],
    cityLinks: [
      { slug: "valencia", label: "100-Jahres-Zone in València", kind: "flood" },
      { slug: "paiporta", label: "100-Jahres-Zone in Paiporta", kind: "flood" },
      { slug: "murcia", label: "100-Jahres-Zone in Murcia", kind: "flood" },
      { slug: "zaragoza", label: "100-Jahres-Zone in Zaragoza", kind: "flood" }
    ],
    relatedSlugs: ["/de/ratgeber/haeufiges-hochwasser-10-jahre", "/de/ratgeber/schnelle-stroemung-abflusszone"]
  },
  {
    slug: "/de/ratgeber/haeufiges-hochwasser-10-jahre",
    lang: "de",
    title: "Häufiges Hochwasser (alle 10 Jahre): warum die Garage die empfindlichste Stelle ist",
    seoTitle: "10-jährliches Hochwasser in Spanien: Risiko beim Hauskauf",
    description:
      "Was die Ebene mit hoher Wahrscheinlichkeit alle 10 Jahre in Spanien bedeutet: regelmäßig Wasser in tiefen Straßen, Kellern und Fahrzeugen, und wie sie sich von der 100-Jahres-Ebene unterscheidet.",
    category: "Wasser und Hochwasser",
    readTime: "4 Min. Lesezeit",
    updatedIso: "2026-12-09",
    updatedHuman: "Aktualisiert im Dezember 2026",
    searchPlaceholder: "Prüfen Sie, ob die Straße in ein häufiges Hochwasser (10 Jahre) fällt",
    directAnswer:
      "Das häufige Hochwasser (alle 10 Jahre) kennzeichnet Gebiete mit hoher Wahrscheinlichkeit (10 % pro Jahr), dass Wasser auf die Straße und die Garagenrampen gelangt. Bei einer Wohnung, die Sie 30 Jahre lang nutzen, ist es nahezu sicher, mindestens ein Wasserereignis in der Umgebung zu erleben, wenn das Grundstück in dieser Ebene liegt.",
    heroImage: {
      webp: "/img/guias/inundacion-10-anos.webp",
      jpg: "/img/guias/inundacion-10-anos.jpg",
      alt: "Architektonisches Schnittmodell mit häufigem 10-Jahres-Wasser auf der Straße und in der Tiefgaragenrampe",
      caption: "Häufiges Hochwasser erreicht zuerst Straßen, Rampen und Tiefgaragen."
    },
    diagramHtml: SVG_10_DE,
    sectionsHtml: `
      <h2>Der stille Feind von Autos, Kellerabteilen und Aufzügen</h2>
      <p>Auch wenn die Wasserhöhe bei einem Hochwasser alle 10 Jahre meist niedriger ist als bei Hochwassern alle 100 oder 500 Jahre (oft um einen halben Meter auf der Fahrbahn), macht die Häufigkeit das Problem alltäglich: Autos mit Schaden im Keller, ständige Feuchtigkeit in den Kellerabteilen und Aufzugsausfälle alle paar Herbste.</p>
      <p>Meist gelten hier auch strenge Einschränkungen für Neubauten, Keller oder bewohnte Räume im Erdgeschoss. Lesen Sie unseren <a href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">vollständigen Ratgeber zur Hochwassergefährdung</a> und prüfen Sie die betroffenen Häuserblocks auf der <a href="/de/karte">interaktiven Karte</a>.</p>

      <h2>Wann Sie verzichten oder sehr hart verhandeln sollten</h2>
      <p>Wenn der Objektbericht Häufiges Hochwasser (alle 10 Jahre) rot ausweist, kaufen Sie keine Erdgeschosswohnung und keinen zu Wohnraum umgewidmeten Laden, ohne die tatsächliche Höhe des Gehwegs und ein technisches Gutachten gesehen zu haben. Ist das Gebäude älter und hat unten eine Garage, sprechen Sie vorher mit zwei Nachbarn aus dem Haus: Sie wissen am besten, wie oft sie schon Wasser aus dem Keller schöpfen mussten.</p>
    `,
    checklistTitle: "Sichtbare Anzeichen, auf die Sie in der 10-Jahres-Zone achten sollten",
    checklistItems: [
      { title: "Wasserlinien oder frische Farbe bis 1 m in der Garage", detail: "Frische Farbe nur im unteren Teil der Kellerwände verrät oft eine kürzlich erfolgte Reinigung." },
      { title: "Schutztor oder Dammbalken an der Rampe", detail: "Bewahrt die Eigentümergemeinschaft Metallbarrieren am Eingang auf, ist schon einmal Wasser eingedrungen." },
      { title: "Geschäfte auf derselben Straßenseite fragen", detail: "Läden im Erdgeschoss erinnern sich genau an jeden Starkregen der letzten zehn Jahre." }
    ],
    faqs: [
      { q: "Ist es üblich, dass eine Stadtstraße in der 10-Jahres-Ebene liegt?", a: "Nein, in den meisten Städten fallen nur Randlagen unmittelbar am Gewässer oder an tiefen Trockenbetten (ramblas) in die 10-Jahres-Ebene." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "10-Jahres-Hochwasser Paiporta", kind: "flood" },
      { slug: "alzira", label: "10-Jahres-Hochwasser Alzira", kind: "flood" },
      { slug: "orihuela", label: "10-Jahres-Hochwasser Orihuela", kind: "flood" },
      { slug: "murcia", label: "10-Jahres-Hochwasser Murcia", kind: "flood" }
    ],
    relatedSlugs: ["/de/ratgeber/schnelle-stroemung-abflusszone", "/de/ratgeber/grosses-hochwasser-100-jahre"]
  }
];
