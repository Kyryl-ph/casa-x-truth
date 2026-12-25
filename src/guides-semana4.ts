import type { GuideDef } from "./guides";

// Semana 4 de guías programadas (radar de demanda: docs/crecimiento/radar-demanda-2026-12.md,
// los dos "candidatos futuros": zona inundable + Registro, y medir radón en casa).
// Cada guía lleva `publishAt`: antes de esa fecha no existe en ningún sitio.

const SRC_RD_638 = "https://www.boe.es/buscar/doc.php?id=BOE-A-2016-12466";
const SRC_SNCZI = "https://sig.miteco.gob.es/snczi/";
const SRC_REGISTRADORES = "https://www.registradores.org/";
const SRC_BOE_RD_732 = "https://www.boe.es/buscar/act.php?id=BOE-A-2019-18528";
const SRC_CSN = "https://www.csn.es/radon";
const SRC_CSN_FAQ = "https://www.csn.es/preguntas-frecuentes-sobre-el-radon-en-viviendas";
const SRC_GUIA_RADON = "https://www.codigotecnico.org/pdf/GuiasyOtros/GuiaRadon/Guia_de_rehabilitacion_frente_al_radon.pdf";
const SRC_RESOL_2024 = "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-3510";
const SRC_ENAC = "https://www.enac.es/";
const SRC_OMS_RADON = "https://www.who.int/news-room/fact-sheets/detail/radon-and-health";

// ===========================================================================
// 1. Zona inundable y Registro de la Propiedad (23/12)
// ===========================================================================

const SVG_REGISTRO_ES = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Zona inundable y Registro: tres sitios donde mirar, y cada uno dice una cosa distinta</figcaption>
  <svg viewBox="0 0 720 250" class="guide-svg" role="img" aria-label="Esquema de tres fuentes: la nota simple del Registro solo avisa si hay una anotación de zona inundable, el visor oficial SNCZI muestra los mapas de inundabilidad y el buscador de Casa x Truth cruza la dirección con esos mapas">
    <rect x="0" y="0" width="720" height="250" fill="#FFFFFF" />

    <rect x="20" y="24" width="210" height="170" fill="#F8FAFC" stroke="#0F766E" stroke-width="2" />
    <rect x="20" y="24" width="210" height="34" fill="#0F766E" />
    <text x="125" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">1. Nota simple</text>
    <text x="125" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Registro de la Propiedad</text>
    <text x="125" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Avisa solo si alguien</text>
    <text x="125" y="126" text-anchor="middle" font-size="11.5" fill="#334155">inscribió la anotación</text>
    <text x="125" y="144" text-anchor="middle" font-size="11.5" fill="#334155">de zona inundable</text>
    <text x="125" y="176" text-anchor="middle" font-size="11" fill="#475569">Sin aviso no es "sin riesgo"</text>

    <path d="M236 109 L254 109 M248 103 L254 109 L248 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="258" y="24" width="210" height="170" fill="#F8FAFC" stroke="#1446A0" stroke-width="2" />
    <rect x="258" y="24" width="210" height="34" fill="#1446A0" />
    <text x="363" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">2. Visor SNCZI</text>
    <text x="363" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Ministerio (MITECO)</text>
    <text x="363" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Mapas oficiales de</text>
    <text x="363" y="126" text-anchor="middle" font-size="11.5" fill="#334155">inundabilidad: 10, 100 y</text>
    <text x="363" y="144" text-anchor="middle" font-size="11.5" fill="#334155">500 años y flujo preferente</text>
    <text x="363" y="176" text-anchor="middle" font-size="11" fill="#475569">La fuente de los mapas</text>

    <path d="M474 109 L492 109 M486 103 L492 109 L486 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="496" y="24" width="204" height="170" fill="#F8FAFC" stroke="#334155" stroke-width="2" />
    <rect x="496" y="24" width="204" height="34" fill="#334155" />
    <text x="598" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">3. Buscador de la web</text>
    <text x="598" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Tu dirección, directa</text>
    <text x="598" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Cruza la parcela con</text>
    <text x="598" y="126" text-anchor="middle" font-size="11.5" fill="#334155">las capas oficiales y</text>
    <text x="598" y="144" text-anchor="middle" font-size="11.5" fill="#334155">te dice cuál toca</text>
    <text x="598" y="176" text-anchor="middle" font-size="11" fill="#475569">Rápido y sin visor</text>

    <rect x="110" y="210" width="500" height="28" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="229" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">El mapa oficial manda. La nota simple solo confirma lo que se haya inscrito.</text>
  </svg>
</figure>`;

const SVG_REGISTRO_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Flood zones and the Land Registry: three places to look, each says something different</figcaption>
  <svg viewBox="0 0 720 250" class="guide-svg" role="img" aria-label="Diagram of three sources: the Land Registry nota simple only warns if a flood-zone annotation was registered, the official SNCZI viewer shows the flood maps and the Casa x Truth search crosses the address with those maps">
    <rect x="0" y="0" width="720" height="250" fill="#FFFFFF" />

    <rect x="20" y="24" width="210" height="170" fill="#F8FAFC" stroke="#0F766E" stroke-width="2" />
    <rect x="20" y="24" width="210" height="34" fill="#0F766E" />
    <text x="125" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">1. Nota simple</text>
    <text x="125" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Land Registry</text>
    <text x="125" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Warns only if someone</text>
    <text x="125" y="126" text-anchor="middle" font-size="11.5" fill="#334155">registered a flood-zone</text>
    <text x="125" y="144" text-anchor="middle" font-size="11.5" fill="#334155">annotation</text>
    <text x="125" y="176" text-anchor="middle" font-size="11" fill="#475569">No warning is not "no risk"</text>

    <path d="M236 109 L254 109 M248 103 L254 109 L248 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="258" y="24" width="210" height="170" fill="#F8FAFC" stroke="#1446A0" stroke-width="2" />
    <rect x="258" y="24" width="210" height="34" fill="#1446A0" />
    <text x="363" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">2. SNCZI viewer</text>
    <text x="363" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Ministry (MITECO)</text>
    <text x="363" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Official flood maps:</text>
    <text x="363" y="126" text-anchor="middle" font-size="11.5" fill="#334155">10, 100 and 500 years</text>
    <text x="363" y="144" text-anchor="middle" font-size="11.5" fill="#334155">and preferential flow</text>
    <text x="363" y="176" text-anchor="middle" font-size="11" fill="#475569">The source of the maps</text>

    <path d="M474 109 L492 109 M486 103 L492 109 L486 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="496" y="24" width="204" height="170" fill="#F8FAFC" stroke="#334155" stroke-width="2" />
    <rect x="496" y="24" width="204" height="34" fill="#334155" />
    <text x="598" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">3. Site search</text>
    <text x="598" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Your address, directly</text>
    <text x="598" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Crosses the plot with</text>
    <text x="598" y="126" text-anchor="middle" font-size="11.5" fill="#334155">the official layers and</text>
    <text x="598" y="144" text-anchor="middle" font-size="11.5" fill="#334155">tells you which applies</text>
    <text x="598" y="176" text-anchor="middle" font-size="11" fill="#475569">Quick, no viewer needed</text>

    <rect x="110" y="210" width="500" height="28" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="229" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">The official map decides. The nota simple only confirms what was registered.</text>
  </svg>
</figure>`;

// ===========================================================================
// 2. Medir radón en casa (26/12)
// ===========================================================================

const SVG_MEDIR_RADON_ES = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Radón en casa: medir, comparar y, si sale alto, actuar y volver a medir</figcaption>
  <svg viewBox="0 0 720 250" class="guide-svg" role="img" aria-label="Cuatro pasos: pedir detectores a un laboratorio acreditado, colocar al menos dos durante tres meses fuera del verano, comparar el promedio con 300 becquerelios por metro cúbico, y si sale alto ventilar o hacer obra con un técnico y volver a medir">
    <rect x="0" y="0" width="720" height="250" fill="#FFFFFF" />

    <rect x="14" y="24" width="160" height="170" fill="#F8FAFC" stroke="#1446A0" stroke-width="2" />
    <rect x="14" y="24" width="160" height="34" fill="#1446A0" />
    <text x="94" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">1. Pedir</text>
    <text x="94" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Laboratorio acreditado</text>
    <text x="94" y="108" text-anchor="middle" font-size="11.5" fill="#334155">ISO 17025 para radón</text>
    <text x="94" y="126" text-anchor="middle" font-size="11.5" fill="#334155">(buscador de ENAC)</text>
    <text x="94" y="176" text-anchor="middle" font-size="11" fill="#475569">Te envía los detectores</text>

    <path d="M178 109 L190 109 M184 103 L190 109 L184 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="192" y="24" width="160" height="170" fill="#F8FAFC" stroke="#0F766E" stroke-width="2" />
    <rect x="192" y="24" width="160" height="34" fill="#0F766E" />
    <text x="272" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">2. Colocar</text>
    <text x="272" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Al menos dos detectores</text>
    <text x="272" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Salón y dormitorio,</text>
    <text x="272" y="126" text-anchor="middle" font-size="11.5" fill="#334155">tres meses seguidos</text>
    <text x="272" y="144" text-anchor="middle" font-size="11.5" fill="#334155">y no en verano</text>
    <text x="272" y="176" text-anchor="middle" font-size="11" fill="#475569">Vida normal en casa</text>

    <path d="M356 109 L368 109 M362 103 L368 109 L362 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="370" y="24" width="160" height="170" fill="#F8FAFC" stroke="#3730A3" stroke-width="2" />
    <rect x="370" y="24" width="160" height="34" fill="#3730A3" />
    <text x="450" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">3. Comparar</text>
    <text x="450" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">300 Bq/m³</text>
    <text x="450" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Nivel de referencia,</text>
    <text x="450" y="126" text-anchor="middle" font-size="11.5" fill="#334155">promedio anual</text>
    <text x="450" y="144" text-anchor="middle" font-size="11.5" fill="#334155">en locales habitables</text>
    <text x="450" y="176" text-anchor="middle" font-size="11" fill="#475569">No es un límite legal</text>

    <path d="M534 109 L546 109 M540 103 L546 109 L540 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="548" y="24" width="158" height="170" fill="#F8FAFC" stroke="#334155" stroke-width="2" />
    <rect x="548" y="24" width="158" height="34" fill="#334155" />
    <text x="627" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">4. Si sale alto</text>
    <text x="627" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Actuar y repetir</text>
    <text x="627" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Ventilar o hacer obra</text>
    <text x="627" y="126" text-anchor="middle" font-size="11.5" fill="#334155">con un técnico, y</text>
    <text x="627" y="144" text-anchor="middle" font-size="11.5" fill="#334155">medir otra vez</text>
    <text x="627" y="176" text-anchor="middle" font-size="11" fill="#475569">Mismas condiciones</text>

    <rect x="110" y="210" width="500" height="28" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="229" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Una medición de pocos días solo orienta. El dato fiable es el promedio de meses.</text>
  </svg>
</figure>`;

export const GUIDES_SEMANA4: GuideDef[] = [
  // ===================== 1. ZONA INUNDABLE Y REGISTRO (23/12) =====================
  {
    slug: "/es/guias/zona-inundable-registro-propiedad-nota-simple",
    lang: "es",
    pairSlug: "/en/guides/flood-zone-land-registry-spain",
    title: "Zona inundable y Registro de la Propiedad: qué dice (y qué no) la nota simple",
    seoTitle: "Zona inundable y nota simple del Registro | Casa × Truth",
    description:
      "Qué dice la nota simple sobre zonas inundables, qué exige el RD 638/2016 inscribir en el Registro y cómo comprobarlo en el visor SNCZI.",
    category: "Agua e inundación",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-23",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Escribe la dirección de la vivienda para ver su zona de inundación",
    directAnswer:
      "La nota simple no es un mapa de inundación. Solo avisa de una zona inundable si alguien inscribió esa anotación en el Registro de la Propiedad. Desde el 30 de diciembre de 2016, el Real Decreto 638/2016 exige esa anotación a quien promueve obras nuevas en zona de flujo preferente (suelo urbano) o en zona inundable. Una casa anterior, o una nota simple sin aviso, no prueba que no se inunde. Compruébalo en el visor oficial del Ministerio o con el buscador de esta web.",
    heroImage: {
      webp: "/img/guias/inundacion-garaje.webp",
      jpg: "/img/guias/inundacion-garaje.jpg",
      alt: "Sección de edificio con rampa de garaje y sótano inundados frente a plantas altas secas",
      caption: "La nota simple no es un mapa: comprueba siempre la altura real de garaje y planta baja."
    },
    diagramHtml: SVG_REGISTRO_ES,
    sectionsHtml: `
      <h2>Qué dice la nota simple, y qué no dice</h2>
      <p>La nota simple es el resumen que da el <a href="${SRC_REGISTRADORES}" target="_blank" rel="noopener noreferrer">Registro de la Propiedad</a> sobre una finca: cómo está descrita, quién figura como propietario y qué cargas tiene, como una hipoteca o un embargo. Tienes la comparación con el Catastro en la <a href="/es/guias/catastro-y-nota-simple-que-comprobar-piso">guía de Catastro y nota simple</a>.</p>
      <p>El Registro no hace mapas de riesgo. Si una finca está en zona inundable, la nota simple solo lo recoge cuando consta una anotación en el Registro sobre ello. Si no consta, la nota simple callará, y eso no significa que el piso no se inunde. Quien sí muestra el riesgo real es el mapa oficial, que está en otro sitio (más abajo).</p>

      <h2>Qué exige el Real Decreto 638/2016</h2>
      <p>El <a href="${SRC_RD_638}" target="_blank" rel="noopener noreferrer">Real Decreto 638/2016, de 9 de diciembre</a>, modificó el Reglamento del Dominio Público Hidráulico. Se publicó en el BOE el 29 de diciembre de 2016 y entró en vigor al día siguiente. Esto es lo que dice, en lenguaje llano:</p>
      <ul>
        <li><strong>Zona inundable</strong> (artículo 14.1 del Reglamento): terrenos que pueden inundarse con una riada muy rara, de las que tienen un 0,2 % de probabilidad cada año (lo que los técnicos llaman "periodo de retorno de 500 años").</li>
        <li><strong>Zona inundable, nuevas obras</strong> (artículo 14 bis, apartados 3 y 4): quien promueve una obra nueva debe firmar una declaración responsable (un documento en el que asume el riesgo), en la que dice que conoce y asume el riesgo y las medidas de protección civil. Además, antes de empezar, debe tener el certificado del Registro de la Propiedad que acredite que consta la anotación registral de que la construcción está en zona inundable.</li>
        <li><strong>Zona de flujo preferente en suelo urbano</strong> (el ya urbanizado; artículo 9 ter, apartado 2): la declaración responsable y, antes de iniciar las obras, el certificado del Registro con la anotación de que la construcción está en zona de flujo preferente. No afecta solo a obra nueva: también a ciertas reformas que amplían el edificio y a cambios de uso. Lo mismo exige el artículo 9 quáter en los municipios con al menos un tercio de su superficie en flujo preferente.</li>
        <li><strong>Zona de flujo preferente en suelo rural</strong> (el que no está urbanizado; artículo 9 bis, apartado 3): la declaración responsable, presentada ante la Administración hidráulica con al menos un mes de antelación si no va dentro de una autorización.</li>
      </ul>
      <p>La declaración responsable no se inscribe en el Registro: se presenta ante la Administración hidráulica (por ejemplo, la Confederación Hidrográfica) o va incluida en el expediente de autorización. Lo que va al Registro es la anotación.</p>

      <h2>Lo que no hemos encontrado en esa norma</h2>
      <p>Hemos leído el Reglamento en su versión vigente (los artículos que creó el real decreto de 2016 los retocó el Real Decreto 665/2023) y no hemos encontrado una obligación de que el vendedor de una vivienda ya construida avise de que está en zona inundable, ni una obligación general de anotar las viviendas anteriores a 2016, aunque al inscribir una casa antigua el registrador puede exigir la nota (ver abajo). Las comunidades autónomas pueden añadir normas propias, y esta guía no es asesoramiento legal. Si dudas, pregúntaselo al notario o a un abogado antes de firmar.</p>
      <p>En la práctica: una vivienda de obra nueva en zona inundable debería llevar la anotación. Una vivienda inscrita antes de 2016, probablemente no. Pero si se inscribió o se legalizó después (algo habitual en casas de campo con ampliaciones), puede llevarla. Por eso la nota simple no basta para esta pregunta.</p>
      <p>Una resolución de la Dirección General de Seguridad Jurídica de 18 de enero de 2024 (<a href="${SRC_RESOL_2024}" target="_blank" rel="noopener noreferrer">BOE de 23 de febrero de 2024</a>) confirma que el registrador exige la nota marginal de zona inundable también cuando se inscribe una obra nueva por antigüedad, es decir, una casa que ya existía y se registra ahora.</p>

      <h2>Cómo comprobarlo tú, en tres pasos</h2>
      <ol>
        <li><strong>Visor oficial.</strong> Abre el <a href="${SRC_SNCZI}" target="_blank" rel="noopener noreferrer">visor del Sistema Nacional de Cartografía de Zonas Inundables (SNCZI)</a>, del Ministerio para la Transición Ecológica, y activa las capas de inundabilidad. Busca tu calle y mira qué color toca tu parcela.</li>
        <li><strong>El buscador de esta web.</strong> Escribe la dirección arriba o en la ficha del municipio, como <a href="/es/zona-inundable/valencia">València</a> o <a href="/es/zona-inundable/paiporta">Paiporta</a>. Cruzamos la referencia catastral con las capas oficiales y te decimos cuál toca. La <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">guía de zonas inundables</a> explica qué significa cada capa.</li>
        <li><strong>Pide la nota simple y léela entera.</strong> Si hay anotación de zona inundable, ahí estará. Si no la hay, no descartes el riesgo: contrasta con el mapa.</li>
      </ol>
      <p>Si tu vivienda cae en flujo preferente, tienes la <a href="/es/guias/paso-rapido-del-agua-flujo-preferente">guía de paso rápido del agua</a>.</p>
    `,
    checklistTitle: "Antes de comprar, sobre inundación y Registro",
    checklistItems: [
      { title: "Mira el mapa oficial por tu cuenta", detail: "Visor SNCZI o buscador de la web con la dirección exacta. No dependas de que lo diga el anuncio o el vendedor." },
      { title: "Pide una nota simple reciente y léela entera", detail: "Busca cualquier anotación sobre zona inundable o flujo preferente. Si no sale nada, sigue comprobando: no prueba nada." },
      { title: "Pregunta el año de construcción", detail: "Si la obra es posterior a diciembre de 2016, pregunta si se pidió la anotación registral. Si es anterior, lo normal es que no la tenga, salvo que se inscribiera o legalizara después." },
      { title: "Pregunta por el historial de inundaciones", detail: "A vecinos, a la comunidad y al ayuntamiento. Pregunta si el garaje o el bajo se ha inundado alguna vez." },
      { title: "Consulta con un profesional antes de firmar", detail: "Un abogado o un notario te dice qué obligaciones tiene el vendedor en tu comunidad. Esta guía no sustituye ese consejo." }
    ],
    faqs: [
      { q: "¿La nota simple dice si la casa está en zona inundable?", a: "Solo si en el Registro consta una anotación sobre ello. No es un mapa. Si no hay anotación, no significa que no sea inundable: comprueba el mapa oficial." },
      { q: "¿Es obligatorio informar de que una vivienda está en zona inundable?", a: "El Real Decreto 638/2016 obliga a quien promueve obras nuevas en zona inundable o en flujo preferente en suelo urbano a tener la anotación registral antes de empezar. No hemos encontrado en ese texto una obligación general del vendedor de una vivienda existente. Tu comunidad puede tener normas propias: pregunta a un notario o abogado." },
      { q: "¿Qué es la nota marginal de zona inundable que se busca por internet?", a: "Es la misma cosa. En la práctica, el registrador deja constancia de que la finca es inundable con una nota marginal, un apunte al margen de la inscripción de la finca. Así lo recoge la resolución de la Dirección General de Seguridad Jurídica de 18 de enero de 2024 (BOE de 23 de febrero de 2024)." },
      { q: "¿Una vivienda anterior a 2016 puede estar en zona inundable?", a: "Sí. La norma de 2016 se pensó para obras nuevas, pero si una casa antigua se inscribe ahora en el Registro (lo que se llama obra nueva por antigüedad), el registrador puede exigir la nota de zona inundable: así lo confirmó la Dirección General de Seguridad Jurídica en una resolución de enero de 2024. Aun así, mira siempre el mapa oficial: la inundabilidad depende del terreno, no de que conste en un papel." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Mapa inundable València", kind: "flood" },
      { slug: "paiporta", label: "Mapa inundable Paiporta", kind: "flood" },
      { slug: "alzira", label: "Mapa inundable Alzira", kind: "flood" },
      { slug: "murcia", label: "Mapa inundable Murcia", kind: "flood" },
      { slug: "denia", label: "Mapa inundable Dénia", kind: "flood" },
      { slug: "orihuela", label: "Mapa inundable Orihuela", kind: "flood" }
    ],
    relatedSlugs: [
      "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable",
      "/es/guias/paso-rapido-del-agua-flujo-preferente",
      "/es/guias/catastro-y-nota-simple-que-comprobar-piso"
    ],
    publishAt: "2026-12-23"
  },
  {
    slug: "/en/guides/flood-zone-land-registry-spain",
    lang: "en",
    pairSlug: "/es/guias/zona-inundable-registro-propiedad-nota-simple",
    title: "Flood zones and the Land Registry in Spain: what a nota simple does (and does not) tell you",
    seoTitle: "Spain Flood Zone & Land Registry Nota Simple | Casa × Truth",
    description:
      "What a nota simple says about flood zones, what Royal Decree 638/2016 requires in Spain's Land Registry, and how to verify in the SNCZI map.",
    category: "Water & flooding",
    readTime: "5 min read",
    updatedIso: "2026-12-23",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter the address of the property to see its flood zone",
    directAnswer:
      "Check the Ministry's official flood viewer or use the search on this site: a nota simple is not a flood map. It only warns about a flood zone if a note about it was registered in the Land Registry. Since 30 December 2016, Royal Decree 638/2016 requires that note from whoever builds new works in a fast-flow flood zone on built-up land (what the law calls preferential flow zone) or in a flood zone. An older home, or a nota simple with no warning, does not prove the home cannot flood.",
    heroImage: {
      webp: "/img/guias/inundacion-garaje.webp",
      jpg: "/img/guias/inundacion-garaje.jpg",
      alt: "Cross-section of a Spanish apartment block showing water entering the underground garage ramp while upper floors stay dry",
      caption: "A nota simple is not a flood map: always check the official hazard layer by street."
    },
    diagramHtml: SVG_REGISTRO_EN,
    sectionsHtml: `
      <h2>What a nota simple says, and what it does not</h2>
      <p>A nota simple is the summary the <a href="${SRC_REGISTRADORES}" target="_blank" rel="noopener noreferrer">Land Registry</a> (Registro de la Propiedad) gives for a property: how it is described, who is registered as owner and what charges it carries, such as a mortgage or an embargo (a court order over the property). The <a href="/en/guides/cadastre-and-nota-simple-spain-property">Cadastre and nota simple guide</a> compares it with the Cadastre.</p>
      <p>The Registry does not make risk maps. If a property is in a flood zone, the nota simple only shows it when a note about it is registered. If none is registered, the nota simple says nothing, and that does not mean the home cannot flood. The real risk is shown on the official flood map, which is somewhere else (see below).</p>

      <h2>What Royal Decree 638/2016 requires</h2>
      <p><a href="${SRC_RD_638}" target="_blank" rel="noopener noreferrer">Royal Decree 638/2016 of 9 December</a> (in Spanish) amended the Public Hydraulic Domain Regulation. It was published in the BOE on 29 December 2016 and came into force the next day. In plain words:</p>
      <ul>
        <li><strong>Flood zone</strong> (article 14.1 of the Regulation): land that can flood in a rare flood, one with a 0.2% chance in any year (what engineers call a "500-year flood").</li>
        <li><strong>Flood zone, new works</strong> (article 14 bis, paragraphs 3 and 4): the developer of a new building must sign a signed statement of risk (declaración responsable) saying they know and accept the risk and the civil protection measures. Before works begin, the developer must also hold a Land Registry certificate showing that a registry note exists saying the building is in a flood zone.</li>
        <li><strong>Fast-flow flood zone on built-up land</strong> (preferential flow zone, urban land; article 9 ter, paragraph 2): the signed statement and, before works begin, a registry note saying the building is in a preferential flow zone. It covers some extensions and changes of use too, not only new buildings. Article 9 quáter adds the same rule for towns with at least a third of their area in this zone.</li>
        <li><strong>Fast-flow flood zone on rural land</strong> (article 9 bis, paragraph 3): the signed statement, filed with the water authority at least one month ahead if it is not part of an authorisation file.</li>
      </ul>
      <p>The signed statement is not registered in the Land Registry: it is filed with the water authority (the river basin authority, for example) or included in the authorisation file. What goes to the Registry is the note.</p>

      <h2>What we did not find in that rule</h2>
      <p>We read the Regulation in its current version (the articles created by the 2016 decree were amended by Royal Decree 665/2023) and did not find a duty for the seller of an existing home to say it is in a flood zone, or a general duty to register notes for homes built before 2016, although when an older home is registered now the registrar can require the note (see below). Regions can add their own rules, and this guide is not legal advice. If in doubt, ask a notary or a Spanish lawyer before you sign.</p>
      <p>In practice: a new-build home in a flood zone should carry the note. An older home registered before 2016 probably will not. One registered or legalised later may. That is why a nota simple is not enough on this question.</p>
      <p>A ruling of Spain's registry authority (Dirección General de Seguridad Jurídica) of 18 January 2024 (<a href="${SRC_RESOL_2024}" target="_blank" rel="noopener noreferrer">BOE, 23 February 2024</a>, in Spanish) confirms that the registrar requires the flood-zone marginal note also when registering an "obra nueva por antigüedad", an existing building that is being registered now.</p>

      <h2>How to check it yourself, in three steps</h2>
      <ol>
        <li><strong>Official viewer.</strong> Open the <a href="${SRC_SNCZI}" target="_blank" rel="noopener noreferrer">National Flood Zone Mapping System (SNCZI) viewer</a>, run by the Ministry for the Ecological Transition (in Spanish), and switch on the flood layers. Find your street and see which colour your plot falls in.</li>
        <li><strong>The search on this site.</strong> Type the address above, or open a municipality page such as <a href="/en/spain-flood-map/valencia">València</a> or <a href="/en/spain-flood-map/paiporta">Paiporta</a>. We cross the cadastral reference with the official layers and tell you which applies. The <a href="/en/guides/spain-flood-map-explained">flood map guide</a> explains each layer.</li>
        <li><strong>Request the nota simple and read all of it.</strong> If there is a flood-zone note, it will be there. If there is not, do not rule out the risk: cross-check with the map.</li>
      </ol>
      <p>If the home falls in preferential flow, read the <a href="/en/guides/fast-water-flow-preferential-zone">guide to fast water flow</a>.</p>
    `,
    checklistTitle: "Before you buy, on flooding and the Registry",
    checklistItems: [
      { title: "Check the official map yourself", detail: "SNCZI viewer or the search on this site with the exact address. Do not rely on the listing or the seller." },
      { title: "Get a recent nota simple and read all of it", detail: "Look for any note on a flood zone or preferential flow. If nothing shows up, keep checking: it proves nothing." },
      { title: "Ask the year the building was built", detail: "If it was after December 2016, ask whether the registry note was requested. If before, it normally will not have one, unless it was registered or legalised later." },
      { title: "Ask about flood history", detail: "Ask neighbours, the community of owners (comunidad de propietarios) and the town hall. Ask whether the garage or ground floor has ever flooded." },
      { title: "Ask a professional before you sign", detail: "A Spanish lawyer or notary can tell you what the seller must do in your region. This guide does not replace that advice." }
    ],
    faqs: [
      { q: "Does a nota simple say whether a property is in a flood zone?", a: "Only if a note about it is registered. It is not a map. If there is no note, it does not mean the property cannot flood: check the official map." },
      { q: "Must a seller say that a property is in a flood zone?", a: "Royal Decree 638/2016 requires whoever builds new works in a flood zone, or in a fast-flow zone on built-up land, to hold the registry note before works begin. We did not find a general duty for the seller of an existing home in that text. Your region may have its own rules: ask a notary or lawyer." },
      { q: "Can a home built before 2016 carry the flood-zone note?", a: "The 2016 rule was written for new buildings, but when an older house is registered now (an \"obra nueva por antigüedad\", common with country villas and legalised extensions), the registrar can require the flood-zone note. Spain's registry authority confirmed this in a ruling of January 2024. Either way, flood risk depends on the ground, not on a paper." },
      { q: "Where is the official flood map?", a: "In the SNCZI viewer of the Ministry for the Ecological Transition. Our search uses the same official layers and cross-checks them with your address." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Flood map València", kind: "flood" },
      { slug: "paiporta", label: "Flood map Paiporta", kind: "flood" },
      { slug: "alzira", label: "Flood map Alzira", kind: "flood" },
      { slug: "murcia", label: "Flood map Murcia", kind: "flood" },
      { slug: "denia", label: "Flood map Dénia", kind: "flood" },
      { slug: "orihuela", label: "Flood map Orihuela", kind: "flood" }
    ],
    relatedSlugs: [
      "/en/guides/spain-flood-map-explained",
      "/en/guides/fast-water-flow-preferential-zone",
      "/en/guides/cadastre-and-nota-simple-spain-property"
    ],
    publishAt: "2026-12-23"
  },
];
