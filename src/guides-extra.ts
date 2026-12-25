import type { GuideDef } from "./guides";

const SVG_COSTA = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Cómo entra la marea extrema costera (ciclo 500 años) desde el mar hacia garajes y plantas bajas</figcaption>
  <svg viewBox="0 0 720 225" class="guide-svg" role="img" aria-label="Esquema de subida temporal del nivel del mar y oleaje extremo en primera línea de costa">
    <rect x="0" y="0" width="720" height="225" fill="#FFFFFF" />
    <!-- Sea level normal and surge -->
    <rect x="20" y="136" width="210" height="68" fill="#E0F2FE" />
    <path d="M20 136 Q65 124 110 136 T200 136 L230 120 L230 166 L20 166 Z" fill="#0284C7" fill-opacity="0.35" />
    <text x="115" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">Mar en temporal extremo</text>
    <!-- Promenade and street -->
    <rect x="230" y="148" width="468" height="56" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <line x1="230" y1="148" x2="698" y2="148" stroke="#0B1220" stroke-width="2" />
    <text x="305" y="170" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Paseo marítimo</text>
    <!-- Building with basement -->
    <rect x="405" y="54" width="170" height="94" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <rect x="405" y="148" width="170" height="44" fill="#E0F2FE" stroke="#0B1220" stroke-width="1.6" />
    <text x="490" y="174" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Garaje bajo nivel del mar</text>
    <text x="490" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Planta baja / Portal</text>
    <text x="490" y="76" text-anchor="middle" font-size="11" fill="#0F766E">Plantas altas a salvo</text>
    <!-- Water reach line -->
    <path d="M20 124 Q140 116 260 130 T405 138" fill="none" stroke="#1446A0" stroke-width="2.5" stroke-dasharray="6 3" />
    <text x="310" y="106" text-anchor="middle" font-size="11.2" font-weight="700" fill="#1446A0">Lámina marina cada 500 años (~0,8 m en acera)</text>
  </svg>
</figure>`;

const SVG_COSTA_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">How extreme 500-year coastal surge reaches seafront garages and ground-floor lobbies</figcaption>
  <svg viewBox="0 0 720 225" class="guide-svg" role="img" aria-label="Extreme 500-year coastal storm surge profile across seafront building">
    <rect x="0" y="0" width="720" height="225" fill="#FFFFFF" />
    <rect x="20" y="136" width="210" height="68" fill="#E0F2FE" />
    <path d="M20 136 Q65 124 110 136 T200 136 L230 120 L230 166 L20 166 Z" fill="#0284C7" fill-opacity="0.35" />
    <text x="115" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">Extreme storm sea</text>
    <rect x="230" y="148" width="468" height="56" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <line x1="230" y1="148" x2="698" y2="148" stroke="#0B1220" stroke-width="2" />
    <text x="305" y="170" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Seafront promenade</text>
    <rect x="405" y="54" width="170" height="94" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <rect x="405" y="148" width="170" height="44" fill="#E0F2FE" stroke="#0B1220" stroke-width="1.6" />
    <text x="490" y="174" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Basement garage</text>
    <text x="490" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Ground floor</text>
    <text x="490" y="76" text-anchor="middle" font-size="11" fill="#0F766E">Upper apartments clear</text>
    <path d="M20 124 Q140 116 260 130 T405 138" fill="none" stroke="#1446A0" stroke-width="2.5" stroke-dasharray="6 3" />
    <text x="310" y="106" text-anchor="middle" font-size="11.2" font-weight="700" fill="#1446A0">500-year coastal surge (~0.8 m street reach)</text>
  </svg>
</figure>`;

const SVG_SEISMIC = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Escala oficial de aceleración sísmica en España (en fracción de la gravedad g)</figcaption>
  <svg viewBox="0 0 720 205" class="guide-svg" role="img" aria-label="Escala oficial de fuerza sísmica desde menos de 0,04 g hasta más de 0,12 g">
    <rect x="0" y="0" width="720" height="205" fill="#FFFFFF" />
    <rect x="28" y="28" width="155" height="24" fill="#0F766E" />
    <rect x="187" y="28" width="165" height="24" fill="#1446A0" />
    <rect x="356" y="28" width="165" height="24" fill="#3730A3" />
    <rect x="525" y="28" width="165" height="24" fill="#B91C1C" />
    <text x="105" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">&lt; 0,04 g · Mínimo</text>
    <text x="269" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,04 a 0,07 g · Leve</text>
    <text x="438" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,08 a 0,11 g · Moderado</text>
    <text x="607" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,12+ g · Alto</text>

    <line x1="354" y1="18" x2="354" y2="82" stroke="#0B1220" stroke-width="2" />
    <text x="354" y="98" text-anchor="middle" font-size="11.2" font-weight="700" fill="#0B1220">Línea de 0,08 g: desde aquí la norma sismorresistente se aplica siempre</text>

    <rect x="28" y="116" width="324" height="72" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="40" y="137" font-size="11.5" font-weight="700" fill="#0F766E">Centro y norte (Madrid, Bilbao, Zaragoza)</text>
    <text x="40" y="156" font-size="11" fill="#475569">
      <tspan x="40" dy="0">Terreno muy estable por debajo de 0,04 g:</tspan>
      <tspan x="40" dy="16">sacudida apenas perceptible en edificios.</tspan>
    </text>

    <rect x="366" y="116" width="324" height="72" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="378" y="137" font-size="11.5" font-weight="700" fill="#1446A0">Arco mediterráneo y sur (València, Alicante)</text>
    <text x="378" y="156" font-size="11" fill="#475569">
      <tspan x="378" dy="0">Entre 0,06 g y 0,23 g: desde 0,08 g revisa</tspan>
      <tspan x="378" dy="16">si el edificio se levantó después de 2002.</tspan>
    </text>
  </svg>
</figure>`;

const SVG_SEISMIC_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Spain's official seismic ground acceleration scale (as a fraction of gravity g)</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Spanish NCSE-02 seismic acceleration tiers from below 0.04 g to above 0.12 g">
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <rect x="28" y="34" width="155" height="24" fill="#0F766E" />
    <rect x="187" y="34" width="165" height="24" fill="#1446A0" />
    <rect x="356" y="34" width="165" height="24" fill="#3730A3" />
    <rect x="525" y="34" width="165" height="24" fill="#B91C1C" />
    <text x="105" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">&lt; 0.04 g · Minimal</text>
    <text x="269" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0.04–0.07 g · Mild</text>
    <text x="438" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0.08–0.11 g · Moderate</text>
    <text x="607" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0.12+ g · High</text>

    <line x1="354" y1="22" x2="354" y2="86" stroke="#0B1220" stroke-width="2" />
    <text x="354" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">0.08 g threshold: from here the seismic code (NCSE-02) always applies</text>

    <rect x="28" y="122" width="324" height="52" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="40" y="143" font-size="11.5" font-weight="700" fill="#0F766E">Central and Northern Spain (Madrid, Bilbao)</text>
    <text x="40" y="161" font-size="11" fill="#475569">Very stable ground below 0.04 g with negligible earthquake hazard.</text>

    <rect x="366" y="122" width="324" height="52" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="378" y="143" font-size="11.5" font-weight="700" fill="#1446A0">Mediterranean &amp; South (Valencia, Alicante, Granada)</text>
    <text x="378" y="161" font-size="11" fill="#475569">0.06 g to 0.23 g: from 0.08 g the seismic code always applies; check the build year.</text>
  </svg>
</figure>`;

const SVG_AIR = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Índice Europeo de Calidad del Aire (0 es aire puro, 100 es aire muy contaminado)</figcaption>
  <svg viewBox="0 0 720 185" class="guide-svg" role="img" aria-label="Escala europea de calidad del aire de 0 a 100 comparada con media urbana">
    <rect x="0" y="0" width="720" height="185" fill="#FFFFFF" />
    <rect x="30" y="34" width="165" height="24" fill="#0F766E" />
    <rect x="199" y="34" width="165" height="24" fill="#0284C7" />
    <rect x="368" y="34" width="150" height="24" fill="#3730A3" />
    <rect x="522" y="34" width="168" height="24" fill="#B91C1C" />
    <text x="112" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0 a 25 · Muy limpio</text>
    <text x="281" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">26 a 50 · Bueno</text>
    <text x="443" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">51 a 65 · Moderado</text>
    <text x="606" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">66 a 100 · Malo</text>

    <line x1="265" y1="22" x2="265" y2="86" stroke="#0B1220" stroke-width="2" stroke-dasharray="4 3" />
    <text x="265" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Media habitual en ciudad española (~35 sobre 100)</text>

    <rect x="30" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="42" y="140" font-size="11.2" font-weight="700" fill="#0F766E">Por debajo de 25: aire muy limpio</text>
    <text x="42" y="157" font-size="10.8" fill="#475569">Ideal para abrir ventanas y ventilar dormitorios a cualquier hora.</text>

    <rect x="370" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="382" y="140" font-size="11.2" font-weight="700" fill="#B91C1C">Más de 60: partículas y tráfico alto</text>
    <text x="382" y="157" font-size="10.8" fill="#475569">Conviene ventilar en horas valle o hacia patio interior.</text>
  </svg>
</figure>`;

const SVG_AIR_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">European Air Quality Index scale (0 is cleanest air, 100 is heavily polluted)</figcaption>
  <svg viewBox="0 0 720 185" class="guide-svg" role="img" aria-label="European air quality index scale from 0 to 100 vs city average">
    <rect x="0" y="0" width="720" height="185" fill="#FFFFFF" />
    <rect x="30" y="34" width="165" height="24" fill="#0F766E" />
    <rect x="199" y="34" width="165" height="24" fill="#0284C7" />
    <rect x="368" y="34" width="150" height="24" fill="#3730A3" />
    <rect x="522" y="34" width="168" height="24" fill="#B91C1C" />
    <text x="112" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0 to 25 · Very clean</text>
    <text x="281" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">26 to 50 · Good</text>
    <text x="443" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">51 to 65 · Moderate</text>
    <text x="606" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">66 to 100 · Poor</text>

    <line x1="265" y1="22" x2="265" y2="86" stroke="#0B1220" stroke-width="2" stroke-dasharray="4 3" />
    <text x="265" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Typical Spanish city average (~35 out of 100)</text>

    <rect x="30" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="42" y="140" font-size="11.2" font-weight="700" fill="#0F766E">0 to 25: very clean air</text>
    <text x="42" y="157" font-size="10.8" fill="#475569">Safe to air out bedrooms at any hour of the day.</text>

    <rect x="370" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="382" y="140" font-size="11.2" font-weight="700" fill="#B91C1C">Above 60: elevated urban traffic particulates</text>
    <text x="382" y="157" font-size="10.8" fill="#475569">Ventilate toward interior courtyards or during off-peak traffic hours.</text>
  </svg>
</figure>`;

export const EXTRA_GUIDES: GuideDef[] = [
  {
    slug: "/es/guias/marea-extrema-costera-500-anos",
    lang: "es",
    pairSlug: "/en/guides/extreme-coastal-surge-500-years",
    title: "Marea extrema costera (cada 500 años): qué significa para garajes y primera línea",
    seoTitle: "Marea extrema costera 500 años en España | Casa × Truth",
    description:
      "Qué mide la capa oficial de marea extrema costera en España, por qué afecta a garajes en primera línea de playa y qué revisar antes de comprar.",
    category: "Agua e inundación",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Comprueba si una calle costera entra en marea extrema",
    directAnswer:
      "La marea extrema costera cada 500 años marca hasta dónde puede llegar el mar durante un temporal marítimo excepcional combinado con pleamar viva y caída de presión atmosférica. En España rara vez derriba un edificio en altura, pero sí inunda con agua salada garajes subterráneos, trasteros y locales bajos en paseos marítimos.",
    heroImage: {
      webp: "/img/guias/marea-costera.webp",
      jpg: "/img/guias/marea-costera.jpg",
      alt: "Sección de un edificio residencial frente al mar con el oleaje saltando hacia la rampa del garaje subterráneo",
      caption: "El temporal de mar entra por el paseo hacia el garaje subterráneo; las plantas altas quedan secas."
    },
    diagramHtml: SVG_COSTA,
    sectionsHtml: `
      <h2>Por qué el mar puede entrar sin que haya ningún río cerca</h2>
      <p>Muchos compradores revisan si hay barrancos cerca de la vivienda y olvidan el mar. En localidades planas del Mediterráneo, el Mar Menor, la costa gaditana o las rías gallegas, el paseo marítimo apenas supera en un metro o metro y medio el nivel medio del mar. Cuando coinciden borrascas profundas con oleaje largo, el agua salta el muro del paseo y busca los huecos más bajos: rampas de garaje y fosos de ascensor.</p>
      <p>Puedes consultar la afección exacta en cualquier edificio de <a href="/es/zona-inundable/valencia">València</a>, <a href="/es/zona-inundable/malaga">Málaga</a> o <a href="/es/zona-inundable/alicante">Alicante</a> y ver las cinco capas juntas en la <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">guía general de zonas inundables</a>.</p>

      <h2>Qué pasa si el piso es un tercero pero la plaza de garaje está en el sótano</h2>
      <p>El agua salada es mucho más dañina que la de lluvia dulce para motores de coche, instalaciones eléctricas y acero estructural. Si la ficha marca afectación por marea extrema costera, el piso superior no se moja, pero conviene preguntar al presidente de la comunidad si la rampa del garaje lleva compuerta desmontable, bombas con generador y dónde están los contadores eléctricos.</p>
    `,
    checklistTitle: "Cuatro cosas que mirar en edificios frente al mar",
    checklistItems: [
      { title: "Altura del bordillo de la rampa", detail: "Un pequeño badén de 25 cm a pie de acera frena gran parte de las entradas de oleaje saltado." },
      { title: "Cuarto de contadores fuera del sótano", detail: "Si los cuadros están en planta baja elevada, evitas quedarte sin luz tras un temporal." },
      { title: "Corrosión en pilares del garaje", detail: "Revisa desconchados blancos de salitre o hierro oxidado en la base de los pilares subterráneos." },
      { title: "Póliza comunitaria frente a riesgos extraordinarios", detail: "Comprueba que la póliza del edificio está vigente para que cubra el Consorcio de Compensación de Seguros." }
    ],
    faqs: [
      { q: "¿Cada 500 años quiere decir que solo pasa una vez cada cinco siglos?", a: "No. Significa una probabilidad estadística anual del 0,2 %: puede darse dos inviernos seguidos o no ocurrir en décadas." },
      { q: "¿Afecta a una quinta planta en paseo marítimo?", a: "La vivienda en altura queda seca, pero los ascensores, el portal y el garaje subterráneo sí sufren si entra agua por la calle." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Marea y agua en València", kind: "flood" },
      { slug: "malaga", label: "Marea y agua en Málaga", kind: "flood" },
      { slug: "alicante", label: "Marea y agua en Alicante", kind: "flood" },
      { slug: "palma", label: "Marea y agua en Palma", kind: "flood" }
    ],
    relatedSlugs: ["/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", "/es/guias/inundacion-excepcional-500-anos"]
  },
  {
    slug: "/en/guides/extreme-coastal-surge-500-years",
    lang: "en",
    pairSlug: "/es/guias/marea-extrema-costera-500-anos",
    title: "Extreme coastal storm surge (500-year cycle) in Spain: what buyers should know",
    seoTitle: "Extreme 500-Year Coastal Surge Layer in Spain Explained",
    description:
      "What Spain's 500-year coastal flood layer shows for beachfront apartments, sea-level basement garages and promenade ground floors.",
    category: "Flood risk",
    readTime: "4 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check any coastal street in Spain",
    directAnswer:
      "Spain's 500-year coastal surge map shows the inland reach of seawater during an exceptional sea storm combined with high tide. Upper-floor apartments stay dry, but saltwater can pour down underground parking ramps and damage lift pits and electrical rooms.",
    heroImage: {
      webp: "/img/guias/marea-costera.webp",
      jpg: "/img/guias/marea-costera.jpg",
      alt: "Cross-section of a Mediterranean seafront apartment block showing storm surge reaching the basement garage ramp while upper floors stay dry",
      caption: "Storm surge reaches sea-level garage ramps while upper flats remain dry."
    },
    diagramHtml: SVG_COSTA_EN,
    sectionsHtml: `
      <h2>Why coastal flats with no river nearby can still flood</h2>
      <p>Along flat Mediterranean promenades in <a href="/en/spain-flood-map/valencia">València</a>, <a href="/en/spain-flood-map/malaga">Málaga</a> or <a href="/en/spain-flood-map/alicante">Alicante</a>, street elevation can sit barely above high tide. Severe maritime storms push seawater across the road directly toward basement garage entrances.</p>
      <h2>What to check before buying a seafront apartment</h2>
      <p>Seawater corrodes car electronics, lift cables and basement concrete far faster than rainwater. Review our full <a href="/en/guides/spain-flood-map-explained">Spain flood map guide</a> and check whether the garage ramp has a flood barrier and elevated electrical meters.</p>
    `,
    checklistTitle: "Quick checks for coastal basements and ground floors",
    checklistItems: [
      { title: "Raised garage ramp crest", detail: "A 25 cm street lip stops wave overtopping from pouring straight into basement bays." },
      { title: "Elevated electrical meters", detail: "Buildings keeping meter panels above basement level recover rapidly after a storm." },
      { title: "Concrete salt spalling", detail: "Check basement pillars for white salt deposits or flaking paint near floor level." },
      { title: "Active HOA insurance policy", detail: "Required in Spain so the state Consorcio covers extraordinary sea-surge events." }
    ],
    faqs: [
      { q: "Does a 500-year cycle mean it cannot happen soon?", a: "No. It represents a 0.2% annual probability, meaning severe storms can still happen in any winter." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Coastal flood check València", kind: "flood" },
      { slug: "malaga", label: "Coastal flood check Málaga", kind: "flood" },
      { slug: "alicante", label: "Coastal flood check Alicante", kind: "flood" }
    ],
    relatedSlugs: ["/en/guides/spain-flood-map-explained", "/en/guides/buying-property-spain-checklist"]
  },
  {
    slug: "/es/guias/inundacion-excepcional-500-anos",
    lang: "es",
    pairSlug: "/en/guides/exceptional-flood-500-years",
    title: "Inundación excepcional (cada 500 años): qué es y cuándo preocupa al comprar",
    seoTitle: "Zona inundable cada 500 años en España | Casa × Truth",
    description:
      "Qué significa que un edificio salga en la capa oficial de inundación de 500 años, su diferencia con la de 100 años y qué cambia en bajos.",
    category: "Agua e inundación",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Comprueba si tu edificio entra en la zona inundable de 500 años",
    directAnswer:
      "La inundación excepcional (cada 500 años) dibuja la extensión máxima de agua que puede alcanzar una gran riada histórica poco frecuente (probabilidad del 0,2 % al año). A diferencia de las zonas de 10 o 100 años, suele permitir edificar en suelo urbano consolidado, pero en una riada extraordinaria el agua puede superar un metro y medio en la calle.",
    heroImage: {
      webp: "/img/guias/inundacion-500-anos.webp",
      jpg: "/img/guias/inundacion-500-anos.jpg",
      alt: "Maqueta arquitectónica de estudio mostrando una lámina extensa y poco profunda de agua en retorno de 500 años cubriendo la terraza alrededor de un bloque residencial",
      caption: "Nivel de 500 años: el mayor impacto recae en sótanos, garajes y plantas bajas."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Alcance de la crecida de 500 años frente a las crecidas más frecuentes</figcaption><svg viewBox="0 0 720 175" class="guide-svg" role="img" aria-label="Comparación de 10, 100 y 500 años"><rect width="720" height="175" fill="#FFFFFF"/><rect x="28" y="30" width="205" height="110" fill="#FEF2F2" stroke="#B91C1C"/><text x="130" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#B91C1C">Cada 10 o 100 años</text><text x="130" y="84" text-anchor="middle" font-size="11" fill="#475569">Riesgo habitual y clave</text><text x="130" y="102" text-anchor="middle" font-size="11" fill="#475569">para bancos y seguros.</text><rect x="255" y="30" width="210" height="110" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.8"/><text x="360" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#1446A0">Cada 500 años (esta guía)</text><text x="360" y="84" text-anchor="middle" font-size="11" fill="#0B1220">Techo histórico máximo</text><text x="360" y="102" text-anchor="middle" font-size="11" fill="#0B1220">en lluvias extraordinarias.</text><rect x="487" y="30" width="205" height="110" fill="#ECFDF5" stroke="#0F766E"/><text x="589" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">Fuera de 500 años</text><text x="589" y="84" text-anchor="middle" font-size="11" fill="#475569">Parcela seca en los cinco</text><text x="589" y="102" text-anchor="middle" font-size="11" fill="#475569">escenarios del Ministerio.</text></svg></figure>`,
    sectionsHtml: `
      <h2>Por qué conviene distinguir 500 años de 100 años</h2>
      <p>Mucha gente ve el cartel de "zona inundable" y descarta un piso sin mirar de qué periodo habla el mapa. Si una finca solo pisa la mancha rosa de 500 años (y está limpia en 10, 100 años y paso rápido), significa que solo en lluvias históricas extremas el desbordamiento llega hasta esa manzana.</p>
      <p>En municipios llanos como <a href="/es/zona-inundable/paiporta">Paiporta</a>, <a href="/es/zona-inundable/catarroja">Catarroja</a> o <a href="/es/zona-inundable/valencia">València</a>, el nivel de 500 años cubre barrios enteros antiguos. También conviene deslizar la <a href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">foto aérea de 1956</a> para ver si por tu manzana pasaba un desagüe natural o era simplemente llanura abierta.</p>

      <h2>Cómo actuar si solo afecta la capa de 500 años</h2>
      <p>Si compras un piso alto (a partir de un segundo), el riesgo principal está en el coche dentro del garaje y en el cuadro eléctrico comunitario si sigue en el sótano. En cambio, si miras una planta baja o chalé en parcela afectada, eleva enchufes, coloca puerta estanca y revisa el historial real del barrio con vecinos de la calle.</p>
    `,
    checklistTitle: "Qué comprobar si solo aparece la capa de 500 años",
    checklistItems: [
      { title: "Descarta antes las capas de 10 y 100 años", detail: "Estar solo en 500 años reduce mucho la probabilidad frente a zonas de 10 o 100 años." },
      { title: "Altura del portal sobre la acera", detail: "Tres o cuatro escalones de subida en la entrada marcan la diferencia en una riada excepcional." },
      { title: "Bombas de achique en comunidad", detail: "Pregunta en las actas si el garaje dispone de bombas dobles revisadas cada año." },
      { title: "Compara con otros pisos de la zona", detail: "Abre el mapa de calle y mira si a dos manzanas ya sales por completo de la mancha." },
      { title: "Pregunta por el coste del seguro multirriesgo", detail: "Pide presupuesto previo a tu aseguradora indicando planta baja o garaje para evitar sorpresas tras arras." }
    ],
    faqs: [
      { q: "¿Los bancos dan hipoteca en zona de 500 años?", a: "Sí, en suelo urbano legal consolidado no suele impedir la hipoteca, aunque el tasador puede mencionarlo en el informe." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Mapa 500 años Paiporta", kind: "flood" },
      { slug: "catarroja", label: "Mapa 500 años Catarroja", kind: "flood" },
      { slug: "valencia", label: "Mapa 500 años València", kind: "flood" },
      { slug: "zaragoza", label: "Mapa 500 años Zaragoza", kind: "flood" }
    ],
    relatedSlugs: ["/es/guias/inundacion-importante-100-anos", "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable"]
  },
  {
    slug: "/en/guides/exceptional-flood-500-years",
    lang: "en",
    pairSlug: "/es/guias/inundacion-excepcional-500-anos",
    title: "Exceptional flood zone (500-year cycle) in Spain: what it actually means",
    seoTitle: "500-Year Flood Zone in Spain Explained | Casa × Truth",
    description:
      "How Spain's 500-year extreme flood map differs from 10-year and 100-year zones, mortgage implications and what to check on ground floors.",
    category: "Flood risk",
    readTime: "4 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check 500-year flood status for any street",
    directAnswer:
      "Spain's 500-year flood map outlines the maximum historical reach during rare extreme storms (0.2% annual chance). Unlike 10-year or 100-year layers, urban flats inside only the 500-year zone rarely face mortgage blocks, though basements and ground floors still warrant drainage checks.",
    heroImage: {
      webp: "/img/guias/inundacion-500-anos.webp",
      jpg: "/img/guias/inundacion-500-anos.jpg",
      alt: "Architectural cross-section model showing broad shallow 500-year floodwater spreading across the terrace around an apartment block while upper storeys remain dry",
      caption: "500-year level: main physical exposure sits in basement garages and ground floors."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">500-year flood plain compared with 10-year and 100-year zones</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Comparison of 10, 100 and 500-year Spanish flood zones"><rect width="720" height="170" fill="#FFFFFF"/><rect x="28" y="28" width="205" height="110" fill="#FEF2F2" stroke="#B91C1C"/><text x="130" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#B91C1C">10 or 100-year zone</text><text x="130" y="82" text-anchor="middle" font-size="11" fill="#475569">Key line for Spanish</text><text x="130" y="100" text-anchor="middle" font-size="11" fill="#475569">banks and insurers.</text><rect x="255" y="28" width="210" height="110" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.8"/><text x="360" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#1446A0">500-year zone (this guide)</text><text x="360" y="82" text-anchor="middle" font-size="11" fill="#0B1220">Maximum historical reach</text><text x="360" y="100" text-anchor="middle" font-size="11" fill="#0B1220">(~6% chance in 30 years).</text><rect x="487" y="28" width="205" height="110" fill="#ECFDF5" stroke="#0F766E"/><text x="589" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">Outside 500-year</text><text x="589" y="82" text-anchor="middle" font-size="11" fill="#475569">Clear across all five</text><text x="589" y="100" text-anchor="middle" font-size="11" fill="#475569">Ministry flood maps.</text></svg></figure>`,
    sectionsHtml: `
      <h2>Why 500-year is very different from 100-year</h2>
      <p>On the official map, pink 500-year shading covers broad flat valleys around cities like <a href="/en/spain-flood-map/valencia">València</a> or <a href="/en/spain-flood-map/malaga">Málaga</a>. If a plot is clear of fast water flow, 10-year and 100-year zones, only touching the 500-year boundary, exposure is limited to extraordinary storms.</p>
      <p>Pair this check with our <a href="/en/guides/spain-flood-map-explained">main flood guide</a> and the 1956 aerial photo before signing an <a href="/en/guides/buying-property-spain-checklist">arras deposit</a>.</p>
    `,
    checklistTitle: "Checks for 500-year overlap",
    checklistItems: [
      { title: "Verify 10 and 100-year layers are clear", detail: "Only touching 500-year shading is much milder than 100-year exposure." },
      { title: "Check lobby entrance steps", detail: "Even two or three steps above pavement level protect ground interiors." },
      { title: "Inspect garage drainage pumps", detail: "Confirm HOA maintenance logs include basement sump pumps." }
    ],
    faqs: [
      { q: "Can I get a mortgage if only the 500-year layer overlaps?", a: "Yes, legal urban apartments in 500-year zones are regularly financed by Spanish banks." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Flood map València", kind: "flood" },
      { slug: "malaga", label: "Flood map Málaga", kind: "flood" }
    ],
    relatedSlugs: ["/en/guides/major-flood-100-years", "/en/guides/spain-flood-map-explained"]
  },
  {
    slug: "/es/guias/inundacion-importante-100-anos",
    lang: "es",
    pairSlug: "/en/guides/major-flood-100-years",
    title: "Inundación importante (cada 100 años): la referencia que miran bancos y seguros",
    seoTitle: "Zona inundable 100 años: hipoteca y seguro | Casa × Truth",
    description:
      "Por qué el retorno de 100 años es la línea clave del urbanismo español, cómo afecta a la tasación del banco y qué mirar en garajes y bajos.",
    category: "Agua e inundación",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Comprueba si la casa entra en la zona inundable de 100 años",
    directAnswer:
      "La inundación importante (cada 100 años) es la vara de medir oficial en España y en toda Europa: representa una crecida con un 1 % de probabilidad cada año (más de un 26 % de probabilidad durante una hipoteca a 30 años). Es el nivel que revisan los tasadores bancarios, el urbanismo municipal y las aseguradoras.",
    heroImage: {
      webp: "/img/guias/inundacion-100-anos.webp",
      jpg: "/img/guias/inundacion-100-anos.jpg",
      alt: "Maqueta arquitectónica de estudio en corte transversal mostrando agua en nivel de 100 años rodeando el portal y llenando el garaje subterráneo",
      caption: "En zona de 100 años el agua llena primero rampas, garajes y fosos de ascensor."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Probabilidad acumulada durante una hipoteca de 30 años</figcaption><div class="prob-bars"><p class="prob-title">En 30 años viviendo en la casa:</p><div class="prob-row"><div class="prob-label">Cada 10 años: ~96 % de probabilidad de verlo al menos una vez</div><div class="prob-track"><div class="prob-fill is-red" style="width:96%"></div></div></div><div class="prob-row"><div class="prob-label">Cada 100 años: ~26 % de probabilidad durante la hipoteca</div><div class="prob-track"><div class="prob-fill is-blue" style="width:26%"></div></div></div><div class="prob-row"><div class="prob-label">Cada 500 años: ~6 % de probabilidad en 30 años</div><div class="prob-track"><div class="prob-fill is-grey" style="width:6%"></div></div></div></div></figure>`,
    sectionsHtml: `
      <h2>Por qué "cada 100 años" no significa esperar un siglo</h2>
      <p>El error más común al oír "cada 100 años" es pensar que si hubo una riada hace diez años quedan noventa tranquilos. La estadística no tiene memoria: en una hipoteca normal de treinta años, estar dentro de la zona de 100 años supone aproximadamente una probabilidad entre cuatro de sufrir una avenida importante mientras pagas la casa.</p>
      <p>En la práctica, cuando una parcela pisa esta capa (color lila en el mapa de Casa × Truth), el agua suele llenar el garaje subterráneo y alcanzar entre medio metro y más de un metro en planta baja. Puedes comprobar municipios completos en <a href="/es/zona-inundable/valencia">València</a>, <a href="/es/zona-inundable/murcia">Murcia</a> o <a href="/es/zona-inundable/zaragoza">Zaragoza</a>.</p>

      <h2>Qué cambia en la tasación, el seguro y la negociación del precio</h2>
      <p>El tasador que visita la casa para el banco suele dejar constancia en el informe si la parcela entra en zona de 100 años. Eso no bloquea automáticamente una vivienda urbana legal, pero sí es un argumento sólido para revisar el precio si compras una planta baja o un chalé y para leer nuestra <a href="/es/guias/que-comprobar-antes-de-firmar-arras">lista previa antes de firmar arras</a>.</p>
    `,
    checklistTitle: "Cómo protegerte si la vivienda está en zona de 100 años",
    checklistItems: [
      { title: "Exige actas de comunidad de los últimos 3 años", detail: "Detecta derramas por humedades en sótano, cambio de ascensor inundado o bombas de agua." },
      { title: "Asegura el continente por valor real", detail: "El Consorcio indemniza según el capital privado contratado: no infravalores el seguro para ahorrar 40 euros." },
      { title: "Elige piso en altura si te gusta el barrio", detail: "Vivir en un tercero reduce daños en vivienda, aunque el coche y el ascensor sigan abajo." },
      { title: "Comprueba la foto de 1956", detail: "Si había un barranco exacto bajo el solar, extrema las precauciones en garajes." }
    ],
    faqs: [
      { q: "¿Se puede reformar una planta baja en zona de 100 años?", a: "Las reformas interiores normales suelen permitirse, pero cerrar garajes para convertirlos en vivienda puede tener restricciones urbanísticas." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Zona 100 años en València", kind: "flood" },
      { slug: "paiporta", label: "Zona 100 años en Paiporta", kind: "flood" },
      { slug: "murcia", label: "Zona 100 años en Murcia", kind: "flood" },
      { slug: "zaragoza", label: "Zona 100 años en Zaragoza", kind: "flood" }
    ],
    relatedSlugs: ["/es/guias/inundacion-frecuente-10-anos", "/es/guias/paso-rapido-del-agua-flujo-preferente"]
  },
  {
    slug: "/en/guides/major-flood-100-years",
    lang: "en",
    pairSlug: "/es/guias/inundacion-importante-100-anos",
    title: "Major flood zone (100-year cycle) in Spain: mortgages, insurance and real odds",
    seoTitle: "100-Year Flood Zone in Spain Explained for Buyers",
    description:
      "Why the 100-year flood line means a ~26% chance over a 30-year mortgage, how Spanish banks treat it and how to inspect basements.",
    category: "Flood risk",
    readTime: "5 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check 100-year flood status on any Spanish street",
    directAnswer:
      "Spain's 100-year flood layer is the core planning benchmark across Europe: it carries a 1% annual chance, which equals roughly a 26% cumulative probability over a 30-year mortgage. Bank surveyors review it closely and basement garages are the first areas affected.",
    heroImage: {
      webp: "/img/guias/inundacion-100-anos.webp",
      jpg: "/img/guias/inundacion-100-anos.jpg",
      alt: "Cross-section studio model of an apartment building with 100-year floodwater filling the underground garage ramp and surrounding the ground-floor threshold",
      caption: "In 100-year flood zones, underground garages and lift pits take the first impact."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Cumulative flood odds during a typical 30-year Spanish mortgage</figcaption><div class="prob-bars"><p class="prob-title">Over 30 years of home ownership:</p><div class="prob-row"><div class="prob-label">10-year zone: ~96% chance of experiencing at least one flood</div><div class="prob-track"><div class="prob-fill is-red" style="width:96%"></div></div></div><div class="prob-row"><div class="prob-label">100-year zone: ~26% chance during a 30-year mortgage</div><div class="prob-track"><div class="prob-fill is-blue" style="width:26%"></div></div></div><div class="prob-row"><div class="prob-label">500-year zone: ~6% chance over 30 years</div><div class="prob-track"><div class="prob-fill is-grey" style="width:6%"></div></div></div></div></figure>`,
    sectionsHtml: `
      <h2>Why '100-year' does not mean safe for the next century</h2>
      <p>A 1% yearly risk means roughly one in four odds during three decades of ownership. In affected streets of <a href="/en/spain-flood-map/valencia">València</a> or <a href="/en/spain-flood-map/malaga">Málaga</a>, water typically enters underground parking ramps and covers low ground floors.</p>
      <p>Before signing a binding <a href="/en/guides/buying-property-spain-checklist">arras contract</a>, inspect HOA minutes and verify your building insurance covers the full rebuild value for Spain's state Consorcio.</p>
    `,
    checklistTitle: "Checks before buying in a 100-year zone",
    checklistItems: [
      { title: "Read 3 years of HOA minutes", detail: "Look for past basement pump repairs or lift shaft flooding." },
      { title: "Verify full rebuild sum insured", detail: "Avoid underinsurance so the Consorcio pays full extraordinary flood claims." },
      { title: "Check street slope into the garage", detail: "Look for raised pavement lips or flood boards at the garage door." }
    ],
    faqs: [
      { q: "Will Spanish banks refuse a mortgage in a 100-year flood zone?", a: "Legal urban flats usually qualify, though valuers note the risk and insurers review ground-floor terms." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Flood map València", kind: "flood" },
      { slug: "malaga", label: "Flood map Málaga", kind: "flood" }
    ],
    relatedSlugs: ["/en/guides/spain-flood-map-explained", "/en/guides/frequent-flood-10-years"]
  },
  {
    slug: "/es/guias/inundacion-frecuente-10-anos",
    lang: "es",
    pairSlug: "/en/guides/frequent-flood-10-years",
    title: "Inundación frecuente (cada 10 años): por qué el garaje es el punto más delicado",
    seoTitle: "Zona inundable cada 10 años: qué riesgo tiene | Casa × Truth",
    description:
      "Qué implica la zona de inundación frecuente cada 10 años en España para calles bajas, sótanos y garajes, y su diferencia con la de 100 años.",
    category: "Agua e inundación",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Comprueba si la calle entra en crecida frecuente (10 años)",
    directAnswer:
      "La inundación frecuente (cada 10 años) señala zonas con probabilidad alta (10 % cada año) de recibir agua en la calle y rampas de garaje. En una vivienda habitual de 30 años es casi seguro vivir al menos un episodio de agua en el entorno si la parcela pisa esta capa.",
    heroImage: {
      webp: "/img/guias/inundacion-10-anos.webp",
      jpg: "/img/guias/inundacion-10-anos.jpg",
      alt: "Maqueta arquitectónica en corte transversal mostrando agua frecuente de 10 años bajando por la rampa de un garaje subterráneo",
      caption: "Las crecidas frecuentes cada 10 años golpean ante todo calles bajas y garajes."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Cómo entra medio metro de agua de una crecida frecuente en garajes y sótanos</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Esquema de crecida frecuente cada 10 años entrando por la rampa del garaje"><rect width="720" height="170" fill="#FFFFFF"/><line x1="20" y1="98" x2="700" y2="98" stroke="#0B1220" stroke-width="2"/><rect x="44" y="98" width="632" height="56" fill="#F1F5F9" stroke="#CBD5E1"/><rect x="250" y="42" width="210" height="56" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8"/><rect x="250" y="98" width="210" height="44" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/><rect x="20" y="76" width="230" height="22" fill="#0284C7" fill-opacity="0.32"/><text x="135" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#0369A1">~0,5 m en acera y rampa</text><text x="355" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Garaje y trasteros anegados</text><text x="355" y="74" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Planta baja / Portal</text><text x="580" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">~96 % de probabilidad en 30 años</text></svg></figure>`,
    sectionsHtml: `
      <h2>El enemigo silencioso de coches, trasteros y ascensores</h2>
      <p>Aunque la altura de agua de una avenida cada 10 años suele ser menor que en crecidas de 100 o 500 años (a menudo en torno a medio metro en la calzada), su frecuencia convierte el problema en algo cotidiano: coches siniestrados en el sótano, humedades constantes en trasteros y cortes de ascensor cada pocos otoños.</p>
      <p>También suele llevar limitaciones severas para obra nueva, sótanos o locales habitados en planta baja. Consulta nuestra <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">guía completa de inundabilidad</a> y revisa las manzanas afectadas en el <a href="/es/mapa">mapa interactivo</a>.</p>

      <h2>Cuándo evitar o negociar a fondo</h2>
      <p>Si la ficha marca en rojo "Inundación frecuente (cada 10 años)", no compres una planta baja ni un local vivienda sin ver la cota real de la acera y un informe técnico. Si el edificio es antiguo y tiene garaje abajo, habla antes con dos vecinos del portal: ellos saben mejor que nadie cuántas veces han tenido que sacar agua del sótano.</p>
    `,
    checklistTitle: "Señales físicas obligatorias en zona de 10 años",
    checklistItems: [
      { title: "Marcas de agua o pintura nueva hasta 1 m en garaje", detail: "Pintura fresca solo en la parte baja de los muros del sótano suele delatar limpiezas recientes." },
      { title: "Compuerta o tablones junto a la rampa", detail: "Si la comunidad guarda barreras metálicas en la entrada, ya ha entrado agua antes." },
      { title: "Pregunta a comercios de la misma acera", detail: "Las tiendas a pie de calle recuerdan al detalle cada lluvia fuerte de los últimos diez años." }
    ],
    faqs: [
      { q: "¿Es habitual que una calle urbana aparezca en la capa de 10 años?", a: "No, en la mayoría de ciudades solo los márgenes muy pegados al cauce o ramblas bajas entran en 10 años." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Inundación 10 años Paiporta", kind: "flood" },
      { slug: "alzira", label: "Inundación 10 años Alzira", kind: "flood" },
      { slug: "orihuela", label: "Inundación 10 años Orihuela", kind: "flood" },
      { slug: "murcia", label: "Inundación 10 años Murcia", kind: "flood" }
    ],
    relatedSlugs: ["/es/guias/paso-rapido-del-agua-flujo-preferente", "/es/guias/inundacion-importante-100-anos"]
  },
  {
    slug: "/en/guides/frequent-flood-10-years",
    lang: "en",
    pairSlug: "/es/guias/inundacion-frecuente-10-anos",
    title: "Frequent flood zone (10-year cycle) in Spain: high-probability garage and street risk",
    seoTitle: "10-Year Frequent Flood Zone in Spain Explained",
    description:
      "What a 10% annual flood chance means for basement garages, ground-floor apartments and renovation permits in Spain.",
    category: "Flood risk",
    readTime: "4 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check 10-year frequent flood map on any Spanish street",
    directAnswer:
      "A 10-year flood zone carries a 10% annual chance of flooding, meaning residents are very likely to experience street and garage ramp water during normal ownership. Ground-floor dwellings and underground garages face recurring disruption.",
    heroImage: {
      webp: "/img/guias/inundacion-10-anos.webp",
      jpg: "/img/guias/inundacion-10-anos.jpg",
      alt: "Architectural cross-section studio model showing frequent 10-year street floodwater flowing down an underground parking ramp",
      caption: "10-year flood zones repeatedly threaten low streets and underground garages."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">How half a meter of 10-year street floodwater reaches underground garages</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="10-year frequent flood depth entering basement garage ramp"><rect width="720" height="170" fill="#FFFFFF"/><line x1="20" y1="98" x2="700" y2="98" stroke="#0B1220" stroke-width="2"/><rect x="44" y="98" width="632" height="56" fill="#F1F5F9" stroke="#CBD5E1"/><rect x="250" y="42" width="210" height="56" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8"/><rect x="250" y="98" width="210" height="44" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/><rect x="20" y="76" width="230" height="22" fill="#0284C7" fill-opacity="0.32"/><text x="135" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#0369A1">~0.5 m street &amp; ramp depth</text><text x="355" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Basement garage flooded</text><text x="355" y="74" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Ground floor</text><text x="580" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">~96% chance over 30 years</text></svg></figure>`,
    sectionsHtml: `
      <h2>Why 10-year zones matter far more than 500-year shading</h2>
      <p>Even half a meter of street water is enough to spill down basement ramps, flood parked cars and short out elevator pits. Always check whether the building sits in the <a href="/en/guides/fast-water-flow-preferential-zone">fast water flow channel</a> as well, and inspect our <a href="/en/map">interactive map</a> to see if neighboring streets sit on higher ground.</p>
    `,
    checklistTitle: "Physical clues during your visit",
    checklistItems: [
      { title: "Fresh paint along lower garage walls", detail: "Freshly painted bottom strips inside basements often hide recent water lines." },
      { title: "Flood boards near garage gates", detail: "Installed metal slots at the garage door confirm recurring street runoff." },
      { title: "Ask ground-floor shopkeepers", detail: "Street-level businesses know immediately which heavy storms flooded the pavement." }
    ],
    faqs: [
      { q: "Are 10-year flood zones common in Spanish city centers?", a: "No. Most city blocks sit outside the 10-year line; it mainly marks low riverbanks and dry ravines." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Flood map València", kind: "flood" },
      { slug: "malaga", label: "Flood map Málaga", kind: "flood" }
    ],
    relatedSlugs: ["/en/guides/fast-water-flow-preferential-zone", "/en/guides/major-flood-100-years"]
  },
  {
    slug: "/es/guias/paso-rapido-del-agua-flujo-preferente",
    lang: "es",
    pairSlug: "/en/guides/fast-water-flow-preferential-zone",
    title: "Paso rápido del agua (Zona de Flujo Preferente): la capa más estricta de España",
    seoTitle: "Zona de Flujo Preferente en viviendas | Casa × Truth",
    description:
      "Qué es la Zona de Flujo Preferente del MITECO, por qué combina altura y velocidad del agua y qué limitaciones tiene construir o reformar ahí.",
    category: "Agua e inundación",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Comprueba si la parcela toca la Zona de Flujo Preferente",
    directAnswer:
      "El paso rápido del agua (llamado oficialmente Zona de Flujo Preferente) marca por dónde baja la corriente principal con fuerza y velocidad en una riada. Es la capa con mayor riesgo físico y mayores restricciones legales del Reglamento del Dominio Público Hidráulico en España: limita ampliaciones, nuevos sótanos y cambios de uso en planta baja.",
    heroImage: {
      webp: "/img/guias/flujo-preferente.webp",
      jpg: "/img/guias/flujo-preferente.jpg",
      alt: "Corte arquitectónico de un cauce con corriente rápida junto a viviendas bajas y un muro de jardín",
      caption: "Corriente rápida junto al cauce principal frente a viviendas y sótanos cercanos."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Diferencia entre agua estancada y paso rápido del agua con corriente</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Comparación entre balsa de agua quieta y corriente rápida en Zona de Flujo Preferente"><rect width="720" height="170" fill="#FFFFFF"/><rect x="26" y="24" width="320" height="122" fill="#F8FAFC" stroke="#475569"/><text x="42" y="48" font-size="12" font-weight="700" fill="#1446A0">Llanura alejada (agua lenta)</text><text x="42" y="70" font-size="11" fill="#475569"><tspan x="42" dy="0">El agua sube despacio como una balsa;</tspan><tspan x="42" dy="16">afecta sobre todo a garajes y enseres.</tspan></text><rect x="374" y="24" width="320" height="122" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.6"/><text x="390" y="48" font-size="12" font-weight="700" fill="#B91C1C">Paso rápido (corriente principal)</text><text x="390" y="70" font-size="11" fill="#0B1220"><tspan x="390" dy="0">Corriente con velocidad que arrastra coches</tspan><tspan x="390" dy="16">y limita obras o cambios a vivienda en bajos.</tspan></text><path d="M392 116 L512 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="512,111 522,116 512,121" fill="#B91C1C"/><path d="M542 116 L662 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="662,111 672,116 662,121" fill="#B91C1C"/></svg></figure>`,
    sectionsHtml: `
      <h2>No es solo agua quieta: es corriente con empuje</h2>
      <p>En una calle llana alejada del cauce, el agua sube despacio como una balsa. En la zona de paso rápido del agua, en cambio, la altura de agua se combina con velocidad capaz de arrastrar vehículos, levantar pavimentos y golpear cerramientos de planta baja. Por eso en el visor oficial se dibuja junto a la mancha de 100 años como zona prioritaria de seguridad.</p>
      <p>Si una parcela o chalé aparece dentro de esta capa, exige siempre consultar la normativa municipal antes de dar un euro de señal. Repasa la <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">guía completa de inundaciones</a> y la <a href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">foto aérea de 1956</a> para ver el trazado histórico del cauce.</p>

      <h2>Qué pasa si compras una casa rústica o chalé en flujo preferente</h2>
      <p>En suelo urbano consolidado los edificios antiguos siguen en pie, pero cualquier obra de ampliación en planta, cerramiento de porche o cambio de local a vivienda suele chocar con informes desfavorables de la Confederación Hidrográfica. En suelo rústico o sin licencia plena, el riesgo legal y de seguro es máximo.</p>
    `,
    checklistTitle: "Antes de reservar si sale Paso rápido del agua",
    checklistItems: [
      { title: "Pide informe urbanístico en el Ayuntamiento", detail: "Confirma por escrito si el inmueble es plenamente legal y qué obras permite." },
      { title: "Evita bajos habitados y sótanos sin estudio", detail: "La velocidad del agua hace muy peligrosos los dormitorios por debajo o a ras de calle." },
      { title: "Consulta la Confederación Hidrográfica", detail: "Verifica si existen expedientes previos o planes de encauzamiento aprobados." },
      { title: "Revisa el vado y acceso de vehículos", detail: "Comprueba que la calle no queda cortada por pasos subterráneos inundables al llover fuerte." }
    ],
    faqs: [
      { q: "¿Puedo convertir un bajo comercial en loft si está en paso rápido del agua?", a: "Con frecuencia los organismos de cuenca y ayuntamientos informan en contra del cambio a uso residencial en Zona de Flujo Preferente." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Flujo preferente en Paiporta", kind: "flood" },
      { slug: "lorca", label: "Flujo preferente en Lorca", kind: "flood" },
      { slug: "orihuela", label: "Flujo preferente en Orihuela", kind: "flood" },
      { slug: "valencia", label: "Flujo preferente en València", kind: "flood" }
    ],
    relatedSlugs: ["/es/guias/inundacion-frecuente-10-anos", "/es/guias/que-comprobar-antes-de-firmar-arras"]
  },
  {
    slug: "/en/guides/fast-water-flow-preferential-zone",
    lang: "en",
    pairSlug: "/es/guias/paso-rapido-del-agua-flujo-preferente",
    title: "Fast water flow zone (Zona de Flujo Preferente) in Spain: Spain's strictest flood layer",
    seoTitle: "Preferential Flow Zone in Spain Explained | Casa × Truth",
    description:
      "What Spain's Preferential Water Flow Zone (Zona de Flujo Preferente) means for building permits, ground floors, villas and insurance.",
    category: "Flood risk",
    readTime: "4 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check Preferential Flow Zone on any Spanish plot",
    directAnswer:
      "The fast water flow zone (Zona de Flujo Preferente) marks where floodwaters move with high velocity and depth. Under Spanish water law it carries the strictest limits on extensions, new basements and commercial-to-residential ground-floor conversions.",
    heroImage: {
      webp: "/img/guias/flujo-preferente.webp",
      jpg: "/img/guias/flujo-preferente.jpg",
      alt: "Isometric architectural cutaway of a fast-moving river channel running beside low houses and a garden wall",
      caption: "Fast-moving flood channel beside low buildings and basements."
    },
    diagramHtml: `<figure class="diagram-card"><figcaption class="diagram-cap">Standing plain floodwater vs high-velocity preferential flow channel</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Comparison between slow flood plain and high-velocity preferential water flow"><rect width="720" height="170" fill="#FFFFFF"/><rect x="26" y="24" width="320" height="122" fill="#F8FAFC" stroke="#475569"/><text x="42" y="48" font-size="12" font-weight="700" fill="#1446A0">Outer flood plain (slow water)</text><text x="42" y="70" font-size="11" fill="#475569"><tspan x="42" dy="0">Water rises gradually like a basin;</tspan><tspan x="42" dy="16">primarily threatens basements and garages.</tspan></text><rect x="374" y="24" width="320" height="122" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.6"/><text x="390" y="48" font-size="12" font-weight="700" fill="#B91C1C">Preferential flow (fast current)</text><text x="390" y="70" font-size="11" fill="#0B1220"><tspan x="390" dy="0">High-speed current that sweeps vehicles</tspan><tspan x="390" dy="16">and blocks extensions or ground conversions.</tspan></text><path d="M392 116 L512 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="512,111 522,116 512,121" fill="#B91C1C"/><path d="M542 116 L662 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="662,111 672,116 662,121" fill="#B91C1C"/></svg></figure>`,
    sectionsHtml: `
      <h2>Why velocity matters more than standing water</h2>
      <p>Fast current can sweep parked cars and pressure lower walls. In rural villas or ground-floor units, always ask a Spanish lawyer to pull municipal zoning clearance before paying any <a href="/en/guides/buying-property-spain-checklist">arras deposit</a>.</p>
    `,
    checklistTitle: "Essential legal and safety checks",
    checklistItems: [
      { title: "Obtain municipal urban certificate", detail: "Confirm full legality and allowed works before committing funds." },
      { title: "Check rural vs consolidated urban status", detail: "Rural plots inside preferential flow face severe permit restrictions." }
    ],
    faqs: [
      { q: "Can I convert a ground-floor shop into an apartment here?", a: "River basin authorities frequently oppose residential conversions inside the Preferential Flow Zone." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Flood map València", kind: "flood" },
      { slug: "malaga", label: "Flood map Málaga", kind: "flood" }
    ],
    relatedSlugs: ["/en/guides/spain-flood-map-explained", "/en/guides/buying-property-spain-checklist"]
  },
  {
    slug: "/es/guias/riesgo-sismico-terreno-viviendas-espana",
    lang: "es",
    pairSlug: "/en/guides/seismic-risk-ground-spain-homes",
    title: "Riesgo sísmico del terreno en España: qué significa la cifra en g y el año 2002",
    seoTitle: "Riesgo sísmico por municipio en España | Casa × Truth",
    description:
      "Cómo leer la aceleración sísmica oficial (0,04 g a 0,15 g) al comprar piso en España, comparar ciudades y revisar edificios posteriores a 2002.",
    category: "Subsuelo y estructura",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Consulta el valor sísmico exacto de tu municipio y calle",
    directAnswer:
      "La norma sísmica española mide cuánto empujaría de lado el suelo en un terremoto probable usando una fracción de la gravedad (g). Por debajo de 0,04 g el riesgo es mínimo; entre 0,04 y 0,07 g es leve; y a partir de 0,08 g (sobre todo en el sureste y Granada) la norma sismorresistente se aplica siempre (desde 0,04 g se aplica, pero por debajo de 0,08 g exime a muchos edificios de viviendas corrientes).",
    heroImage: {
      webp: "/img/guias/riesgo-sismico.webp",
      jpg: "/img/guias/riesgo-sismico.jpg",
      alt: "Corte isométrico de un edificio antiguo de ladrillo y uno moderno de hormigón sobre ondas sísmicas subterráneas",
      caption: "Edificio anterior y edificio con estructura sismorresistente sobre capas del terreno."
    },
    diagramHtml: SVG_SEISMIC,
    sectionsHtml: `
      <h2>Qué significa 0,07 g sin fórmulas de ingeniería</h2>
      <p>Imagina la gravedad normal (1,00 g) que te mantiene pegado al suelo. Una aceleración sísmica de 0,07 g significa que, en el terremoto de diseño para esa ciudad, la sacudida lateral máxima equivale al 7 % del peso del edificio. En la mayor parte del arco mediterráneo (como <a href="/es/radiografia-vivienda/valencia">València</a> con 0,06 g a 0,07 g) es un nivel leve, mientras en Madrid o Bilbao ni siquiera supera el 0,04 g mínimo.</p>
      <p>La frontera clave de la ley española (norma sismorresistente NCSE-02) está en <strong>0,08 g</strong>. Municipios como <a href="/es/radiografia-vivienda/alicante">Alicante</a>, <a href="/es/radiografia-vivienda/murcia">Murcia</a>, Lorca o Granada superan esa cifra (entre 0,10 g y 0,23 g), lo que obliga a armar pilares y nudos con acero extra.</p>

      <h2>Por qué el año de construcción importa tanto si superas 0,08 g</h2>
      <p>En Casa × Truth cruzamos el dato sísmico del municipio con el año real del edificio en Catastro. Si la zona marca más de 0,08 g y el bloque se levantó después de 2002, ya aplica la norma moderna actual. Si es un edificio anterior a los años ochenta en zona sísmica moderada o alta, merece fijarse en la Inspección Técnica del Edificio (ITE) y evitar pilares modificados en locales bajos.</p>
    `,
    checklistTitle: "Qué revisar si tu municipio marca 0,08 g o más",
    checklistItems: [
      { title: "Compara el año del edificio con 2002", detail: "Desde octubre de 2002 rige la norma sísmica NCSE-02 con mayor exigencia en pilares." },
      { title: "Mira si hay locales comerciales en planta baja", detail: "Los llamados bajos diáfanos con pocos tabiques en edificios antiguos sufren más si no están bien reforzados lateralmente." },
      { title: "Pide la Inspección Técnica del Edificio (ITE o IEE)", detail: "En fincas de más de 50 años, comprueba que la estructura de hormigón o muros de carga pasó la inspección sin patologías." },
      { title: "Mantén póliza de hogar activa para cobertura del Consorcio", detail: "Tener seguro privado vigente garantiza que el Consorcio cubra daños por terremoto sin importar la provincia." }
    ],
    faqs: [
      { q: "¿Es peligroso vivir en una ciudad con 0,06 o 0,07 g como València o Málaga?", a: "No. Es riesgo sísmico leve, por debajo de 0,08 g, donde la norma sismorresistente (que se aplica desde 0,04 g) exime a muchos edificios de viviendas corrientes." },
      { q: "¿El seguro del hogar en España cubre terremotos?", a: "Sí, al igual que las inundaciones, los daños por terremoto los cubre el Consorcio de Compensación de Seguros si tienes póliza privada en vigor." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Sismicidad en València", kind: "property" },
      { slug: "alicante", label: "Sismicidad en Alicante", kind: "property" },
      { slug: "murcia", label: "Sismicidad en Murcia", kind: "property" },
      { slug: "granada", label: "Sismicidad en Granada", kind: "property" }
    ],
    relatedSlugs: ["/es/guias/mapa-gas-radon-espana-viviendas", "/es/guias/que-comprobar-antes-de-firmar-arras"]
  },
  {
    slug: "/en/guides/seismic-risk-ground-spain-homes",
    lang: "en",
    pairSlug: "/es/guias/riesgo-sismico-terreno-viviendas-espana",
    title: "Seismic ground risk in Spain: what 'g' values and the 2002 building code mean",
    seoTitle: "Spanish Seismic Risk Map (NCSE-02) Explained | Casa × Truth",
    description:
      "How to read Spanish seismic ground acceleration (0.04 g to 0.15 g) and why post-2002 buildings matter on the southern coast.",
    category: "Subsoil & structure",
    readTime: "4 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check seismic ground acceleration for any Spanish street",
    directAnswer:
      "Spain's seismic code measures expected lateral ground shaking as a fraction of Earth's gravity (g). Below 0.04 g is minimal, 0.04 to 0.07 g is mild, and from 0.08 g upward (parts of Alicante, Murcia, Malaga and Granada) the seismic code always applies (it applies from 0.04 g, but below 0.08 g it exempts many ordinary residential buildings).",
    heroImage: {
      webp: "/img/guias/riesgo-sismico.webp",
      jpg: "/img/guias/riesgo-sismico.jpg",
      alt: "Isometric architectural cutaway of an older masonry apartment block and a modern concrete frame building over underground seismic waves",
      caption: "Older masonry block vs modern reinforced concrete frame above bedrock."
    },
    diagramHtml: SVG_SEISMIC_EN,
    sectionsHtml: `
      <h2>What 0.07 g means in plain English</h2>
      <p>Think of 1.00 g as normal gravity. A rating of 0.07 g means peak sideways ground acceleration equals 7% of gravity, which is mild. Cities like <a href="/en/spain-property-check/madrid">Madrid</a> or <a href="/en/spain-property-check/barcelona">Barcelona</a> sit below 0.04 g, while <a href="/en/spain-property-check/alicante">Alicante</a> or Granada exceed the 0.08 g threshold requiring reinforced concrete framing in post-2002 construction.</p>
    `,
    checklistTitle: "Checks when a municipality reads 0.08 g or above",
    checklistItems: [
      { title: "Compare Cadastre built year vs 2002", detail: "Post-2002 buildings incorporate Spain's NCSE-02 seismic reinforcement rules." },
      { title: "Check building inspection (ITE) on older stock", detail: "Verify structural concrete status on properties over 50 years old." }
    ],
    faqs: [
      { q: "Does standard Spanish home insurance cover earthquakes?", a: "Yes, Spain's Consorcio de Compensación de Seguros covers seismic damage when you maintain an active private home policy." }
    ],
    cityLinks: [
      { slug: "alicante", label: "Seismic check Alicante", kind: "property" },
      { slug: "valencia", label: "Seismic check València", kind: "property" },
      { slug: "malaga", label: "Seismic check Málaga", kind: "property" }
    ],
    relatedSlugs: ["/en/guides/buying-property-spain-checklist", "/en/guides/spain-flood-map-explained"]
  },
  {
    slug: "/es/guias/calidad-del-aire-viviendas-indice-europeo",
    lang: "es",
    pairSlug: "/en/guides/air-quality-index-spain-homes",
    title: "Calidad del aire al elegir piso: cómo leer el índice europeo de 0 a 100",
    seoTitle: "Calidad del aire (0-100) al comprar piso | Casa × Truth",
    description:
      "Por qué en el índice europeo de calidad del aire 0 es aire puro y 100 contaminado, cómo influye vivir en grandes avenidas y cómo ventilar.",
    category: "Salud y entorno",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-09",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Consulta el índice de aire hoy en tu calle",
    directAnswer:
      "El Índice Europeo de Calidad del Aire funciona al revés que una nota de colegio: cuanto más cerca de 0, más limpio es el aire. Por debajo de 25 indica aire muy limpio; entre 26 y 50 es bueno (la media urbana habitual en España ronda 35); y a partir de 60 conviene cuidar los horarios de ventilación si la casa da a una gran avenida.",
    heroImage: {
      webp: "/img/guias/calidad-aire.webp",
      jpg: "/img/guias/calidad-aire.jpg",
      alt: "Sección de una avenida arbolada con tráfico rodado abajo y corrientes de aire limpio sobre los balcones superiores",
      caption: "Partículas de tráfico a ras de calzada frente a ventilación en plantas altas."
    },
    diagramHtml: SVG_AIR,
    sectionsHtml: `
      <h2>Qué mide realmente este número</h2>
      <p>La lectura combina partículas finas en suspensión (PM2,5 y PM10), dióxido de nitrógeno del tráfico diésel y ozono superficial. En barrios junto al mar o con brisa constante, como buena parte de <a href="/es/radiografia-vivienda/valencia">València</a> o <a href="/es/radiografia-vivienda/palma">Palma</a>, suele moverse entre 15 y 30 en días normales. En días sin viento dentro de grandes áreas urbanas como <a href="/es/radiografia-vivienda/madrid">Madrid</a> o <a href="/es/radiografia-vivienda/barcelona">Barcelona</a> puede subir por encima de 50.</p>

      <h2>Cómo se relaciona con el ruido y la orientación</h2>
      <p>Una calle con mucho tráfico rodado suele juntar dos molestias a la vez: más de 60 dB de <a href="/es/guias/como-saber-si-una-calle-es-ruidosa">ruido exterior</a> y más polvo fino en los alféizares. Si compras en una avenida principal, busca siempre pisos con ventanas a calle y a patio interior para renovar el aire desde la fachada trasera.</p>
    `,
    checklistTitle: "Qué mirar en la visita respecto al aire del piso",
    checklistItems: [
      { title: "Ventilación cruzada hacia patio interior", detail: "Permite renovar el aire sin abrir directamente sobre carriles de autobús o semáforos." },
      { title: "Hollín en marcos exteriores", detail: "Pasar un dedo por la barandilla del balcón revela en segundos cuánto polvo de tráfico sube a esa planta." },
      { title: "Distancia a cruces semaforizados", detail: "Los coches parados acelerando emiten picos de dióxido de nitrógeno en primeras y segundas plantas." },
      { title: "Compara días laborables frente al domingo", detail: "Si visitas el piso en fin de semana, vuelve un martes a primera hora para notar el tráfico real." }
    ],
    faqs: [
      { q: "¿Si marca 25 sobre 100 es mala nota?", a: "Todo lo contrario: 0 es aire puro y 100 muy contaminado. Un 25 sobre 100 es aire muy limpio." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Aire y ruido en Madrid", kind: "property" },
      { slug: "barcelona", label: "Aire y ruido en Barcelona", kind: "property" },
      { slug: "valencia", label: "Aire y ruido en València", kind: "property" }
    ],
    relatedSlugs: ["/es/guias/como-saber-si-una-calle-es-ruidosa", "/es/guias/mejor-orientacion-piso-sol-invierno"]
  },
  {
    slug: "/en/guides/air-quality-index-spain-homes",
    lang: "en",
    pairSlug: "/es/guias/calidad-del-aire-viviendas-indice-europeo",
    title: "Air quality index when buying a flat in Spain: how the 0 to 100 European scale works",
    seoTitle: "Spain Air Quality Index (0-100) Guide | Casa × Truth",
    description:
      "Why 0 means purest air and 100 heavy pollution on the EU index, and how street traffic and cross-ventilation affect indoor air.",
    category: "Health & environment",
    readTime: "4 min read",
    updatedIso: "2026-12-09",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check live air quality at any Spanish address",
    directAnswer:
      "Unlike a school grade, the European Air Quality Index counts up from clean to polluted: 0 to 25 is very clean air, 26 to 50 is good (typical Spanish cities average around 35), and above 60 indicates noticeable urban pollution where courtyard cross-ventilation helps.",
    heroImage: {
      webp: "/img/guias/calidad-aire.webp",
      jpg: "/img/guias/calidad-aire.jpg",
      alt: "Cross-section of a Spanish tree-lined avenue with street traffic below and cleaner air currents above upper balconies",
      caption: "Street-level traffic particulates vs cleaner airflow along upper floors."
    },
    diagramHtml: SVG_AIR_EN,
    sectionsHtml: `
      <h2>Why lower numbers mean fresher air</h2>
      <p>The reading tracks fine traffic particulates (PM2.5, PM10) and nitrogen dioxide. Coastal cities like <a href="/en/spain-property-check/valencia">València</a> or <a href="/en/spain-property-check/palma">Palma</a> regularly read 15 to 30, while calm winter days in <a href="/en/spain-property-check/madrid">Madrid</a> or <a href="/en/spain-property-check/barcelona">Barcelona</a> can rise higher.</p>
    `,
    checklistTitle: "Air checks during a property viewing",
    checklistItems: [
      { title: "Check courtyard cross-ventilation", detail: "Dual-aspect apartments let you air bedrooms away from busy street traffic." },
      { title: "Inspect balcony railings for soot", detail: "Dark dust buildup quickly shows how much street particulate reaches that floor." }
    ],
    faqs: [
      { q: "Is 25 out of 100 good or bad?", a: "Very good. Lower is cleaner on the European index, so 25 means very clean air." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Property check Madrid", kind: "property" },
      { slug: "barcelona", label: "Property check Barcelona", kind: "property" },
      { slug: "valencia", label: "Property check València", kind: "property" }
    ],
    relatedSlugs: ["/en/guides/buying-property-spain-checklist", "/en/guides/spain-flood-map-explained"]
  }
];
