import type { GuideDef } from "./guides";

// Semana 2 de guías programadas (radar de demanda: docs/crecimiento/radar-demanda-2026-12.md).
// Cada pareja ES+EN lleva `publishAt`: antes de esa fecha no existe en ningún sitio.

const SRC_CATASTRO = "https://www.sedecatastro.gob.es/";
const SRC_TRLCI = "https://www.boe.es/buscar/act.php?id=BOE-A-2004-4163";
const SRC_LEY_VIVIENDA = "https://www.boe.es/buscar/act.php?id=BOE-A-2023-12203";
const SRC_RDL_2015 = "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11723";
const SRC_REGISTRADORES = "https://www.registradores.org/";
const SRC_PVGIS = "https://re.jrc.ec.europa.eu/pvg_tools/es/";

// ---------------------------------------------------------------------------
// 1. Catastro y nota simple
// ---------------------------------------------------------------------------

const SVG_CATASTRO_ES = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Catastro y nota simple: dos papeles distintos para un mismo piso</figcaption>
  <svg viewBox="0 0 720 250" class="guide-svg" role="img" aria-label="Esquema comparando lo que describe el Catastro (referencia, año, plantas, superficie) y lo que dice el Registro en la nota simple (descripción legal y cargas)">
    <rect x="0" y="0" width="720" height="250" fill="#FFFFFF" />
    <rect x="24" y="24" width="316" height="170" fill="#F8FAFC" stroke="#1446A0" stroke-width="2" />
    <rect x="24" y="24" width="316" height="34" fill="#1446A0" />
    <text x="182" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">CATASTRO (Hacienda)</text>
    <text x="182" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Describe el inmueble</text>
    <text x="42" y="104" font-size="11.5" fill="#334155">Referencia catastral (20 caracteres)</text>
    <text x="42" y="124" font-size="11.5" fill="#334155">Año de construcción</text>
    <text x="42" y="144" font-size="11.5" fill="#334155">Plantas y superficie construida</text>
    <text x="42" y="164" font-size="11.5" fill="#334155">Uso y plano de la parcela</text>
    <text x="42" y="184" font-size="11" fill="#475569">Consulta libre y gratuita</text>

    <rect x="380" y="24" width="316" height="170" fill="#F8FAFC" stroke="#0F766E" stroke-width="2" />
    <rect x="380" y="24" width="316" height="34" fill="#0F766E" />
    <text x="538" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">NOTA SIMPLE (Registro de la Propiedad)</text>
    <text x="538" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Resume la situación legal</text>
    <text x="398" y="104" font-size="11.5" fill="#334155">Descripción de la finca registrada</text>
    <text x="398" y="124" font-size="11.5" fill="#334155">Cargas: hipotecas, embargos</text>
    <text x="398" y="144" font-size="11.5" fill="#334155">Quién figura como propietario</text>
    <text x="398" y="164" font-size="11.5" fill="#334155">Es informativa, no una certificación</text>
    <text x="398" y="184" font-size="11" fill="#475569">Se pide al Registro</text>

    <rect x="200" y="206" width="320" height="30" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="226" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Compara los dos: si no coinciden, pregunta</text>
  </svg>
</figure>`;

const SVG_CATASTRO_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Cadastre and nota simple: two different papers for the same flat</figcaption>
  <svg viewBox="0 0 720 250" class="guide-svg" role="img" aria-label="Diagram comparing what the Cadastre describes (reference, year, floors, area) and what the Land Registry nota simple says (legal description and charges)">
    <rect x="0" y="0" width="720" height="250" fill="#FFFFFF" />
    <rect x="24" y="24" width="316" height="170" fill="#F8FAFC" stroke="#1446A0" stroke-width="2" />
    <rect x="24" y="24" width="316" height="34" fill="#1446A0" />
    <text x="182" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">CADASTRE (Catastro, tax office)</text>
    <text x="182" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Describes the building</text>
    <text x="42" y="104" font-size="11.5" fill="#334155">Cadastral reference (20 characters)</text>
    <text x="42" y="124" font-size="11.5" fill="#334155">Year built</text>
    <text x="42" y="144" font-size="11.5" fill="#334155">Floors and built area</text>
    <text x="42" y="164" font-size="11.5" fill="#334155">Use and plot map</text>
    <text x="42" y="184" font-size="11" fill="#475569">Free public look-up</text>

    <rect x="380" y="24" width="316" height="170" fill="#F8FAFC" stroke="#0F766E" stroke-width="2" />
    <rect x="380" y="24" width="316" height="34" fill="#0F766E" />
    <text x="538" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">NOTA SIMPLE (Land Registry)</text>
    <text x="538" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Summarises the legal position</text>
    <text x="398" y="104" font-size="11.5" fill="#334155">Registered description of the property</text>
    <text x="398" y="124" font-size="11.5" fill="#334155">Charges: mortgage, embargo</text>
    <text x="398" y="144" font-size="11.5" fill="#334155">Who is registered as owner</text>
    <text x="398" y="164" font-size="11.5" fill="#334155">Informative, not a certificate</text>
    <text x="398" y="184" font-size="11" fill="#475569">Requested from the Registry</text>

    <rect x="200" y="206" width="320" height="30" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="226" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Compare both: if they differ, ask why</text>
  </svg>
</figure>`;

// ---------------------------------------------------------------------------
// 2. Zona tensionada
// ---------------------------------------------------------------------------

const SVG_TENS_ES = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Cómo se declara una zona tensionada y cuánto dura</figcaption>
  <svg viewBox="0 0 720 230" class="guide-svg" role="img" aria-label="Esquema de cuatro pasos: estudio de precios y rentas, declaración de la comunidad, tres años de vigencia con prórroga anual y lista trimestral del Ministerio">
    <rect x="0" y="0" width="720" height="230" fill="#FFFFFF" />
    <rect x="20" y="40" width="152" height="86" fill="#F8FAFC" stroke="#1446A0" stroke-width="1.8" />
    <rect x="192" y="40" width="152" height="86" fill="#F8FAFC" stroke="#1446A0" stroke-width="1.8" />
    <rect x="364" y="40" width="152" height="86" fill="#F8FAFC" stroke="#0F766E" stroke-width="1.8" />
    <rect x="536" y="40" width="164" height="86" fill="#F8FAFC" stroke="#3730A3" stroke-width="1.8" />
    <path d="M172 83 L192 83 M344 83 L364 83 M516 83 L536 83" stroke="#0B1220" stroke-width="2" />
    <text x="96" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">1</text>
    <text x="268" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">2</text>
    <text x="440" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">3</text>
    <text x="618" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">4</text>
    <text x="96" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Estudio</text>
    <text x="96" y="96" text-anchor="middle" font-size="10.8" fill="#475569">precios, rentas</text>
    <text x="96" y="111" text-anchor="middle" font-size="10.8" fill="#475569">y esfuerzo del hogar</text>
    <text x="268" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Declaración</text>
    <text x="268" y="96" text-anchor="middle" font-size="10.8" fill="#475569">la administración</text>
    <text x="268" y="111" text-anchor="middle" font-size="10.8" fill="#475569">de vivienda</text>
    <text x="440" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">3 años</text>
    <text x="440" y="96" text-anchor="middle" font-size="10.8" fill="#475569">de vigencia, con</text>
    <text x="440" y="111" text-anchor="middle" font-size="10.8" fill="#475569">prórroga anual</text>
    <text x="618" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Lista del Ministerio</text>
    <text x="618" y="96" text-anchor="middle" font-size="10.8" fill="#475569">resolución trimestral</text>
    <text x="618" y="111" text-anchor="middle" font-size="10.8" fill="#475569">con las zonas vigentes</text>
    <rect x="60" y="160" width="600" height="46" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Una zona puede entrar o salir de la lista</text>
    <text x="360" y="197" text-anchor="middle" font-size="11" fill="#475569">Comprueba siempre la declaración vigente de tu comunidad antes de decidir</text>
  </svg>
</figure>`;

const SVG_TENS_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">How a stressed rental zone (zona tensionada) is declared and how long it lasts</figcaption>
  <svg viewBox="0 0 720 230" class="guide-svg" role="img" aria-label="Four-step diagram: study of prices and incomes, declaration by the regional housing authority, three years in force with annual renewal, and the Ministry quarterly list">
    <rect x="0" y="0" width="720" height="230" fill="#FFFFFF" />
    <rect x="20" y="40" width="152" height="86" fill="#F8FAFC" stroke="#1446A0" stroke-width="1.8" />
    <rect x="192" y="40" width="152" height="86" fill="#F8FAFC" stroke="#1446A0" stroke-width="1.8" />
    <rect x="364" y="40" width="152" height="86" fill="#F8FAFC" stroke="#0F766E" stroke-width="1.8" />
    <rect x="536" y="40" width="164" height="86" fill="#F8FAFC" stroke="#3730A3" stroke-width="1.8" />
    <path d="M172 83 L192 83 M344 83 L364 83 M516 83 L536 83" stroke="#0B1220" stroke-width="2" />
    <text x="96" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">1</text>
    <text x="268" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">2</text>
    <text x="440" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">3</text>
    <text x="618" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">4</text>
    <text x="96" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Study</text>
    <text x="96" y="96" text-anchor="middle" font-size="10.8" fill="#475569">prices, incomes</text>
    <text x="96" y="111" text-anchor="middle" font-size="10.8" fill="#475569">and household strain</text>
    <text x="268" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Declaration</text>
    <text x="268" y="96" text-anchor="middle" font-size="10.8" fill="#475569">by the regional</text>
    <text x="268" y="111" text-anchor="middle" font-size="10.8" fill="#475569">housing authority</text>
    <text x="440" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">3 years</text>
    <text x="440" y="96" text-anchor="middle" font-size="10.8" fill="#475569">in force, renewable</text>
    <text x="440" y="111" text-anchor="middle" font-size="10.8" fill="#475569">year by year</text>
    <text x="618" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Ministry list</text>
    <text x="618" y="96" text-anchor="middle" font-size="10.8" fill="#475569">quarterly resolution</text>
    <text x="618" y="111" text-anchor="middle" font-size="10.8" fill="#475569">with the zones in force</text>
    <rect x="60" y="160" width="600" height="46" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">A zone can enter or leave the list</text>
    <text x="360" y="197" text-anchor="middle" font-size="11" fill="#475569">Always check your region's current declaration before you decide</text>
  </svg>
</figure>`;

// ---------------------------------------------------------------------------
// 3. Piso orientado al norte
// ---------------------------------------------------------------------------

const SVG_NORTE_ES = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Ejemplo: de dónde viene el sol en una fachada orientada al norte (hemisferio norte, plano visto desde arriba)</figcaption>
  <svg viewBox="0 0 720 260" class="guide-svg" role="img" aria-label="Ejemplo ilustrativo: en invierno el sol sale por el sureste y se pone por el suroeste sin tocar la fachada norte; en verano sale por el nordeste y se pone por el noroeste y sí la roza a primera y última hora">
    <rect x="0" y="0" width="720" height="260" fill="#FFFFFF" />
    <rect x="270" y="30" width="180" height="40" fill="#E0F2FE" stroke="#0B1220" stroke-width="2" />
    <text x="360" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Fachada NORTE (tu piso)</text>
    <rect x="270" y="70" width="180" height="90" fill="#F8FAFC" stroke="#0B1220" stroke-width="2" />
    <text x="360" y="120" text-anchor="middle" font-size="11.5" fill="#475569">Edificio visto desde arriba</text>
    <text x="360" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#0B1220">N</text>
    <path d="M60 220 Q200 150 330 215" fill="none" stroke="#1446A0" stroke-width="3" />
    <text x="190" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">Invierno: sol bajo por el sur. No toca la fachada norte</text>
    <path d="M520 90 Q640 40 700 100" fill="none" stroke="#3730A3" stroke-width="3" stroke-dasharray="7 4" />
    <text x="600" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">Verano: sale por el nordeste y se</text>
    <text x="600" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">pone por el noroeste: sol directo</text>
    <text x="600" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">solo a primera y última hora</text>
  </svg>
</figure>`;

const SVG_NORTE_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Example: where the sun comes from on a north-facing facade (northern hemisphere, seen from above)</figcaption>
  <svg viewBox="0 0 720 260" class="guide-svg" role="img" aria-label="Illustrative example: in winter the sun rises south-east and sets south-west without touching the north facade; in summer it rises north-east and sets north-west and does reach it early and late in the day">
    <rect x="0" y="0" width="720" height="260" fill="#FFFFFF" />
    <rect x="270" y="30" width="180" height="40" fill="#E0F2FE" stroke="#0B1220" stroke-width="2" />
    <text x="360" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">NORTH facade (your flat)</text>
    <rect x="270" y="70" width="180" height="90" fill="#F8FAFC" stroke="#0B1220" stroke-width="2" />
    <text x="360" y="120" text-anchor="middle" font-size="11.5" fill="#475569">Building seen from above</text>
    <text x="360" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#0B1220">N</text>
    <path d="M60 220 Q200 150 330 215" fill="none" stroke="#1446A0" stroke-width="3" />
    <text x="190" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">Winter: low sun in the south. Misses the north facade</text>
    <path d="M520 90 Q640 40 700 100" fill="none" stroke="#3730A3" stroke-width="3" stroke-dasharray="7 4" />
    <text x="600" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">Summer: rises north-east, sets</text>
    <text x="600" y="146" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">north-west: direct sun only</text>
    <text x="600" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">early and late in the day</text>
  </svg>
</figure>`;

// ---------------------------------------------------------------------------
// 4. Vivienda antigua
// ---------------------------------------------------------------------------

const SVG_ANTIGUA_ES = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Piso antiguo: las cuatro comprobaciones</figcaption>
  <svg viewBox="0 0 720 220" class="guide-svg" role="img" aria-label="Esquema de cuatro comprobaciones para una vivienda antigua: año en el Catastro, inspección del edificio ITE o IEE, cédula de habitabilidad y foto aérea de 1956">
    <rect x="0" y="0" width="720" height="220" fill="#FFFFFF" />
    <rect x="20" y="30" width="162" height="100" fill="#F8FAFC" stroke="#1446A0" stroke-width="1.8" />
    <rect x="195" y="30" width="162" height="100" fill="#F8FAFC" stroke="#0F766E" stroke-width="1.8" />
    <rect x="370" y="30" width="162" height="100" fill="#F8FAFC" stroke="#3730A3" stroke-width="1.8" />
    <rect x="545" y="30" width="155" height="100" fill="#F8FAFC" stroke="#0284C7" stroke-width="1.8" />
    <text x="101" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">1. Año en Catastro</text>
    <text x="101" y="82" text-anchor="middle" font-size="10.8" fill="#475569">¿Cuándo se construyó</text>
    <text x="101" y="97" text-anchor="middle" font-size="10.8" fill="#475569">el edificio?</text>
    <text x="276" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">2. ITE o IEE</text>
    <text x="276" y="82" text-anchor="middle" font-size="10.8" fill="#475569">Informe del estado</text>
    <text x="276" y="97" text-anchor="middle" font-size="10.8" fill="#475569">de todo el edificio</text>
    <text x="451" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">3. Cédula</text>
    <text x="451" y="82" text-anchor="middle" font-size="10.8" fill="#475569">Habitabilidad del piso,</text>
    <text x="451" y="97" text-anchor="middle" font-size="10.8" fill="#475569">según tu comunidad</text>
    <text x="622" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">4. Foto de 1956</text>
    <text x="622" y="82" text-anchor="middle" font-size="10.8" fill="#475569">¿Qué había antes</text>
    <text x="622" y="97" text-anchor="middle" font-size="10.8" fill="#475569">en ese terreno?</text>
    <rect x="60" y="156" width="600" height="38" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Ninguno de los cuatro sustituye a la revisión de un técnico</text>
  </svg>
</figure>`;

const SVG_ANTIGUA_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Older flat: the four checks</figcaption>
  <svg viewBox="0 0 720 220" class="guide-svg" role="img" aria-label="Diagram of four checks for an older property: year built in the Cadastre, building inspection ITE or IEE, habitability certificate and the 1956 aerial photo">
    <rect x="0" y="0" width="720" height="220" fill="#FFFFFF" />
    <rect x="20" y="30" width="162" height="100" fill="#F8FAFC" stroke="#1446A0" stroke-width="1.8" />
    <rect x="195" y="30" width="162" height="100" fill="#F8FAFC" stroke="#0F766E" stroke-width="1.8" />
    <rect x="370" y="30" width="162" height="100" fill="#F8FAFC" stroke="#3730A3" stroke-width="1.8" />
    <rect x="545" y="30" width="155" height="100" fill="#F8FAFC" stroke="#0284C7" stroke-width="1.8" />
    <text x="101" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">1. Year in Cadastre</text>
    <text x="101" y="82" text-anchor="middle" font-size="10.8" fill="#475569">When was the</text>
    <text x="101" y="97" text-anchor="middle" font-size="10.8" fill="#475569">building put up?</text>
    <text x="276" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F766E">2. ITE or IEE</text>
    <text x="276" y="82" text-anchor="middle" font-size="10.8" fill="#475569">Condition report on</text>
    <text x="276" y="97" text-anchor="middle" font-size="10.8" fill="#475569">the whole building</text>
    <text x="451" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3730A3">3. Cédula</text>
    <text x="451" y="82" text-anchor="middle" font-size="10.8" fill="#475569">Habitability of the flat,</text>
    <text x="451" y="97" text-anchor="middle" font-size="10.8" fill="#475569">depends on your region</text>
    <text x="622" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">4. 1956 photo</text>
    <text x="622" y="82" text-anchor="middle" font-size="10.8" fill="#475569">What was on this</text>
    <text x="622" y="97" text-anchor="middle" font-size="10.8" fill="#475569">land before?</text>
    <rect x="60" y="156" width="600" height="38" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 3" />
    <text x="360" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">None of the four replaces a surveyor's inspection</text>
  </svg>
</figure>`;

export const GUIDES_SEMANA2: GuideDef[] = [
  // ===================== 1. CATASTRO Y NOTA SIMPLE (12/12) =====================
  {
    slug: "/es/guias/catastro-y-nota-simple-que-comprobar-piso",
    lang: "es",
    pairSlug: "/en/guides/cadastre-and-nota-simple-spain-property",
    title: "Catastro y nota simple: qué dice cada uno de un piso y qué comprobar antes de comprar",
    seoTitle: "Catastro y nota simple: diferencias clave | Casa × Truth",
    description:
      "Qué es la referencia catastral, qué muestra el Catastro gratis, qué dice la nota simple del Registro y por qué compararlos antes de dar señal.",
    category: "Compraventa",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-12",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Escribe la dirección o la referencia catastral del piso",
    directAnswer:
      "El Catastro describe el piso: año de construcción, plantas, superficie y uso. La nota simple, que se pide al Registro de la Propiedad, resume su situación legal: la descripción registrada y las cargas, como una hipoteca o un embargo. No son lo mismo y pueden no coincidir. Antes de dar señal, mira los dos y pregunta por cualquier diferencia.",
    heroImage: {
      webp: "/img/guias/catastro-nota-simple.webp",
      jpg: "/img/guias/catastro-nota-simple.jpg",
      alt: "Ilustración arquitectónica de un edificio residencial español con su plano de planta y parcela catastral bajo lupa",
      caption: "Edificio, plano de planta y linde de parcela: lo físico (Catastro) frente a la finca registrada (nota simple)."
    },
    diagramHtml: SVG_CATASTRO_ES,
    sectionsHtml: `
      <h2>Qué es la referencia catastral</h2>
      <p>Es el "DNI" de un inmueble. Tiene 20 caracteres, entre letras y números, y la suele poner el anuncio o el vendedor. Con ella (o con la dirección) se abre la ficha en la <a href="${SRC_CATASTRO}" target="_blank" rel="noopener noreferrer">Sede Electrónica del Catastro</a>, sin certificado digital.</p>
      <p>Ejemplo: tienes un anuncio sin referencia. Pídesela al vendedor o búscala por dirección. Si el vendedor no te la da, es una pista de que conviene preguntar más.</p>

      <h2>Qué te cuenta el Catastro de un piso</h2>
      <ul>
        <li>El <strong>año de construcción</strong> del edificio.</li>
        <li>La <strong>superficie construida</strong> y el número de plantas.</li>
        <li>El <strong>uso</strong> (vivienda, local, garaje) y el plano de la parcela.</li>
      </ul>
      <p>Esos datos son útiles para saber si el piso es antiguo, si tiene local debajo o si el edificio de al lado es más alto. Casa × Truth los cruza con inundación, ruido, sol y radón en la <a href="/es/radiografia-vivienda/madrid">radiografía de cada vivienda</a>.</p>
      <p>Hay datos del Catastro que la ley protege: el nombre de los titulares y el valor catastral (artículo 51 del <a href="${SRC_TRLCI}" target="_blank" rel="noopener noreferrer">texto refundido de la Ley del Catastro</a>). Por eso Casa × Truth no los muestra nunca.</p>

      <h2>Qué es la nota simple y qué no es</h2>
      <p>Es un resumen que da el <a href="${SRC_REGISTRADORES}" target="_blank" rel="noopener noreferrer">Registro de la Propiedad</a> sobre una finca (un inmueble tal como está inscrito). Cuenta cómo está descrita, quién figura como propietario y si tiene cargas (deudas o limitaciones que pesan sobre el piso), como hipotecas o embargos. Sirve para informarse, pero no vale como prueba oficial: para eso existe la certificación del Registro, más cara.</p>
      <p>Para el comprador, lo más importante son las cargas. La nota simple no muestra las deudas con la comunidad de vecinos ni el IBI sin pagar. Pide al vendedor el certificado de la comunidad y el último recibo del IBI pagado. Si el piso tiene una hipoteca, lo normal es que se cancele en la compraventa. Pregúntalo por escrito y que quede claro en el contrato.</p>

      <h2>Por qué comparar los dos papeles</h2>
      <p>El Catastro depende de Hacienda y sirve para los impuestos; el Registro de la Propiedad da fe de quién es el dueño y de las cargas. Cada uno se actualiza por su lado, y por eso pueden diferir: la superficie, un trastero que no aparece, una reforma que no se declaró.</p>
      <p>Ejemplo: el anuncio dice 90 m², el Catastro dice 78 y el Registro 82. No significa que haya fraude. Significa que hay que preguntar de dónde sale cada cifra antes de pagar por metro cuadrado.</p>
    `,
    checklistTitle: "Antes de dar señal, con estos dos papeles",
    checklistItems: [
      { title: "Pide la referencia catastral", detail: "Suele estar en el recibo del IBI o en la escritura; el vendedor la tiene. Con ella abres la ficha del Catastro gratis." },
      { title: "Mira el año y las plantas en el Catastro", detail: "Comprueba que coinciden con lo que te cuentan: si dicen que es de 2005 y el Catastro dice 1968, pregunta." },
      { title: "Compara la superficie con el anuncio", detail: "Anota la diferencia entre anuncio, Catastro y nota simple. Pregunta de dónde sale cada cifra." },
      { title: "Pide una nota simple reciente", detail: "Mejor de los últimos días: las cargas cambian. Léela entera, también las notas al margen, donde pueden aparecer embargos." },
      { title: "Pregunta qué pasa con cada carga", detail: "Hipotecas y embargos deben quedar cancelados o asumidos por escrito. Si no lo entiendes, consúltalo con un profesional antes de firmar." }
    ],
    faqs: [
      { q: "¿Se puede ver la ficha del Catastro de cualquier piso?", a: "Sí, los datos no protegidos del Catastro son de consulta libre en su Sede Electrónica. Los datos protegidos, como el titular o el valor, solo se dan a quien tenga derecho a ellos (artículos 51 a 53 de la Ley del Catastro)." },
      { q: "¿La nota simple demuestra que el vendedor es el dueño?", a: "Indica quién figura como propietario en el Registro, pero no vale como prueba oficial: para eso existe la certificación del Registro. Si tienes dudas, que lo revise un abogado o notario." },
      { q: "¿Qué hago si el Catastro y el anuncio no coinciden?", a: "Pregunta al vendedor, pide la escritura y apunta la diferencia. Es un dato más para negociar o para renunciar a la compra." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Datos de Catastro en Madrid", kind: "property" },
      { slug: "barcelona", label: "Datos de Catastro en Barcelona", kind: "property" },
      { slug: "valencia", label: "Datos de Catastro en València", kind: "property" },
      { slug: "sevilla", label: "Datos de Catastro en Sevilla", kind: "property" },
      { slug: "zaragoza", label: "Datos de Catastro en Zaragoza", kind: "property" },
      { slug: "malaga", label: "Datos de Catastro en Málaga", kind: "property" }
    ],
    relatedSlugs: ["/es/guias/que-comprobar-antes-de-firmar-arras", "/es/guias/foto-aerea-1956-vuelo-americano-terreno"],
    publishAt: "2026-12-12"
  },
  {
    slug: "/en/guides/cadastre-and-nota-simple-spain-property",
    lang: "en",
    pairSlug: "/es/guias/catastro-y-nota-simple-que-comprobar-piso",
    title: "Cadastre vs nota simple in Spain: what each tells you about a property",
    seoTitle: "Spanish Cadastre vs Nota Simple Explained | Casa × Truth",
    description:
      "What the cadastral reference shows for free, what a Land Registry nota simple covers, and why to compare both before paying a deposit.",
    category: "Buying process",
    readTime: "5 min read",
    updatedIso: "2026-12-12",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter the address or cadastral reference of the property",
    directAnswer:
      "In Spain two different offices describe a property. The Cadastre (Catastro, part of the tax administration) lists the year built, floors, built area and use. The Land Registry (Registro de la Propiedad) issues the nota simple, a summary of the legal position: how the property is registered and what charges it carries, such as a mortgage or an embargo (a court order over the property). They are not the same thing and can differ. Check both before you pay a deposit.",
    heroImage: {
      webp: "/img/guias/catastro-nota-simple.webp",
      jpg: "/img/guias/catastro-nota-simple.jpg",
      alt: "Architectural illustration of a Spanish residential building with floor plan and cadastral parcel under a magnifying glass",
      caption: "Building, floor plan and parcel boundary: physical facts (Cadastre) versus registered legal record (nota simple)."
    },
    diagramHtml: SVG_CATASTRO_EN,
    sectionsHtml: `
      <h2>What a cadastral reference is</h2>
      <p>It is the ID number of a property. It has 20 characters, letters and digits, and it usually appears in the listing or in the title deed. With it, or with the address, you can open the property's file on the <a href="${SRC_CATASTRO}" target="_blank" rel="noopener noreferrer">Cadastre's online office</a>, no digital certificate needed.</p>
      <p>Example: a listing shows no reference. Ask the seller, or search by address. If a seller will not give it to you, that is a reason to ask more questions.</p>

      <h2>What the Cadastre tells you</h2>
      <ul>
        <li>The <strong>year the building was built</strong>.</li>
        <li>The <strong>built area</strong> and the number of floors.</li>
        <li>The <strong>use</strong> (housing, shop, garage) and the plot map.</li>
      </ul>
      <p>That helps you see whether a flat is old, whether there is a shop underneath, or whether the next building is taller. Casa × Truth combines it with flood, noise, sun and radon in each <a href="/en/spain-property-check/madrid">property check</a>.</p>
      <p>Some Cadastre data is protected by law: the owners' names and the cadastral value (article 51 of the <a href="${SRC_TRLCI}" target="_blank" rel="noopener noreferrer">Cadastre law, consolidated text</a>). That is why Casa × Truth never shows them. Many foreign buyers search for "cadastral value": it is a tax figure, not the price of the property.</p>

      <h2>What a nota simple is, and is not</h2>
      <p>It is a summary issued by the <a href="${SRC_REGISTRADORES}" target="_blank" rel="noopener noreferrer">Land Registry</a> for a property. It says how the property is described, who is registered as owner and whether it carries charges, such as a mortgage or an embargo (a court order over the property). It is informative: it is not a certificate.</p>
      <p>For a buyer, charges matter most. A nota simple does not show unpaid community fees or unpaid IBI property tax, yet both can pass to the new owner. Ask the seller for the community's certificate and the last paid IBI receipt. If the property has a mortgage, it is normally cancelled as part of the sale. Ask for that in writing and make sure the contract says so.</p>

      <h2>Why compare the two documents</h2>
      <p>Spain keeps two separate records, and each is updated on its own schedule. So they can differ: the built area, a storage room that is missing, a renovation that was never declared.</p>
      <p>Example: the listing says 90 m2, the Cadastre says 78 and the Registry says 82. It does not mean fraud. It means you should ask where each figure comes from before you pay per square metre.</p>
    `,
    checklistTitle: "Before you pay a deposit, with these two documents",
    checklistItems: [
      { title: "Ask for the cadastral reference", detail: "It is usually on the IBI (property tax) receipt or in the deed; the seller has it. It opens the free Cadastre file." },
      { title: "Check year and floors in the Cadastre", detail: "Make sure they match what you are told: if they say 2005 and the Cadastre says 1968, ask." },
      { title: "Compare area with the listing", detail: "Note the gap between listing, Cadastre and nota simple. Ask where each number comes from." },
      { title: "Get a recent nota simple", detail: "From the last few days: charges change. Read all of it, including the margin notes, where embargoes can appear." },
      { title: "Ask what happens with each charge", detail: "Mortgages and embargoes must be cancelled or taken on in writing. If you do not follow, ask a Spanish lawyer before you sign." }
    ],
    faqs: [
      { q: "Can anyone see a property's Cadastre file?", a: "Yes. Non-protected Cadastre data is open to the public on its online office. Protected data, such as the owner or the value, is only given to those entitled to it (articles 51 to 53 of the Cadastre law)." },
      { q: "Does a nota simple prove the seller owns the property?", a: "It shows who is registered as owner, but it is informative and not a certificate. If in doubt, have a lawyer or notary check it." },
      { q: "What if the Cadastre and the listing disagree?", a: "Ask the seller, request the title deed and write down the difference. It is one more point to negotiate or to walk away." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Cadastre data Madrid", kind: "property" },
      { slug: "barcelona", label: "Cadastre data Barcelona", kind: "property" },
      { slug: "valencia", label: "Cadastre data València", kind: "property" },
      { slug: "malaga", label: "Cadastre data Málaga", kind: "property" },
      { slug: "alicante", label: "Cadastre data Alicante", kind: "property" },
      { slug: "marbella", label: "Cadastre data Marbella", kind: "property" }
    ],
    relatedSlugs: ["/en/guides/buying-property-spain-checklist", "/en/guides/spain-flood-map-explained"],
    publishAt: "2026-12-12"
  },

  // ===================== 2. ZONA TENSIONADA (14/12) =====================
  {
    slug: "/es/guias/zona-tensionada-que-significa-comprar-alquilar",
    lang: "es",
    pairSlug: "/en/guides/stressed-rental-zone-spain-explained",
    title: "Zona tensionada: qué significa, quién la declara y qué cambia si compras o alquilas",
    seoTitle: "Zona tensionada de alquiler en España | Casa × Truth",
    description:
      "Qué es una zona de mercado residencial tensionado según la Ley de Vivienda, quién la declara y cómo comprobar si tu municipio está en la lista.",
    category: "Mercado y precio",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-14",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Escribe una dirección para ver el municipio y su estado",
    directAnswer:
      "Una zona tensionada es un lugar donde la administración de vivienda de la comunidad ha declarado que falta vivienda asequible. La declaración dura tres años y se puede prorrogar cada año. Afecta sobre todo al alquiler: si compras para alquilar, o alquilas, hay reglas propias. La lista cambia, así que comprueba la declaración vigente de tu comunidad.",
    heroImage: {
      webp: "/img/guias/zona-tensionada.webp",
      jpg: "/img/guias/zona-tensionada.jpg",
      alt: "Manzana residencial española junto a un plano urbano y una balanza de equilibrio de mercado",
      caption: "Regulación de alquileres en zonas de mercado residencial tensionado."
    },
    diagramHtml: SVG_TENS_ES,
    sectionsHtml: `
      <h2>Qué es, en palabras sencillas</h2>
      <p>La Ley de Vivienda permite que las administraciones de vivienda declaren "zona de mercado residencial tensionado" a un municipio o barrio donde "exista un especial riesgo de oferta insuficiente de vivienda" asequible (artículo 18 de la <a href="${SRC_LEY_VIVIENDA}" target="_blank" rel="noopener noreferrer">Ley 12/2023</a>). Es decir: hay mucha gente buscando y pocos pisos a un precio razonable.</p>

      <h2>Quién la declara y cuánto dura</h2>
      <p>La declara la administración competente en vivienda, normalmente la comunidad autónoma, después de un estudio de precios de venta y alquiler y del nivel de renta de los hogares. Dura <strong>tres años</strong> y se puede prorrogar <strong>cada año</strong> si siguen las razones. El Ministerio de Vivienda aprueba cada trimestre una resolución con la lista de zonas declaradas.</p>
      <p>Una zona puede entrar o salir de la lista. Por eso, una web o un vídeo de hace seis meses puede estar desactualizado.</p>

      <h2>Qué cambia si compras</h2>
      <p>Comprar para vivir no cambia nada en el precio de compra. Lo que cambia es si piensas <strong>alquilar</strong> el piso después. En zona tensionada, la ley limita la renta de los contratos nuevos: la renta inicial no puede superar la del último contrato de esa vivienda en los últimos cinco años (con su actualización anual). La ley solo permite subir hasta un 10 % más en casos concretos, como una rehabilitación o un contrato de diez años o más. Si el casero es gran tenedor (propietario de muchos inmuebles), el tope es el índice de precios de referencia (qué cuenta como gran tenedor lo fija cada declaración). Cómo te afecta depende del contrato y de tu comunidad. Consúltalo con un profesional antes de comprar con esa idea.</p>
      <p>Ojo: el tope lo marca el último contrato de alquiler del piso, aunque fuera del dueño anterior. Pide al vendedor ese contrato antes de calcular la rentabilidad.</p>
      <p>Ejemplo: compras un piso para alquilarlo en Barcelona. Antes de calcular la rentabilidad, comprueba si el municipio figura como zona tensionada hoy y qué medidas aplica tu comunidad.</p>

      <h2>Qué cambia si alquilas</h2>
      <p>Si el piso está en una zona declarada, la renta inicial del contrato nuevo no puede superar la del último contrato de esa vivienda en los últimos cinco años (con su actualización anual), salvo en casos concretos como una rehabilitación. Si el contrato prevé actualizar la renta cada año, la subida tiene un tope: el IRAV, que publica el <a href="https://www.ine.es" target="_blank" rel="noopener noreferrer">INE</a> y no es exclusivo de las zonas tensionadas. Las condiciones exactas están en la ley y en la normativa de tu comunidad.</p>

      <h2>Cómo saber si un municipio lo es</h2>
      <p>En cada ficha de Casa × Truth ves si el municipio figura como zona tensionada, junto con el alquiler de referencia y el IRAV oficial. En nuestros datos aparecen, entre otros, <a href="/es/radiografia-vivienda/barcelona">Barcelona</a>, <a href="/es/radiografia-vivienda/bilbao">Bilbao</a>, <a href="/es/radiografia-vivienda/a-coruna">A Coruña</a> y <a href="/es/radiografia-vivienda/pamplona">Pamplona</a>, y en <a href="/es/radiografia-vivienda/gijon">Gijón</a> solo los barrios de La Arena y Cimadevilla. Confirma siempre el estado actual en la web de vivienda de tu comunidad.</p>
    `,
    checklistTitle: "Qué comprobar según tu caso",
    checklistItems: [
      { title: "Mira si el municipio figura hoy como zona tensionada", detail: "Usa la ficha del municipio y contrasta con la web de vivienda de tu comunidad autónoma." },
      { title: "Fíjate en la fecha de la declaración", detail: "Dura tres años y se prorroga cada año. Pregunta cuándo vence la actual." },
      { title: "Si compras para alquilar, calcula con y sin medidas", detail: "Haz la cuenta de rentabilidad con las reglas actuales y con un escenario sin ellas." },
      { title: "Si alquilas, pregunta cómo se fijó la renta", detail: "Pide el contrato anterior de ese piso si es zona declarada y revisa cómo se actualiza cada año." },
      { title: "Guarda por escrito lo que te digan", detail: "Anota quién y cuándo te dio cada dato. La lista cambia y te sirve de prueba." }
    ],
    faqs: [
      { q: "¿Una zona tensionada tiene que ver con el riesgo de la vivienda?", a: "No. Habla del mercado de vivienda (precios, rentas, falta de oferta), no de inundación, ruido ni del estado del edificio." },
      { q: "¿Afecta a quien compra para vivir?", a: "No al precio de compra. Afecta sobre todo al alquiler, es decir, a quien alquila un piso o piensa alquilar el suyo." },
      { q: "¿Dónde está la lista oficial?", a: "El Ministerio de Vivienda aprueba cada trimestre la relación de zonas declaradas. Cada comunidad publica además su propia resolución." }
    ],
    cityLinks: [
      { slug: "barcelona", label: "Alquiler y zona tensionada en Barcelona", kind: "property" },
      { slug: "bilbao", label: "Alquiler y zona tensionada en Bilbao", kind: "property" },
      { slug: "a-coruna", label: "Alquiler y zona tensionada en A Coruña", kind: "property" },
      { slug: "pamplona", label: "Alquiler y zona tensionada en Pamplona", kind: "property" },
      { slug: "gijon", label: "Zona tensionada en barrios de Gijón", kind: "property" }
    ],
    relatedSlugs: ["/es/guias/que-comprobar-antes-de-firmar-arras", "/es/guias/catastro-y-nota-simple-que-comprobar-piso"],
    publishAt: "2026-12-14"
  },
  {
    slug: "/en/guides/stressed-rental-zone-spain-explained",
    lang: "en",
    pairSlug: "/es/guias/zona-tensionada-que-significa-comprar-alquilar",
    title: "Stressed rental zones in Spain (zona tensionada): what they mean if you buy or rent",
    seoTitle: "Spain Stressed Rental Zones Explained | Casa × Truth",
    description:
      "What a stressed rental zone (zona tensionada) is under Spain's Housing Law, who declares it and how to check if a municipality is listed.",
    category: "Market & price",
    readTime: "5 min read",
    updatedIso: "2026-12-14",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter an address to see its municipality and status",
    directAnswer:
      "A zona tensionada (stressed residential market zone) is an area where the regional housing authority has declared a shortage of affordable homes. The declaration lasts three years and can be renewed year by year. It mostly affects renting: if you rent, or plan to buy to let, special rules can apply. The list changes, so check your region's current declaration.",
    heroImage: {
      webp: "/img/guias/zona-tensionada.webp",
      jpg: "/img/guias/zona-tensionada.jpg",
      alt: "Isometric Spanish residential city block beside a balanced geometric scale and urban street map",
      caption: "Rent-capped market zones (zona tensionada) in Spanish residential neighbourhoods."
    },
    diagramHtml: SVG_TENS_EN,
    sectionsHtml: `
      <h2>What it is, in plain words</h2>
      <p>Spain's Housing Law lets housing authorities declare a "zona de mercado residencial tensionado" where there is "an especially high risk of insufficient supply" of affordable housing (article 18 of <a href="${SRC_LEY_VIVIENDA}" target="_blank" rel="noopener noreferrer">Law 12/2023</a>, in Spanish). Put simply: many people are looking and there are few homes at a reasonable price.</p>

      <h2>Who declares it and for how long</h2>
      <p>The housing authority declares it. In practice this is usually the regional government (in Catalonia or the Valencian Community, for example), after a study of sale and rental prices and household income. It lasts <strong>three years</strong> and can be renewed <strong>every year</strong> if the reasons remain. Each quarter the Ministry of Housing approves a resolution listing the declared zones.</p>
      <p>A zone can enter or leave the list. An article or video from six months ago may be out of date.</p>

      <h2>What changes if you buy</h2>
      <p>Buying to live in does not change the purchase price. What can change is your position if you plan to <strong>rent the flat out</strong>. In a declared zone, the law limits the rent of new contracts: the starting rent cannot exceed the rent of the last contract on that home in the previous five years (with its yearly update). The law only allows up to 10 % more in specific cases, such as a renovation or a contract of ten years or more. If the landlord is a large owner (gran tenedor), the cap is the official reference price index. How this affects you depends on the contract and on your region. Ask a Spanish lawyer before you buy with a rental plan in mind.</p>
      <p>The cap comes from the last rental contract on the flat, even one signed by the previous owner. Ask the seller for it before you work out the yield.</p>
      <p>Example: you buy a flat in Barcelona to let it. Before you work out the yield (the yearly rent as a percentage of the price), check whether the municipality is listed today and which measures your region applies.</p>

      <h2>What changes if you rent</h2>
      <p>If the flat is in a declared zone, the starting rent of a new contract cannot exceed the rent of the last contract on that home in the previous five years (with its yearly update), except in specific cases, such as a renovation. If the contract includes a yearly update, the increase is capped by the IRAV index, published by the <a href="https://www.ine.es" target="_blank" rel="noopener noreferrer">INE</a> (Spain's statistics office). This cap is not specific to stressed zones. The exact conditions are in the law and in your region's rules.</p>

      <h2>How to check a municipality</h2>
      <p>Each Casa × Truth municipality page shows whether the town is listed as a stressed zone, next to the reference rent and the official IRAV. In our data, listed towns include <a href="/en/spain-property-check/barcelona">Barcelona</a>, <a href="/en/spain-property-check/bilbao">Bilbao</a>, <a href="/en/spain-property-check/a-coruna">A Coruña</a> and <a href="/en/spain-property-check/pamplona">Pamplona</a>; in <a href="/en/spain-property-check/gijon">Gijón</a> only two neighbourhoods are covered. Always confirm the current status on your region's housing website.</p>
    `,
    checklistTitle: "What to check in your case",
    checklistItems: [
      { title: "See whether the town is listed today", detail: "Use the municipality page and cross-check with your region's housing website." },
      { title: "Note the declaration date", detail: "It lasts three years and is renewed yearly. Ask when the current one ends." },
      { title: "If you buy to let, run the numbers both ways", detail: "Work out yield with today's rules and with a scenario without them." },
      { title: "If you rent, ask how the rent was set", detail: "Ask for the previous contract of that flat in a declared zone and check how it updates each year." },
      { title: "Keep what you are told in writing", detail: "Note who gave you each figure and when. The list changes and your notes help if there is a dispute later." }
    ],
    faqs: [
      { q: "Does a stressed zone mean the property is risky?", a: "No. It is about the housing market (prices, rents, lack of supply), not about floods, noise or the condition of the building." },
      { q: "Does it affect someone buying to live in the flat?", a: "Not the purchase price. It mostly affects renting: tenants, or owners who plan to let." },
      { q: "Where is the official list?", a: "The Ministry of Housing approves the list of declared zones each quarter. Each region also publishes its own resolution." }
    ],
    cityLinks: [
      { slug: "barcelona", label: "Rent rules Barcelona", kind: "property" },
      { slug: "bilbao", label: "Rent rules Bilbao", kind: "property" },
      { slug: "a-coruna", label: "Rent rules A Coruña", kind: "property" },
      { slug: "pamplona", label: "Rent rules Pamplona", kind: "property" },
      { slug: "valencia", label: "Rent data València", kind: "property" },
      { slug: "malaga", label: "Rent data Málaga", kind: "property" }
    ],
    relatedSlugs: ["/en/guides/buying-property-spain-checklist", "/en/guides/cadastre-and-nota-simple-spain-property"],
    publishAt: "2026-12-14"
  },

  // ===================== 3. PISO ORIENTADO AL NORTE (16/12) =====================
  {
    slug: "/es/guias/piso-orientacion-norte-cuando-da-el-sol",
    lang: "es",
    pairSlug: "/en/guides/north-facing-flat-spain-sunlight",
    title: "Piso orientado al norte: cuándo le da el sol y si compensa comprarlo",
    seoTitle: "Piso orientación norte: sol, calor y frío | Casa × Truth",
    description:
      "Cuánto sol recibe un piso orientado al norte en España por meses y horas, qué ventajas da en verano y cómo ver sombras vecinas en 3D.",
    category: "Sol y confort",
    readTime: "5 min de lectura",
    updatedIso: "2026-12-16",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Escribe la dirección para simular el sol en 3D",
    directAnswer:
      "Un piso orientado al norte casi no recibe sol directo en invierno. En verano, el sol sale por el nordeste y se pone por el noroeste, así que roza esa fachada solo a primera y última hora. Tiene luz suave y buen fresco en verano, pero suele ser más frío en invierno. Lo que más decide es qué edificios tienes delante. Compruébalo en 3D antes de comprar.",
    heroImage: {
      webp: "/img/guias/piso-norte.webp",
      jpg: "/img/guias/piso-norte.jpg",
      alt: "Corte isométrico de un edificio residencial con el arco bajo del sol de invierno y la fachada norte en sombra suave",
      caption: "Sol bajo de invierno frente a la fachada norte y sus sombras."
    },
    diagramHtml: SVG_NORTE_ES,
    sectionsHtml: `
      <h2>La regla básica</h2>
      <p>En España el sol está siempre hacia el sur al mediodía. Por eso una ventana que mira al norte no recibe sol directo a mediodía. Solo en los meses cálidos entra algo de sol por la mañana temprano y al atardecer.</p>

      <h2>En invierno: poco sol y más frío</h2>
      <p>El 21 de diciembre, a mediodía, el sol en Madrid está a unos 26 grados sobre el horizonte (es un cálculo astronómico, no una medición). Está bajo y viene del sur. Una fachada norte queda en sombra todo el día. Es normal que el salón sea más frío y que gastes más calefacción que en un piso al sur.</p>

      <h2>En verano: luz suave y fresco</h2>
      <p>En verano pasa lo contrario. En julio, un piso al norte recibe menos sol fuerte de tarde. Se calienta menos, algo que se agradece en València, Sevilla o Málaga. Además, la luz es uniforme: buena para teletrabajar sin reflejos en la pantalla.</p>

      <h2>El dato que más cambia el resultado: lo que tienes delante</h2>
      <p>Un norte despejado en una planta alta puede ser muy luminoso. Un sur con un bloque alto al otro lado de la calle puede no ver el sol en todo el invierno. Casa × Truth dibuja la sombra real de los edificios vecinos, mes a mes y hora a hora, con la geometría del Catastro y datos de <a href="${SRC_PVGIS}" target="_blank" rel="noopener noreferrer">PVGIS</a>, el servicio solar de la Comisión Europea. Puedes probarlo en <a href="/es/radiografia-vivienda/madrid">Madrid</a>, <a href="/es/radiografia-vivienda/bilbao">Bilbao</a> o <a href="/es/radiografia-vivienda/valencia">València</a>.</p>
      <figure class="diagram-card">
        <figcaption class="diagram-cap">Cómo tapa el sol de invierno un edificio más alto al otro lado de una calle estrecha frente a una fachada despejada</figcaption>
        <img src="/img/guias/piso-norte-sol-invierno.webp" alt="Maqueta arquitectónica de una calle estrecha mostrando cómo un bloque más alto proyecta sombra diagonal de invierno sobre la fachada norte del edificio de enfrente" width="1200" height="675" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:2px;display:block;" />
      </figure>
      <p>En el norte de España (Bilbao, Santander, Vigo) el sol de invierno es todavía más bajo y las nubes cuentan más. Ahí, una buena orientación pesa más. En el sur, un norte se lleva mejor.</p>

      <h2>Cuándo sí compensa</h2>
      <ul>
        <li>Vives en una zona calurosa y te importa el fresco de verano.</li>
        <li>Trabajas en casa y quieres luz sin sol directo.</li>
        <li>El piso es alto y no tiene edificios cerca que lo tapen.</li>
        <li>El precio es claramente más bajo que el de un sur equivalente. Compáralo con el <a href="/es/comparador">comparador de hasta 5 viviendas</a>.</li>
      </ul>
    `,
    checklistTitle: "Cómo probar un piso orientado al norte",
    checklistItems: [
      { title: "Mira la orientación de cada ventana", detail: "Un piso puede tener salón al norte y dormitorios al sur. Pregunta qué estancia da a cada lado." },
      { title: "Simula el sol de invierno en 3D", detail: "Mira diciembre, a las 13 y a las 16 horas. Si el salón queda en sombra todo el día, lo notarás." },
      { title: "Visita el piso a distintas horas", detail: "Si puedes, ve por la mañana temprano y por la tarde. Llevar una brújula en el móvil basta." },
      { title: "Pide las facturas de calefacción", detail: "Es un dato real, aunque depende de cada familia: compara el gasto del último invierno con el de pisos parecidos." },
      { title: "Comprueba humedad en paredes norte", detail: "Las paredes sin sol pueden tener condensación. Mira esquinas, armarios y detrás de los muebles." }
    ],
    faqs: [
      { q: "¿Es malo un piso orientado al norte?", a: "No es malo ni bueno por sí mismo. Tiene menos sol directo, suele ser más fresco en verano y más frío en invierno. Depende de tu clima, de la planta y de los edificios de enfrente." },
      { q: "¿A qué hora da el sol en un piso al norte?", a: "En los meses cálidos, a primera hora de la mañana y al atardecer, cuando el sol sale por el nordeste o se pone por el noroeste. En invierno, casi nunca de forma directa." },
      { q: "¿Qué orientación es mejor en España?", a: "Para sol de invierno, el sur. Para evitar el calor de tarde en verano, el este. El oeste recibe el sol más fuerte de tarde. La guía de orientación general lo explica con más detalle." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Sol en 3D en Madrid", kind: "property" },
      { slug: "bilbao", label: "Sol en 3D en Bilbao", kind: "property" },
      { slug: "valencia", label: "Sol en 3D en València", kind: "property" },
      { slug: "sevilla", label: "Sol en 3D en Sevilla", kind: "property" },
      { slug: "barcelona", label: "Sol en 3D en Barcelona", kind: "property" },
      { slug: "malaga", label: "Sol en 3D en Málaga", kind: "property" }
    ],
    relatedSlugs: ["/es/guias/mejor-orientacion-piso-sol-invierno", "/es/guias/como-saber-si-una-calle-es-ruidosa"],
    publishAt: "2026-12-16"
  },
  {
    slug: "/en/guides/north-facing-flat-spain-sunlight",
    lang: "en",
    pairSlug: "/es/guias/piso-orientacion-norte-cuando-da-el-sol",
    title: "North-facing flat in Spain: when it gets sun and whether it is worth buying",
    seoTitle: "North-Facing Flat in Spain: Sun & Cold | Casa × Truth",
    description:
      "How much sun a north-facing apartment in Spain actually gets by month, summer and winter comfort, and how to check neighbour shadows.",
    category: "Sun & comfort",
    readTime: "5 min read",
    updatedIso: "2026-12-16",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter the address to simulate sunlight in 3D",
    directAnswer:
      "A north-facing flat in Spain gets almost no direct sun in winter. In summer the sun rises in the north-east and sets in the north-west, so it only brushes that facade early and late in the day. You get soft light and a cooler summer, but a colder winter. What matters most is which buildings stand in front. Check it in 3D before you buy.",
    heroImage: {
      webp: "/img/guias/piso-norte.webp",
      jpg: "/img/guias/piso-norte.jpg",
      alt: "Isometric architectural cutaway of a Spanish apartment block showing low winter sunlight warming the south facade and indirect cool light on the north side",
      caption: "Low winter sun angle vs shaded north-facing windows."
    },
    diagramHtml: SVG_NORTE_EN,
    sectionsHtml: `
      <h2>The basic rule</h2>
      <p>In Spain the sun is always in the south at midday. So a window facing north gets no direct midday sun. Only in the warm months some sun comes in early in the morning and in the evening.</p>

      <h2>In winter: little sun and colder rooms</h2>
      <p>On 21 December, at midday, the sun in Madrid stands about 26 degrees above the horizon (an astronomical calculation, not a measurement). It is low and comes from the south. A north facade is in shade all day. Expect a colder living room and a higher heating bill than in a south-facing flat.</p>

      <h2>In summer: soft light and cooler air</h2>
      <p>The other side is the heat. In July a north flat gets less strong afternoon sun. It heats up less, which helps in València, Seville or Málaga. The light is also even, good for working from home without screen glare.</p>

      <h2>What changes the result most: what is in front of you</h2>
      <p>An unobstructed north flat on a high floor can be very bright. A south flat with a tall block across the street may see no sun all winter. Casa × Truth draws the real shadow of neighbouring buildings, month by month and hour by hour, using Cadastre geometry and data from <a href="${SRC_PVGIS}" target="_blank" rel="noopener noreferrer">PVGIS</a>, the European Commission's solar service. Try it in <a href="/en/spain-property-check/madrid">Madrid</a>, <a href="/en/spain-property-check/bilbao">Bilbao</a> or <a href="/en/spain-property-check/valencia">València</a>.</p>
      <figure class="diagram-card">
        <figcaption class="diagram-cap">How a taller block across a narrow street casts a winter diagonal shadow across a facing north facade</figcaption>
        <img src="/img/guias/piso-norte-sol-invierno.webp" alt="Architectural scale model of a narrow urban street showing a taller opposite block casting a low winter shadow across the facing building's north facade" width="1200" height="675" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:2px;display:block;" />
      </figure>
      <p>In northern Spain (Bilbao, Santander, Vigo) winter sun is even lower and clouds count more, so a good orientation matters more there. In the south, a north-facing flat is easier to live with.</p>

      <h2>When it can be worth it</h2>
      <ul>
        <li>You live in a hot area and you value summer coolness.</li>
        <li>You work from home and want light without direct sun.</li>
        <li>The flat is high up with no buildings close by blocking it.</li>
        <li>The price is clearly lower than a comparable south-facing flat. Compare up to 5 homes side by side with the <a href="/en/comparator">comparator</a>.</li>
      </ul>
    `,
    checklistTitle: "How to test a north-facing flat",
    checklistItems: [
      { title: "Check the orientation of each window", detail: "A flat can have its living room facing north and bedrooms facing south. Ask which room faces which side." },
      { title: "Simulate winter sun in 3D", detail: "Look at December at 13:00 and 16:00. If the living room stays in shade all day, you will feel it." },
      { title: "Visit at different times", detail: "If you can, go early in the morning and in the afternoon. A compass app on your phone is enough." },
      { title: "Ask for heating bills", detail: "It is real data, though it depends on the household: compare last winter's cost with similar flats." },
      { title: "Look for damp on north walls", detail: "Walls without sun can get condensation. Check corners, wardrobes and behind furniture." }
    ],
    faqs: [
      { q: "Is a north-facing flat bad?", a: "Neither good nor bad by itself. It gets less direct sun, tends to be cooler in summer and colder in winter. It depends on your climate, the floor and the buildings opposite." },
      { q: "At what time does a north-facing flat get sun?", a: "In the warm months, early in the morning and at sunset, when the sun rises in the north-east or sets in the north-west. In winter, almost never directly." },
      { q: "Which orientation is best in Spain?", a: "For winter sun, south. To avoid hot afternoons in summer, east. West gets the strongest afternoon sun. The general orientation guide explains it in more detail." }
    ],
    cityLinks: [
      { slug: "madrid", label: "3D sun Madrid", kind: "property" },
      { slug: "valencia", label: "3D sun València", kind: "property" },
      { slug: "malaga", label: "3D sun Málaga", kind: "property" },
      { slug: "barcelona", label: "3D sun Barcelona", kind: "property" },
      { slug: "alicante", label: "3D sun Alicante", kind: "property" },
      { slug: "bilbao", label: "3D sun Bilbao", kind: "property" }
    ],
    relatedSlugs: ["/en/guides/buying-property-spain-checklist", "/en/guides/spain-flood-map-explained"],
    publishAt: "2026-12-16"
  },

  // ===================== 4. VIVIENDA ANTIGUA (18/12) =====================
  {
    slug: "/es/guias/comprar-piso-antiguo-ano-catastro-ite-cedula",
    lang: "es",
    pairSlug: "/en/guides/buying-old-property-spain-age-inspection",
    title: "Comprar un piso antiguo: año del Catastro, inspección del edificio y cédula de habitabilidad",
    seoTitle: "Comprar piso antiguo: ITE, cédula y año | Casa × Truth",
    description:
      "Qué revisar en una vivienda antigua en España: año de construcción en Catastro, inspección técnica (ITE/IEE), cédula y foto aérea de 1956.",
    category: "Compraventa",
    readTime: "6 min de lectura",
    updatedIso: "2026-12-18",
    updatedHuman: "Actualizado en diciembre de 2026",
    searchPlaceholder: "Escribe la dirección para ver el año del edificio",
    directAnswer:
      "En un piso antiguo, mira cuatro cosas: el año de construcción en el Catastro, si el edificio ha pasado su inspección técnica (ITE, Inspección Técnica de Edificios, o su versión nueva, el IEE), si hay cédula de habitabilidad (depende de tu comunidad) y qué había en ese terreno en 1956. Ninguna sustituye a un técnico, pero te dicen qué preguntar antes de dar señal.",
    heroImage: {
      webp: "/img/guias/piso-antiguo.webp",
      jpg: "/img/guias/piso-antiguo.jpg",
      alt: "Alzado y corte arquitectónico de un edificio residencial clásico español con lupa sobre cubierta, forjados y bajantes",
      caption: "Puntos críticos en edificio antiguo: cubierta, fachada, estructura y bajantes."
    },
    diagramHtml: SVG_ANTIGUA_ES,
    sectionsHtml: `
      <h2>Antiguo no es malo, pero hay que mirar</h2>
      <p>Muchos pisos antiguos tienen buen tamaño, buena zona y techos altos. Lo que pesa es el estado del edificio entero, no solo el interior. Un baño reformado no arregla una fachada o una cubierta en mal estado, y la reparación la paga la comunidad, es decir, tú también.</p>

      <h2>1. El año de construcción, en el Catastro</h2>
      <p>La <a href="${SRC_CATASTRO}" target="_blank" rel="noopener noreferrer">Sede Electrónica del Catastro</a> indica el año de construcción del edificio. Compáralo con lo que dice el anuncio. Es un dato de partida: el Catastro puede tener errores, y un edificio reformado a fondo puede figurar con su año original. Casa × Truth lo muestra en la <a href="/es/radiografia-vivienda/madrid">radiografía de cada vivienda</a> junto a la sismicidad de la zona: si el edificio es anterior a 2002, se proyectó antes de la norma sísmica de ese año (NCSE-02).</p>

      <h2>2. La inspección del edificio: ITE o IEE</h2>
      <p>La ley contempla el Informe de Evaluación de los Edificios: un informe sobre el estado de conservación, la accesibilidad y la eficiencia energética. Los propietarios de edificios residenciales colectivos pueden ser requeridos para presentarlo (artículo 29 del <a href="${SRC_RDL_2015}" target="_blank" rel="noopener noreferrer">Real Decreto Legislativo 7/2015</a>). A qué edificios obliga y cada cuánto lo decide cada comunidad o ayuntamiento, y en algunos sitios se sigue llamando ITE.</p>
      <figure class="diagram-card">
        <figcaption class="diagram-cap">Los cuatro puntos que revisa una inspección técnica de edificio antiguo: cubierta, fachada, estructura y bajantes interiores</figcaption>
        <img src="/img/guias/piso-antiguo-ite.webp" alt="Corte transversal de un bloque residencial clásico español mostrando cubierta inclinada, fachada, forjados estructurales y bajantes verticales interiores" width="1200" height="675" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:2px;display:block;" />
      </figure>
      <p>Qué hacer: pregunta al vendedor o al administrador si el edificio la tiene, de cuándo es y si salió "favorable" o con deficiencias. Pide una copia.</p>

      <h2>3. La cédula de habitabilidad</h2>
      <p>Es un documento que acredita que la vivienda cumple las condiciones mínimas para vivir en ella. Si hace falta o no, y cómo se llama, depende de la comunidad autónoma. Pregunta al vendedor si la tiene en vigor y, si no, qué tendrías que hacer para obtenerla y quién lo paga. Consúltalo con un profesional de tu comunidad.</p>

      <h2>4. La foto aérea de 1956</h2>
      <p>La foto aérea que hizo el ejército de EE. UU. en 1956 (el 'vuelo americano') permite ver qué había en ese terreno hace setenta años: un cauce (el lecho de un río o arroyo), un huerto, un descampado. Es una pista, no una prueba. Mira la <a href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">guía de la foto aérea de 1956</a> y combínala con las <a href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">zonas inundables oficiales</a>.</p>

      <h2>Qué sacar de todo esto</h2>
      <p>Que el edificio sea antiguo, no tenga inspección, no tenga cédula y que el terreno fuera un cauce no significa que debas descartar el piso. Significa que debes pedir un técnico y usar esa información para negociar el precio.</p>
    `,
    checklistTitle: "Piso antiguo: qué pedir antes de dar señal",
    checklistItems: [
      { title: "Año del edificio en el Catastro", detail: "Contrástalo con el anuncio y con la escritura. Si no coincide, pregunta." },
      { title: "Informe de inspección del edificio (ITE o IEE)", detail: "Pide copia: fecha, resultado y deficiencias. Pregunta si hay obras pendientes." },
      { title: "Actas de la comunidad (las reuniones de vecinos)", detail: "Busca derramas (pagos extra que aprueba la comunidad para obras) aprobadas o previstas (fachada, ascensor, cubierta) y quién las paga." },
      { title: "Cédula de habitabilidad si tu comunidad la pide", detail: "Pide que esté en vigor. Si no lo está, pregunta quién se encarga de conseguirla." },
      { title: "Instalaciones: electricidad, agua, gas", detail: "En pisos muy antiguos, pregunta cuándo se renovaron. Un técnico puede decirte el coste en una visita." },
      { title: "Foto aérea de 1956 y zona inundable", detail: "Si el terreno era un cauce, mira la inundabilidad oficial antes de seguir." }
    ],
    faqs: [
      { q: "¿Qué antigüedad tiene que tener un edificio para necesitar la ITE o la IEE?", a: "Lo fija cada comunidad o ayuntamiento, no hay una regla única en toda España. Pregunta en el ayuntamiento o al administrador de la finca." },
      { q: "¿Se puede comprar un piso sin cédula de habitabilidad?", a: "Depende de la comunidad autónoma. En unas es un requisito para vender o alquilar, en otras se pide otro documento (como la licencia de ocupación) y en otras no existe. Consúltalo con un profesional antes de firmar." },
      { q: "¿El año del Catastro es siempre fiable?", a: "Es un buen punto de partida, pero puede tener errores o no reflejar una reforma. Contrástalo con la escritura y con el edificio." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Año de los edificios en Madrid", kind: "property" },
      { slug: "barcelona", label: "Año de los edificios en Barcelona", kind: "property" },
      { slug: "valencia", label: "Año de los edificios en València", kind: "property" },
      { slug: "sevilla", label: "Año de los edificios en Sevilla", kind: "property" },
      { slug: "bilbao", label: "Año de los edificios en Bilbao", kind: "property" },
      { slug: "zaragoza", label: "Año de los edificios en Zaragoza", kind: "property" }
    ],
    relatedSlugs: ["/es/guias/que-comprobar-antes-de-firmar-arras", "/es/guias/riesgo-sismico-terreno-viviendas-espana"],
    publishAt: "2026-12-18"
  },
  {
    slug: "/en/guides/buying-old-property-spain-age-inspection",
    lang: "en",
    pairSlug: "/es/guias/comprar-piso-antiguo-ano-catastro-ite-cedula",
    title: "Buying an older property in Spain: year built, building inspection and habitability certificate",
    seoTitle: "Buying an Old Home in Spain: ITE & Cédula | Casa × Truth",
    description:
      "What to check in an older Spanish property: Cadastre year built, building inspection (ITE or IEE), occupancy certificate and 1956 aerial photo.",
    category: "Buying process",
    readTime: "6 min read",
    updatedIso: "2026-12-18",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter the address to see the building's year built",
    directAnswer:
      "With an older Spanish flat, check four things: the year built in the Cadastre, whether the building has passed its technical inspection (ITE, or its newer form, the IEE), whether a cédula de habitabilidad exists (it depends on the region) and what the land looked like in 1956. None replaces a surveyor, but they tell you what to ask before you pay a deposit.",
    heroImage: {
      webp: "/img/guias/piso-antiguo.webp",
      jpg: "/img/guias/piso-antiguo.jpg",
      alt: "Architectural elevation and cutaway of an older Spanish apartment building highlighting roof tiles, facade, structural slabs and vertical risers",
      caption: "Key inspection points on an older building: roof, facade, structure and risers."
    },
    diagramHtml: SVG_ANTIGUA_EN,
    sectionsHtml: `
      <h2>Old is not bad, but you must look</h2>
      <p>Many older flats have good size, a good location and high ceilings. What counts is the condition of the whole building, not only the inside. A new bathroom does not fix a failing facade or roof, and in Spain the owners' community pays for those repairs, which means you do too.</p>

      <h2>1. Year built, from the Cadastre</h2>
      <p>The <a href="${SRC_CATASTRO}" target="_blank" rel="noopener noreferrer">Cadastre's online office</a> gives the year the building was built. Compare it with the listing. It is a starting point: the Cadastre can contain errors, and a fully renovated building may still show its original year. Casa × Truth shows it in each <a href="/en/spain-property-check/madrid">property check</a> next to the local seismic level: a building from before 2002 was designed before the seismic code of that year (NCSE-02).</p>

      <h2>2. Building inspection: ITE or IEE</h2>
      <p>Spanish law provides for the Building Evaluation Report (Informe de Evaluación de los Edificios): a report on the state of repair, accessibility and energy efficiency. Owners of residential apartment buildings can be required to submit it (article 29 of <a href="${SRC_RDL_2015}" target="_blank" rel="noopener noreferrer">Royal Legislative Decree 7/2015</a>, in Spanish). Which buildings must do it, and how often, is decided by each region or town hall. In some places it is still called ITE.</p>
      <figure class="diagram-card">
        <figcaption class="diagram-cap">Four critical points in an older Spanish building inspection: roof, facade, structural slabs and vertical risers</figcaption>
        <img src="/img/guias/piso-antiguo-ite.webp" alt="Cross-section scale model of a mid-20th-century Spanish apartment block showing roof, facade walls, concrete slabs and vertical plumbing risers" width="1200" height="675" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:2px;display:block;" />
      </figure>
      <p>What to do: ask the seller or the community administrator whether the building has one, its date, and whether the result was "favourable" or listed defects. Ask for a copy.</p>

      <h2>3. Cédula de habitabilidad</h2>
      <p>This is a document stating that the home meets the minimum conditions to live in. Whether you need one, and what it is called, depends on the region. Ask the seller whether a valid one exists and, if not, what must be done to get it and who pays. Ask a lawyer who knows your region.</p>

      <h2>4. The 1956 aerial photo</h2>
      <p>The 1956 aerial survey flown by the US Air Force (the 'vuelo americano') shows what stood on that land seventy years ago: a riverbed, an orchard, empty ground. It is a clue, not proof. Read the <a href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">1956 aerial photo guide</a> (in Spanish) and combine it with the official flood layers in the <a href="/en/guides/spain-flood-map-explained">flood map guide</a>.</p>

      <h2>What to take from all this</h2>
      <p>An old building, no inspection, no cédula and a former riverbed do not mean you must drop the flat. They mean you should bring in a surveyor and negotiate with that information on the table.</p>
    `,
    checklistTitle: "Older property: what to ask for before the deposit",
    checklistItems: [
      { title: "Year built in the Cadastre", detail: "Cross-check with the listing and the deed. If they differ, ask." },
      { title: "Building inspection report (ITE or IEE)", detail: "Ask for a copy: date, result and defects. Ask whether works are pending." },
      { title: "Community meeting minutes", detail: "Look for approved or planned special payments (facade, lift, roof) and who pays them." },
      { title: "Cédula de habitabilidad if your region requires it", detail: "Ask for a valid one. If it is not valid, ask who will get it." },
      { title: "Electrics, water, gas", detail: "In very old flats, ask when they were last renewed. A surveyor can estimate the cost in one visit." },
      { title: "1956 photo and flood zone", detail: "If the land was a riverbed, look at the official flood level before going further." }
    ],
    faqs: [
      { q: "How old must a building be to need an ITE or IEE?", a: "Each region or town hall decides. There is no single rule across Spain. Ask the town hall or the community administrator." },
      { q: "Can I buy a flat without a cédula de habitabilidad?", a: "It depends on the region. In some it is required to sell or rent, in others a different document is used, and in some it does not exist. Ask a local lawyer before signing." },
      { q: "Is the Cadastre year always reliable?", a: "It is a good starting point, but it can have errors or ignore a renovation. Check it against the deed and the building." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Building age Madrid", kind: "property" },
      { slug: "barcelona", label: "Building age Barcelona", kind: "property" },
      { slug: "valencia", label: "Building age València", kind: "property" },
      { slug: "malaga", label: "Building age Málaga", kind: "property" },
      { slug: "alicante", label: "Building age Alicante", kind: "property" },
      { slug: "palma", label: "Building age Palma", kind: "property" }
    ],
    relatedSlugs: ["/en/guides/buying-property-spain-checklist", "/en/guides/seismic-risk-ground-spain-homes"],
    publishAt: "2026-12-18"
  }
];
