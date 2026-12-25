import type { Env } from "./types";
import { EXTRA_GUIDES } from "./guides-extra";
import { LANGS, MUNI_INDEX_PATHS, PSEO_SLUGS, routePath, tx, type Lang } from "./langs";
import { GUIDE_DE_FI_SLUGS } from "./guide-slugs";
import { LANG_MENU_CSS, hreflangLinks, renderLangMenu } from "./langmenu";
import { GUIDES_DE_1 } from "./guides-de-1";
import { GUIDES_DE_2 } from "./guides-de-2";
import { GUIDES_DE_3 } from "./guides-de-3";
import { GUIDES_DE_4 } from "./guides-de-4";
import { GUIDES_FI_1 } from "./guides-fi-1";
import { GUIDES_FI_2 } from "./guides-fi-2";
import { GUIDES_FI_3 } from "./guides-fi-3";
import { GUIDES_FI_4 } from "./guides-fi-4";
import { GUIDES_SEMANA2 } from "./guides-semana2";
import { GUIDES_SEMANA3 } from "./guides-semana3";
import { GUIDES_SEMANA4 } from "./guides-semana4";
import { GUIDES_SEMANA5 } from "./guides-semana5";
import { GUIDES_SEMANA6 } from "./guides-semana6";
import { GUIDES_SEMANA7 } from "./guides-semana7";
import { GUIDES_SEMANA8 } from "./guides-semana8";
import { GUIDES_SEMANA9 } from "./guides-semana9";
import { isLive, type ScheduledUrl } from "./schedule";

export interface GuideFaq {
  q: string;
  a: string;
}

export interface CityLink {
  slug: string;
  label: string;
  kind: "flood" | "property";
}

import { legalHref } from "./legal-paths";

export interface GuideDef {
  slug: string;
  lang: Lang;
  pairSlug?: string;
  title: string;
  seoTitle: string;
  description: string;
  category: string;
  readTime: string;
  updatedIso: string;
  updatedHuman: string;
  searchPlaceholder: string;
  directAnswer: string;
  diagramHtml: string;
  sectionsHtml: string;
  checklistTitle: string;
  checklistItems: { title: string; detail: string }[];
  faqs: GuideFaq[];
  cityLinks: CityLink[];
  relatedSlugs: string[];
  /** Ilustración editorial opcional (16:9, sin texto, sirve para ES/EN y og:image). */
  heroImage?: {
    webp: string;
    jpg: string;
    alt: string;
    caption?: string;
  };
  /** AAAA-MM-DD (Madrid). Antes de esa fecha la guía no existe en ningún sitio. */
  publishAt?: string;
}

export function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SVG_FLOOD = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Cómo escalan los 5 niveles oficiales de inundación sobre un edificio residencial</figcaption>
  <svg viewBox="0 0 720 260" class="guide-svg" role="img" aria-label="Esquema comparativo de los 5 niveles oficiales de inundación sobre garaje y plantas bajas">
    <rect x="0" y="0" width="720" height="260" fill="#FFFFFF" />
    <!-- Ground line -->
    <line x1="20" y1="184" x2="700" y2="184" stroke="#0B1220" stroke-width="2" />
    <!-- Underground garage -->
    <rect x="52" y="184" width="160" height="54" fill="#F1F5F9" stroke="#475569" stroke-width="1.5" />
    <text x="132" y="215" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Garaje / Sótano</text>
    <!-- Ground floor and upper floor -->
    <rect x="52" y="116" width="160" height="68" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="154" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Planta baja / Portal</text>
    <rect x="52" y="54" width="160" height="62" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="88" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Primera planta</text>
    <polygon points="44,54 132,20 220,54" fill="#0B1220" />
    <!-- Water bands on the right -->
    <rect x="248" y="160" width="444" height="24" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="260" y="176" font-size="11.5" font-weight="600" fill="#1446A0">Avenida frecuente (cada 10 años): poca altura de agua en calle y rampas</text>

    <rect x="248" y="128" width="444" height="26" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.3" />
    <text x="260" y="145" font-size="11.5" font-weight="700" fill="#0B1220">Inundación importante (cada 100 años): referencia de seguros y bancos</text>

    <rect x="248" y="96" width="444" height="26" fill="#F8FAFC" stroke="#475569" stroke-width="1" stroke-dasharray="4 3" />
    <text x="260" y="113" font-size="11.5" font-weight="600" fill="#475569">Inundación excepcional (500 años) y marea extrema costera</text>

    <rect x="248" y="42" width="444" height="44" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5" />
    <text x="260" y="61" font-size="11.8" font-weight="700" fill="#B91C1C">Zona de paso rápido del agua (corriente principal)</text>
    <text x="260" y="78" font-size="11" fill="#475569">Mucha velocidad y altura de agua: limita ampliaciones y exige revisar cimientos</text>
  </svg>
</figure>`;

const SVG_FLOOD_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">How Spain's five official MITECO flood layers relate to garage and ground-floor risk</figcaption>
  <svg viewBox="0 0 720 260" class="guide-svg" role="img" aria-label="Five official Spanish MITECO flood return layers against building floors">
    <rect x="0" y="0" width="720" height="260" fill="#FFFFFF" />
    <line x1="20" y1="184" x2="700" y2="184" stroke="#0B1220" stroke-width="2" />
    <rect x="52" y="184" width="160" height="54" fill="#F1F5F9" stroke="#475569" stroke-width="1.5" />
    <text x="132" y="215" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Basement / Garage</text>
    <rect x="52" y="116" width="160" height="68" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="154" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Ground Floor</text>
    <rect x="52" y="54" width="160" height="62" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="88" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Upper Story</text>
    <polygon points="44,54 132,20 220,54" fill="#0B1220" />

    <rect x="248" y="160" width="444" height="24" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="260" y="176" font-size="11.5" font-weight="600" fill="#1446A0">Frequent flood (every 10 years): street flooding and garage ramp entry</text>

    <rect x="248" y="128" width="444" height="26" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.3" />
    <text x="260" y="145" font-size="11.5" font-weight="700" fill="#0B1220">Major flood (every 100 years): primary benchmark for insurers and lenders</text>

    <rect x="248" y="96" width="444" height="26" fill="#F8FAFC" stroke="#475569" stroke-width="1" stroke-dasharray="4 3" />
    <text x="260" y="113" font-size="11.5" font-weight="600" fill="#475569">Exceptional river flood (every 500 years) and extreme coastal surge</text>

    <rect x="248" y="42" width="444" height="44" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5" />
    <text x="260" y="61" font-size="11.8" font-weight="700" fill="#B91C1C">Fast water flow zone (Preferential Flow)</text>
    <text x="260" y="78" font-size="11" fill="#475569">Fast current and deep water channel: strict municipal building rules</text>
  </svg>
</figure>`;

const SVG_NOISE = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Escala real de ruido nocturno en fachada frente al umbral recomendado por la Organización Mundial de la Salud (45 dB)</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Barra continua de decibelios desde verde hasta rojo con el umbral nocturno OMS de 45 dB">
    <defs>
      <linearGradient id="noiseGradGuide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#15803D" />
        <stop offset="35%" stop-color="#0F766E" />
        <stop offset="68%" stop-color="#1446A0" />
        <stop offset="100%" stop-color="#B91C1C" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <text x="36" y="34" font-size="12" font-weight="700" fill="#15803D">35 dB</text>
    <text x="180" y="34" font-size="12" font-weight="700" fill="#0F766E">45 dB (límite nocturno OMS)</text>
    <text x="390" y="34" font-size="12" font-weight="700" fill="#1446A0">55 dB</text>
    <text x="535" y="34" font-size="12" font-weight="700" fill="#B91C1C">65 dB</text>
    <text x="646" y="34" font-size="12" font-weight="700" fill="#B91C1C">75+ dB</text>
    <rect x="36" y="48" width="648" height="22" rx="2" fill="url(#noiseGradGuide)" />
    <line x1="230" y1="42" x2="230" y2="96" stroke="#0B1220" stroke-width="2" />
    <text x="236" y="92" font-size="11.5" font-weight="700" fill="#0B1220">Límite saludable para dormir con ventana entreabierta</text>

    <rect x="36" y="114" width="204" height="54" fill="#ECFDF5" stroke="#15803D" stroke-width="1" />
    <text x="48" y="136" font-size="12" font-weight="700" fill="#15803D">Calle tranquila (hasta 49 dB)</text>
    <text x="48" y="155" font-size="11" fill="#475569">Ventana normal suficiente</text>

    <rect x="258" y="114" width="204" height="54" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="270" y="136" font-size="12" font-weight="700" fill="#1446A0">Tráfico medio (50 a 62 dB)</text>
    <text x="270" y="155" font-size="11" fill="#475569">Necesita doble acristalamiento</text>

    <rect x="480" y="114" width="204" height="54" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1" />
    <text x="492" y="136" font-size="12" font-weight="700" fill="#B91C1C">Avenida o ronda (63+ dB)</text>
    <text x="492" y="155" font-size="11" fill="#475569">Exige vidrio acústico laminado</text>
  </svg>
</figure>`;

const SVG_SUN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Por qué un piso bajo con orientación sur puede perder el sol de invierno</figcaption>
  <svg viewBox="0 0 720 245" class="guide-svg" role="img" aria-label="Comparación de ángulo solar entre junio a 73 grados y diciembre a 27 grados frente a un edificio vecino">
    <rect x="0" y="0" width="720" height="245" fill="#FFFFFF" />
    <line x1="24" y1="205" x2="696" y2="205" stroke="#0B1220" stroke-width="2" />
    <!-- Building across street -->
    <rect x="130" y="74" width="90" height="131" fill="#E2E8F0" stroke="#475569" stroke-width="1.5" />
    <text x="175" y="142" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Bloque vecino</text>
    <text x="175" y="158" text-anchor="middle" font-size="10.5" fill="#475569">(7 plantas enfrente)</text>

    <!-- Target building -->
    <rect x="330" y="88" width="110" height="117" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <line x1="330" y1="145" x2="440" y2="145" stroke="#CBD5E1" stroke-width="1" />
    <line x1="330" y1="175" x2="440" y2="175" stroke="#CBD5E1" stroke-width="1" />
    <rect x="330" y="175" width="32" height="30" fill="#EFF6FF" />
    <text x="385" y="120" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">Ático y plantas altas</text>
    <text x="385" y="194" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">Bajo / 1º en sombra</text>

    <!-- Summer sun ray 73 deg -->
    <line x1="255" y1="22" x2="365" y2="175" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3" />
    <circle cx="255" cy="24" r="9" fill="#0F766E" />
    <text x="272" y="29" font-size="11.5" font-weight="700" fill="#0F766E">Sol de junio (~73°): entra por encima del bloque</text>

    <!-- Winter sun ray 27 deg blocked -->
    <line x1="56" y1="104" x2="130" y2="128" stroke="#1446A0" stroke-width="2.5" />
    <line x1="130" y1="128" x2="330" y2="193" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="4 4" />
    <circle cx="52" cy="102" r="8" fill="#1446A0" />
    <text x="466" y="114" font-size="11.5" font-weight="700" fill="#0B1220">Sol de diciembre (~27°)</text>
    <text x="466" y="132" font-size="11" fill="#475569">Al ir más bajo sobre el horizonte,</text>
    <text x="466" y="148" font-size="11" fill="#475569">el bloque de enfrente tapa la luz</text>
    <text x="466" y="164" font-size="11" fill="#475569">en las plantas inferiores durante</text>
    <text x="466" y="180" font-size="11" fill="#475569">casi cuatro meses al año.</text>
  </svg>
</figure>`;

const SVG_RADON = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Por dónde entra el gas radón en un edificio según el nivel de la vivienda</figcaption>
  <svg viewBox="0 0 720 220" class="guide-svg" role="img" aria-label="Entrada de gas radón desde el subsuelo granítico hacia sótanos, plantas bajas y plantas altas">
    <rect x="0" y="0" width="720" height="220" fill="#FFFFFF" />
    <!-- Subsoil -->
    <rect x="24" y="156" width="672" height="46" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <text x="42" y="184" font-size="11.5" font-weight="600" fill="#475569">Subsuelo natural (mayor concentración en suelos graníticos y pizarrosos)</text>
    <!-- House section -->
    <rect x="86" y="34" width="210" height="122" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <line x1="86" y1="76" x2="296" y2="76" stroke="#CBD5E1" stroke-width="1.2" />
    <line x1="86" y1="116" x2="296" y2="116" stroke="#CBD5E1" stroke-width="1.2" />
    <rect x="88" y="117" width="206" height="38" fill="#FEF2F2" />
    <text x="191" y="60" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0F766E">3ª planta o más: muy diluido</text>
    <text x="191" y="100" text-anchor="middle" font-size="11.5" font-weight="600" fill="#1446A0">1ª planta: ventilación fácil</text>
    <text x="191" y="140" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Bajo / Sótano: mayor acumulación</text>
    <!-- Up arrows from soil -->
    <path d="M130 170 L130 144 M191 170 L191 144 M252 170 L252 144" stroke="#B91C1C" stroke-width="2" />
    <text x="330" y="64" font-size="12" font-weight="700" fill="#0B1220">Qué significan las zonas del Código Técnico</text>
    <text x="330" y="88" font-size="11.5" fill="#475569">Fuera de la lista: sin exigencia.</text>
    <text x="330" y="110" font-size="11.5" fill="#1446A0">Zona I: protección en obra nueva.</text>
    <text x="330" y="132" font-size="11.5" font-weight="600" fill="#B91C1C">Zona II: protección reforzada en obra nueva.</text>
  </svg>
</figure>`;

const SVG_1956 = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Qué delata el Vuelo Americano de 1956 cuando lo deslizas sobre la foto aérea actual</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Comparación esquemática entre huerta y rambla en 1956 frente a urbanización moderna">
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <rect x="28" y="24" width="318" height="142" fill="#F8FAFC" stroke="#475569" stroke-width="1.5" />
    <text x="44" y="48" font-size="12.5" font-weight="700" fill="#0B1220">Foto aérea de 1956</text>
    <path d="M44 102 Q140 72 220 112 T330 96" fill="none" stroke="#1446A0" stroke-width="4" stroke-dasharray="6 4" />
    <text x="44" y="132" font-size="11.5" fill="#475569">Cauce natural, meandro de rambla,</text>
    <text x="44" y="148" font-size="11.5" fill="#475569">terreno húmedo o huerta sin encauzar.</text>

    <rect x="374" y="24" width="318" height="142" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="390" y="48" font-size="12.5" font-weight="700" fill="#1446A0">Foto aérea actual</text>
    <rect x="422" y="72" width="106" height="44" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.5" />
    <rect x="546" y="72" width="106" height="44" fill="#F1F5F9" stroke="#475569" stroke-width="1.2" />
    <text x="475" y="98" text-anchor="middle" font-size="11" font-weight="700" fill="#1446A0">Avenida y garajes</text>
    <text x="390" y="138" font-size="11.5" fill="#475569">El asfalto cubre la traza histórica, pero</text>
    <text x="390" y="154" font-size="11.5" fill="#475569">el agua tiende a buscar la zona baja original.</text>
  </svg>
</figure>`;

export const ALL_GUIDES: GuideDef[] = [
  {
    slug: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable",
    lang: "es",
    pairSlug: "/en/guides/spain-flood-map-explained",
    title: "Cómo saber si una casa o parcela está en zona inundable en España",
    seoTitle: "Cómo saber si una casa está en zona inundable",
    description:
      "Comprueba gratis y sin registro si una vivienda, garaje o parcela en España está en zona inundable oficial (10, 100 o 500 años).",
    category: "Agua e inundación",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-13",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Escribe calle y ciudad (ej. Calle Antic Regne Valencia 10, Paiporta)",
    directAnswer:
      "Mirar si hay un río cerca no sirve para descartar inundaciones: muchos barrios llanos se levantaron sobre antiguos barrancos hoy asfaltados por donde el agua vuelve a bajar cuando llueve fuerte. Para salir de dudas gratis y sin registro, escribe la dirección arriba (o márcala en el mapa) y cruza en segundos la ubicación del edificio con los 5 niveles oficiales de inundación en España.",
    heroImage: {
      webp: "/img/guias/casa-inundable.webp",
      jpg: "/img/guias/casa-inundable.jpg",
      alt: "Ilustración arquitectónica de un bloque de viviendas español junto a una rambla seca, con agua que inunda la calle, la rampa del garaje y la planta baja",
      caption: "Calle, garaje y planta baja bajo la subida de agua de una riada; las plantas altas siguen secas."
    },
    diagramHtml: SVG_FLOOD,
    sectionsHtml: `
      <h2>Por qué no basta con mirar si hay un río cerca</h2>
      <p>Muchas urbanizaciones y barrios enteros se levantaron durante décadas sobre antiguas ramblas secas, vegas o llanuras de huerta que hoy están completamente asfaltadas. A simple vista solo ves aceras llanas, pasos subterráneos y rampas de garaje. Cuando llega una lluvia torrencial o se desborda un barranco aguas arriba, el agua sigue la pendiente del terreno original sin entender de portales modernos.</p>
      <p>Por eso el mapa comercial de un portal inmobiliario nunca es suficiente. La referencia oficial en España la publica el Ministerio para la Transición Ecológica, pero manejar su visor por capas requiere saber qué probabilidad real tiene cada nivel y qué consecuencias tiene para tu hipoteca y tu póliza de hogar. Si prefieres explorar primero un barrio entero antes de mirar portales, puedes abrir el <a href="/es/mapa">mapa interactivo de inundación y ruido</a> o revisar municipios concretos como <a href="/es/zona-inundable/valencia">València</a> y <a href="/es/zona-inundable/paiporta">Paiporta</a>.</p>

      <h2>Qué significa cada uno de los 5 niveles oficiales de inundación</h2>
      <p>Cuando introduces una dirección en Casa × Truth o consultas los mapas oficiales, verás cinco escenarios ordenados por probabilidad real en una hipoteca de 30 años:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Nivel en el mapa oficial</th>
              <th>Qué probabilidad real tiene</th>
              <th>Qué implica al comprar o alquilar</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1. Paso rápido del agua (Zona de Flujo Preferente)</td>
              <td>Es el carril principal por donde el agua corre con mucha fuerza y altura cuando se desborda un cauce.</td>
              <td>Es el nivel más delicado: la corriente puede arrastrar vehículos y dañar muros. Los ayuntamientos restringen obras, sótanos o convertir locales en vivienda.</td>
            </tr>
            <tr>
              <td>2. Inundación frecuente (retorno de 10 años)</td>
              <td>10 % de probabilidad cada año (un 96 % de probabilidad de vivir al menos una en 30 años).</td>
              <td>El agua alcanza con frecuencia calles bajas, rampas de garaje, trasteros y el foso del ascensor en sótano.</td>
            </tr>
            <tr>
              <td>3. Inundación importante (retorno de 100 años)</td>
              <td>1 % de probabilidad cada año (un 26 % de probabilidad acumulada durante una hipoteca de 30 años).</td>
              <td>Es la línea que miran bancos y aseguradoras. El banco suele dar hipoteca en suelo urbano legal, pero el tasador dejará el aviso por escrito en su informe.</td>
            </tr>
            <tr>
              <td>4. Inundación excepcional (retorno de 500 años)</td>
              <td>0,2 % de probabilidad cada año (un 6 % acumulado en 30 años), ligada a lluvias históricas extremas.</td>
              <td>Permite vivir con normalidad, pero en plantas bajas o casas unifamiliares conviene colocar el cuadro eléctrico alto y revisar si la acera frena el agua antes del garaje.</td>
            </tr>
            <tr>
              <td>5. Temporal extremo de costa (retorno de 500 años)</td>
              <td>Subida temporal del mar y oleaje fuerte en grandes temporales de primera línea de playa.</td>
              <td>Afecta sobre todo a garajes y sótanos cercanos al paseo marítimo: el agua salada estropea rápido cuadros eléctricos, motores de puertas y ascensores.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Qué cambia según compres un garaje, una planta baja o un piso alto</h2>
      <p>Estar en zona de crecida de 100 años no afecta igual a todos los compradores. En un tercero o quinto piso con acceso por portal elevado, el mayor riesgo práctico recae sobre los ascensores (foso en sótano), cuartos de contadores y la plaza de garaje. En cambio, en una vivienda unifamiliar o planta baja a la altura de la calle, una subida de 60 centímetros arruina tabiques, electrodomésticos y carpintería interior.</p>
      <p>Antes de firmar un contrato de reserva en un municipio afectado como <a href="/es/zona-inundable/catarroja">Catarroja</a> o <a href="/es/zona-inundable/zaragoza">Zaragoza</a>, conviene comparar siempre la mancha actual con la <a href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">foto aérea histórica del Vuelo Americano de 1956</a>. Ver qué había antes de urbanizar revela si el edificio pisa un antiguo meandro o si el desagüe natural de la calle cruza justo por la rampa del garaje.</p>

      <h2>Lo que el mapa limpio no descarta por sí solo</h2>
      <p>Que una dirección aparezca fuera de los cinco niveles oficiales de inundación es muy buena señal, pero recuerda un detalle importante: el mapa estatal estudia los ríos principales, ramblas y áreas costeras ya analizadas. En barrancos urbanos pequeños o zonas bajas donde corre el agua de lluvia sin estudio oficial incorporado, también conviene revisar los escalones de entrada de los portales vecinos, preguntar al administrador por atascos de alcantarillado y repasar esta <a href="/es/guias/que-comprobar-antes-de-firmar-arras">lista de comprobaciones antes de firmar arras</a>.</p>
    `,
    checklistTitle: "Qué comprobar en la visita y antes de firmar si la zona está cerca de un cauce",
    checklistItems: [
      {
        title: "Pendiente de la rampa del garaje",
        detail: "Comprueba si la acera tiene lomo de protección antes de la bajada o si la calle desagua directamente hacia la puerta del sótano."
      },
      {
        title: "Altura del cuarto eléctrico y ascensor",
        detail: "Si los contadores siguen en el primer sótano, una entrada de agua de medio metro corta la luz de toda la comunidad durante días."
      },
      {
        title: "Póliza comunitaria y Consorcio",
        detail: "En España los daños extraordinarios por inundación los indemniza el Consorcio de Compensación de Seguros si la póliza privada está al corriente de pago y bien asegurada."
      },
      {
        title: "Foto aérea histórica de 1956",
        detail: "Desliza la vista aérea de hace 70 años para comprobar si pasaba un brazo de acequia, un barranco o un camino hondo por debajo de la manzana."
      }
    ],
    faqs: [
      {
        q: "¿Se puede pedir hipoteca si la vivienda aparece dentro de la zona de 100 años?",
        a: "Sí, los bancos conceden hipotecas sobre viviendas legales consolidadas en suelo urbano, pero el tasador deja constancia del riesgo en el informe y conviene revisar antes qué cobertura incluye el seguro multirriesgo exigido."
      },
      {
        q: "¿Si el edificio aparece limpio en los 5 niveles es imposible que entre agua?",
        a: "El mapa oficial refleja desbordamientos de ríos, ramblas y costa modelados oficialmente, pero no garantiza frente a roturas de tuberías o lluvias locales en callejones sin desagüe suficiente."
      }
    ],
    cityLinks: [
      { slug: "valencia", label: "Mapa inundable València", kind: "flood" },
      { slug: "paiporta", label: "Mapa inundable Paiporta", kind: "flood" },
      { slug: "catarroja", label: "Mapa inundable Catarroja", kind: "flood" },
      { slug: "zaragoza", label: "Mapa inundable Zaragoza", kind: "flood" },
      { slug: "malaga", label: "Mapa inundable Málaga", kind: "flood" },
      { slug: "murcia", label: "Mapa inundable Murcia", kind: "flood" }
    ],
    relatedSlugs: [
      "/es/guias/foto-aerea-1956-vuelo-americano-terreno",
      "/es/guias/que-comprobar-antes-de-firmar-arras"
    ]
  },
  {
    slug: "/es/guias/como-saber-si-una-calle-es-ruidosa",
    lang: "es",
    title: "Cómo saber si una calle es ruidosa de verdad antes de comprar o alquilar",
    seoTitle: "Cómo saber si una calle es ruidosa | Casa × Truth",
    description:
      "Cómo leer los mapas oficiales de ruido (día y noche), qué significan 45, 55 o 65 dB según la OMS y por qué una visita de domingo engaña.",
    category: "Ruido y descanso",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-08",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Comprueba los decibelios (dB) de tu calle (ej. Camino de Ronda 100, Granada)",
    directAnswer:
      "Cruza la dirección con los Mapas Estratégicos de Ruido del Ministerio para la Transición Ecológica (sistema SICA), fijándote sobre todo en el ruido medio nocturno. Si supera los 45 decibelios (dB) recomendados por la Organización Mundial de la Salud o los 55 dB en vía urbana, abrir las ventanas de noche impedirá dormir sin aislamiento acústico.",
    heroImage: {
      webp: "/img/guias/calle-ruidosa.webp",
      jpg: "/img/guias/calle-ruidosa.jpg",
      alt: "Ilustración arquitectónica de una calle estrecha española de noche, con un autobús y una terraza de bar cuyo ruido sube hacia un dormitorio",
      caption: "El ruido de la calle sube por la fachada hasta el dormitorio: más fuerte a pie de calle, más suave arriba."
    },
    diagramHtml: SVG_NOISE,
    sectionsHtml: `
      <h2>El truco clásico de la visita en domingo y ventanas cerradas</h2>
      <p>La mayoría de las visitas inmobiliarias ocurren a media tarde o un sábado por la mañana con carpintería de doble cristal bien cerrada. En diez minutos hablando con el comercial apenas percibes un murmullo de fondo. El problema aparece el primer lunes laborable a las 7:30 de la mañana, o en julio cuando necesitas abrir las persianas para dormir y descubres que la avenida concentra autobuses urbanos y carga y descarga.</p>
      <p>En lugar de fiarte de sensaciones subjetivas, España dispone de mapas oficiales de contaminación acústica del Ministerio (llamados SICA) que miden el nivel medio anual en fachada tanto de día como de noche. Si quieres comparar calles enteras en ciudades como <a href="/es/radiografia-vivienda/madrid">Madrid</a> o <a href="/es/radiografia-vivienda/barcelona">Barcelona</a>, puedes activar también la capa acústica dentro de nuestro <a href="/es/mapa">mapa interactivo de riesgos</a>.</p>

      <h2>Cómo interpretar los decibelios (dB) en una fachada</h2>
      <p>Los decibelios (dB) no suben en línea recta, sino en escala logarítmica: cada 3 dB adicionales doblan la energía acústica, aunque eso no quiere decir que lo oigas el doble de fuerte. Para que el oído humano perciba el doble de volumen hace falta subir unos 10 dB: por eso pasar de 50 dB a 60 dB no es un veinte por ciento más de ruido, sino el doble de sonoridad percibida.</p>
      <p>La Organización Mundial de la Salud (OMS) sitúa en 45 dB el máximo nocturno recomendable para descansar sin microdespertares. Entre 46 y 54 dB una vivienda con buenas ventanas correderas o abatibles funciona bien con ellas cerradas. Por encima de 62 dB nocturnos, propias de rondas o grandes vías, solo dormirás en silencio si la fachada monta vidrio acústico especial con cámara y cajón de persiana aislado. Si estás comparando varios pisos finalistas, puedes ordenarlos juntos en el <a href="/es/comparador">comparador de 5 viviendas</a> junto con su <a href="/es/guias/mejor-orientacion-piso-sol-invierno">orientación solar en invierno</a>.</p>

      <h2>Por qué hay calles pequeñas sin datos en el mapa estatal</h2>
      <p>La normativa europea obliga a cartografiar grandes ejes viarios, ferrocarriles, aeropuertos y ciudades de más de 100.000 habitantes. Si una calle residencial secundaria aparece limpia o sin mancha de tráfico, suele ser buena señal respecto al tráfico pesado, aunque el mapa oficial no recoge el ruido puntual de terrazas de hostelería o recogida nocturna de residuos. Repasa también nuestra <a href="/es/guias/que-comprobar-antes-de-firmar-arras">guía de comprobaciones antes de firmar arras</a> antes de reservar.</p>
    `,
    checklistTitle: "Cuatro pruebas acústicas durante la segunda visita",
    checklistItems: [
      {
        title: "Pasa por la esquina a las 8:30 y a las 23:30",
        detail: "Comprueba si la fachada está junto a un semáforo en cuesta o parada de autobús, donde las arrancadas multiplican los picos nocturnos."
      },
      {
        title: "Mira el cajón de la persiana, no solo el vidrio",
        detail: "Un doble cristal de gran calidad pierde la mitad de su efecto si el registro de la persiana es hueco y comunica directo con la calle."
      },
      {
        title: "Distingue dormitorio a fachada o a patio de manzana",
        detail: "En pisos en calles de más de 60 dB, contar con dormitorios dando al patio interior cambia completamente la calidad del sueño."
      },
      {
        title: "Revisa si hay contenedores metálicos o locales bajo el dormitorio",
        detail: "El mapa de tráfico no mide el vaciado de vidrio a medianoche ni motores de aire acondicionado comercial en el entresuelo."
      }
    ],
    faqs: [
      {
        q: "¿Qué nivel de ruido nocturno es bueno en ciudad?",
        a: "Por debajo de 45 o 50 dB de noche se considera entorno residencial tranquilo en una ciudad española; a partir de 55 dB conviene invertir en cierres estancos."
      },
      {
        q: "¿El ruido sube menos en un séptimo piso que en un primero?",
        a: "El primer piso sufre más los golpes y tubos de escape próximos, pero en calles estrechas con bloques altos el efecto cañón rebota el ruido de tráfico y motos hasta plantas superiores."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Ruido y sol en Madrid", kind: "property" },
      { slug: "barcelona", label: "Ruido y sol en Barcelona", kind: "property" },
      { slug: "valencia", label: "Ruido y sol en València", kind: "property" },
      { slug: "sevilla", label: "Ruido y sol en Sevilla", kind: "property" },
      { slug: "bilbao", label: "Ruido y sol en Bilbao", kind: "property" },
      { slug: "alicante", label: "Ruido y sol en Alicante", kind: "property" }
    ],
    relatedSlugs: [
      "/es/guias/mejor-orientacion-piso-sol-invierno",
      "/es/guias/que-comprobar-antes-de-firmar-arras"
    ]
  },
  {
    slug: "/es/guias/mejor-orientacion-piso-sol-invierno",
    lang: "es",
    title: "Mejor orientación de un piso y por qué las sombras vecinas mandan en invierno",
    seoTitle: "Mejor orientación de piso y sombras en 3D | Casa × Truth",
    description:
      "Diferencias prácticas entre orientación sur, este, oeste y norte en España según el clima, y cómo ver en 3D si el edificio vecino quita el sol.",
    category: "Sol y confort",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-08",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Simula el sol y los edificios vecinos en 3D (ej. tu calle)",
    directAnswer:
      "La orientación sur y sureste suele ser la más equilibrada en la mayor parte de España porque aprovecha el sol bajo de invierno para templar la casa y limita el recalentamiento de verano. Aun así, un piso orientado al sur por debajo de la cuarta planta puede pasar el invierno entero a la sombra si el bloque de enfrente tiene la misma altura.",
    heroImage: {
      webp: "/img/guias/orientacion-sol-invierno.webp",
      jpg: "/img/guias/orientacion-sol-invierno.jpg",
      alt: "Ilustración arquitectónica de un edificio de viviendas con el sol bajo de invierno y la sombra de un bloque vecino más alto sobre las plantas bajas",
      caption: "Con el sol bajo de invierno, el edificio de enfrente puede dejar a oscuras las plantas bajas."
    },
    diagramHtml: SVG_SUN,
    sectionsHtml: `
      <h2>Por qué el anuncio dice "todo exterior muy luminoso" y en diciembre enciendes la luz a las cuatro</h2>
      <p>Casi todos los compradores miran una brújula en el móvil, ven que el salón apunta al sur y dan por hecho que tendrán sol todo el año. Eso solo se cumple si el cielo está despejado hacia el horizonte. En junio el sol sube en España por encima de los 70 grados de altura: los rayos caen casi verticales y entran hasta en calles estrechas. En diciembre y enero el sol apenas alcanza entre 25 y 30 grados al mediodía.</p>
      <p>Con esa inclinación tan baja, cualquier bloque de viviendas situado enfrente proyecta una sombra larga que cubre las plantas bajas, primeras y segundas durante tres o cuatro meses seguidos. Ver los edificios reales de la manzana en 3D y mover el mes a diciembre revela al instante si ese salón luminoso de verano se convierte en una habitación fría en invierno, algo clave en cascos densos como <a href="/es/radiografia-vivienda/madrid">Madrid</a>, <a href="/es/radiografia-vivienda/valencia">València</a> o <a href="/es/radiografia-vivienda/bilbao">Bilbao</a>.</p>

      <h2>Qué esperar de cada orientación según tu clima</h2>
      <p>La mejor orientación cambia entre la costa mediterránea o el valle del Guadalquivir y las ciudades frías del norte o la meseta. En climas con verano largo y húmedo, una orientación oeste pura castiga mucho por la tarde porque el muro acumula calor desde las 14:00 hasta que anochece justo antes de irte a dormir. Además de la luz, conviene cruzar esta orientación con el <a href="/es/guias/como-saber-si-una-calle-es-ruidosa">ruido exterior de la calle</a> antes de elegir planta o patio interior.</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Orientación</th>
              <th>Cuándo da el sol</th>
              <th>Dónde encaja mejor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Sur / Sureste</td>
              <td>Mediodía y gran parte del día invernal.</td>
              <td>La opción más versátil en calefacción invernal y control con toldo en verano.</td>
            </tr>
            <tr>
              <td>Este</td>
              <td>Mañana fresca desde el amanecer hasta mediodía.</td>
              <td>Muy agradable en costas cálidas como València, Málaga o Palma.</td>
            </tr>
            <tr>
              <td>Oeste</td>
              <td>Tarde intensa desde primera hora hasta la puesta.</td>
              <td>Útil en zonas frías o muy nubladas del norte; exige buen toldo en el sur y este peninsular.</td>
            </tr>
            <tr>
              <td>Norte</td>
              <td>Luz difusa uniforme sin sol directo en fachada.</td>
              <td>Apreciada solo si buscas frescor estival o estudio con luz sin deslumbramiento, con buen aislamiento.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Placas solares en la junta de vecinos</h2>
      <p>Cuando una comunidad estudia colocar paneles solares en la azotea, no basta con calcular los kilovatios del tejado por superficie. Hay que comprobar las sombras que proyectan los torreones de ascensor y los edificios contiguos más altos en los meses cortos. Nuestra calculadora 3D te deja girar el edificio entero y sacar una hoja limpia para llevarla directamente a la junta, y también puedes repasar los pasos de compra en nuestra <a href="/es/guias/que-comprobar-antes-de-firmar-arras">lista previa antes de firmar arras</a>.</p>
    `,
    checklistTitle: "Qué comprobar sobre sol y factura energética antes de comprar",
    checklistItems: [
      {
        title: "Simula siempre las 12:30 de diciembre y las 17:30 de agosto",
        detail: "Son los dos extremos del año: invierno bajo con riesgo de sombra vecina y tarde tórrida de verano sobre fachada oeste."
      },
      {
        title: "Comprueba si la vivienda tiene ventilación cruzada",
        detail: "Un piso pasante con dos fachadas opuestas refresca gratis por la noche en verano sin depender doce horas del aire acondicionado."
      },
      {
        title: "Mide el ancho de la calle frente a la altura de enfrente",
        detail: "Como regla rápida en España, si el bloque de enfrente mide más alto que la anchura de la calle, tapará el sol invernal en plantas bajas."
      },
      {
        title: "No confundas claridad del cielo con sol directo",
        detail: "El primer día soleado puede dar mucha claridad difusa desde el cielo azul, pero solo el rayo solar directo calienta los metros del salón en enero."
      }
    ],
    faqs: [
      {
        q: "¿Cuántas horas de diferencia hay entre el norte y el sur de España en invierno?",
        a: "En diciembre las ciudades del sur superan en más de media hora diaria de luz natural a las del norte, además de contar con un sol varios grados más alto al mediodía."
      },
      {
        q: "¿Se puede saber si un edificio vecino quita el sol antes de visitarlo?",
        a: "Sí, usando la geometría oficial de Catastro de la finca y de las parcelas colindantes en el visor 3D puedes ver las sombras proyectadas mes a mes y hora a hora."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Visor solar 3D en Madrid", kind: "property" },
      { slug: "barcelona", label: "Visor solar 3D en Barcelona", kind: "property" },
      { slug: "valencia", label: "Visor solar 3D en València", kind: "property" },
      { slug: "malaga", label: "Visor solar 3D en Málaga", kind: "property" },
      { slug: "palma", label: "Visor solar 3D en Palma", kind: "property" },
      { slug: "bilbao", label: "Visor solar 3D en Bilbao", kind: "property" }
    ],
    relatedSlugs: [
      "/es/guias/como-saber-si-una-calle-es-ruidosa",
      "/es/guias/que-comprobar-antes-de-firmar-arras"
    ]
  },
  {
    slug: "/es/guias/mapa-gas-radon-espana-viviendas",
    lang: "es",
    pairSlug: "/en/guides/radon-map-spain-homes",
    title: "Gas radón en viviendas de España: cuándo importa según tu municipio y planta",
    seoTitle: "Mapa de gas radón en España por municipio | Casa × Truth",
    description:
      "Qué es el gas radón, qué significan las zonas I y II del Código Técnico (4.049 municipios) y en qué plantas de un edificio conviene medirlo.",
    category: "Subsuelo y salud",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-08",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Consulta si tu municipio figura en la lista oficial de radón",
    directAnswer:
      "El radón es un gas natural que sube desde determinados tipos de roca del subsuelo y puede concentrarse en sótanos, plantas bajas y chalets sin cámara ventilada. En España hay 4.049 municipios en la lista de radón del Código Técnico de la Edificación (zona I o zona II), donde la norma obliga a proteger los edificios nuevos; a partir de una segunda o tercera planta en altura el riesgo suele diluirse casi por completo.",
    heroImage: {
      webp: "/img/guias/radon-viviendas.webp",
      jpg: "/img/guias/radon-viviendas.jpg",
      alt: "Ilustración arquitectónica en corte de una casa española sobre terreno granítico, con gas radón subiendo desde el subsuelo hacia el sótano y una tubería de ventilación",
      caption: "El radón sube del terreno al sótano y la planta baja; sellar grietas y ventilar reduce la entrada."
    },
    diagramHtml: SVG_RADON,
    sectionsHtml: `
      <h2>Por qué se habla cada vez más del gas radón en compraventas</h2>
      <p>No huele, no se ve y no depende de que una vivienda sea vieja o esté mal cuidada: nace de forma natural en el subsuelo, sobre todo en terrenos graníticos, pizarrosos o con presencia de uranio natural. Galicia (<a href="/es/radiografia-vivienda/vigo">Vigo</a>, <a href="/es/radiografia-vivienda/a-coruna">A Coruña</a>, <a href="/es/radiografia-vivienda/ourense">Ourense</a>), amplias zonas de Castilla y León, <a href="/es/radiografia-vivienda/madrid">Madrid</a>, Extremadura y parte de Cataluña y Andalucía occidental concentran la mayor parte de los municipios clasificados oficialmente.</p>
      <p>La norma de protección frente al radón del Código Técnico de la Edificación (apartado DB HS 6) obliga ya a proteger las obras nuevas y grandes rehabilitaciones cuando el municipio figura dentro de las tablas oficiales del Consejo de Seguridad Nuclear (CSN). Sin embargo, millones de viviendas usadas anteriores a esa norma no llevan ninguna barrera en la base de hormigón del suelo (solera).</p>

      <h2>Cómo leer la zona de tu municipio sin alarmarse de más</h2>
      <p>Ver "Zona I" o "Zona II" en el resumen de Casa × Truth no convierte una casa en inhabitable ni significa que tu quinto piso esté contaminado. Solo indica que la norma obliga a proteger los edificios nuevos del municipio (con más medidas en zona II) y no da el nivel de una vivienda concreta: eso solo se sabe midiendo al menos 3 meses (CSN).</p>
      <p>Si compras un piso en altura, la renovación diaria abriendo ventanas y la distancia respecto al terreno reducen drásticamente cualquier concentración procedente del suelo. El caso donde sí merece atención real es en chalets adosados o aislados, semisótanos habitados y plantas bajas de edificios antiguos apoyados directo sobre tierra sin cámara de aire ventilada debajo. Si estás decidiendo entre un bajo y un piso alto, puedes usar el <a href="/es/comparador">comparador de hasta 5 viviendas</a> y revisar también la <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">guía de zonas inundables</a>.</p>

      <h2>Soluciones sencillas si te enamoras de una planta baja en zona II</h2>
      <p>Medir antes o justo después de la compra cuesta muy poco con detectores sencillos homologados durante dos o tres meses en invierno. Y si la medición supera los 300 becquerelios por metro cúbico (Bq/m³, la unidad que mide cuánto radón hay en el aire), que es el nivel de referencia que se recomienda no superar y no un límite legal para viviendas usadas, suele bastar con mejorar la ventilación bajo el suelo, sellar pasos de tuberías en el sótano o instalar un pequeño extractor de aire continuo en la cámara inferior. Añade esta comprobación a tu <a href="/es/guias/que-comprobar-antes-de-firmar-arras">lista previa antes de firmar arras</a>. Para ver cuántos municipios de tu provincia están en la lista oficial, consulta el <a href="/es/datos/radon-municipios-espana">ranking de radón por provincia</a>.</p>
    `,
    checklistTitle: "Cuándo merece la pena pedir medición o revisar el suelo inferior",
    checklistItems: [
      {
        title: "Compras un chalet o una planta baja en zona I o zona II",
        detail: "El contacto directo con la cimentación convierte a estos inmuebles en los únicos donde el radón del subsuelo puede acumularse de verdad."
      },
      {
        title: "Edificios construidos antes de 2020 sin cámara ventilada",
        detail: "Pregúntale al arquitecto técnico o al propietario si existe cámara de aire ventilada bajo el suelo (forjado sanitario) de la vivienda."
      },
      {
        title: "Sótanos convertidos en habitación o teletrabajo",
        detail: "Si piensas pasar seis horas al día en un semisótano con poca ventilación natural en un municipio de la lista, mide primero."
      },
      {
        title: "Sube a un tercero o más y prioriza ventilar",
        detail: "En pisos en altura dentro de bloques modernos con garaje comunitario ventilado debajo, el gas apenas alcanza las plantas residenciales superiores."
      }
    ],
    faqs: [
      {
        q: "¿Es obligatorio entregar certificado de radón al vender una vivienda de segunda mano en España?",
        a: "No, la normativa española exige protección constructiva en obra nueva y determinadas rehabilitaciones en municipios de zona I y II, pero no impone un certificado previo de radón para vender un piso usado."
      },
      {
        q: "¿Si mi municipio no figura en la lista de radón, hace falta hacer algo?",
        a: "En municipios fuera de la lista del Código Técnico de la Edificación la norma no exige protección específica frente al radón en edificios nuevos. Eso no dice el nivel de una vivienda concreta, que solo se sabe midiendo."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Radón y sismicidad en Madrid", kind: "property" },
      { slug: "vigo", label: "Radón y sismicidad en Vigo", kind: "property" },
      { slug: "a-coruna", label: "Radón y sismicidad en A Coruña", kind: "property" },
      { slug: "ourense", label: "Radón y sismicidad en Ourense", kind: "property" },
      { slug: "pontevedra", label: "Radón y sismicidad en Pontevedra", kind: "property" },
      { slug: "salamanca", label: "Radón y sismicidad en Salamanca", kind: "property" }
    ],
    relatedSlugs: [
      "/es/guias/que-comprobar-antes-de-firmar-arras",
      "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable"
    ]
  },
  {
    slug: "/es/guias/foto-aerea-1956-vuelo-americano-terreno",
    lang: "es",
    title: "Vuelo Americano de 1956: mira qué había en tu calle antes de que existiera tu casa",
    seoTitle: "Vuelo Americano 1956: foto aérea antigua de tu calle",
    description:
      "Escribe tu dirección y compara gratis la foto aérea de 1956 con la de hoy. Aprende a reconocer ramblas, huertas y balsas que ya no se ven.",
    category: "Historia del terreno",
    readTime: "4 min de lectura",
    updatedIso: "2026-12-08",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Desliza 1956 frente a hoy en cualquier calle de España",
    directAnswer:
      "Escribe tu dirección en el buscador de esta página y, en la ficha, desliza la barra: a un lado verás tu calle en 1956 y al otro, hoy. La foto antigua es del Vuelo Americano, un vuelo militar de 1956 y 1957 que publica gratis el Instituto Geográfico Nacional. Hay foto de casi toda la Península y de Baleares; de Canarias, no.",
    heroImage: {
      webp: "/img/guias/foto-aerea-1956.webp",
      jpg: "/img/guias/foto-aerea-1956.jpg",
      alt: "Comparativa aérea entre un cauce antiguo de 1956 entre huertas y la manzana urbana actual construida encima",
      caption: "Izquierda: cauce y huertas en 1956. Derecha: edificios construidos hoy sobre el mismo trazado."
    },
    diagramHtml: SVG_1956,
    sectionsHtml: `
      <h2>Cómo ver tu calle en 1956, paso a paso</h2>
      <ol>
        <li>Escribe la dirección en el <a href="/es/">comprobador gratuito</a>. No hace falta registrarse.</li>
        <li>En la ficha, baja hasta "La parcela en 1956 y hoy".</li>
        <li>Arrastra la barra despacio. Busca primero algo que siga igual, como una iglesia, un cruce o la vía del tren, y oriéntate desde ahí.</li>
        <li>Mira también las manzanas de alrededor: el barranco casi nunca pasaba justo por tu portal.</li>
      </ol>
      <p>Si quieres ver más años, el IGN tiene su propio <a href="https://www.ign.es/web/comparador_pnoa/index.html" target="_blank" rel="noopener noreferrer">comparador de fotos aéreas</a> y una <a href="https://fototeca.cnig.es/" target="_blank" rel="noopener noreferrer">fototeca</a> con fotogramas antiguos.</p>

      <h2>Qué es el Vuelo Americano y por qué le sirve a quien compra</h2>
      <p>Entre enero de 1956 y noviembre de 1957, el servicio cartográfico del ejército de Estados Unidos fotografió desde el aire gran parte de España, justo antes de que las ciudades crecieran en los sesenta y setenta. Hoy el Instituto Geográfico Nacional (IGN) publica esas fotos encajadas sobre el mapa, con un detalle de entre medio metro y un metro por punto: se distinguen caminos, casas y cauces, pero no personas.</p>
      <p>Cuando miras una calle pavimentada hoy en día es casi imposible adivinar qué sostenía el suelo setenta años atrás. Al deslizar la capa de 1956 puedes ver con tus propios ojos si el residencial donde vas a meter tus ahorros descansaba entonces sobre terreno firme de secano o en medio de una hondonada donde desaguaba medio municipio, como sucede en muchas zonas de <a href="/es/zona-inundable/paiporta">Paiporta</a>, <a href="/es/zona-inundable/alfafar">Alfafar</a> o <a href="/es/zona-inundable/valencia">València</a>.</p>

      <h2>Cuatro señales visuales que conviene buscar en la foto antigua</h2>
      <p>No hace falta ser topógrafo para sacarle partido a la foto aérea histórica. Al mover la barra comparativa de la ficha de Casa × Truth fíjate en cuatro pistas muy claras:</p>
      <div class="checklist-grid">
        <div class="check-box">
          <h3>Bandas alargadas de vegetación o grava</h3>
          <p>En blanco y negro, las antiguas ramblas y arroyos se ven como cintas irregulares sin parcelas cuadradas dentro, cortando caminos rurales.</p>
        </div>
        <div class="check-box">
          <h3>Acequias, marjales y parcelas muy oscuras</h3>
          <p>El terreno encharcado de forma natural aparece más oscuro y parcelado en franjas estrechas típicas de huerta húmeda o arrozal antiguo.</p>
        </div>
        <div class="check-box">
          <h3>Viejas canteras, balsas o escombreras</h3>
          <p>Hundimientos cerrados que luego se rellenaron para edificar pueden provocar hundimientos desiguales del terreno y grietas en bajos o garajes con el paso de los años.</p>
        </div>
        <div class="check-box">
          <h3>Naves químicas o talleres antiguos</h3>
          <p>Si en 1956 la parcela mostraba depósitos industriales y se recalificó décadas después, merece mirar bien el historial urbanístico del solar.</p>
        </div>
      </div>

      <h2>Cómo combinar 1956 con el mapa actual de crecidas</h2>
      <p>La foto de 1956 es muy útil para ver cómo ha cambiado el barrio: si aparece un cauce antiguo, una acequia o una zona baja, tómalo como una pista de dónde mirar con más atención en los <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">cinco niveles oficiales de inundabilidad actual</a>. A veces la curva rara de una calle es la de un cauce antiguo. Otras veces la foto te da un punto extra que comprobar en visita si un pequeño cauce secundario nunca llegó a dibujarse en el mapa oficial. Puedes explorar directamente los barrios afectados en el <a href="/es/mapa">mapa interactivo</a> o revisar todo lo necesario en nuestra <a href="/es/guias/que-comprobar-antes-de-firmar-arras">guía antes de firmar arras</a>.</p>
    `,
    checklistTitle: "Cómo leer la comparativa 1956 frente a hoy en 60 segundos",
    checklistItems: [
      {
        title: "Mira cien metros alrededor del edificio, no solo el solar",
        detail: "Un barranco en 1956 que giraba justo en la manzana de atrás explica por qué entra agua por un garaje concreto."
      },
      {
        title: "Fíjate en puentes y alcantarillas viejas",
        detail: "Donde la carretera de 1956 mostraba un puente pequeño o un badén, había paso frecuente de agua."
      },
      {
        title: "Comprueba si hubo vías de tren o fábricas antiguas",
        detail: "Sirve tanto para entender rellenos del suelo como para valorar qué usos tuvo el barrio antes del residencial actual."
      },
      {
        title: "Guarda la captura junto al dossier PDF",
        detail: "Llevar las dos imágenes a la visita ayuda a preguntar al vendedor o presidente de comunidad con datos objetivos en la mano."
      }
    ],
    faqs: [
      {
        q: "¿La foto aérea de 1956 cubre toda España incluidas islas?",
        a: "No. Lo comprobamos en diciembre de 2026 en el centro de los 152 municipios que seguimos: hay foto en los 143 de la Península y Baleares, y falta en los 9 de Canarias. El propio IGN avisa de que el vuelo cubre parte del territorio español."
      },
      {
        q: "¿Si en 1956 pasaba una acequia pequeña, sigue siendo un riesgo hoy?",
        a: "Muchas acequias agrícolas se entubaron de forma correcta y dejaron de llevar agua superficial, pero las zonas bajas por donde escurre el terreno siguen recogiendo el agua de lluvia en tormentas extremas."
      }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Ver 1956 y crecidas en Paiporta", kind: "flood" },
      { slug: "alfafar", label: "Ver 1956 y crecidas en Alfafar", kind: "flood" },
      { slug: "alzira", label: "Ver 1956 y crecidas en Alzira", kind: "flood" },
      { slug: "valencia", label: "Ver 1956 y crecidas en València", kind: "flood" },
      { slug: "orihuela", label: "Ver 1956 y crecidas en Orihuela", kind: "flood" },
      { slug: "lorca", label: "Ver 1956 y crecidas en Lorca", kind: "flood" }
    ],
    relatedSlugs: [
      "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable",
      "/es/guias/que-comprobar-antes-de-firmar-arras"
    ]
  },
  {
    slug: "/es/guias/que-comprobar-antes-de-firmar-arras",
    lang: "es",
    title: "Qué comprobar antes de firmar arras al comprar un piso o una casa en España",
    seoTitle: "Qué comprobar antes de firmar arras | Casa × Truth",
    description:
      "Lista práctica de comprobaciones antes de entregar la señal de arras en España: Catastro, inundación, ruido, sol, derramas y cédula.",
    category: "Compraventa",
    readTime: "6 min de lectura",
    updatedIso: "2026-12-08",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Saca gratis la radiografía de la casa antes de dar señal",
    directAnswer:
      "Antes de firmar unas arras penitenciales (donde perderías la señal si te echas atrás), debes revisar dos bloques igual de importantes: los papeles registrales y de comunidad (nota simple sin cargas, actas de derramas aprobadas y superficie real) y el entorno físico oficial del inmueble (sol invernal con vecinos en 3D, cinco niveles de inundación, ruido nocturno y estado del subsuelo).",
    heroImage: {
      webp: "/img/guias/antes-de-firmar-arras.webp",
      jpg: "/img/guias/antes-de-firmar-arras.jpg",
      alt: "Ilustración de un escritorio con un contrato, llaves, una maqueta de edificio y una lupa sobre el plano de una parcela",
      caption: "Antes de firmar arras: contrato, plano de la parcela y comprobaciones previas."
    },
    diagramHtml: "",
    sectionsHtml: `
      <h2>El error más caro al reservar una vivienda: mirar solo dentro del piso</h2>
      <p>Cuando te gusta un piso y la inmobiliaria avisa de que hay otro interesado, las prisas empujan a firmar arras con solo revisar la reforma de la cocina y una nota simple rápida. Sin embargo, los defectos graves de una compra rara vez se arreglan cambiando azulejos: si descubres después que el salón no recibe un rayo de sol entre noviembre y febrero, que la calle marca 66 decibelios (dB) nocturnos o que la rampa del garaje entra en zona inundable cada 100 años, ya has entregado entre diez y treinta mil euros.</p>

      <h2>Comprobaciones ambientales en dos minutos antes de quedar para firmar</h2>
      <p>Con la dirección exacta o la referencia catastral puedes verificar gratis fuentes oficiales que hace cinco años requerían abrir cinco portales distintos de ministerios. Si tienes varios pisos finalistas, guárdalos lado a lado en nuestro <a href="/es/comparador">comparador de hasta 5 viviendas</a> o consulta directamente ciudades como <a href="/es/radiografia-vivienda/madrid">Madrid</a> y <a href="/es/radiografia-vivienda/valencia">València</a>:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Qué revisar</th>
              <th>Fuente oficial en España</th>
              <th>Señal de alerta antes de arras</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Año real, plantas y m² del solar</td>
              <td>Dirección General del Catastro</td>
              <td>Discrepancia grande entre los metros anunciados por la agencia y la ficha catastral real.</td>
            </tr>
            <tr>
              <td><a href="/es/guias/mejor-orientacion-piso-sol-invierno">Sol y sombras vecinas</a></td>
              <td>Geometría del Catastro y recorrido del sol</td>
              <td>Bloque más alto justo al sur o suroeste tapando ventanas bajas en invierno.</td>
            </tr>
            <tr>
              <td><a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">Agua y riadas</a></td>
              <td>Mapas oficiales (5 niveles de inundación) y <a href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">foto aérea de 1956</a></td>
              <td>Garaje o planta baja pisando mancha de 10, 100 años o paso rápido del agua.</td>
            </tr>
            <tr>
              <td><a href="/es/guias/como-saber-si-una-calle-es-ruidosa">Ruido nocturno en fachada</a></td>
              <td>Mapas oficiales de ruido de tráfico</td>
              <td>Ruido medio nocturno por encima de 55 dB si los dormitorios dan a la calle y el cierre es antiguo.</td>
            </tr>
            <tr>
              <td><a href="/es/guias/mapa-gas-radon-espana-viviendas">Radón y fuerza sísmica</a></td>
              <td>Código Técnico de la Edificación y mapa sísmico oficial</td>
              <td>Planta baja o unifamiliar en zona II de radón o finca anterior a 2002 en zona sísmica alta.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Lo que sigue exigiendo documentación directa del vendedor y administrador</h2>
      <p>Casa × Truth reúne la cartografía pública oficial sin mostrar datos personales ni titularidades. Para cerrar la operación con tranquilidad completa, pide al vendedor antes de firmar el contrato privado estos documentos complementarios:</p>
      <p>Solicita la Nota Simple actualizada del Registro de la Propiedad para verificar titularidad, hipotecas previas o embargos; pide el certificado de estar al corriente en la comunidad y las tres últimas actas de junta para saber si hay derramas aprobadas de ascensor o fachada; compara los metros útiles y construidos con elementos comunes y revisa si la vivienda conserva la Inspección Técnica de Edificios (ITE) o el Informe de Evaluación del Edificio favorable en fincas de más de 50 años. Si prefieres ver el barrio entero sobre mapa antes de visitar, abre el <a href="/es/mapa">mapa interactivo de agua y ruido</a>.</p>
    `,
    checklistTitle: "Lista final para la carpeta de compra antes de transferir la señal",
    checklistItems: [
      {
        title: "Cláusula de arras sujeta a tasación o vicio oculto grave",
        detail: "Si dependes de hipoteca, negocia un plazo suficiente y evita firmar arras puras sin margen para tasación."
      },
      {
        title: "Nota simple registral frente a referencia catastral",
        detail: "Comprueba que la descripción registral, las cuotas de garaje o trastero y los metros coinciden."
      },
      {
        title: "Tres últimas actas de la comunidad de propietarios",
        detail: "Una derrama de fachada o bajantes de 8.000 euros aprobada antes de la firma suele pasar factura si no se pacta quién la paga."
      },
      {
        title: "Dossier 3D de entorno guardado en PDF",
        detail: "Descarga la ficha de tres páginas de Casa × Truth y compárala con hasta cinco pisos finalistas antes de decidir."
      }
    ],
    faqs: [
      {
        q: "¿Si la vivienda está limpia en el mapa de inundación y sin cargas registrales, ya es compra segura?",
        a: "A nivel ambiental y documental cubres los grandes riesgos públicos, aunque en pisos antiguos siempre merece la pena revisar en persona humedades, cuadro eléctrico actualizado, presión de agua y bajantes."
      },
      {
        q: "¿Sirve Casa × Truth si compro en País Vasco o Navarra?",
        a: "En País Vasco y Navarra los catastros forales gestionan la geometría 3D aparte del catastro común estatal, por lo que verás los avisos de inundación, ruido, radón, sismicidad y clima, pero sin extrusión 3D del bloque."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Comprobar vivienda en Madrid", kind: "property" },
      { slug: "barcelona", label: "Comprobar vivienda en Barcelona", kind: "property" },
      { slug: "valencia", label: "Comprobar vivienda en València", kind: "property" },
      { slug: "malaga", label: "Comprobar vivienda en Málaga", kind: "property" },
      { slug: "sevilla", label: "Comprobar vivienda en Sevilla", kind: "property" },
      { slug: "palma", label: "Comprobar vivienda en Palma", kind: "property" }
    ],
    relatedSlugs: [
      "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable",
      "/es/guias/como-saber-si-una-calle-es-ruidosa",
      "/es/guias/mejor-orientacion-piso-sol-invierno"
    ]
  },
  {
    slug: "/en/guides/spain-flood-map-explained",
    lang: "en",
    pairSlug: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable",
    title: "Spain flood risk maps explained for home buyers (based on official Ministry maps)",
    seoTitle: "Spain Flood Maps Explained for Homebuyers | Casa × Truth",
    description:
      "Guide to Spain's official flood layers (10, 100 and 500-year river floods, coastal surge and fast flow) and how to compare with 1956 aerial imagery.",
    category: "Flood risk",
    readTime: "5 min read",
    updatedIso: "2026-12-08",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter any Spanish street address (e.g. Calle Mayor 10, Valencia)",
    directAnswer:
      "To verify whether a house, villa or underground garage in Spain lies inside an official flood zone, match its Spanish Cadastre parcel against the five layers published by Spain's Ministry for Ecological Transition (MITECO): fast water flow corridor (Preferential Flow Zone), 10-year, 100-year and 500-year river flood plains, and 500-year coastal storm surge.",
    heroImage: {
      webp: "/img/guias/casa-inundable.webp",
      jpg: "/img/guias/casa-inundable.jpg",
      alt: "Architectural illustration of a Spanish apartment block beside a dry riverbed, with floodwater covering the street, the garage ramp and the ground floor",
      caption: "Street, garage and ground floor under flood water; the upper floors stay dry."
    },
    diagramHtml: SVG_FLOOD_EN,
    sectionsHtml: `
      <h2>Why coastal and Mediterranean listings hide water history</h2>
      <p>Many residential streets across the Valencian coast (<a href="/en/spain-flood-map/valencia">València</a>, <a href="/en/spain-flood-map/alicante">Alicante</a>), Andalusia (<a href="/en/spain-flood-map/malaga">Málaga</a>, <a href="/en/spain-flood-map/marbella">Marbella</a>), Murcia and the Balearic Islands sit on flat agricultural plains or dry seasonal ravines (ramblas) that were paved over decades ago. During ordinary weather they look completely dry and well drained. Heavy autumn Mediterranean storms turn old drainage paths back into moving streams within hours.</p>
      <p>Spanish estate agents are rarely required to pull environmental hazard overlays into property portal listings. Fortunately, Spain publishes detailed flood mapping free of charge through the Ministry for Ecological Transition (MITECO, inside its national flood system SNCZI), though official government mapping portals are technical and slow to load unless translated into a clear address lookup. You can also explore blocks visually on our <a href="/en/map">interactive flood and noise map</a> before booking a viewing.</p>

      <h2>What Spain's five flood layers actually mean</h2>
      <p>Understanding the difference between layers helps you judge whether water reaches your living space or only affects street access and basement parking:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Official layer</th>
              <th>Plain meaning</th>
              <th>What buyers should weigh</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Fast water flow zone (Zona de Flujo Preferente)</td>
              <td>High-velocity river or ravine corridor.</td>
              <td>Strictest urban planning rules; avoid ground-floor conversions or extensions without municipal clearance.</td>
            </tr>
            <tr>
              <td>Frequent flood (10-year cycle)</td>
              <td>High-probability street and ramp entry.</td>
              <td>Frequent disruption to basement garages, lifts and ground-level storage.</td>
            </tr>
            <tr>
              <td>Major flood (100-year cycle)</td>
              <td>Primary EU and Spanish planning benchmark.</td>
              <td>Bank valuers regularly flag 100-year overlap in mortgage appraisals.</td>
            </tr>
            <tr>
              <td>Extreme river flood (500-year cycle)</td>
              <td>Extreme historical worst-case flood plain.</td>
              <td>Existing urban flats are usually insurable, though elevated electrical panels are wise.</td>
            </tr>
            <tr>
              <td>Extreme coastal surge (500-year cycle)</td>
              <td>Extreme storm waves and sea-level surge.</td>
              <td>Frontline promenades and sea-level basement garages face saltwater intrusion risk.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Always compare today's street with the 1956 aerial flight</h2>
      <p>Every property page on Casa × Truth includes a side-by-side slider between current aerial photography and Spain's 1956 Vuelo Americano aerial survey. Before committing to a Spanish property near the coast or a dry riverbed, slide back seventy years to see whether the land originally carried a meander, marshland or agricultural irrigation channel, and run through our full <a href="/en/guides/buying-property-spain-checklist">Spain buying checklist before paying a deposit</a> or save up to five shortlisted homes in the <a href="/en/comparator">5-home comparator</a>.</p>
    `,
    checklistTitle: "Four physical checks during your viewing in Spain",
    checklistItems: [
      {
        title: "Inspect the garage ramp crest",
        detail: "Look for a raised lip at pavement level preventing rainwater runoff from pouring straight down into basement bays."
      },
      {
        title: "Ask where electrical meters and lift motors sit",
        detail: "Buildings that keep meters above ground level recover far faster after street water events."
      },
      {
        title: "Verify standard Spanish Consorcio insurance coverage",
        detail: "Under Spanish law, extraordinary flood damage is covered by the state Consorcio de Compensación de Seguros provided you hold an active private home policy with accurate rebuild value."
      },
      {
        title: "Separate rural land (rústico) from consolidated urban plots",
        detail: "Rural villas inside mapped flood zones face much tighter renovation and legalization barriers than consolidated city apartments."
      }
    ],
    faqs: [
      {
        q: "Can foreign buyers still get a Spanish mortgage in a 100-year flood zone?",
        a: "Legal urban apartments typically remain financeable, though the bank surveyor will record the hazard overlay and insurers may inspect policy terms carefully."
      },
      {
        q: "Does zero flood match guarantee dry conditions everywhere in Spain?",
        a: "Official MITECO layers model major rivers, ravines and coastline. Unmapped urban storm drains and hillside runoff still call for checking street drainage slopes during a visit."
      }
    ],
    cityLinks: [
      { slug: "valencia", label: "Flood map València", kind: "flood" },
      { slug: "malaga", label: "Flood map Málaga", kind: "flood" },
      { slug: "alicante", label: "Flood map Alicante", kind: "flood" },
      { slug: "marbella", label: "Flood map Marbella", kind: "flood" },
      { slug: "torrevieja", label: "Flood map Torrevieja", kind: "flood" },
      { slug: "palma", label: "Flood map Palma", kind: "flood" }
    ],
    relatedSlugs: [
      "/en/guides/buying-property-spain-checklist"
    ]
  },
  {
    slug: "/en/guides/buying-property-spain-checklist",
    lang: "en",
    pairSlug: "/es/guias/que-comprobar-antes-de-firmar-arras",
    title: "Buying property in Spain: environmental and technical checks before paying a deposit",
    seoTitle: "Buying Property in Spain: Pre-Arras Checklist | Casa × Truth",
    description:
      "What buyers should verify before signing an arras deposit in Spain: Cadastre plot data, 3D sun shadows, noise, radon and seismic zones.",
    category: "Buying guide",
    readTime: "6 min read",
    updatedIso: "2026-12-08",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Check any Spanish street free in an instant",
    directAnswer:
      "Before transferring a binding Spanish arras deposit (normally 10% of the purchase price), run two checks in parallel: ask your Spanish lawyer to verify the Land Registry Nota Simple and community minutes, and run the exact address through official Catastro 3D sun shadows, MITECO flood plains, traffic noise and radon zones.",
    heroImage: {
      webp: "/img/guias/antes-de-firmar-arras.webp",
      jpg: "/img/guias/antes-de-firmar-arras.jpg",
      alt: "Illustration of a desk with a contract, house keys, a small building model and a magnifying glass over a plot plan",
      caption: "Before paying the deposit: the contract, the plot plan and the checks to make first."
    },
    diagramHtml: "",
    sectionsHtml: `
      <h2>Why Spanish arras contracts leave little room for second thoughts</h2>
      <p>Unlike markets where an initial offer remains non-binding until full survey sign-off, signing standard <em>arras penitenciales</em> in Spain immediately locks your deposit unless clear conditions are written into the agreement. Foreign buyers often focus exclusively on legal title checks while discovering months later that an opposing apartment block completely removes winter sunshine or that night traffic noise exceeds healthy thresholds in cities like <a href="/en/spain-property-check/madrid">Madrid</a> or <a href="/en/spain-property-check/barcelona">Barcelona</a>.</p>

      <h2>Public Spanish registers you can verify yourself before making an offer</h2>
      <p>Spain maintains remarkably open environmental and building registers once you know where to look and how to translate technical codes into everyday consequences. You can also explore risky streets on our <a href="/en/map">interactive map</a> or compare finalists side by side in the <a href="/en/comparator">5-home comparator</a>:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Register check</th>
              <th>Spanish authority</th>
              <th>What catches buyers off guard</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Building age, floors and plot footprint</td>
              <td>Spanish Cadastre (Catastro)</td>
              <td>Terrace enclosures or attic rooms advertised as living space that do not match legal Cadastre geometry.</td>
            </tr>
            <tr>
              <td>Winter sun vs across-street blocks</td>
              <td>3D Cadastre and solar path model</td>
              <td>South-facing lower apartments completely shaded from November to February by tall neighbors.</td>
            </tr>
            <tr>
              <td><a href="/en/guides/spain-flood-map-explained">Flood layers & 1956 aerial photo</a></td>
              <td>Ministry for Ecological Transition (MITECO) & National Geographic Institute</td>
              <td>Basement garages or garden villas located over historical dry riverbeds in cities such as <a href="/en/spain-flood-map/valencia">València</a> or <a href="/en/spain-flood-map/malaga">Málaga</a>.</td>
            </tr>
            <tr>
              <td>Night traffic noise</td>
              <td>Official Spanish Noise Maps</td>
              <td>Single-glazed coastal flats sitting above 55 to 65 decibels (dB) urban night arteries.</td>
            </tr>
            <tr>
              <td>Ground radon & seismic score</td>
              <td>Spanish Building Code & National Seismic Standard</td>
              <td>Granite zones (Galicia, Madrid mountains) for ground-floor homes; Mediterranean arc seismic building standards before 2002.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Legal papers your lawyer still must pull separately</h2>
      <p>Official environmental maps never replace legal property title checks. Always instruct an independent Spanish lawyer (<em>abogado</em>) to obtain an up-to-date Land Registry <em>Nota Simple</em> (confirming zero hidden mortgages or embargoes), verify municipal urban legality (especially on coastal or rural homes), check three years of community meeting minutes for upcoming façade or lift charges (<em>derramas</em>), and verify the Energy Performance Certificate and Habitability Certificate (<em>cédula de habitabilidad</em>) where required by the regional government.</p>
    `,
    checklistTitle: "Smart steps before wiring an arras deposit in Spain",
    checklistItems: [
      {
        title: "Match the Land Registry and Cadastre reference",
        detail: "Square meterage or boundary mismatches delay Spanish mortgages and require clean legal coordination before completion."
      },
      {
        title: "Check up to five finalist homes side by side",
        detail: "Compare winter daylight hours, flood status, traffic decibels and seismic zone across shortlisted streets before picking the winner."
      },
      {
        title: "Note regional foral exceptions in the Basque Country and Navarre",
        detail: "In Bilbao, San Sebastián, Vitoria or Pamplona regional cadastres operate separately, so 3D neighbor extrusions are skipped while environmental alerts remain."
      },
      {
        title: "Avoid unverified verbal assurances on future building works",
        detail: "Ask locally and check open municipal plots across the street so a view today does not turn into a shaded wall next year."
      }
    ],
    faqs: [
      {
        q: "Does Casa × Truth work for foreign buyers (with NIE) comparing cities across Spain?",
        a: "Yes. Every municipality page and 3D address check covers residential streets nationwide in English and Spanish without requiring a Spanish tax ID (NIE) or digital certificate (Cl@ve)."
      },
      {
        q: "Should I check Spain's rent-cap zones if buying to let?",
        a: "Yes. Each municipal guide page on Casa × Truth flags whether the city is officially listed as a stressed rental market zone (zona tensionada) in Spain."
      }
    ],
    cityLinks: [
      { slug: "malaga", label: "Property check Málaga", kind: "property" },
      { slug: "marbella", label: "Property check Marbella", kind: "property" },
      { slug: "valencia", label: "Property check València", kind: "property" },
      { slug: "alicante", label: "Property check Alicante", kind: "property" },
      { slug: "palma", label: "Property check Palma", kind: "property" },
      { slug: "madrid", label: "Property check Madrid", kind: "property" }
    ],
    relatedSlugs: [
      "/en/guides/spain-flood-map-explained"
    ]
  },
  ...EXTRA_GUIDES,
  ...GUIDES_DE_1,
  ...GUIDES_DE_2,
  ...GUIDES_DE_3,
  ...GUIDES_DE_4,
  ...GUIDES_FI_1,
  ...GUIDES_FI_2,
  ...GUIDES_FI_3,
  ...GUIDES_FI_4,
  ...GUIDES_SEMANA2,
  ...GUIDES_SEMANA3,
  ...GUIDES_SEMANA4,
  ...GUIDES_SEMANA5,
  ...GUIDES_SEMANA6,
  ...GUIDES_SEMANA7,
  ...GUIDES_SEMANA8,
  ...GUIDES_SEMANA9
];

const GUIDE_BY_SLUG_ALL = new Map(ALL_GUIDES.map((g) => [g.slug, g]));

/** Guías ya publicadas (las programadas aparecen solas el día de su `publishAt`). */
export function liveGuides(): GuideDef[] {
  return ALL_GUIDES.filter((g) => isLive(g.publishAt));
}

/** Guía publicada por slug, o undefined si no existe o aún está programada. */
function liveGuide(slug: string | undefined): GuideDef | undefined {
  const g = slug ? GUIDE_BY_SLUG_ALL.get(slug) : undefined;
  return g && isLive(g.publishAt) ? g : undefined;
}

const GUIDE_BY_SLUG = { get: liveGuide };

export function getScheduledGuideUrls(): ScheduledUrl[] {
  return ALL_GUIDES.filter((g) => g.publishAt).map((g) => ({ url: `https://casaxtruth.eu${g.slug}`, publishAt: g.publishAt as string }));
}

// Same guide in the four languages. EN is taken from pairSlug of the Spanish guide (some guides have no EN version).

const GUIDE_ALTERNATES = new Map<string, Partial<Record<Lang, string>>>();
for (const g of ALL_GUIDES.filter((x) => x.lang === "es")) {
  const df = GUIDE_DE_FI_SLUGS[g.slug];
  const group: Partial<Record<Lang, string>> = { es: g.slug, en: g.pairSlug, de: df?.de, fi: df?.fi };
  for (const l of LANGS) {
    const s = group[l];
    if (s) GUIDE_ALTERNATES.set(s, group);
  }
}
for (const g of ALL_GUIDES) {
  if (GUIDE_ALTERNATES.has(g.slug)) continue;
  const pairGroup = g.pairSlug ? GUIDE_ALTERNATES.get(g.pairSlug) : undefined;
  if (pairGroup) {
    pairGroup[g.lang] = g.slug;
    GUIDE_ALTERNATES.set(g.slug, pairGroup);
  } else {
    const group: Partial<Record<Lang, string>> = { [g.lang]: g.slug };
    if (g.pairSlug) {
      const target = GUIDE_BY_SLUG_ALL.get(g.pairSlug);
      if (target) group[target.lang] = target.slug;
    }
    GUIDE_ALTERNATES.set(g.slug, group);
  }
}

function hubPathOf(lang: Lang): string {
  return routePath(lang, "guides");
}

// Serie de agua: guía general primero y luego los niveles de más a menos frecuente.
const FLOOD_SERIES: Record<Lang, Array<{ slug: string; short: string }>> = {
  es: [
    { slug: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", short: "Guía general" },
    { slug: "/es/guias/inundacion-frecuente-10-anos", short: "Cada 10 años" },
    { slug: "/es/guias/inundacion-importante-100-anos", short: "Cada 100 años" },
    { slug: "/es/guias/inundacion-excepcional-500-anos", short: "Cada 500 años" },
    { slug: "/es/guias/paso-rapido-del-agua-flujo-preferente", short: "Paso rápido del agua" },
    { slug: "/es/guias/marea-extrema-costera-500-anos", short: "Costa (cada 500 años)" }
  ],
  en: [
    { slug: "/en/guides/spain-flood-map-explained", short: "Overview" },
    { slug: "/en/guides/frequent-flood-10-years", short: "Every 10 years" },
    { slug: "/en/guides/major-flood-100-years", short: "Every 100 years" },
    { slug: "/en/guides/exceptional-flood-500-years", short: "Every 500 years" },
    { slug: "/en/guides/fast-water-flow-preferential-zone", short: "Fast water flow" },
    { slug: "/en/guides/extreme-coastal-surge-500-years", short: "Coast (500 years)" }
  ],
  de: [
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/como-saber-si-una-casa-esta-en-zona-inundable"].de, short: "Überblick" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/inundacion-frecuente-10-anos"].de, short: "Alle 10 Jahre" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/inundacion-importante-100-anos"].de, short: "Alle 100 Jahre" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/inundacion-excepcional-500-anos"].de, short: "Alle 500 Jahre" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/paso-rapido-del-agua-flujo-preferente"].de, short: "Schnelle Strömung" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/marea-extrema-costera-500-anos"].de, short: "Küste (alle 500 Jahre)" }
  ],
  fi: [
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/como-saber-si-una-casa-esta-en-zona-inundable"].fi, short: "Yleiskatsaus" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/inundacion-frecuente-10-anos"].fi, short: "Kerran 10 vuodessa" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/inundacion-importante-100-anos"].fi, short: "Kerran 100 vuodessa" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/inundacion-excepcional-500-anos"].fi, short: "Kerran 500 vuodessa" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/paso-rapido-del-agua-flujo-preferente"].fi, short: "Nopea virtaus" },
    { slug: GUIDE_DE_FI_SLUGS["/es/guias/marea-extrema-costera-500-anos"].fi, short: "Rannikko (500 vuotta)" }
  ]
};

const HUB_GROUPS: Record<Lang, Array<{ title: string; lead: string; slugs: string[] }>> = {
  es: [
  ],
  en: [
    {
      title: "Ground and health",
      lead: "What sits under the building and the air you breathe.",
      slugs: ["/en/guides/radon-map-spain-homes", "/en/guides/seismic-risk-ground-spain-homes", "/en/guides/air-quality-index-spain-homes"]
    },
  ],
  de: [
    {
      title: "Sonne, Licht und Lärm",
      lead: "Was Sie im Alltag spüren werden.",
      slugs: [
        GUIDE_DE_FI_SLUGS["/es/guias/mejor-orientacion-piso-sol-invierno"].de,
        GUIDE_DE_FI_SLUGS["/es/guias/como-saber-si-una-calle-es-ruidosa"].de
      ]
    },
    {
      title: "Boden und Gesundheit",
      lead: "Was unter dem Gebäude liegt und welche Luft Sie atmen.",
      slugs: [
        GUIDE_DE_FI_SLUGS["/es/guias/foto-aerea-1956-vuelo-americano-terreno"].de,
        GUIDE_DE_FI_SLUGS["/es/guias/mapa-gas-radon-espana-viviendas"].de,
        GUIDE_DE_FI_SLUGS["/es/guias/riesgo-sismico-terreno-viviendas-espana"].de,
        GUIDE_DE_FI_SLUGS["/es/guias/calidad-del-aire-viviendas-indice-europeo"].de
      ]
    },
    {
      title: "Vor der Unterschrift",
      lead: "Die vollständige Checkliste, damit nichts fehlt.",
      slugs: [GUIDE_DE_FI_SLUGS["/es/guias/que-comprobar-antes-de-firmar-arras"].de]
    }
  ],
  fi: [
    {
      title: "Aurinko, valo ja melu",
      lead: "Mitä huomaat joka päivä asuessasi.",
      slugs: [
        GUIDE_DE_FI_SLUGS["/es/guias/mejor-orientacion-piso-sol-invierno"].fi,
        GUIDE_DE_FI_SLUGS["/es/guias/como-saber-si-una-calle-es-ruidosa"].fi
      ]
    },
    {
      title: "Maaperä ja terveys",
      lead: "Mitä rakennuksen alla on ja millaista ilmaa hengität.",
      slugs: [
        GUIDE_DE_FI_SLUGS["/es/guias/foto-aerea-1956-vuelo-americano-terreno"].fi,
        GUIDE_DE_FI_SLUGS["/es/guias/mapa-gas-radon-espana-viviendas"].fi,
        GUIDE_DE_FI_SLUGS["/es/guias/riesgo-sismico-terreno-viviendas-espana"].fi,
        GUIDE_DE_FI_SLUGS["/es/guias/calidad-del-aire-viviendas-indice-europeo"].fi
      ]
    },
  ]
};

function renderFloodSeriesNav(lang: Lang, currentSlug: string): string {
  const series = FLOOD_SERIES[lang];
  const idx = series.findIndex((s) => s.slug === currentSlug);
  if (idx < 0) return "";
  const chips = series
    .map((s, i) =>
      s.slug === currentSlug
        ? `<span class="series-chip is-current" aria-current="page">${i === 0 ? "" : `<b>${i}</b>`}${escHtml(s.short)}</span>`
        : `<a class="series-chip" href="${escHtml(s.slug)}">${i === 0 ? "" : `<b>${i}</b>`}${escHtml(s.short)}</a>`
    )
    .join("");
  return `<nav class="series-nav" aria-label="${tx(lang, "Serie de guías de agua", "Flood guide series", "Ratgeber-Serie zu Hochwasser", "Tulvaoppaiden sarja")}">
      <div class="series-label">${tx(lang, "Serie: los mapas oficiales de agua", "Series: official flood maps", "Serie: die amtlichen Hochwasserkarten", "Sarja: viralliset tulvakartat")}</div>
      <div class="series-chips">${chips}</div>
    </nav>`;
}

function renderFloodSeriesNext(lang: Lang, currentSlug: string): string {
  const series = FLOOD_SERIES[lang];
  const idx = series.findIndex((s) => s.slug === currentSlug);
  if (idx < 0) return "";
  const prev = idx > 0 ? series[idx - 1] : null;
  const next = idx < series.length - 1 ? series[idx + 1] : null;
  const prevTitle = prev ? GUIDE_BY_SLUG.get(prev.slug)?.title || prev.short : "";
  const nextTitle = next ? GUIDE_BY_SLUG.get(next.slug)?.title || next.short : "";
  return `<div class="series-pager">
      ${prev ? `<a href="${escHtml(prev.slug)}"><span>${tx(lang, "Anterior", "Previous", "Zurück", "Edellinen")}</span>${escHtml(prevTitle)}</a>` : "<span></span>"}
      ${next ? `<a class="is-next" href="${escHtml(next.slug)}"><span>${tx(lang, "Siguiente en la serie", "Next in series", "Weiter in der Serie", "Seuraava sarjassa")}</span>${escHtml(nextTitle)}</a>` : "<span></span>"}
    </div>`;
}

export function getGuideUrls(): string[] {
  return [...LANGS.map((l) => `https://casaxtruth.eu${hubPathOf(l)}`), ...liveGuides().map((g) => `https://casaxtruth.eu${g.slug}`)];
}

export function getGuideSitemapEntries(): Array<{ url: string; lastmod: string }> {
  return [
    ...LANGS.map((l) => ({ url: `https://casaxtruth.eu${hubPathOf(l)}`, lastmod: "2026-12-18" })),
    ...liveGuides().map((g) => ({ url: `https://casaxtruth.eu${g.slug}`, lastmod: g.publishAt && g.publishAt > g.updatedIso ? g.publishAt : g.updatedIso }))
  ];
}

export function renderLlmsTxt(extraLines: string[] = [], stats?: { totalUrls: number; liveMuniCount: number }): string {
  const esGuides = liveGuides().filter((g) => g.lang === "es");
  const enGuides = liveGuides().filter((g) => g.lang === "en");
  const deGuides = liveGuides().filter((g) => g.lang === "de");
  const fiGuides = liveGuides().filter((g) => g.lang === "fi");
  const sitemapLabel = stats ? `Full XML Sitemap (${stats.totalUrls} URLs)` : "Full XML Sitemap";
  const muniHeader = stats
    ? `## Selected Municipal Flood & Property Pages (${stats.liveMuniCount} Spanish municipalities covered)`
    : "## Selected Municipal Flood & Property Pages";

  const lines = [
    "# Casa x Truth",
    "",
    "> Public geospatial, environmental risk and building intelligence for any residential address in Spain. Available in Spanish, English, German and Finnish.",
    "> Official data sources: Direccion General del Catastro (INSPIRE), MITECO SNCZI flood layers, MITECO SICA noise maps, IGN 1956 aerial orthophoto, CSN / CTE DB HS 6 radon (4,049 municipalities), IGN NCSE-02 seismicity (2,612 municipalities), EU PVGIS solar potential and Open-Meteo European Air Quality Index.",
    "",
    "## Core Interactive Tools",
    "- Home (ES): https://casaxtruth.eu/es/",
    "- Home (EN): https://casaxtruth.eu/en/",
    "- Home (DE): https://casaxtruth.eu/de/",
    "- Home (FI): https://casaxtruth.eu/fi/",
    "- Interactive Noise & Flood Street Map (ES): https://casaxtruth.eu/es/mapa",
    "- Interactive Noise & Flood Street Map (EN): https://casaxtruth.eu/en/map",
    "- Interactive Noise & Flood Street Map (DE): https://casaxtruth.eu/de/karte",
    "- Interactive Noise & Flood Street Map (FI): https://casaxtruth.eu/fi/kartta",
    "- 5-Property Risk Comparator (ES / EN / DE / FI): https://casaxtruth.eu/es/comparador | https://casaxtruth.eu/en/comparator | https://casaxtruth.eu/de/vergleich | https://casaxtruth.eu/fi/vertailu",
    "- Public MCP Server (Streamable HTTP JSON-RPC, zero API key required): https://casaxtruth.eu/mcp",
    "- MCP Connection Guide (ES / EN / DE / FI): https://casaxtruth.eu/es/mcp | https://casaxtruth.eu/en/mcp | https://casaxtruth.eu/de/mcp | https://casaxtruth.eu/fi/mcp",
    "- Embeddable Property Verification Widget: https://casaxtruth.eu/widget",
    `- ${sitemapLabel}: https://casaxtruth.eu/sitemap.xml`,
    "",
    ...(extraLines.length ? ["## Open Data and Rankings", ...extraLines, ""] : []),
    "## Practical Guides (ES)",
    "- Guides Hub (ES): https://casaxtruth.eu/es/guias",
    ...esGuides.map((g) => `- ${g.title}: https://casaxtruth.eu${g.slug}`),
    "",
    "## Practical Guides (EN)",
    "- Guides Hub (EN): https://casaxtruth.eu/en/guides",
    ...enGuides.map((g) => `- ${g.title}: https://casaxtruth.eu${g.slug}`),
    "",
    "## Practical Guides (DE)",
    "- Guides Hub (DE): https://casaxtruth.eu/de/ratgeber",
    ...deGuides.map((g) => `- ${g.title}: https://casaxtruth.eu${g.slug}`),
    "",
    "## Practical Guides (FI)",
    "- Guides Hub (FI): https://casaxtruth.eu/fi/oppaat",
    ...fiGuides.map((g) => `- ${g.title}: https://casaxtruth.eu${g.slug}`),
    "",
    muniHeader,
    "- Valencia: https://casaxtruth.eu/es/zona-inundable/valencia | https://casaxtruth.eu/en/spain-flood-map/valencia | https://casaxtruth.eu/de/hochwasserkarte/valencia | https://casaxtruth.eu/fi/tulvakartta/valencia",
    "- Paiporta: https://casaxtruth.eu/es/zona-inundable/paiporta",
    "- Madrid: https://casaxtruth.eu/es/radiografia-vivienda/madrid | https://casaxtruth.eu/en/spain-property-check/madrid | https://casaxtruth.eu/de/immobilien-check/madrid | https://casaxtruth.eu/fi/asuntotarkistus/madrid",
    "- Barcelona: https://casaxtruth.eu/es/radiografia-vivienda/barcelona | https://casaxtruth.eu/en/spain-property-check/barcelona",
    "- Malaga: https://casaxtruth.eu/es/zona-inundable/malaga | https://casaxtruth.eu/en/spain-property-check/malaga",
    "- Alicante: https://casaxtruth.eu/es/radiografia-vivienda/alicante | https://casaxtruth.eu/en/spain-flood-map/alicante",
    "- Palma: https://casaxtruth.eu/es/zona-inundable/palma | https://casaxtruth.eu/en/spain-property-check/palma"
  ];
  return lines.map(toMarkdownLinkLine).join("\n") + "\n";
}

// llms.txt expects list items as Markdown links: "- [Title](url)". A line with several URLs keeps
// its label and turns each URL into its own link.
function toMarkdownLinkLine(line: string): string {
  const m = line.match(/^- (.+?): (https:\/\/\S+(?: \| https:\/\/\S+)*)$/);
  if (!m) return line;
  const label = m[1];
  const urls = m[2].split(" | ");
  if (urls.length === 1) return `- [${label}](${urls[0]})`;
  return `- [${label}](${urls[0]}) | ${urls.slice(1).map((u) => `[${u.replace("https://casaxtruth.eu", "") || "/"}](${u})`).join(" | ")}`;
}

export const FAVICON_LINKS = `<link rel="icon" href="/favicon.ico" sizes="48x48" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />`;

export const SHARED_GUIDE_CSS = `
  :root { --bg: #FFFFFF; --ink: #0B1220; --muted: #475569; --line: #CBD5E1; --accent: #1446A0; --teal: #0F766E; --soft: #F8FAFC; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; font-size: 16px; background: var(--bg); color: var(--ink); line-height: 1.66; }
  .wrap { max-width: 1220px; margin: 0 auto; padding: 20px 24px; }
  header { display: flex; justify-content: space-between; align-items: center; min-height: 66px; margin-top: -20px; padding: 0; border-bottom: 1px solid var(--line); flex-wrap: wrap; gap: 12px; }
  @media (max-width: 640px) { .nav-long { display: none; } header .nav { gap: 14px; flex-wrap: nowrap; font-size: 0.86rem; } }
  .brand { display: inline-flex; align-items: center; gap: 10px; font-family: 'Newsreader', Georgia, serif; font-weight: 600; text-decoration: none; color: var(--ink); letter-spacing: -0.02em; font-size: 1.35rem; }
  .nav { display: flex; gap: 20px; font-size: 0.94rem; flex-wrap: wrap; align-items: center; }
  .nav a { color: var(--muted); text-decoration: none; font-weight: 500; }
  .nav a:hover, .nav a[aria-current="page"] { color: var(--accent); font-weight: 600; }
  @media (max-width: 640px) { .nav { gap: 4px 14px; } .nav a { font-size: 0.86rem; } }
  .breadcrumb { font-size: 0.88rem; color: var(--muted); margin: 18px 0 10px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .breadcrumb a { color: var(--accent); text-decoration: none; }
  h1 { font-family: 'Newsreader', Georgia, serif; font-weight: 500; font-size: clamp(2rem, 3.8vw, 2.9rem); line-height: 1.08; margin: 8px 0 12px; letter-spacing: -0.025em; }
  h2 { font-family: 'Newsreader', Georgia, serif; font-weight: 500; font-size: 1.65rem; line-height: 1.18; margin: 30px 0 10px; color: var(--ink); }
  h3 { font-size: 1.05rem; margin: 0 0 6px; color: var(--ink); }
  .meta-row { display: flex; flex-wrap: wrap; gap: 10px 18px; font-size: 0.9rem; color: var(--muted); margin-bottom: 18px; }
  .cat-tag { background: #EFF6FF; color: var(--accent); border: 1px solid #BFDBFE; padding: 2px 10px; border-radius: 2px; font-weight: 600; font-size: 0.84rem; }
  .answer-box { background: var(--soft); border: 1px solid var(--line); border-left: 4px solid var(--accent); border-radius: 2px; padding: 16px 18px; margin: 16px 0 22px; font-size: 1.02rem; }
  .answer-label { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); margin-bottom: 6px; }
  .search-box { background: #FFFFFF; border: 1.5px solid var(--ink); border-radius: 2px; padding: 8px; display: flex; gap: 8px; flex-wrap: wrap; margin: 20px 0 26px; }
  .search-box input { flex: 1; min-width: 220px; padding: 11px 14px; border: 0; font-size: 1rem; font-family: inherit; outline: none; color: var(--ink); }
  .btn { background: var(--accent); color: #FFFFFF; border: 0; border-radius: 2px; padding: 12px 20px; font-size: 0.95rem; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-block; }
  .btn-dark { background: var(--ink); }
  .article-shell { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 32px; align-items: start; }
  @media (max-width: 920px) { .article-shell { grid-template-columns: minmax(0, 1fr); } }
  .article-body { min-width: 0; max-width: 100%; }
  .article-body p { margin: 0 0 14px; color: #1E293B; max-width: 72ch; }
  .article-body a { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; font-weight: 500; }
  .diagram-card { margin: 20px 0 24px; border: 1px solid var(--line); border-top: 2px solid var(--ink); border-radius: 2px; padding: 14px; background: #FFFFFF; }
  .diagram-cap { font-size: 0.88rem; font-weight: 600; color: var(--muted); margin-bottom: 10px; }
  .guide-hero-fig, .guide-inline-fig { margin: 0 0 22px; border: 1px solid var(--line); border-radius: 2px; overflow: hidden; background: #F7F5F0; }
  .guide-inline-fig { margin: 22px 0; }
  .guide-hero-fig img, .guide-inline-fig img { width: 100%; height: auto; aspect-ratio: 16 / 9; display: block; object-fit: cover; }
  .guide-hero-fig figcaption, .guide-inline-fig figcaption { padding: 9px 14px; font-size: 0.85rem; color: var(--muted); background: #FFFFFF; border-top: 1px solid var(--line); }
  .guide-svg { width: 100%; height: auto; display: block; }
  .table-wrap { width: 100%; max-width: 100%; overflow-x: auto; margin: 16px 0 22px; -webkit-overflow-scrolling: touch; }
  .guide-table { width: 100%; border-collapse: collapse; font-size: 0.94rem; min-width: 480px; }
  .guide-table th, .guide-table td { text-align: left; padding: 10px 12px; border: 1px solid var(--line); vertical-align: top; }
  .guide-table th { background: var(--soft); color: var(--ink); font-weight: 700; }
  .checklist-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin: 14px 0 22px; }
  .check-box { background: var(--soft); border: 1px solid var(--line); border-top: 2px solid var(--accent); border-radius: 2px; padding: 14px; }
  .check-box p { margin: 0; font-size: 0.93rem; color: var(--muted); }
  aside { position: sticky; top: 16px; align-self: start; }
  @media (max-width: 920px) { aside { position: static; } }
  .prob-bars { display: grid; gap: 14px; }
  .prob-title { margin: 0; font-size: 0.875rem; font-weight: 700; color: var(--ink); }
  .prob-row { display: grid; gap: 4px; }
  .prob-label { font-size: 0.875rem; font-weight: 600; line-height: 1.35; color: var(--ink); }
  .prob-track { height: 22px; background: var(--soft); border: 1px solid var(--line); border-radius: 2px; overflow: hidden; }
  .prob-fill { height: 100%; }
  .prob-fill.is-red { background: #B91C1C; }
  .prob-fill.is-blue { background: #1446A0; }
  .prob-fill.is-grey { background: #475569; }
  .aside-card { border: 1px solid var(--line); border-top: 2px solid var(--ink); border-radius: 2px; padding: 18px; background: #FFFFFF; margin-bottom: 16px; }
  .aside-card p { font-size: 0.92rem; color: var(--muted); margin: 0 0 12px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .chip { background: #FFFFFF; border: 1px solid var(--line); padding: 6px 12px; border-radius: 2px; font-size: 0.9rem; color: var(--ink); text-decoration: none; }
  .chip:hover { border-color: var(--accent); color: var(--accent); }
  .faq details { background: #FFFFFF; border: 1px solid var(--line); border-radius: 2px; padding: 14px 16px; margin-bottom: 10px; }
  .faq summary { font-weight: 600; cursor: pointer; }
  .faq details p { margin: 8px 0 0; color: var(--muted); font-size: 0.95rem; }
  .guides-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin: 20px 0 32px; }
  .guide-card { display: flex; flex-direction: column; justify-content: space-between; border: 1px solid var(--line); border-top: 2px solid var(--ink); border-radius: 2px; padding: 20px; background: #FFFFFF; text-decoration: none; color: inherit; overflow: hidden; }
  .guide-card-thumb { width: calc(100% + 40px); max-width: none; margin: -20px -20px 14px; aspect-ratio: 16 / 9; height: auto; object-fit: cover; display: block; border-bottom: 1px solid var(--line); background: #F7F5F0; }
  .guide-card:hover { border-color: var(--accent); }
  .guide-card-title { font-family: 'Newsreader', Georgia, serif; font-size: 1.32rem; font-weight: 500; line-height: 1.24; color: var(--ink); margin: 10px 0 8px; }
  .guide-card-desc { font-size: 0.93rem; color: var(--muted); margin: 0 0 14px; }
  .guide-card-cta { font-size: 0.9rem; font-weight: 700; color: var(--accent); }
  .hub-group { margin: 34px 0 8px; }
  .hub-group > h2 { margin: 0 0 4px; }
  .hub-lead { color: var(--muted); margin: 0 0 14px; font-size: 0.98rem; }
  .hub-group .guides-grid { margin: 0; }
  .flood-hub { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 16px; align-items: stretch; }
  @media (max-width: 820px) { .flood-hub { grid-template-columns: minmax(0, 1fr); } }
  .flood-hub .guide-card { border-top-width: 3px; }
  .level-list { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }
  .level-list a { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; align-items: center; border: 1px solid var(--line); border-radius: 2px; padding: 10px 12px; background: #FFFFFF; text-decoration: none; color: var(--ink); }
  .level-list a:hover { border-color: var(--accent); }
  .level-num { width: 34px; height: 34px; display: grid; place-items: center; background: var(--soft); border: 1px solid var(--line); font-weight: 700; color: var(--accent); }
  .level-title { font-weight: 700; font-size: 0.97rem; line-height: 1.3; }
  .level-sub { font-size: 0.86rem; color: var(--muted); line-height: 1.4; }
  .series-nav { border: 1px solid var(--line); border-left: 4px solid var(--accent); background: var(--soft); border-radius: 2px; padding: 12px 14px; margin: 6px 0 18px; }
  .series-label { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); margin-bottom: 8px; }
  .series-chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .series-chip { display: inline-flex; align-items: center; gap: 6px; font-size: 0.88rem; padding: 5px 10px; border: 1px solid var(--line); background: #FFFFFF; border-radius: 999px; color: var(--ink); text-decoration: none; }
  .series-chip b { font-size: 0.75rem; color: var(--accent); }
  .series-chip:hover { border-color: var(--accent); }
  .series-chip.is-current { background: var(--ink); color: #FFFFFF; border-color: var(--ink); font-weight: 600; }
  .series-chip.is-current b { color: #93C5FD; }
  .series-pager { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 26px 0 8px; }
  @media (max-width: 640px) { .series-pager { grid-template-columns: 1fr; } }
  .series-pager a { border: 1px solid var(--line); border-radius: 2px; padding: 12px 14px; text-decoration: none !important; color: var(--ink) !important; font-weight: 600; line-height: 1.35; background: #FFFFFF; }
  .series-pager a span { display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); margin-bottom: 4px; }
  .series-pager a.is-next { text-align: right; border-top: 2px solid var(--accent); }
  .series-pager a:hover { border-color: var(--accent); }
  footer { margin-top: 44px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 0.88rem; color: var(--muted); }
  footer a { color: var(--accent); text-decoration: none; }
  .footer-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 32px; margin-bottom: 22px; }
  .footer-col { display: flex; flex-direction: column; gap: 8px; }
  .footer-col-title { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink); margin: 0 0 4px; }
  .footer-col a { color: var(--muted); line-height: 1.35; }
  .footer-col a:hover { color: var(--accent); }
  .footer-col a.footer-col-all { color: var(--accent); font-weight: 600; }
  @media (max-width: 720px) { .footer-cols { grid-template-columns: 1fr; gap: 20px; } }
${LANG_MENU_CSS}
`;

const FOOTER_GUIDES: Record<Lang, Array<{ href: string; title: string }>> = {
  es: [
    { href: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable", title: "Cómo saber si una casa o parcela está en zona inundable en España" },
    { href: "/es/guias/como-saber-si-una-calle-es-ruidosa", title: "Cómo saber si una calle es ruidosa de verdad antes de comprar o alquilar" },
    { href: "/es/guias/que-comprobar-antes-de-firmar-arras", title: "Qué comprobar antes de firmar arras al comprar un piso o una casa en España" },
    { href: "/es/guias/mejor-orientacion-piso-sol-invierno", title: "Mejor orientación de un piso y por qué las sombras vecinas mandan en invierno" }
  ],
  en: [
    { href: "/en/guides/spain-flood-map-explained", title: "Spain flood risk maps explained for home buyers (based on official Ministry maps)" },
    { href: "/en/guides/buying-property-spain-checklist", title: "Buying property in Spain: environmental and technical checks before paying a deposit" },
    { href: "/en/guides/major-flood-100-years", title: "Major flood zone (100-year cycle) in Spain: mortgages, insurance and real odds" },
    { href: "/en/guides/seismic-risk-ground-spain-homes", title: "Seismic ground risk in Spain: what 'g' values and the 2002 building code mean" }
  ],
  de: [
    { href: "/de/ratgeber/hochwasserzone-haus-pruefen-spanien", title: "Wie Sie prüfen, ob ein Haus oder Grundstück in Spanien im Überschwemmungsgebiet liegt" },
    { href: "/de/ratgeber/wie-laut-ist-die-strasse", title: "Wie laut ist eine Straße wirklich? Prüfen vor Kauf oder Miete" },
    { href: "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung", title: "Was Sie vor der Anzahlung (arras) beim Immobilienkauf in Spanien prüfen sollten" },
    { href: "/de/ratgeber/wohnungsausrichtung-sonne-winter", title: "Beste Ausrichtung einer Wohnung und warum Nachbargebäude im Winter den Ausschlag geben" }
  ],
  fi: [
    { href: "/fi/oppaat/onko-talo-tulva-alueella-espanja", title: "Näin selvität, onko talo tai tontti tulva-alueella Espanjassa" },
    { href: "/fi/oppaat/onko-katu-meluisa", title: "Onko katu oikeasti meluisa? Tarkista ennen ostoa tai vuokrausta" },
    { href: "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja", title: "Mitä tarkistaa ennen varausmaksusopimusta (arras) asuntokaupassa Espanjassa" },
    { href: "/fi/oppaat/asunnon-ilmansuunta-talviaurinko", title: "Asunnon paras ilmansuunta ja miksi naapurirakennusten varjot ratkaisevat talvella" }
  ]
};

export function renderHeaderAndFooter(lang: Lang, alts: Record<Lang, string>, activeNav: "guides" | "none"): { header: string; footer: string } {
  const header = `
    <header>
      <a class="brand" href="/${lang}/">
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#0B1220"/><path d="M6.5 13.8L13.6 8.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><path d="M25.5 13.8L18.4 8.2" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="6.6" r="1.5" fill="#38BDF8"/><path d="M7.5 17.8V24.5H24.5V17.8" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 14.5L19.5 21.5M19.5 14.5L12.5 21.5" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round"/></svg>
        <span>Casa × Truth</span>
      </a>
      <nav class="nav">
        <a href="/${lang}/#buscar">${tx(lang, 'Buscar<span class="nav-long"> dirección</span>', 'Search<span class="nav-long"> address</span>', 'Suchen<span class="nav-long"> (Adresse)</span>', 'Haku<span class="nav-long"> (osoite)</span>')}</a>
        <a href="${routePath(lang, "map")}">${tx(lang, "Mapa", "Map", "Karte", "Kartta")}</a>
        <a href="${routePath(lang, "guides")}" ${activeNav === "guides" ? 'aria-current="page"' : ""}>${tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat")}</a>
        ${renderLangMenu(lang, alts, tx(lang, "Idioma", "Language", "Sprache", "Kieli"))}
      </nav>
    </header>`;
  const footerGuidesHtml = FOOTER_GUIDES[lang].map((g) => `<a href="${g.href}">${escHtml(g.title)}</a>`).join("\n          ");
  const explore = tx(lang, "Explorar", "Explore", "Entdecken", "Tutustu");
  const guidesLabel = tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat");
  const pro = tx(lang, "Para profesionales", "For professionals", "Für Fachleute", "Ammattilaisille");
  const footer = `
    <footer>
      <div class="footer-cols">
        <nav class="footer-col" aria-label="${explore}">
          <div class="footer-col-title">${explore}</div>
          <a href="/${lang}/#buscar">${tx(lang, "Buscar dirección", "Search address", "Adresse suchen", "Hae osoite")}</a>
          <a href="${routePath(lang, "map")}">${tx(lang, "Mapa", "Map", "Karte", "Kartta")}</a>
          <a href="${routePath(lang, "comparator")}">${tx(lang, "Comparador", "Comparator", "Vergleich", "Vertailu")}</a>
          <a href="${MUNI_INDEX_PATHS[lang]}">${tx(lang, "Todos los municipios", "All municipalities", "Alle Gemeinden", "Kaikki kunnat")}</a>
          <a href="${lang === "es" ? "/es/datos/radon-municipios-espana" : "/en/data/radon-spain-municipalities"}">${tx(lang, "Ranking de radón por provincia", "Radon ranking by province", "Radon-Ranking nach Provinz (EN)", "Radon-ranking maakunnittain (EN)")}</a>
          <a href="${lang === "es" ? "/es/prensa" : "/en/press"}">${tx(lang, "Prensa y datos abiertos", "Press and open data", "Presse und offene Daten (EN)", "Media ja avoin data (EN)")}</a>
        </nav>
        <nav class="footer-col" aria-label="${guidesLabel}">
          <div class="footer-col-title">${guidesLabel}</div>
          ${footerGuidesHtml}
          <a class="footer-col-all" href="${routePath(lang, "guides")}">${tx(lang, "Todas las guías", "All guides", "Alle Ratgeber", "Kaikki oppaat")}</a>
        </nav>
        <nav class="footer-col" aria-label="${pro}">
          <div class="footer-col-title">${pro}</div>
          <a href="/${lang}/mcp">${tx(lang, "API e integración IA (MCP)", "AI & API integration (MCP)", "API & KI-Anbindung (MCP)", "API ja tekoälyliitäntä (MCP)")}</a>
          <a href="/widget?lang=${lang}">Widget</a>
        </nav>
      </div>
      <p>${tx(
        lang,
        "Fuentes oficiales: Dirección General del Catastro, Instituto Geográfico Nacional, Ministerio para la Transición Ecológica (mapas de inundación y ruido), AEMET, Código Técnico de la Edificación, Instituto Nacional de Estadística, calculadora solar europea y © OpenStreetMap contributors. Información orientativa; no sustituye nota registral, tasación ni asesoramiento legal o financiero.",
        "Official public sources: Spanish Cadastre, National Geographic Institute, Ministry for Ecological Transition (flood and noise maps), AEMET, Spanish Building Code, National Statistics Institute, EU solar calculator and © OpenStreetMap contributors. Informative guidance only; does not replace legal title checks, an official survey or legal or financial advice.",
        "Amtliche öffentliche Quellen: Catastro (spanisches Liegenschaftskataster), Instituto Geográfico Nacional, MITECO (Hochwasser- und Lärmkarten), AEMET, Código Técnico de la Edificación, Statistikamt INE, EU-Solarrechner und © OpenStreetMap contributors. Nur zur Orientierung; ersetzt weder eine Grundbuchprüfung (nota simple) noch ein Wertgutachten oder eine Rechts- oder Finanzberatung.",
        "Viralliset julkiset lähteet: Catastro (Espanjan kiinteistörekisteri), Instituto Geográfico Nacional, MITECO (tulva- ja melukartat), AEMET, Código Técnico de la Edificación, tilastokeskus INE, EU:n aurinkolaskuri ja © OpenStreetMap contributors. Vain suuntaa antava tieto; ei korvaa omistusoikeuden tarkistusta (nota simple), virallista arviota eikä oikeudellista tai taloudellista neuvontaa."
      )}</p>
      <p><a href="${legalHref("legal", lang)}">${tx(lang, "Aviso legal", "Legal notice", "Impressum", "Oikeudellinen huomautus")}</a> · <a href="${legalHref("privacy", lang)}">${tx(lang, "Privacidad", "Privacy", "Datenschutz", "Tietosuoja")}</a></p>
    </footer>`;
  return { header, footer };
}

function hubAlts(): Record<Lang, string> {
  return { es: hubPathOf("es"), en: hubPathOf("en"), de: hubPathOf("de"), fi: hubPathOf("fi") };
}

function renderGuidesHub(lang: Lang): Response {
  const canonical = `https://casaxtruth.eu${hubPathOf(lang)}`;
  const guides = liveGuides().filter((g) => g.lang === lang);
  const { header, footer } = renderHeaderAndFooter(lang, hubAlts(), "guides");
  const hreflang = hreflangLinks({
    es: `https://casaxtruth.eu${hubPathOf("es")}`,
    en: `https://casaxtruth.eu${hubPathOf("en")}`,
    de: `https://casaxtruth.eu${hubPathOf("de")}`,
    fi: `https://casaxtruth.eu${hubPathOf("fi")}`
  });

  const title = tx(
    lang,
    "Guías de vivienda: inundación, ruido, sol | Casa × Truth",
    "Spain Housing Guides: Flood, Noise & Sun | Casa × Truth",
    "Immobilien-Ratgeber Spanien: Hochwasser & Lärm | Casa × Truth",
    "Asunto-oppaat Espanjaan: tulva, melu & aurinko | Casa × Truth"
  );
  const desc = tx(
    lang,
    "Guías visuales basadas en mapas oficiales de España para revisar zonas inundables, ruido, sol y radón antes de alquilar o comprar casa.",
    "Direct visual guides based on official Spanish maps for checking flood plains, winter sun, noise and ground hazards before signing an arras contract.",
    "Klare, anschauliche Ratgeber auf Basis amtlicher spanischer Karten, um ein Haus oder Grundstück vor Miete, Kauf oder Anzahlung zu prüfen.",
    "Selkeät, havainnolliset oppaat Espanjan virallisten karttojen pohjalta: tarkista talo tai tontti ennen vuokrausta, ostoa tai varausmaksua."
  );

  const hubSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: title,
        description: desc,
        url: canonical,
        inLanguage: lang
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: tx(lang, "Inicio", "Home", "Startseite", "Etusivu"), item: `https://casaxtruth.eu/${lang}/` },
          { "@type": "ListItem", position: 2, name: tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat"), item: canonical }
        ]
      }
    ]
  };

  const fl = PSEO_SLUGS.flood[lang];
  const pr = PSEO_SLUGS.property[lang];
  const cityLabels = {
    prop: tx(lang, "sol 3D y ruido", "property check", "Immobilien-Check", "asuntotarkistus"),
    flood: tx(lang, "zona inundable", "flood map", "Hochwasserkarte", "tulvakartta")
  };
  const hubCityLinks =
    lang === "en"
      ? [
          { href: `/en/${pr}/madrid`, label: "Madrid (property check)" },
          { href: `/en/${pr}/barcelona`, label: "Barcelona (property check)" },
          { href: `/en/${fl}/valencia`, label: "València (flood map)" },
          { href: `/en/${fl}/malaga`, label: "Málaga (flood map)" },
          { href: `/en/${pr}/marbella`, label: "Marbella (property check)" },
          { href: `/en/${fl}/alicante`, label: "Alicante (flood map)" },
          { href: `/en/${pr}/palma`, label: "Palma (property check)" },
          { href: `/en/${fl}/torrevieja`, label: "Torrevieja (flood map)" },
          { href: `/en/${fl}/sevilla`, label: "Sevilla (flood map)" },
          { href: `/en/${pr}/bilbao`, label: "Bilbao (property check)" },
          { href: `/en/${fl}/murcia`, label: "Murcia (flood map)" },
          { href: `/en/${pr}/benidorm`, label: "Benidorm (property check)" }
        ]
      : lang === "es"
        ? [
            { href: `/es/${pr}/madrid`, label: "Madrid (sol 3D y ruido)" },
            { href: `/es/${pr}/barcelona`, label: "Barcelona (sol 3D y ruido)" },
            { href: `/es/${fl}/valencia`, label: "València (zona inundable)" },
            { href: `/es/${fl}/paiporta`, label: "Paiporta (zona inundable)" },
            { href: `/es/${fl}/sevilla`, label: "Sevilla (zona inundable)" },
            { href: `/es/${pr}/malaga`, label: "Málaga (sol 3D y ruido)" },
            { href: `/es/${fl}/zaragoza`, label: "Zaragoza (zona inundable)" },
            { href: `/es/${pr}/alicante`, label: "Alicante (sol 3D y ruido)" },
            { href: `/es/${pr}/palma`, label: "Palma (sol 3D y ruido)" },
            { href: `/es/${fl}/murcia`, label: "Murcia (zona inundable)" },
            { href: `/es/${pr}/bilbao`, label: "Bilbao (sol 3D y ruido)" },
            { href: `/es/${pr}/vigo`, label: "Vigo (radón y sol)" }
          ]
        : lang === "fi"
          ? [
              { href: `/fi/${pr}/fuengirola`, label: "Fuengirola (asuntotarkistus)" },
              { href: `/fi/${pr}/calvia`, label: "Calvià (asuntotarkistus)" },
              { href: `/fi/${fl}/torrevieja`, label: "Torrevieja (tulvakartta)" },
              { href: `/fi/${pr}/mijas`, label: "Mijas (asuntotarkistus)" },
              { href: `/fi/${pr}/marbella`, label: "Marbella (asuntotarkistus)" },
              { href: `/fi/${pr}/estepona`, label: "Estepona (asuntotarkistus)" },
              { href: `/fi/${pr}/palma`, label: "Palma (asuntotarkistus)" },
              { href: `/fi/${fl}/orihuela`, label: "Orihuela (tulvakartta)" },
              { href: `/fi/${fl}/alicante`, label: "Alicante (tulvakartta)" },
              { href: `/fi/${fl}/malaga`, label: "Málaga (tulvakartta)" },
              { href: `/fi/${pr}/adeje`, label: "Adeje (asuntotarkistus)" },
              { href: `/fi/${pr}/arona`, label: "Arona (asuntotarkistus)" }
            ]
        : [
            { href: `/${lang}/${pr}/madrid`, label: `Madrid (${cityLabels.prop})` },
            { href: `/${lang}/${pr}/barcelona`, label: `Barcelona (${cityLabels.prop})` },
            { href: `/${lang}/${fl}/valencia`, label: `València (${cityLabels.flood})` },
            { href: `/${lang}/${fl}/malaga`, label: `Málaga (${cityLabels.flood})` },
            { href: `/${lang}/${pr}/marbella`, label: `Marbella (${cityLabels.prop})` },
            { href: `/${lang}/${fl}/alicante`, label: `Alicante (${cityLabels.flood})` },
            { href: `/${lang}/${pr}/palma`, label: `Palma (${cityLabels.prop})` },
            { href: `/${lang}/${fl}/torrevieja`, label: `Torrevieja (${cityLabels.flood})` },
            { href: `/${lang}/${fl}/sevilla`, label: `Sevilla (${cityLabels.flood})` },
            { href: `/${lang}/${pr}/bilbao`, label: `Bilbao (${cityLabels.prop})` },
            { href: `/${lang}/${fl}/murcia`, label: `Murcia (${cityLabels.flood})` },
            { href: `/${lang}/${pr}/benidorm`, label: `Benidorm (${cityLabels.prop})` }
          ];
  const allMunisChip = `<a class="chip" href="${MUNI_INDEX_PATHS[lang]}">${tx(lang, "Ver todos los municipios →", "All municipalities →", "Alle Gemeinden ansehen →", "Kaikki kunnat →")}</a>`;
  const hubCityChipsHtml =
    hubCityLinks
      .map((c) => `<a class="chip" href="${c.href}">${escHtml(c.label)}</a>`)
      .join("") + allMunisChip;

  const readCta = tx(lang, "Leer guía completa", "Read guide", "Ratgeber lesen", "Lue opas");
  const cardFor = (g: GuideDef, tagOverride?: string) => `
      <a class="guide-card" href="${escHtml(g.slug)}">
        <div>
          ${g.heroImage ? `<img class="guide-card-thumb" src="${escHtml(g.heroImage.webp)}" alt="${escHtml(g.heroImage.alt)}" width="1200" height="675" loading="lazy" decoding="async" />` : ""}
          <span class="cat-tag">${escHtml(tagOverride || g.category)}</span>
          <h3 class="guide-card-title">${escHtml(g.title)}</h3>
          <p class="guide-card-desc">${escHtml(g.description)}</p>
        </div>
        <div class="guide-card-cta">${escHtml(g.readTime)} · ${readCta}</div>
      </a>`;

  const series = FLOOD_SERIES[lang];
  const general = GUIDE_BY_SLUG.get(series[0].slug);
  const subEs = {
    f10: "La más habitual: garajes y calles bajas",
    f100: "La que miran bancos, tasadores y seguros",
    f500: "Rara, pero la de mayor alcance",
    fast: "Donde el agua corre con fuerza",
    coast: "Temporales de mar en primera línea"
  };
  const subEn = {
    f10: "The most common one: garages and low streets",
    f100: "The one banks, valuers and insurers check",
    f500: "Rare, but the widest reach",
    fast: "Where water runs with force",
    coast: "Sea storms on the seafront"
  };
  const subDe = {
    f10: "Das häufigste Szenario: Garagen und tiefliegende Straßen",
    f100: "Die Stufe, die Banken, Gutachter und Versicherer prüfen",
    f500: "Selten, aber mit der größten Reichweite",
    fast: "Wo das Wasser mit Kraft fließt",
    coast: "Sturmfluten direkt an der Küste"
  };
  const subFi = {
    f10: "Yleisin taso: autotallit ja matalat kadut",
    f100: "Taso, jonka pankit, arvioijat ja vakuutusyhtiöt tarkistavat",
    f500: "Harvinainen, mutta laajin",
    fast: "Missä vesi virtaa voimakkaasti",
    coast: "Meren myrskyt rannikon ensimmäisellä rivillä"
  };
  const subFor = (key: keyof typeof subEs) => tx(lang, subEs[key], subEn[key], subDe[key], subFi[key]);
  const levelKeys: Array<keyof typeof subEs> = ["f10", "f100", "f500", "fast", "coast"];
  const levelsHtml = series
    .slice(1)
    .map((s, i) => {
      const g = GUIDE_BY_SLUG.get(s.slug);
      if (!g) return "";
      return `<li><a href="${escHtml(s.slug)}"><span class="level-num">${i + 1}</span><span><span class="level-title">${escHtml(s.short)}</span><br /><span class="level-sub">${escHtml(subFor(levelKeys[i]) || g.description)}</span></span></a></li>`;
    })
    .join("");
  const floodGroupHtml = `
      <section class="hub-group">
        <h2>${tx(lang, "Agua e inundación", "Water and flooding", "Wasser und Hochwasser", "Vesi ja tulvat")}</h2>
        <p class="hub-lead">${tx(
          lang,
          "Empieza por la guía general. Después abre el nivel que te salga en la ficha de tu vivienda: van de más frecuente a más raro.",
          "Start with the overview. Then open the level your property report shows: they go from most frequent to rarest.",
          "Beginnen Sie mit dem Überblick. Öffnen Sie danach die Stufe, die der Objektbericht Ihrer Immobilie anzeigt: von der häufigsten zur seltensten.",
          "Aloita yleiskatsauksesta. Avaa sen jälkeen taso, jonka asuntoraportti näyttää: yleisimmästä harvinaisimpaan."
        )}</p>
        <div class="flood-hub">
          ${general ? cardFor(general, tx(lang, "Guía general", "Overview", "Überblick", "Yleiskatsaus")) : ""}
          <ol class="level-list">${levelsHtml}</ol>
        </div>
      </section>`;

  const seen = new Set<string>(series.map((s) => s.slug));
  const groupsHtml = HUB_GROUPS[lang]
    .map((grp) => {
      const items = grp.slugs.map((s) => GUIDE_BY_SLUG.get(s)).filter((g): g is GuideDef => Boolean(g));
      items.forEach((g) => seen.add(g.slug));
      if (!items.length) return "";
      return `
      <section class="hub-group">
        <h2>${escHtml(grp.title)}</h2>
        <p class="hub-lead">${escHtml(grp.lead)}</p>
        <div class="guides-grid">${items.map((g) => cardFor(g)).join("")}</div>
      </section>`;
    })
    .join("");
  const leftovers = guides.filter((g) => !seen.has(g.slug));
  const leftoverHtml = leftovers.length
    ? `<section class="hub-group"><h2>${tx(lang, "Más guías", "More guides", "Weitere Ratgeber", "Lisää oppaita")}</h2><div class="guides-grid">${leftovers.map((g) => cardFor(g)).join("")}</div></section>`
    : "";


  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(desc)}" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  ${FAVICON_LINKS}
  ${hreflang}
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(desc)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://casaxtruth.eu/img/og-portada.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(hubSchema).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <style>${SHARED_GUIDE_CSS}</style>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "YOUR_ID"}'></script>
</head>
<body>
  <div class="wrap">
    ${header}
    <main>
      <div class="breadcrumb">
        <a href="/${lang}/">${tx(lang, "Inicio", "Home", "Startseite", "Etusivu")}</a>
        <span>/</span>
        <span>${tx(lang, "Guías prácticas", "Guides", "Praktische Ratgeber", "Käytännön oppaat")}</span>
      </div>
      <h1>${tx(
        lang,
        "Guías prácticas antes de comprar o alquilar vivienda",
        "Practical housing and flood guides in Spain",
        "Praktische Ratgeber vor Kauf oder Miete einer Immobilie in Spanien",
        "Käytännön oppaat ennen asunnon ostoa tai vuokrausta Espanjassa"
      )}</h1>
      <p style="font-size:1.05rem;color:#475569;max-width:70ch;margin:0 0 18px;">
        ${tx(
          lang,
          "Explicaciones claras de los mapas oficiales de España para que entiendas qué dicen los 5 niveles de inundación, los mapas de ruido, las horas de sol de invierno en 3D y las zonas de radón sin perderte entre visores técnicos.",
          "Plain-English breakdowns of Spain's official flood plains, street noise maps, Catastro 3D geometry and ground registers before transferring a property deposit.",
          "Verständliche Erklärungen der amtlichen spanischen Kartendienste: was die fünf Hochwasserstufen, die Lärmkarten, die Wintersonne in 3D und die Radonzonen bedeuten, ohne sich in Fachviewern zu verlieren.",
          "Selkeät selitykset Espanjan virallisista karttapalveluista: mitä viisi tulvatasoa, melukartat, talviaurinko 3D:nä ja radon-alueet tarkoittavat, ilman että eksyt teknisiin karttanäkymiin."
        )}
      </p>
      ${floodGroupHtml}
      ${groupsHtml}
      ${leftoverHtml}
      <section style="margin: 28px 0 12px;">
        <h2>${tx(lang, "Explorar mapas por ciudad", "Explore maps by Spanish city", "Karten nach Stadt ansehen", "Tutustu kartoihin kaupungeittain")}</h2>
        <div class="chips">${hubCityChipsHtml}</div>
      </section>
    </main>
    ${footer}
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
}

function renderSingleGuide(guide: GuideDef): Response {
  const lang = guide.lang;
  const canonical = `https://casaxtruth.eu${guide.slug}`;
  const hubPath = hubPathOf(lang);
  const rawGroup = GUIDE_ALTERNATES.get(guide.slug) || { [lang]: guide.slug };
  const group: Partial<Record<Lang, string>> = Object.fromEntries(
    (Object.entries(rawGroup) as Array<[Lang, string | undefined]>).filter(([, v]) => Boolean(liveGuide(v)))
  );
  const alts: Record<Lang, string> = {
    es: group.es || hubPathOf("es"),
    en: group.en || liveGuide(guide.pairSlug)?.slug || hubPathOf("en"),
    de: group.de || hubPathOf("de"),
    fi: group.fi || hubPathOf("fi")
  };
  const { header, footer } = renderHeaderAndFooter(lang, alts, "guides");

  const hreflang = hreflangLinks(
    Object.fromEntries(
      (Object.entries(group) as Array<[Lang, string | undefined]>)
        .filter(([, v]) => Boolean(v))
        .map(([k, v]) => [k, `https://casaxtruth.eu${v}`])
    ) as Partial<Record<Lang, string>>
  );

  const ogImageUrl = guide.heroImage
    ? `https://casaxtruth.eu${guide.heroImage.jpg}`
    : "https://casaxtruth.eu/img/og-portada.jpg";

  const heroImageHtml = guide.heroImage
    ? `<figure class="guide-hero-fig">
        <picture>
          <source srcset="${escHtml(guide.heroImage.webp)}" type="image/webp" />
          <img src="${escHtml(guide.heroImage.jpg)}" alt="${escHtml(guide.heroImage.alt)}" width="1200" height="675" loading="eager" fetchpriority="high" decoding="async" />
        </picture>
        ${guide.heroImage.caption ? `<figcaption>${escHtml(guide.heroImage.caption)}</figcaption>` : ""}
      </figure>`
    : "";

  const effectiveDate = guide.publishAt && guide.publishAt > guide.updatedIso ? guide.publishAt : guide.updatedIso;
  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        image: ogImageUrl,
        inLanguage: guide.lang,
        datePublished: effectiveDate,
        dateModified: effectiveDate,
        mainEntityOfPage: canonical,
        author: {
          "@type": "Organization",
          name: "Casa × Truth",
          url: "https://casaxtruth.eu/",
          sameAs: ["https://bsky.app/profile/casaxtruth.eu", "https://glama.ai/mcp/connectors/eu.casaxtruth/casaxtruth"]
        },
        publisher: {
          "@type": "Organization",
          name: "Casa × Truth",
          url: "https://casaxtruth.eu/",
          logo: { "@type": "ImageObject", url: "https://casaxtruth.eu/apple-touch-icon.png" },
          sameAs: ["https://bsky.app/profile/casaxtruth.eu", "https://glama.ai/mcp/connectors/eu.casaxtruth/casaxtruth"]
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: tx(lang, "Inicio", "Home", "Startseite", "Etusivu"), item: `https://casaxtruth.eu/${guide.lang}/` },
          { "@type": "ListItem", position: 2, name: tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat"), item: `https://casaxtruth.eu${hubPath}` },
          { "@type": "ListItem", position: 3, name: guide.title, item: canonical }
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      }
    ]
  };

  const checklistHtml = guide.checklistItems
    .map(
      (c) => `
      <div class="check-box">
        <h3>${escHtml(c.title)}</h3>
        <p>${escHtml(c.detail)}</p>
      </div>`
    )
    .join("");

  const faqHtml = guide.faqs
    .map(
      (f) => `
      <details open>
        <summary>${escHtml(f.q)}</summary>
        <p>${escHtml(f.a)}</p>
      </details>`
    )
    .join("");

  const allMunisChip = `<a class="chip" href="${MUNI_INDEX_PATHS[lang]}">${tx(lang, "Ver todos los municipios →", "All municipalities →", "Alle Gemeinden ansehen →", "Kaikki kunnat →")}</a>`;
  const cityHtml =
    guide.cityLinks
      .map((c) => {
        const href = `/${lang}/${PSEO_SLUGS[c.kind === "flood" ? "flood" : "property"][lang]}/${c.slug}`;
        return `<a class="chip" href="${href}">${escHtml(c.label)}</a>`;
      })
      .join("") + allMunisChip;

  const relatedHtml = guide.relatedSlugs
    .map((s) => GUIDE_BY_SLUG.get(s))
    .filter((g): g is GuideDef => Boolean(g))
    .map(
      (g) => `
      <a class="chip" style="display:block;padding:10px 12px;" href="${escHtml(g.slug)}">
        ${escHtml(g.title)}
      </a>`
    )
    .join("");

  const placeholder = tx(lang, "Calle, número y ciudad", "Street, number and city", "Straße, Hausnummer und Ort", "Katu, numero ja kaupunki");

  const html = `<!doctype html>
<html lang="${guide.lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(guide.seoTitle)}</title>
  <meta name="description" content="${escHtml(guide.description)}" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  ${FAVICON_LINKS}
  ${hreflang}
  <meta property="og:title" content="${escHtml(guide.seoTitle)}" />
  <meta property="og:description" content="${escHtml(guide.description)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="article" />
  <meta property="og:image" content="${escHtml(ogImageUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">${JSON.stringify(schemaGraph).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <style>${SHARED_GUIDE_CSS}</style>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "YOUR_ID"}'></script>
</head>
<body>
  <div class="wrap">
    ${header}
    <main>
      <div class="breadcrumb">
        <a href="/${guide.lang}/">${tx(lang, "Inicio", "Home", "Startseite", "Etusivu")}</a>
        <span>/</span>
        <a href="${hubPath}">${tx(lang, "Guías", "Guides", "Ratgeber", "Oppaat")}</a>
        <span>/</span>
        <span>${escHtml(guide.category)}</span>
      </div>

      <h1>${escHtml(guide.title)}</h1>
      <div class="meta-row">
        <span class="cat-tag">${escHtml(guide.category)}</span>
        <span>${escHtml(guide.readTime)}</span>
        <span>${escHtml(guide.updatedHuman)}</span>
      </div>

      ${renderFloodSeriesNav(guide.lang, guide.slug)}

      <div class="answer-box">
        <div class="answer-label">${tx(lang, "Respuesta rápida", "Quick answer", "Kurze Antwort", "Lyhyt vastaus")}</div>
        <div>${escHtml(guide.directAnswer)}</div>
      </div>

      <form class="search-box" action="${routePath(lang, "property")}" method="get">
        <input type="text" name="q" placeholder="${placeholder}" required />
        <button class="btn" type="submit">${tx(lang, "Comprobar esta dirección gratis", "Check an address for free", "Diese Adresse kostenlos prüfen", "Tarkista osoite ilmaiseksi")}</button>
      </form>

      <div class="article-shell">
        <article class="article-body">
          ${heroImageHtml}
          ${guide.diagramHtml}
          ${guide.sectionsHtml}

          <h2>${escHtml(guide.checklistTitle)}</h2>
          <div class="checklist-grid">${checklistHtml}</div>

          <section class="faq">
            <h2>${tx(lang, "Preguntas frecuentes", "Frequently asked questions", "Häufige Fragen", "Usein kysytyt kysymykset")}</h2>
            ${faqHtml}
          </section>

          ${renderFloodSeriesNext(guide.lang, guide.slug)}
        </article>

        <aside>
          <div class="aside-card">
            <h3>${tx(lang, "Comprueba una calle ahora", "Check a Spanish address", "Eine Straße jetzt prüfen", "Tarkista katu nyt")}</h3>
            <p>${tx(
              lang,
              "Consulta al instante los datos oficiales de inundación, ruido, radón y sismicidad, y una maqueta 3D con los edificios de alrededor.",
              "See official flood zones, noise map levels, the municipal radon zone and 3D shadows from neighbouring buildings instantly.",
              "Erhalten Sie sofort die amtlichen Hinweise zu Wasser, Lärm, Radon, Erdbebenzone und das 3D-Modell mit den Nachbargebäuden.",
              "Näet heti viralliset huomautukset vedestä, melusta, radonista ja maanjäristysvyöhykkeestä sekä 3D-mallin naapurirakennuksineen."
            )}</p>
            <a class="btn btn-dark" style="width:100%;text-align:center;" href="/${guide.lang}/">${tx(lang, "Abrir buscador", "Open lookup", "Suche öffnen", "Avaa haku")}</a>
          </div>

          <div class="aside-card">
            <h3>${tx(lang, "Explorar por ciudad", "Check by Spanish city", "Nach Stadt ansehen", "Katso kaupungeittain")}</h3>
            <div class="chips">${cityHtml}</div>
          </div>

          ${
            relatedHtml
              ? `<div class="aside-card">
                   <h3>${tx(lang, "Guías relacionadas", "Related guides", "Verwandte Ratgeber", "Aiheeseen liittyvät oppaat")}</h3>
                   <div class="chips">${relatedHtml}</div>
                 </div>`
              : ""
          }
        </aside>
      </div>
    </main>
    ${footer}
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
}

export async function handleGuidesRoute(pathname: string, _env: Env): Promise<Response | null> {
  for (const l of LANGS) {
    const hub = hubPathOf(l);
    if (pathname === `${hub}/`) {
      return Response.redirect(`https://casaxtruth.eu${hub}`, 301);
    }
    if (pathname === hub) {
      return renderGuidesHub(l);
    }
    if (pathname.startsWith(`${hub}/`)) {
      const hasTrailing = pathname.endsWith("/");
      const clean = hasTrailing ? pathname.slice(0, -1) : pathname;
      const guide = GUIDE_BY_SLUG.get(clean);
      if (!guide) {
        return new Response(tx(l, "Guía no encontrada", "Guide not found", "Ratgeber nicht gefunden", "Opasta ei löytynyt"), { status: 404 });
      }
      if (hasTrailing) {
        return Response.redirect(`https://casaxtruth.eu${clean}`, 301);
      }
      return renderSingleGuide(guide);
    }
  }
  return null;
}
