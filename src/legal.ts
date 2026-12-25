// Aviso legal y política de privacidad (SSR). Español es el texto vinculante; EN, DE y FI son traducciones.
// Titular: mismos datos que el aviso legal de horasnetas.es.
import { LANGS, tx, type Lang } from "./langs";
import { LANG_MENU_CSS, hreflangLinks } from "./langmenu";
import { FAVICON_LINKS, SHARED_GUIDE_CSS, escHtml, renderHeaderAndFooter } from "./guides";
import { LEGAL_PATHS, type LegalDoc } from "./legal-paths";

const ORIGIN = "https://casaxtruth.eu";
const UPDATED_ES = "16 de diciembre de 2026";
const UPDATED_EN = "16 December 2026";
const UPDATED_DE = "16. Dezember 2026";
const UPDATED_FI = "16. joulukuuta 2026";

type Doc = LegalDoc;

const CSS = `
.legal{max-width:760px}
.legal h2{font-size:1.35rem;margin:30px 0 8px}
.legal .ref{font-size:.82rem;color:#64748B;margin:-4px 0 10px}
.legal table{border-collapse:collapse;width:100%;margin:10px 0 14px;font-size:.95rem}
.legal th,.legal td{border:1px solid #CBD5E1;padding:8px 10px;text-align:left;vertical-align:top}
.legal th{background:#F8FAFC;width:30%}
.legal .data td,.legal .data th{width:auto}
.legal .updated{color:#64748B;font-size:.9rem}
.legal .wide{overflow-x:auto}
`;

function holderTable(lang: Lang): string {
  const L = {
    es: { t: "Titular", tv: "Kyrylo Dubilyer, persona física", n: "Nombre del proyecto", d: "Domicilio", c: "Correo", a: "Actividad", av: "Web informativa y gratuita que reúne datos públicos oficiales sobre viviendas y barrios de España", country: "España" },
    en: { t: "Owner", tv: "Kyrylo Dubilyer, individual", n: "Project name", d: "Address", c: "Email", a: "Activity", av: "Free informational website that gathers official public data on homes and neighbourhoods in Spain", country: "Spain" },
    de: { t: "Betreiber", tv: "Kyrylo Dubilyer, natürliche Person", n: "Projektname", d: "Anschrift", c: "E-Mail", a: "Tätigkeit", av: "Kostenlose Informationswebsite zu amtlichen öffentlichen Daten über Wohnungen und Viertel in Spanien", country: "Spanien" },
    fi: { t: "Ylläpitäjä", tv: "Kyrylo Dubilyer, luonnollinen henkilö", n: "Projektin nimi", d: "Osoite", c: "Sähköposti", a: "Toiminta", av: "Maksuton tietopalvelu, joka kokoaa Espanjan asuntoja ja asuinalueita koskevia virallisia julkisia tietoja", country: "Espanja" }
  }[lang];
  return `<table>
<tr><th>${L.t}</th><td>${L.tv}</td></tr>
<tr><th>${L.n}</th><td>Casa × Truth (casaxtruth.eu)</td></tr>
<tr><th>${L.d}</th><td>${L.country}</td></tr>
<tr><th>${L.c}</th><td><a href="mailto:hola@casaxtruth.eu">hola@casaxtruth.eu</a></td></tr>
<tr><th>${L.a}</th><td>${L.av}</td></tr>
</table>`;
}

function legalBody(lang: Lang): string {
  if (lang === "es") {
    return `
<p>Quién está detrás de esta web, cómo contactar y las condiciones para usarla.</p>
<h2>Titular de la web</h2><p class="ref">Art. 10 de la Ley 34/2002 (LSSI)</p>
${holderTable("es")}
<p>Casa × Truth es el nombre del proyecto, no una sociedad, así que no hay datos de inscripción en el Registro Mercantil. La actividad no está sujeta a autorización administrativa previa.</p>
<h2>Objeto</h2>
<p>La web permite escribir una dirección de España y consultar datos públicos de ese edificio y su entorno: sol y sombras, zonas inundables, ruido, radón, sismicidad, foto aérea de 1956 y datos de Catastro. Es gratuita. Al usarla aceptas estas condiciones.</p>
<h2>Uso de la web</h2>
<p>Puedes usarla libremente. Te comprometes a no usarla para fines ilícitos, a no intentar acceder a partes no públicas del servidor y a no hacer consultas masivas automatizadas que impidan a otros usarla. El conector para asistentes de IA (<a href="/es/mcp">/mcp</a>) es público y tiene los mismos límites.</p>
<h2>Contenidos</h2>
<p><strong>Información orientativa.</strong> Los datos salen de fuentes oficiales (Dirección General del Catastro, Instituto Geográfico Nacional, Ministerio para la Transición Ecológica, Agencia Estatal de Meteorología, Comisión Europea, Open-Meteo, Instituto Nacional de Estadística y otras citadas en cada página). Los cálculos de sol y sombras son estimaciones. Nada de esto sustituye una nota simple del Registro de la Propiedad, una tasación, una inspección técnica ni el consejo de un profesional.</p>
<p><strong>Sin datos de titulares.</strong> La web nunca muestra quién es el propietario de un inmueble ni su valor catastral (art. 51 del texto refundido de la Ley del Catastro Inmobiliario).</p>
<p><strong>Ejemplos.</strong> Lo que aparece marcado como ejemplo o dibujo ilustrativo no es un dato del edificio consultado.</p>
<h2 id="limites-datos">Límites técnicos de los datos</h2>
<ul>
<li><strong>Inundabilidad (MITECO SNCZI):</strong> refleja las zonas cartografiadas por las confederaciones hidrográficas y la costa. Puede haber ramblas, acequias, cauces menores o problemas de drenaje urbano que no figuren en las láminas oficiales.</li>
<li><strong>Ruido (MITECO SICA):</strong> cubre grandes aglomeraciones urbanas, principales carreteras, ferrocarriles y aeropuertos. Que una calle salga sin mancha no garantiza silencio (por ejemplo, locales de ocio, obras o tráfico local).</li>
<li><strong>Radón (CTE DB HS 6):</strong> muestra la clasificación oficial por municipio, no una medición en el interior del inmueble.</li>
<li><strong>Sol y sombras en 3D:</strong> cálculo geométrico aproximado a partir de las huellas y alturas del Catastro; no modela árboles, patios interiores estrechos, toldos ni obstáculos no catastrados.</li>
<li><strong>Clima y calidad del aire:</strong> la temperatura proviene de la estación de AEMET más cercana dentro de unos límites de distancia y altitud; el aire procede de modelos regionales (Open-Meteo).</li>
<li><strong>Guías prácticas:</strong> contenido meramente divulgativo sobre vivienda; no constituye asesoramiento jurídico, fiscal, hipotecario ni de seguros.</li>
</ul>
<h2>Aportaciones voluntarias</h2>
<p>El botón de apoyo lleva a una pasarela externa de PayPal. Se trata de aportaciones voluntarias para ayudar a pagar los servidores de un proyecto personal. Casa × Truth no es una entidad sin ánimo de lucro ni una ONG: las aportaciones no son donativos fiscalmente deducibles ni dan acceso a funciones o garantías adicionales.</p>
<h2>Propiedad intelectual y atribuciones</h2>
<p>Los textos, el diseño y el código de esta web son de Kyrylo Dubilyer. Los datos públicos pertenecen a sus organismos y se usan según sus condiciones de reutilización, citando la fuente. Mapas base y geocodificación de respaldo: © OpenStreetMap contributors (licencia ODbL) vía OpenFreeMap y Nominatim. Datos climáticos históricos: © AEMET (reutilización con atribución, sin que ello implique patrocinio ni respaldo oficial). Los conjuntos de datos que publica el proyecto en <a href="/es/prensa">prensa y datos abiertos</a> tienen licencia CC BY 4.0. Puedes citar o compartir fragmentos indicando la fuente.</p>
<h2>Enlaces a otras webs</h2>
<p>Hay enlaces a organismos oficiales y otras webs. Al pulsarlos pasas a sus condiciones y su política de privacidad. No controlo esos sitios ni respondo de su contenido.</p>
<h2>Responsabilidad</h2>
<p>Intento que todo esté correcto y al día, pero las fuentes oficiales cambian, fallan o tienen errores, y no garantizo que la web esté siempre disponible ni libre de errores. No respondo de decisiones tomadas solo a partir de la información de esta web. Nada de esto limita la responsabilidad que la ley no permite excluir.</p>
<h2>Comunicaciones comerciales</h2><p class="ref">Art. 21 de la LSSI</p>
<p>No envío publicidad no solicitada. Si escribo a una redacción, un blog o un profesional para proponer una colaboración y no quieres más mensajes, contesta «Baja» y no volveré a escribirte.</p>
<h2>Ley aplicable y jurisdicción</h2>
<p>Estas condiciones se rigen por la ley española. Si hay un conflicto, intentaremos resolverlo hablando. Si no es posible, serán competentes los juzgados y tribunales que correspondan según la ley; si eres consumidor, los de tu domicilio.</p>
<p>Cómo trato los datos personales: <a href="${LEGAL_PATHS.privacy.es}">política de privacidad</a>.</p>`;
  }
  if (lang === "de") {
    return `
<p>Angaben zum Betreiber dieser Website, Kontaktmöglichkeiten und Nutzungsbedingungen. Maßgeblich ist die spanische Fassung; dies ist eine Übersetzung.</p>
<h2>Impressum und Betreiber</h2><p class="ref">Art. 10 spanisches Gesetz 34/2002 (LSSI) und § 5 DDG</p>
${holderTable("de")}
<p>Casa × Truth ist ein Projektname und keine Gesellschaft; ein Handelsregistereintrag besteht nicht. Die Tätigkeit unterliegt keiner vorherigen behördlichen Zulassung.</p>
<h2>Gegenstand</h2>
<p>Über die Website lässt sich eine Adresse in Spanien eingeben, um öffentliche Daten zu Gebäude und Umgebung abzurufen: Sonne und Schatten, Hochwasserzonen, Lärm, Radon, Erdbebengefährdung, Luftbild von 1956 und Katasterdaten. Die Nutzung ist kostenlos. Mit der Nutzung erkennen Sie diese Bedingungen an.</p>
<h2>Nutzung der Website</h2>
<p>Sie dürfen die Website frei nutzen. Untersagt sind rechtswidrige Zwecke, Zugriffe auf nicht öffentliche Serverbereiche sowie massenhafte automatisierte Abfragen, die den Betrieb für andere beeinträchtigen. Die KI-Schnittstelle (<a href="/de/mcp">/mcp</a>) ist öffentlich und unterliegt denselben Grenzen.</p>
<h2>Inhalte</h2>
<p><strong>Nur zur Orientierung.</strong> Die Angaben stammen aus amtlichen Quellen (Catastro, Instituto Geográfico Nacional, Ministerium für ökologischen Wandel MITECO, Wetterdienst AEMET, Europäische Kommission PVGIS, Open-Meteo, Statistikamt INE). Sonnen- und Schattenwerte sind Schätzungen. Sie ersetzen weder einen Grundbuchauszug (nota simple) noch ein Wertgutachten, eine technische Prüfung oder fachliche Beratung.</p>
<p><strong>Keine Eigentümerdaten.</strong> Es werden niemals Eigentümer oder steuerliche Katasterwerte angezeigt (Art. 51 des spanischen Katastergesetzes).</p>
<p><strong>Beispiele.</strong> Als Beispiel oder Illustration gekennzeichnete Inhalte betreffen nicht das abgefragte Gebäude.</p>
<h2 id="limites-datos">Technische Grenzen der Daten</h2>
<ul>
<li><strong>Hochwasser (MITECO SNCZI):</strong> zeigt nur amtlich kartierte Überschwemmungsflächen. Kleinere Wasserläufe, Gräben oder städtische Entwässerungsmängel können fehlen.</li>
<li><strong>Lärm (MITECO SICA):</strong> erfasst Großstädte, Hauptstraßen, Bahnstrecken und Flughäfen. Eine weiße Fläche garantiert keine Ruhe vor lokalem Verkehr oder Nachtleben.</li>
<li><strong>Radon (CTE DB HS 6):</strong> gemeindebezogene Risikoklasse, keine Messung in der konkreten Wohnung.</li>
<li><strong>3D-Sonne und Schatten:</strong> geometrische Näherung anhand von Katasterumrissen und Geschosshöhen ohne Bäume, enge Innenhöfe oder Markisen.</li>
<li><strong>Klima und Luftqualität:</strong> Durchschnittstemperaturen stammen von der nächstgelegenen AEMET-Station; Luftwerte aus regionalen Modellen (Open-Meteo).</li>
<li><strong>Ratgeber:</strong> allgemeine Verbraucherinformation ohne Rechts-, Steuer-, Kredit- oder Versicherungsberatung.</li>
</ul>
<h2>Freiwillige Unterstützung</h2>
<p>Über den Link zu PayPal können freiwillige Beiträge zur Deckung der Serverkosten eines persönlichen Projekts geleistet werden. Casa × Truth ist keine gemeinnützige Organisation; Beiträge sind steuerlich nicht absetzbar und schalten keine Zusatzfunktionen frei.</p>
<h2>Urheberrecht und Quellenangaben</h2>
<p>Texte, Design und Code stammen von Kyrylo Dubilyer. Amtliche Daten gehören den jeweiligen Stellen und werden unter deren Bedingungen mit Quellenangabe genutzt. Basiskarten und ergänzende Geokodierung: © OpenStreetMap contributors (ODbL) über OpenFreeMap und Nominatim. Klimadaten: © AEMET (Nutzung mit Quellenangabe ohne amtliche Förderung oder Empfehlung). Eigene Datensätze auf der <a href="/en/press">Presse- und Datenseite</a> stehen unter CC BY 4.0.</p>
<h2>Externe Links</h2>
<p>Verlinkte Websites unterliegen den Bedingungen und Datenschutzhinweisen der jeweiligen Betreiber. Für fremde Inhalte übernehme ich keine Verantwortung.</p>
<h2>Haftung</h2>
<p>Ich bemühe mich um korrekte und aktuelle Angaben, doch amtliche Quellen ändern sich oder können Fehler enthalten. Eine ständige Verfügbarkeit oder Fehlerfreiheit wird nicht garantiert. Für Entscheidungen, die allein auf Angaben dieser Website beruhen, hafte ich nicht. Zwingende gesetzliche Haftung bleibt unberührt.</p>
<h2>Anwendbares Recht</h2>
<p>Es gilt spanisches Recht. Bei Streitigkeiten suchen wir zunächst eine gütliche Lösung; für Verbraucher gelten die gesetzlichen Gerichtsstände an ihrem Wohnsitz.</p>
<p>Verarbeitung personenbezogener Daten: <a href="${LEGAL_PATHS.privacy.de}">Datenschutzerklärung</a>.</p>`;
  }
  if (lang === "fi") {
    return `
<p>Tiedot sivuston ylläpitäjästä, yhteydenottotavat ja käyttöehdot. Espanjankielinen versio on sitova; tämä on käännös.</p>
<h2>Sivuston ylläpitäjä</h2><p class="ref">Espanjan laki 34/2002 (LSSI), 10 §</p>
${holderTable("fi")}
<p>Casa × Truth on projektin nimi, ei yhtiö, joten kaupparekisterimerkintää ei ole. Toiminta ei edellytä ennakkolupaa.</p>
<h2>Tarkoitus</h2>
<p>Palvelussa voi hakea osoitteita Espanjassa ja tarkastella rakennuksen ja ympäristön julkisia tietoja: aurinko ja varjot, tulva-alueet, melu, radon, maanjäristysvyöhyke, vuoden 1956 ilmakuva ja kiinteistörekisteritiedot. Palvelu on maksuton. Käyttämällä sivustoa hyväksyt nämä ehdot.</p>
<h2>Sivuston käyttö</h2>
<p>Sivustoa saa käyttää vapaasti. Sitoudut olemaan käyttämättä sitä lainvastaisiin tarkoituksiin, olemaan yrittämättä päästä palvelimen ei-julkisiin osiin ja olemaan tekemättä laajoja automaattisia kyselyjä, jotka haittaavat muiden käyttöä. Tekoälyliitäntä (<a href="/fi/mcp">/mcp</a>) on julkinen ja sitä koskevat samat rajat.</p>
<h2>Sisältö</h2>
<p><strong>Suuntaa antava tieto.</strong> Tiedot ovat peräisin virallisista lähteistä (Catastro, Instituto Geográfico Nacional, MITECO, AEMET, Euroopan komissio PVGIS, Open-Meteo, INE). Aurinko- ja varjolaskelmat ovat arvioita. Tiedot eivät korvaa kiinteistörekisteriotetta (nota simple), arviokirjaa, kuntotarkastusta tai asiantuntijan neuvoa.</p>
<p><strong>Ei omistajatietoja.</strong> Palvelu ei koskaan näytä kiinteistön omistajaa eikä verotusarvoa (Espanjan kiinteistöverolain 51 §).</p>
<p><strong>Esimerkit.</strong> Esimerkiksi tai havainnekuvaksi merkityt tiedot eivät koske haettua rakennusta.</p>
<h2 id="limites-datos">Tietojen tekniset rajoitukset</h2>
<ul>
<li><strong>Tulvariski (MITECO SNCZI):</strong> kattaa vain viranomaisten kartoittamat tulva-alueet. Pienemmät uomat tai hulevesiongelmat voivat puuttua kartoilta.</li>
<li><strong>Melu (MITECO SICA):</strong> kattaa suuret kaupungit, pääväylät, rautatiet ja lentokentät. Väritön katu ei takaa meluttomuutta (esim. paikallinen liikenne tai ravintolat).</li>
<li><strong>Radon (CTE DB HS 6):</strong> kuvaa kunnan virallista vyöhykettä, ei huoneistokohtaista mittausta.</li>
<li><strong>3D-aurinko ja varjot:</strong> geometrinen arvio kiinteistörekisterin ääriviivoista ja kerroskorkeuksista; ei sisällä puita, kapeita sisäpihoja tai markiiseja.</li>
<li><strong>Ilmasto ja ilmanlaatu:</strong> lämpötila perustuu lähimpään AEMET-sääasemaan ja ilmanlaatu alueelliseen malliin (Open-Meteo).</li>
<li><strong>Oppaat:</strong> yleistä tietoa asumisesta; ei korvaa oikeudellista, vero-, laina- tai vakuutusneuvontaa.</li>
</ul>
<h2>Vapaaehtoinen tuki</h2>
<p>Tukipainike ohjaa ulkoiseen PayPal-palveluun. Kyseessä on vapaaehtoinen tuki henkilökohtaisen projektin palvelinkuluihin. Casa × Truth ei ole yleishyödyllinen yhdistys: tuki ei ole verovähennyskelpoinen lahjoitus eikä anna lisäominaisuuksia.</p>
<h2>Tekijänoikeudet ja lähteet</h2>
<p>Tekstit, ulkoasu ja koodi ovat Kyrylo Dubilyerin. Julkiset tiedot kuuluvat viranomaisille ja niitä käytetään niiden ehtojen mukaisesti lähde mainiten. Taustakartat ja täydentävä geokoodaus: © OpenStreetMap contributors (ODbL) OpenFreeMapin ja Nominatimin kautta. Ilmastotiedot: © AEMET (lähde mainittu, ei virallista suositusta). <a href="/en/press">Media ja avoin data</a> -sivun aineistot ovat CC BY 4.0 -lisenssillä.</p>
<h2>Linkit muille sivustoille</h2>
<p>Sivustolla on linkkejä viranomaisten ja kolmansien osapuolten sivustoille, joihin sovelletaan niiden omia ehtoja ja tietosuojaselosteita.</p>
<h2>Vastuu</h2>
<p>Pyrin pitämään tiedot ajan tasalla, mutta viralliset lähteet voivat muuttua tai sisältää virheitä. Palvelun jatkuvaa saatavuutta tai virheettömyyttä ei taata. En vastaa päätöksistä, jotka tehdään yksinomaan tämän sivuston tietojen perusteella, ellei pakottava lainsäädäntö toisin määrää.</p>
<h2>Sovellettava laki</h2>
<p>Ehtoihin sovelletaan Espanjan lakia. Mahdolliset erimielisyydet pyritään ratkaisemaan ensisijaisesti neuvottelemalla; kuluttajalla on oikeus käyttää kotipaikkansa tuomioistuinta.</p>
<p>Henkilötietojen käsittely: <a href="${LEGAL_PATHS.privacy.fi}">tietosuojaseloste</a>.</p>`;
  }
  return `
<p>Who is behind this website, how to get in touch and the terms of use. The Spanish version is the binding one; this is a translation.</p>
<h2>Website owner</h2><p class="ref">Art. 10, Spanish Law 34/2002 (LSSI)</p>
${holderTable("en")}
<p>Casa × Truth is the name of the project, not a company, so there is no Companies Register entry. The activity does not require prior administrative authorisation.</p>
<h2>Purpose</h2>
<p>The site lets you type an address in Spain and check public data about that building and its surroundings: sun and shade, flood zones, noise, radon, seismic hazard, the 1956 aerial photo and Cadastre records. It is free. By using it you accept these terms.</p>
<h2>Use of the website</h2>
<p>You may use it freely. You agree not to use it for unlawful purposes, not to try to access non-public parts of the server and not to run mass automated queries that stop others from using it. The AI assistant connector (<a href="/en/mcp">/mcp</a>) is public and has the same limits.</p>
<h2>Content</h2>
<p><strong>For guidance only.</strong> The data comes from official sources (Spanish Cadastre, National Geographic Institute, Ministry for Ecological Transition, AEMET meteorological agency, European Commission, Open-Meteo, National Statistics Institute and others cited on each page). Sun and shade figures are estimates. None of this replaces a Land Registry extract (nota simple), a valuation, a technical survey or professional advice.</p>
<p><strong>No owner data.</strong> The site never shows who owns a property or its cadastral value (art. 51 of the Spanish Cadastre Law).</p>
<p><strong>Examples.</strong> Anything marked as an example or illustration is not data about the building you looked up.</p>
<h2 id="limites-datos">Technical limits of the data</h2>
<ul>
<li><strong>Flood maps (MITECO SNCZI):</strong> show officially mapped river and coastal flood plains. Minor streams, irrigation channels or local street drainage issues may not appear.</li>
<li><strong>Noise (MITECO SICA):</strong> covers major cities, main roads, railways and airports. An unshaded street does not guarantee quiet from local traffic or nightlife.</li>
<li><strong>Radon (CTE DB HS 6):</strong> shows the official municipal classification, not an indoor measurement inside the flat.</li>
<li><strong>3D sun and shade:</strong> geometric estimate from Cadastre footprints and heights; does not model trees, narrow lightwells or awnings.</li>
<li><strong>Climate and air quality:</strong> mean temperature comes from the nearest AEMET weather station within distance and altitude limits; air quality comes from regional models (Open-Meteo).</li>
<li><strong>Guides:</strong> general consumer information only; not legal, tax, mortgage or insurance advice.</li>
</ul>
<h2>Voluntary contributions</h2>
<p>The support button links to an external PayPal page for voluntary contributions towards the server costs of a personal project. Casa × Truth is not a charity or NGO: contributions are not tax-deductible donations and do not unlock paid features or guarantees.</p>
<h2>Intellectual property and attributions</h2>
<p>The texts, design and code of this site belong to Kyrylo Dubilyer. Public data belongs to the issuing bodies and is reused under their terms, citing the source. Base maps and fallback geocoding: © OpenStreetMap contributors (ODbL) via OpenFreeMap and Nominatim. Climate normals: © AEMET (attributed reuse, with no official endorsement implied). Datasets published by the project on the <a href="/en/press">press and open data</a> page are licensed CC BY 4.0. You may quote or share excerpts with attribution.</p>
<h2>Links to other websites</h2>
<p>There are links to official bodies and other sites. Following them takes you to their own terms and privacy policies. I do not control those sites and am not responsible for their content.</p>
<h2>Liability</h2>
<p>I try to keep everything correct and up to date, but official sources change, fail or contain errors, and I do not guarantee the site is always available or error free. I am not liable for decisions made solely on the basis of this site. Nothing here limits liability that cannot be excluded by law.</p>
<h2>Commercial communications</h2><p class="ref">Art. 21 LSSI</p>
<p>I do not send unsolicited advertising. If I write to a newsroom, blog or professional to propose a collaboration and you want no more messages, reply «Unsubscribe» and I will not write again.</p>
<h2>Governing law</h2>
<p>These terms are governed by Spanish law. If a dispute arises we will try to settle it by talking. Otherwise the competent courts are those set by law; if you are a consumer, those of your place of residence.</p>
<p>How personal data is handled: <a href="${LEGAL_PATHS.privacy.en}">privacy policy</a>.</p>`;
}

function privacyBody(lang: Lang): string {
  if (lang === "es") {
    return `
<p>Qué datos personales trato, para qué, cuánto tiempo y qué puedes hacer con ellos. Cumple el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).</p>
<h2>En resumen</h2>
<p>La web no usa cookies ni publicidad. Las tipografías se sirven desde nuestro propio servidor (sin llamadas a Google Fonts). Para consultar una dirección no hace falta dar ningún dato personal. Solo trato tu correo si te apuntas a novedades, pides una ficha por email, me escribes o pides aviso de un fallo resuelto. Nunca vendo datos ni muestro quién es el propietario de un inmueble.</p>
<h2>Responsable del tratamiento</h2><p class="ref">Art. 13.1.a RGPD</p>
${holderTable("es")}
<p>No tengo delegado de protección de datos porque la ley no me lo exige. Para cualquier cuestión de privacidad, escribe a ese correo.</p>
<h2>Qué datos trato y para qué</h2><p class="ref">Art. 13.1.c y 14 RGPD</p>
<div class="wide"><table class="data">
<tr><th>Cuándo</th><th>Qué datos</th><th>Para qué</th><th>Base legal</th></tr>
<tr><td>Visitas la web</td><td>Dirección IP, navegador, página visitada y web de procedencia</td><td>Servir la página, protegerla de ataques y abusos y contar visitas sin identificarte</td><td>Interés legítimo en que la web funcione y sea segura (art. 6.1.f)</td></tr>
<tr><td>Consultas una dirección o usas el conector de IA</td><td>La dirección o referencia catastral que escribes</td><td>Pedir los datos públicos de ese edificio a las fuentes oficiales y mostrártelos</td><td>Interés legítimo en prestar el servicio que pides (art. 6.1.f)</td></tr>
<tr><td>Abres el mapa general (/mapa)</td><td>Ciudad y coordenadas aproximadas derivadas de tu IP por Cloudflare</td><td>Centrar el mapa cerca de ti sin pedírtelo (no se guardan)</td><td>Interés legítimo en facilitar el uso del mapa (art. 6.1.f)</td></tr>
<tr><td>Pulsas «Cerca de mí» (ubicación del dispositivo)</td><td>Coordenadas GPS enviadas en ese instante</td><td>Buscar direcciones oficiales cercanas en Catastro y CartoCiudad (no se guardan)</td><td>Tu consentimiento al autorizar la ubicación en el navegador (art. 6.1.a)</td></tr>
<tr><td>Una búsqueda falla</td><td>El texto buscado, idioma y región aproximada</td><td>Detectar fallos del buscador y corregirlos</td><td>Interés legítimo en mejorar el buscador (art. 6.1.f)</td></tr>
<tr><td>Te apuntas a novedades (portada o aviso)</td><td>Correo, nombre si lo das, idioma y texto aceptado</td><td>Enviarte novedades y mejoras de Casa × Truth hasta que te des de baja</td><td>Tu consentimiento (art. 6.1.a)</td></tr>
<tr><td>Pides una ficha por email</td><td>Correo y la dirección consultada</td><td>Enviarte ese único correo con el resumen y el enlace a la ficha</td><td>Ejecución del servicio que pides (art. 6.1.b)</td></tr>
<tr><td>Además marcas la casilla de contacto</td><td>Correo, idioma, municipio de la ficha, fecha y texto aceptado</td><td>Pedirte opinión, contarte novedades y mejorar el servicio</td><td>Tu consentimiento (art. 6.1.a), revocable en cualquier correo</td></tr>
<tr><td>Envías el formulario de apoyo</td><td>Nombre (si quieres aparecer), correo opcional y mensaje</td><td>Agradecer la aportación, leer sugerencias y, si marcas la casilla, publicar tu nombre en la lista de apoyos</td><td>Ejecución de la consulta (art. 6.1.b) y tu consentimiento para publicar el nombre (art. 6.1.a)</td></tr>
<tr><td>Preparas un enlace para tu junta de vecinos</td><td>Datos del edificio y, solo si los rellenas (son opcionales), nombre y correo</td><td>Crear el enlace compartido de la comunidad</td><td>Ejecución del servicio que pides (art. 6.1.b)</td></tr>
<tr><td>Nos escribes con el formulario de contacto</td><td>Correo, nombre si lo das y tu mensaje</td><td>Responderte</td><td>Interés legítimo en atender consultas (art. 6.1.f)</td></tr>
<tr><td>Reportas un fallo</td><td>Descripción, página y búsqueda, navegador, pantalla, captura si la adjuntas y correo solo si pides aviso</td><td>Arreglar el fallo y, si lo pides, avisarte al resolverlo</td><td>Interés legítimo en que la web funcione (art. 6.1.f) y tu consentimiento para el aviso (art. 6.1.a)</td></tr>
<tr><td>Te escribo yo (prensa, blogs, profesionales)</td><td>Nombre, medio o empresa y contacto profesional de fuentes públicas</td><td>Proponer una colaboración o compartir datos abiertos</td><td>Interés legítimo (art. 6.1.f RGPD y art. 19 LOPDGDD)</td></tr>
</table></div>
<p><strong>Estadísticas sin identificarte.</strong> No guardo tu IP en la base de datos. Para contar visitantes guardo un código calculado con la IP y el navegador que cambia cada día y no permite seguirte de un día a otro. También uso Cloudflare Web Analytics, sin cookies.</p>
<p><strong>Lo que guarda tu navegador.</strong> No uso cookies ni almaceno en tu dispositivo contadores de visitas para mostrarte avisos (van solo en memoria temporal de la pestaña). Solo se usa almacenamiento local si inicias sesión cuando el acceso con cuenta esté activo o guardas viviendas en el comparador cuando esté habilitado; puedes borrarlo desde el navegador.</p>
<p><strong>Lo que no hago.</strong> No tomo decisiones automatizadas ni elaboro perfiles sobre ti. No muestro titulares ni valor catastral de ningún inmueble.</p>
<p><strong>¿Tienes que darme datos?</strong> No. Puedes consultar cualquier dirección sin dar ninguno.</p>
<h2>Cuánto tiempo los guardo</h2><p class="ref">Art. 13.2.a RGPD</p>
<p>Todas las purgas de plazos vencidos se ejecutan de forma automática cada día en nuestra tarea programada:</p>
<ul>
<li>Cuentas registradas antiguas (cuando el acceso con cuenta estuvo activo): como máximo 12 meses tras el fin de la prueba, o antes si pides su borrado.</li>
<li>Páginas de junta y fallos reportados: 12 meses desde su creación. En fallos, la captura solo llega al buzón y el email de aviso se borra de la base de datos en cuanto se envía el aviso.</li>
<li>Búsquedas fallidas guardadas para depuración: 30 días.</li>
<li>Ficha por email: si no marcas la casilla de contacto, no guardo tu correo (solo un código diario irreversible para limitar envíos). Resend conserva su registro técnico 30 días.</li>
<li>Suscripción a novedades y contacto opt-in: hasta que te des de baja; tras la baja se conserva únicamente el registro necesario para no volver a escribirte.</li>
<li>Muro de apoyos: mientras no pidas retirarlo escribiendo a <a href="mailto:hola@casaxtruth.eu">hola@casaxtruth.eu</a>.</li>
<li>Mensajes de contacto y correos: mientras hablamos y hasta 12 meses desde el último mensaje.</li>
</ul>
<h2>Quién más ve tus datos</h2><p class="ref">Art. 13.1.e RGPD</p>
<p>No cedo tus datos a nadie, salvo obligación legal. Uso estos proveedores como encargados del tratamiento:</p>
<ul>
<li>Cloudflare, Inc.: alojamiento de la web y la base de datos, protección frente a ataques, estadísticas sin cookies y verificación antibots Turnstile en todos los formularios públicos.</li>
<li>Google: buzón donde recibo los correos enviados a hola@casaxtruth.eu o desde los formularios.</li>
<li>Resend (Plus Five Five, Inc.): envío de los correos transaccionales y de novedades.</li>
<li>PayPal (PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxemburgo): si realizas una aportación voluntaria, el pago ocurre en la web de PayPal bajo sus propias condiciones.</li>
</ul>
<p>Además, al mostrar mapas y sugerencias de direcciones, tu navegador conecta directamente con OpenFreeMap (OpenStreetMap), MITECO, Instituto Geográfico Nacional y CartoCiudad para descargar teselas y mapas oficiales.</p>
<h2>Datos fuera de la Unión Europea</h2><p class="ref">Art. 13.1.f y 44 a 49 RGPD</p>
<p>Cloudflare y Google (EE. UU.) se adhieren al Marco de Privacidad de Datos UE y EE. UU. (decisión de adecuación de la Comisión Europea de 10 de julio de 2023) y aplican Cláusulas Contractuales Tipo. Resend opera desde EE. UU. bajo Cláusulas Contractuales Tipo de la Comisión Europea. PayPal Europe tiene sede en Luxemburgo y opera conforme al RGPD y sus Normas Corporativas Vinculantes.</p>
<h2>Tus derechos</h2><p class="ref">Art. 15 a 22 RGPD</p>
<p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad, y retirar tu consentimiento en cualquier momento escribiendo a <a href="mailto:hola@casaxtruth.eu">hola@casaxtruth.eu</a> con el asunto «Protección de datos». Respondo en un mes como máximo. También puedes reclamar ante la Agencia Española de Protección de Datos: <a href="https://www.aepd.es">www.aepd.es</a>, C/ Jorge Juan 6, 28001 Madrid.</p>
<h2>Otros puntos</h2>
<p><strong>Menores.</strong> La web no se dirige a menores de 14 años y no trato sus datos a sabiendas.</p>
<p><strong>Seguridad.</strong> Conexión cifrada (HTTPS), cabeceras de seguridad (CSP) y acceso a la base de datos restringido al titular.</p>
<p><strong>Cambios.</strong> Si cambio algo importante, lo indicaré aquí con la fecha de actualización.</p>
<p>Condiciones de uso: <a href="${LEGAL_PATHS.legal.es}">aviso legal</a>.</p>`;
  }
  if (lang === "de") {
    return `
<p>Welche personenbezogenen Daten ich verarbeite, zu welchem Zweck, wie lange und welche Rechte Sie haben. Entspricht der DSGVO (EU) 2016/679 und dem spanischen Gesetz 3/2018 (LOPDGDD). Maßgeblich ist die spanische Fassung; dies ist eine Übersetzung.</p>
<h2>Kurzfassung</h2>
<p>Diese Website verwendet keine Cookies und keine Werbung. Schriftarten werden lokal vom eigenen Server geladen (keine Anfragen an Google Fonts). Für eine Adressabfrage sind keine personenbezogenen Daten erforderlich. Ich verarbeite Ihre E-Mail-Adresse nur, wenn Sie Neuigkeiten abonnieren, einen Bericht per E-Mail anfordern, mir schreiben oder eine Fehlerbenachrichtigung wünschen.</p>
<h2>Verantwortlicher</h2><p class="ref">Art. 13 Abs. 1 lit. a DSGVO</p>
${holderTable("de")}
<p>Ein Datenschutzbeauftragter ist gesetzlich nicht erforderlich. Bei Fragen zum Datenschutz schreiben Sie bitte an die genannte E-Mail-Adresse.</p>
<h2>Welche Daten verarbeitet werden und warum</h2><p class="ref">Art. 13 Abs. 1 lit. c und Art. 14 DSGVO</p>
<div class="wide"><table class="data">
<tr><th>Anlass</th><th>Daten</th><th>Zweck</th><th>Rechtsgrundlage</th></tr>
<tr><td>Website-Besuch</td><td>IP-Adresse, Browser, aufgerufene Seite, Referrer</td><td>Auslieferung, Schutz vor Missbrauch und anonyme Besucherzählung</td><td>Berechtigtes Interesse an sicherem Betrieb (Art. 6 Abs. 1 lit. f)</td></tr>
<tr><td>Adressabfrage oder KI-Schnittstelle</td><td>Eingegebene Adresse oder Katasterreferenz</td><td>Abruf der öffentlichen Gebäudedaten bei amtlichen Stellen</td><td>Berechtigtes Interesse an der Bereitstellung (Art. 6 Abs. 1 lit. f)</td></tr>
<tr><td>Öffnen der Übersichtskarte (/de/karte)</td><td>Ungefährer Standort aus IP über Cloudflare</td><td>Kartenstart nahe Ihrem Standort (wird nicht gespeichert)</td><td>Berechtigtes Interesse an Nutzerfreundlichkeit (Art. 6 Abs. 1 lit. f)</td></tr>
<tr><td>Klick auf Standortsuche (GPS)</td><td>Aktuelle Koordinaten</td><td>Suche naher amtlicher Adressen (werden nicht gespeichert)</td><td>Einwilligung über Browserfreigabe (Art. 6 Abs. 1 lit. a)</td></tr>
<tr><td>Fehlgeschlagene Suche</td><td>Suchtext, Sprache, ungefähre Region</td><td>Erkennen und Beheben von Suchfehlern</td><td>Berechtigtes Interesse an Fehlerbehebung (Art. 6 Abs. 1 lit. f)</td></tr>
<tr><td>Newsletter-Anmeldung</td><td>E-Mail, optionaler Name, Sprache, Einwilligungstext</td><td>Informationen über Neuigkeiten und Verbesserungen von Casa × Truth</td><td>Einwilligung (Art. 6 Abs. 1 lit. a), jederzeit widerrufbar</td></tr>
<tr><td>Bericht per E-Mail anfordern</td><td>E-Mail und abgefragte Adresse</td><td>Einmaliger Versand der Zusammenfassung und des PDF</td><td>Vertragserfüllung auf Anfrage (Art. 6 Abs. 1 lit. b)</td></tr>
<tr><td>Zusätzliche Kontakt-Checkbox</td><td>E-Mail, Sprache, Gemeinde, Datum, Einwilligungstext</td><td>Rückfragen zu Feedback und Projektneuigkeiten</td><td>Einwilligung (Art. 6 Abs. 1 lit. a), jederzeit widerrufbar</td></tr>
<tr><td>Unterstützer-Formular</td><td>Name (wenn Veröffentlichung gewählt), optionale E-Mail, Nachricht</td><td>Dank und optionale Nennung auf der Unterstützerliste</td><td>Bearbeitung (Art. 6 Abs. 1 lit. b) und Einwilligung zur Veröffentlichung (Art. 6 Abs. 1 lit. a)</td></tr>
<tr><td>Eigentümerversammlungs-Link</td><td>Gebäudedaten sowie optional Name und E-Mail</td><td>Erstellung des teilbaren Links</td><td>Erbringung des Dienstes (Art. 6 Abs. 1 lit. b)</td></tr>
<tr><td>Kontaktformular</td><td>E-Mail, optionaler Name, Nachricht</td><td>Beantwortung Ihrer Anfrage</td><td>Berechtigtes Interesse (Art. 6 Abs. 1 lit. f)</td></tr>
<tr><td>Fehlermeldung</td><td>Beschreibung, Seite, Browser, Bildschirmgröße, optionaler Screenshot und E-Mail nur bei Benachrichtigungswunsch</td><td>Fehlerbehebung und einmalige Rückmeldung</td><td>Berechtigtes Interesse (Art. 6 Abs. 1 lit. f) bzw. Einwilligung (Art. 6 Abs. 1 lit. a)</td></tr>
</table></div>
<p><strong>Statistik ohne Profilbildung.</strong> Ihre IP wird nicht dauerhaft gespeichert; Zählungen nutzen einen täglich wechselnden Hash sowie Cloudflare Web Analytics ohne Cookies. Hinweise während einer Sitzung bleiben nur im Arbeitsspeicher des Tabs (kein nicht-notwendiges <code>localStorage</code>).</p>
<h2>Speicherdauer</h2><p class="ref">Art. 13 Abs. 2 lit. a DSGVO</p>
<p>Abgelaufene Fristen werden täglich automatisch gelöscht: ältere Kontodaten nach spätestens 12 Monaten, Versammlungslinks und Fehlermeldungen nach 12 Monaten (Benachrichtigungs-E-Mails sofort nach Versand), fehlgeschlagene Suchanfragen nach 30 Tagen, Kontakte mit Einwilligung bis zum Widerruf (danach nur Sperrvermerk), Kontaktanfragen spätestens 12 Monate nach der letzten Nachricht.</p>
<h2>Empfänger und Drittstaaten</h2><p class="ref">Art. 13 Abs. 1 lit. e und f DSGVO</p>
<p>Auftragsverarbeiter: Cloudflare, Inc. (Hosting, Datenbank, Turnstile-Spamschutz, Analyse ohne Cookies; EU-US DPF und Standardvertragsklauseln), Google (E-Mail-Postfach; EU-US DPF), Resend / Plus Five Five, Inc. (E-Mail-Versand in den USA auf Basis von Standardvertragsklauseln) sowie PayPal (Europe) S.à r.l. et Cie, S.C.A. (Luxemburg) bei freiwilligen Beiträgen. Zur Kartendarstellung und Adresssuche ruft Ihr Browser Kacheln und Layer direkt von OpenFreeMap (OpenStreetMap), MITECO, IGN und CartoCiudad ab.</p>
<h2>Ihre Rechte</h2><p class="ref">Art. 15 bis 22 DSGVO</p>
<p>Sie haben jederzeit das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch sowie auf Widerruf erteilter Einwilligungen per E-Mail an <a href="mailto:hola@casaxtruth.eu">hola@casaxtruth.eu</a>. Zudem besteht ein Beschwerderecht bei der spanischen Datenschutzbehörde (<a href="https://www.aepd.es">www.aepd.es</a>) oder Ihrer zuständigen Aufsichtsbehörde.</p>
<p>Nutzungsbedingungen: <a href="${LEGAL_PATHS.legal.de}">Impressum</a>.</p>`;
  }
  if (lang === "fi") {
    return `
<p>Mitä henkilötietoja käsittelen, miksi, kuinka kauan ja mitkä ovat oikeutesi. Noudattaa EU:n yleistä tietosuoja-asetusta (GDPR 2016/679) ja Espanjan tietosuojalakia (LOPDGDD 3/2018). Espanjankielinen versio on sitova; tämä on käännös.</p>
<h2>Lyhyesti</h2>
<p>Sivusto ei käytä evästeitä eikä mainontaa. Kirjasimet ladataan omalta palvelimeltamme (ei yhteyksiä Google Fontsiin). Osoitteen tarkistaminen ei edellytä henkilötietojen antamista. Käsittelen sähköpostiosoitettasi vain, jos tilaat uutiset, pyydät raportin sähköpostitse, otat yhteyttä tai pyydät ilmoituksen korjatusta virheestä.</p>
<h2>Rekisterinpitäjä</h2><p class="ref">GDPR 13 artiklan 1 kohta a</p>
${holderTable("fi")}
<p>Tietosuojavastaavaa ei tarvita lain mukaan. Tietosuojaan liittyvissä asioissa voit kirjoittaa yllä olevaan osoitteeseen.</p>
<h2>Käsiteltävät tiedot ja tarkoitukset</h2><p class="ref">GDPR 13 artiklan 1 kohta c ja 14 artikla</p>
<div class="wide"><table class="data">
<tr><th>Tilanne</th><th>Tiedot</th><th>Tarkoitus</th><th>Oikeusperuste</th></tr>
<tr><td>Sivustolla vierailu</td><td>IP-osoite, selain, avattu sivu, viittaaja</td><td>Sivun tarjoaminen, suojaus ja kävijälaskenta ilman tunnistamista</td><td>Oikeutettu etu toimivaan ja turvalliseen palveluun (6.1.f)</td></tr>
<tr><td>Osoitehaku tai tekoälyliitäntä</td><td>Syötetty osoite tai kiinteistötunnus</td><td>Julkisten rakennustietojen nouto viranomaisilta</td><td>Oikeutettu etu pyydetyn palvelun tarjoamiseen (6.1.f)</td></tr>
<tr><td>Yleiskartan avaaminen (/fi/kartta)</td><td>Cloudflaren IP-pohjainen arvioitu sijainti</td><td>Kartan keskittäminen lähellesi (ei tallenneta)</td><td>Oikeutettu etu (6.1.f)</td></tr>
<tr><td>Lähelläni-sijaintihaku (GPS)</td><td>Laitteen koordinaatit hakuhetkellä</td><td>Lähiosoitteiden haku Catastrosta ja CartoCiudadista (ei tallenneta)</td><td>Suostumus selaimen sijaintiluvalla (6.1.a)</td></tr>
<tr><td>Epäonnistunut haku</td><td>Hakuteksti, kieli, arvioitu alue</td><td>Hakuvirheiden havaitseminen ja korjaaminen</td><td>Oikeutettu etu palvelun parantamiseen (6.1.f)</td></tr>
<tr><td>Uutisten tilaus</td><td>Sähköposti, valinnainen nimi, kieli, hyväksytty teksti</td><td>Uutisten ja parannusten lähettäminen Casa × Truthista</td><td>Suostumus (6.1.a), peruttavissa milloin tahansa</td></tr>
<tr><td>Raportti sähköpostiin</td><td>Sähköposti ja haettu osoite</td><td>Yksittäisen yhteenvedon ja PDF:n lähettäminen</td><td>Pyydetyn palvelun toteutus (6.1.b)</td></tr>
<tr><td>Valinnainen yhteydenottolupa</td><td>Sähköposti, kieli, kunta, päivämäärä, suostumusteksti</td><td>Palautteen pyytäminen ja uutiset</td><td>Suostumus (6.1.a), peruttavissa joka viestissä</td></tr>
<tr><td>Tukilomake</td><td>Nimi (jos julkaisu valitaan), valinnainen sähköposti, viesti</td><td>Kiitos ja nimen julkaisu tukijalistalla vain erillisellä suostumuksella</td><td>Käsittely (6.1.b) ja julkaisusuostumus (6.1.a)</td></tr>
<tr><td>Taloyhtiökokouslinkki</td><td>Rakennustiedot sekä valinnaisesti nimi ja sähköposti</td><td>Jaettavan linkin luominen</td><td>Pyydetyn palvelun toteutus (6.1.b)</td></tr>
<tr><td>Yhteydenottolomake</td><td>Sähköposti, valinnainen nimi, viesti</td><td>Viestiisi vastaaminen</td><td>Oikeutettu etu (6.1.f)</td></tr>
<tr><td>Virheilmoitus</td><td>Kuvaus, sivu, selain, ruutukoko, valinnainen kuvakaappaus ja sähköposti vain ilmoitusta varten</td><td>Virheen korjaaminen ja kertaluonteinen ilmoitus</td><td>Oikeutettu etu (6.1.f) ja suostumus ilmoitukseen (6.1.a)</td></tr>
</table></div>
<p><strong>Tilastot ilman tunnistamista.</strong> IP-osoitetta ei tallenneta tietokantaan; laskennassa käytetään päivittäin vaihtuvaa tiivistettä ja evästeetöntä Cloudflare Web Analyticsia. Istunnon aikaiset kehotteet toimivat vain välilehden muistissa.</p>
<h2>Säilytysajat</h2><p class="ref">GDPR 13 artiklan 2 kohta a</p>
<p>Vanhentuneet tiedot poistetaan päivittäin automaattisesti: vanhat tilit enintään 12 kuukauden kuluttua kokeilun päättymisestä, kokouslinkit ja virheilmoitukset 12 kuukauden kuluttua (ilmoitussähköposti poistetaan heti viestin lähetyksen jälkeen), epäonnistuneet haut 30 päivän kuluttua, uutistilaukset peruutukseen asti ja yhteydenottoviestit enintään 12 kuukautta viimeisestä viestistä.</p>
<h2>Vastaanottajat ja siirrot EU:n ulkopuolelle</h2><p class="ref">GDPR 13 artiklan 1 kohta e ja f</p>
<p>Palveluntarjoajat: Cloudflare, Inc. (palvelin, tietokanta, Turnstile-suojaus, evästeetön analytiikka; EU-US DPF ja mallisopimuslausekkeet), Google (sähköpostilaatikko; EU-US DPF), Resend / Plus Five Five, Inc. (sähköpostien lähetys Yhdysvalloissa mallisopimuslausekkein) sekä PayPal (Europe) S.à r.l. et Cie, S.C.A. (Luxemburg) vapaaehtoisten tukimaksujen yhteydessä. Karttojen ja osoitehaun yhteydessä selaimesi lataa karttatasoja suoraan palveluista OpenFreeMap (OpenStreetMap), MITECO, IGN ja CartoCiudad.</p>
<h2>Oikeutesi</h2><p class="ref">GDPR 15-22 artiklat</p>
<p>Voit milloin tahansa pyytää pääsyä tietoihisi, niiden oikaisua, poistoa, käsittelyn rajoittamista tai siirtoa sekä peruuttaa suostumuksesi kirjoittamalla osoitteeseen <a href="mailto:hola@casaxtruth.eu">hola@casaxtruth.eu</a>. Voit myös tehdä valituksen Espanjan tietosuojaviranomaiselle (<a href="https://www.aepd.es">www.aepd.es</a>) tai oman maasi valvontaviranomaiselle.</p>
<p>Käyttöehdot: <a href="${LEGAL_PATHS.legal.fi}">oikeudellinen huomautus</a>.</p>`;
  }
  return `
<p>What personal data I handle, why, for how long and what you can do about it. Complies with the EU General Data Protection Regulation (GDPR) and Spanish Organic Law 3/2018. The Spanish version is the binding one; this is a translation.</p>
<h2>In short</h2>
<p>The site uses no cookies and no advertising. Fonts are self-hosted on our server (no requests to Google Fonts). You can look up an address without giving any personal data. I only handle your email if you subscribe to updates, ask us to email you a report, write to me or ask to be notified when a bug is fixed. I never sell data or show who owns a property.</p>
<h2>Data controller</h2><p class="ref">Art. 13.1.a GDPR</p>
${holderTable("en")}
<p>I have no data protection officer because the law does not require one. For any privacy question, write to that address.</p>
<h2>What data I handle and why</h2><p class="ref">Art. 13.1.c and 14 GDPR</p>
<div class="wide"><table class="data">
<tr><th>When</th><th>What data</th><th>Why</th><th>Legal basis</th></tr>
<tr><td>You visit the site</td><td>IP address, browser, page visited and referring site</td><td>Serve the page, protect it from attacks and abuse, and count visits without identifying you</td><td>Legitimate interest in a working, secure site (art. 6.1.f)</td></tr>
<tr><td>You look up an address or use the AI connector</td><td>The address or cadastral reference you type</td><td>Request that building's public data from official sources and show it to you</td><td>Legitimate interest in providing the service you ask for (art. 6.1.f)</td></tr>
<tr><td>You open the general map (/en/map)</td><td>Approximate city and coordinates from your IP via Cloudflare</td><td>Centre the map near you without storing your location</td><td>Legitimate interest in map usability (art. 6.1.f)</td></tr>
<tr><td>You press "Near me" (device location)</td><td>GPS coordinates at that moment</td><td>Find nearby official addresses in Cadastre and CartoCiudad (not stored)</td><td>Your consent via browser location prompt (art. 6.1.a)</td></tr>
<tr><td>A search fails</td><td>The query text, language and approximate region</td><td>Spot and fix address parser gaps</td><td>Legitimate interest in improving search (art. 6.1.f)</td></tr>
<tr><td>You subscribe to updates</td><td>Email, optional name, language and accepted consent text</td><td>Send news and improvements about Casa × Truth until you unsubscribe</td><td>Your consent (art. 6.1.a)</td></tr>
<tr><td>You ask us to email you a report</td><td>Email and the address you looked up</td><td>Send you that single email with the summary and the link to the report</td><td>Performance of the service you request (art. 6.1.b)</td></tr>
<tr><td>You also tick the contact box</td><td>Email, language, municipality of the report, date and accepted text</td><td>Ask for feedback, share updates and improve the service</td><td>Your consent (art. 6.1.a), revocable in any email</td></tr>
<tr><td>You submit the support form</td><td>Name (if you opt in to appear), optional email and message</td><td>Thank you, read suggestions and, if ticked, list your name publicly</td><td>Handling your message (art. 6.1.b) and consent to publish name (art. 6.1.a)</td></tr>
<tr><td>You create a residents' meeting link</td><td>Building details and, only if filled in (optional), name and email</td><td>Generate the shared link for neighbours</td><td>Performance of the service you request (art. 6.1.b)</td></tr>
<tr><td>You write to us with the contact form</td><td>Email, name if you give it and your message</td><td>Reply to you</td><td>Legitimate interest in answering enquiries (art. 6.1.f)</td></tr>
<tr><td>You report a problem</td><td>Description, page and search, browser, screen size, optional screenshot and email only if you ask to be told</td><td>Fix the problem and, if asked, tell you once resolved</td><td>Legitimate interest in a working site (art. 6.1.f) and consent for the notice (art. 6.1.a)</td></tr>
<tr><td>I write to you (press, blogs, professionals)</td><td>Name, outlet or company and professional contact details from public sources</td><td>Propose a collaboration or share open data</td><td>Legitimate interest (art. 6.1.f GDPR and art. 19 LOPDGDD)</td></tr>
</table></div>
<p><strong>Statistics without identifying you.</strong> I do not store your IP in the database. To count visitors I store a daily rotating code derived from the IP and browser that cannot follow you from day to day. I also use Cloudflare Web Analytics without cookies.</p>
<p><strong>What your browser stores.</strong> No cookies are used, and in-session prompts do not write to local storage (they stay only in tab memory). Local storage is only used if you sign in when account access is enabled or save homes in the comparator when enabled; you can clear it from your browser.</p>
<p><strong>What I do not do.</strong> No automated decisions or profiling. No owner names or cadastral values for any property.</p>
<p><strong>Do you have to give me data?</strong> No. You can look up any address without giving any.</p>
<h2>How long I keep it</h2><p class="ref">Art. 13.2.a GDPR</p>
<p>Expired data is deleted automatically every day by our scheduled job: legacy registered accounts at most 12 months after trial end; meeting links and bug reports after 12 months (notification emails are deleted immediately once sent); failed search logs after 30 days; newsletter/contact opt-ins until you unsubscribe (only the opt-out record stays); supporter list names until you ask for removal; contact messages up to 12 months after the last reply.</p>
<h2>Who else sees your data</h2><p class="ref">Art. 13.1.e GDPR</p>
<p>I do not share your data with anyone except where the law requires it. Data processors used:</p>
<ul>
<li>Cloudflare, Inc.: hosting, database, attack protection, cookie-free analytics and Turnstile bot checks on all public forms.</li>
<li>Google: the mailbox where I receive email.</li>
<li>Resend (Plus Five Five, Inc.): sending report and update emails from casaxtruth.eu.</li>
<li>PayPal (PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxembourg): voluntary contributions are processed on PayPal's website under its terms.</li>
</ul>
<p>When rendering maps and address suggestions, your browser connects directly to OpenFreeMap (OpenStreetMap), MITECO, the National Geographic Institute (IGN) and CartoCiudad.</p>
<h2>Transfers outside the EU</h2><p class="ref">Art. 13.1.f and 44 to 49 GDPR</p>
<p>Cloudflare and Google (US) participate in the EU-US Data Privacy Framework (European Commission adequacy decision of 10 July 2023) and use Standard Contractual Clauses. Resend processes email sending in the US under European Commission Standard Contractual Clauses. PayPal Europe is established in Luxembourg under GDPR and Binding Corporate Rules.</p>
<h2>Your rights</h2><p class="ref">Art. 15 to 22 GDPR</p>
<p>You can ask at any time for access, rectification, erasure, objection, restriction and portability, and withdraw consent by writing to <a href="mailto:hola@casaxtruth.eu">hola@casaxtruth.eu</a> with the subject «Data protection». I reply within one month. You can also complain to the Spanish Data Protection Agency: <a href="https://www.aepd.es">www.aepd.es</a>, C/ Jorge Juan 6, 28001 Madrid.</p>
<h2>Other points</h2>
<p><strong>Children.</strong> The site is not aimed at children under 14 and I do not knowingly handle their data.</p>
<p><strong>Security.</strong> Encrypted connection (HTTPS), Content-Security-Policy headers and database access restricted to the owner.</p>
<p><strong>Changes.</strong> If I change anything important, I will say so here with the update date.</p>
<p>Terms of use: <a href="${LEGAL_PATHS.legal.en}">legal notice</a>.</p>`;
}

function renderLegalPage(doc: Doc, lang: Lang): Response {
  const h1 =
    doc === "legal"
      ? tx(lang, "Aviso legal", "Legal notice", "Impressum und Nutzungsbedingungen", "Oikeudellinen huomautus ja käyttöehdot")
      : tx(lang, "Política de privacidad", "Privacy policy", "Datenschutzerklärung", "Tietosuojaseloste");
  const title = `${h1} | Casa × Truth`;
  const desc =
    doc === "legal"
      ? tx(
          lang,
          "Quién está detrás de Casa × Truth, límites de los datos y condiciones de uso.",
          "Who is behind Casa × Truth, data limits and terms of use.",
          "Betreiber von Casa × Truth, Datengrenzen und Nutzungsbedingungen.",
          "Casa × Truthin ylläpitäjä, tietojen rajoitukset ja käyttöehdot."
        )
      : tx(
          lang,
          "Qué datos personales trata Casa × Truth, para qué, cuánto tiempo y cómo ejercer tus derechos.",
          "What personal data Casa × Truth handles, why, for how long and how to exercise your rights.",
          "Welche personenbezogenen Daten Casa × Truth verarbeitet, wofür, wie lange und welche Rechte Sie haben.",
          "Mitä henkilötietoja Casa × Truth käsittelee, miksi, kuinka kauan ja miten käytät oikeuksiasi."
        );
  const paths = LEGAL_PATHS[doc];
  const alts: Record<Lang, string> = { es: paths.es, en: paths.en, de: paths.de, fi: paths.fi };
  const { header, footer } = renderHeaderAndFooter(lang, alts, "none");
  const canonical = `${ORIGIN}${paths[lang]}`;
  const hreflang = hreflangLinks({
    es: `${ORIGIN}${paths.es}`,
    en: `${ORIGIN}${paths.en}`,
    de: `${ORIGIN}${paths.de}`,
    fi: `${ORIGIN}${paths.fi}`
  });
  const body = doc === "legal" ? legalBody(lang) : privacyBody(lang);
  const updated = tx(
    lang,
    `Última actualización: ${UPDATED_ES}`,
    `Last updated: ${UPDATED_EN}`,
    `Stand: ${UPDATED_DE}`,
    `Päivitetty viimeksi: ${UPDATED_FI}`
  );

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name: title, description: desc, url: canonical, inLanguage: lang },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Casa × Truth", item: `${ORIGIN}/${lang}/` },
          { "@type": "ListItem", position: 2, name: h1, item: canonical }
        ]
      }
    ]
  };

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(desc)}" />
  <link rel="canonical" href="${canonical}" />
  ${FAVICON_LINKS}
  ${hreflang}
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${ORIGIN}/img/og-portada.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <style>${SHARED_GUIDE_CSS}${CSS}${LANG_MENU_CSS}</style>
</head>
<body>
  <div class="wrap">
    ${header}
    <main class="legal">
      <div class="breadcrumb"><a href="/${lang}/">${tx(lang, "Inicio", "Home", "Start", "Etusivu")}</a><span>/</span><span>${escHtml(h1)}</span></div>
      <h1>${escHtml(h1)}</h1>
      <p class="updated">${updated}</p>
      ${body}
    </main>
    ${footer}
  </div>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

export function handleLegalRoute(pathname: string): Response | null {
  const trailing = pathname.length > 1 && pathname.endsWith("/");
  const p = trailing ? pathname.slice(0, -1) : pathname;
  for (const doc of ["legal", "privacy"] as Doc[]) {
    for (const lang of LANGS) {
      if (p === LEGAL_PATHS[doc][lang]) {
        if (trailing) return Response.redirect(`${ORIGIN}${p}`, 301);
        return renderLegalPage(doc, lang);
      }
    }
  }
  return null;
}
