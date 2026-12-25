import type { GuideDef } from "./guides";

// Semana 3 de guías programadas. Cada guía lleva `publishAt`: antes de esa fecha no existe en ningún sitio.

const SRC_BOE_RD = "https://www.boe.es/buscar/act.php?id=BOE-A-2019-18528";
const SRC_CSN = "https://www.csn.es/radon";
const SRC_CSN_FAQ = "https://www.csn.es/preguntas-frecuentes-sobre-el-radon-en-viviendas";
const SRC_UKHSA = "https://www.gov.uk/guidance/about-radon";
const SRC_UK_BUYERS = "https://www.gov.uk/guidance/radon-for-home-buyers-and-sellers";
const SRC_BFS = "https://www.bfs.de/EN/topics/ion/environment/radon/regulations/reference-value.html";

const SVG_RADON_EN = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Radon in Spain: from the municipal list to your own home, in three steps</figcaption>
  <svg viewBox="0 0 720 205" class="guide-svg" role="img" aria-label="Three steps: the municipality is on the official radon list, which only says new buildings must be protected; a measurement of at least three months says what your home has; the result is compared with the 300 becquerels per cubic metre reference level">
    <rect x="0" y="0" width="720" height="250" fill="#FFFFFF" />

    <rect x="20" y="24" width="210" height="170" fill="#F8FAFC" stroke="#1446A0" stroke-width="2" />
    <rect x="20" y="24" width="210" height="34" fill="#1446A0" />
    <text x="125" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">1. The list</text>
    <text x="125" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Municipality in zone I or II?</text>
    <text x="125" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Building Code, DB HS 6</text>
    <text x="125" y="130" text-anchor="middle" font-size="11.5" fill="#334155">Says: new buildings there</text>
    <text x="125" y="148" text-anchor="middle" font-size="11.5" fill="#334155">must be protected.</text>
    <text x="125" y="176" text-anchor="middle" font-size="11" fill="#475569">Does not measure one home</text>

    <path d="M236 109 L254 109 M248 103 L254 109 L248 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="258" y="24" width="210" height="170" fill="#F8FAFC" stroke="#0F766E" stroke-width="2" />
    <rect x="258" y="24" width="210" height="34" fill="#0F766E" />
    <text x="363" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">2. The measurement</text>
    <text x="363" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Passive detector at home</text>
    <text x="363" y="108" text-anchor="middle" font-size="11.5" fill="#334155">At least three months,</text>
    <text x="363" y="130" text-anchor="middle" font-size="11.5" fill="#334155">not in summer (CSN advice)</text>
    <text x="363" y="148" text-anchor="middle" font-size="11.5" fill="#334155">Accredited laboratory</text>
    <text x="363" y="176" text-anchor="middle" font-size="11" fill="#475569">The only real figure</text>

    <path d="M474 109 L492 109 M486 103 L492 109 L486 115" stroke="#475569" stroke-width="2" fill="none" />

    <rect x="496" y="24" width="204" height="170" fill="#F8FAFC" stroke="#334155" stroke-width="2" />
    <rect x="496" y="24" width="204" height="34" fill="#334155" />
    <text x="598" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">3. The result</text>
    <text x="598" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Compare with 300 Bq/m³</text>
    <text x="598" y="108" text-anchor="middle" font-size="11.5" fill="#334155">Spanish reference level,</text>
    <text x="598" y="130" text-anchor="middle" font-size="11.5" fill="#334155">annual average, in</text>
    <text x="598" y="148" text-anchor="middle" font-size="11.5" fill="#334155">habitable rooms</text>
    <text x="598" y="172" text-anchor="middle" font-size="11" fill="#475569">Design target for new builds;</text><text x="598" y="187" text-anchor="middle" font-size="11" fill="#475569">a reference for existing homes</text>

  </svg>
</figure>`;

export const GUIDES_SEMANA3: GuideDef[] = [
  {
    slug: "/en/guides/radon-map-spain-homes",
    lang: "en",
    pairSlug: "/es/guias/mapa-gas-radon-espana-viviendas",
    title: "Radon in Spanish homes: what the official map means and how to test before you buy",
    seoTitle: "Radon in Spain: Zones & How to Test | Casa × Truth",
    description:
      "What Spanish Building Code radon zones I and II mean (300 Bq/m³), why the list is municipal and how to test a home before buying in Spain.",
    category: "Subsoil & health",
    readTime: "6 min read",
    updatedIso: "2026-12-20",
    updatedHuman: "Updated December 2026",
    searchPlaceholder: "Enter the address to see the official radon zone of the municipality",
    directAnswer:
      "Radon is a natural radioactive gas that comes out of the ground and can build up indoors. Spain's Building Code lists more than 4,000 municipalities in radon zone I or II, and requires protection in new buildings there, and in some extensions, changes of use and refurbishments. The reference level is 300 Bq/m³ as a yearly average. Being on the list does not tell you the level in one particular home: only a test of at least three months does. If you are buying a used home, ask whether it was ever tested and plan a test.",
    heroImage: {
      webp: "/img/guias/radon-viviendas.webp",
      jpg: "/img/guias/radon-viviendas.jpg",
      alt: "Architectural cutaway of a Spanish house on granite ground, with radon gas rising from the soil towards the basement and a ventilation pipe",
      caption: "Radon rises from the ground into the basement and ground floor; sealing cracks and ventilating reduces it."
    },
    diagramHtml: SVG_RADON_EN,
    sectionsHtml: `
      <h2>What radon is</h2>
      <p>Radon is a gas that forms naturally when uranium, found in small amounts in many rocks and soils, slowly breaks down. It has no smell, no colour and no taste. It rises from the ground and, in the open air, it disperses. Inside a building it can build up, mostly where the home touches the ground. It is radioactive, and the <a href="https://www.who.int/news-room/fact-sheets/detail/radon-and-health" target="_blank" rel="noopener noreferrer">World Health Organization</a> says it is the second most important cause of lung cancer after smoking in many countries. That is why Spain's <a href="${SRC_CSN}" target="_blank" rel="noopener noreferrer">Consejo de Seguridad Nuclear</a> (CSN, the Nuclear Safety Council) publishes guidance on it.</p>
      <p>Radon is measured in becquerels per cubic metre of air, written <strong>Bq/m³</strong>. It measures how much radon there is in the air of a room.</p>

      <h2>What the Spanish rules say</h2>
      <p>Since Royal Decree 732/2019, the Spanish Building Code (Código Técnico de la Edificación) has a section called DB HS 6 on protection against radon (<a href="${SRC_BOE_RD}" target="_blank" rel="noopener noreferrer">official text in the BOE, in Spanish</a>). Its Appendix B lists the municipalities where, according to CSN measurements, buildings put up without specific protection have a significant probability of exceeding the reference level. They are split into two zones:</p>
      <ul>
        <li><strong>Zone I:</strong> a protective barrier between the ground and the living space is required (or, as an alternative, a ventilated air chamber under the floor).</li>
        <li><strong>Zone II:</strong> that barrier plus an extra system: the ventilated chamber, or a system that lowers the air pressure in the soil under the building.</li>
      </ul>
      <p>The reference level is <strong>300 Bq/m³</strong> as an annual average inside habitable rooms. The section applies to new buildings and, for the affected part, to extensions, changes of use and refurbishments that change the building's protection against radon. It does not apply to rooms where nobody lives. We have not found anything in the code that asks a seller to test a used home.</p>

      <h2>The list cannot give you the level of one home</h2>
      <p>The list works at municipality level. It tells the builder of a new block what to include. It does not tell you the radon level of the flat you are viewing. Two homes on the same street can give different results, because it depends on the ground under the building, on how the building was made and on how it is ventilated. The CSN says maps are indicative and cannot replace a direct measurement in your home (<a href="${SRC_CSN_FAQ}" target="_blank" rel="noopener noreferrer">CSN questions and answers, in Spanish</a>).</p>
      <p>And a municipality that is not on the list is not proven free of radon. It only means the CSN data did not point to a significant probability there.</p>
      <p>Check your municipality in our <a href="/en/data/radon-spain-municipalities">radon ranking by province and municipality</a>, or type an address in the search on the <a href="/en/">home page</a>. Some examples with an official radon zone: <a href="/en/spain-property-check/vigo">Vigo</a>, <a href="/en/spain-property-check/a-coruna">A Coruña</a> and <a href="/en/spain-property-check/ourense">Ourense</a> in Galicia. As we read the list, the city of Madrid does not appear in it, although many municipalities in the Madrid region do, such as <a href="/en/spain-property-check/getafe">Getafe</a>. Always check the exact municipality of the home, not the nearest big city.</p>

      <h2>How it compares with what you may know from home</h2>
      <p>If you come from the UK or Germany, radon testing may be familiar. The numbers differ from country to country, so do not mix them up:</p>
      <ul>
        <li><strong>Spain:</strong> reference level 300 Bq/m³ (annual average in habitable rooms).</li>
        <li><strong>Germany:</strong> also 300 Bq/m³. The federal radiation protection office, the BfS, stresses that it is a reference value, not a limit, and that measures can make sense below it too (<a href="${SRC_BFS}" target="_blank" rel="noopener noreferrer">BfS</a>).</li>
        <li><strong>United Kingdom:</strong> the UK Health Security Agency uses an Action Level of 200 Bq/m³ and a Target Level of 100 Bq/m³, which it says should be used where a smoker or ex-smoker lives in the home and when work is done to reduce radon (<a href="${SRC_UKHSA}" target="_blank" rel="noopener noreferrer">UKHSA</a>).</li>
      </ul>
      <p>So a result of, say, 250 Bq/m³ would be above the UK Action Level and below the Spanish reference level. Each country sets its own level, and the Spanish one is what the Spanish rules use. The UK also has a habit that you will not find as standard in Spain: UKHSA tells buyers to ask for an existing test result or, if there is none, to agree a retention (money held back from the price) with the solicitor (<a href="${SRC_UK_BUYERS}" target="_blank" rel="noopener noreferrer">UK guidance for buyers</a>). In Spain you have to ask for this yourself.</p>

      <h2>How to measure radon in a home</h2>
      <p>The CSN describes two kinds of detector. Continuous monitors give readings over minutes or hours. Passive detectors, the common kind, are left in the home for days to months and then sent to a laboratory. For a figure you can compare with the reference level, the CSN recommends at least three months of exposure, avoiding summer, and a laboratory officially accredited to measure radon. The CSN adds that you can look for accredited laboratories on the website of ENAC, Spain's accreditation body. Detectors usually come in pairs: one in the living room and one in a bedroom or, if you use a basement often, one there and one on the ground floor.</p>
      <p>A quick check with a short test can be a useful first look, but it is not the figure the reference level refers to. Ask the laboratory what its result means.</p>

      <h2>What to ask when buying a used home</h2>
      <ul>
        <li>Is the municipality in zone I or II? (See the <a href="/en/data/radon-spain-municipalities">ranking</a>.)</li>
        <li>Which floor is the home on? Radon enters from the ground, so ground floors, semi-basements and basements are where it can build up. Flats higher up are further from the ground.</li>
        <li>Is there a basement or lower floor that you would use as a bedroom or an office?</li>
        <li>Is the building a house or a block? Does it sit directly on the ground, or is there a ventilated air space under the floor?</li>
        <li>Has anyone ever measured it? Ask for the report, with date, detector type and laboratory.</li>
        <li>Was the building built or refurbished after the radon section came into force? If the seller says it has radon protection, ask for the technical documents.</li>
      </ul>

      <h2>If a test shows a high level</h2>
      <p>The CSN says that at levels of a few hundred Bq/m³, natural ventilation can already help. Its example is airing the home for about 15 minutes in the morning. For higher levels, building solutions may be needed (<a href="${SRC_CSN_FAQ}" target="_blank" rel="noopener noreferrer">CSN questions and answers, in Spanish</a>). The usual building measures are sealing cracks and pipe entries in the floor, improving ventilation under the floor and lowering the air pressure in the soil below. What is right depends on the building, so ask a qualified professional. We do not give prices: they depend on the home.</p>
      <p>If you are choosing between a ground-floor flat and a higher one in a listed municipality, you can put them side by side in the <a href="/en/comparator">comparator</a>. Radon is only one of the checks. The <a href="/en/guides/buying-property-spain-checklist">buying checklist</a> covers the rest.</p>
    `,
    checklistTitle: "Radon: what to do before you buy",
    checklistItems: [
      { title: "Look up the municipality", detail: "Check zone I, zone II or not listed in the radon ranking. It is a starting point, not a result for the home." },
      { title: "Note the floor and the type of building", detail: "Ground floors, semi-basements, basements and houses on the ground are where radon can build up." },
      { title: "Ask whether it was ever measured", detail: "Ask for the report: date, duration, laboratory. A test of at least three months is the one that counts." },
      { title: "Plan your own test", detail: "Use passive detectors from an accredited laboratory, for at least three months and not in summer, as the CSN advises." },
      { title: "Compare the result with 300 Bq/m³", detail: "That is the Spanish reference level, an annual average in habitable rooms. New buildings must be designed to stay below it. For an existing home it is a reference, not a legal limit." },
      { title: "Get a professional if the result is high", detail: "Ventilation helps at moderate levels. Higher levels may need building work, which depends on the building." }
    ],
    faqs: [
      { q: "Is a radon test compulsory when buying a home in Spain?", a: "The Building Code section on radon applies to new buildings and refurbishments. We have not found a rule in it that requires a test when a used home is sold. You can ask the seller for one or do your own." },
      { q: "My municipality is in radon zone II. Is the home dangerous?", a: "Not by itself. The list says new buildings in that municipality must be protected. It does not give the radon level of any one home. Only a measurement does." },
      { q: "My municipality is not on the list. Can I forget about radon?", a: "It cannot be said that there is none. The list holds the municipalities where CSN measurements showed a significant probability of exceeding the reference level. Only a test tells you what a particular home has." },
      { q: "How long does a radon test take?", a: "For a result that can be compared with the reference level, the CSN recommends at least three months, avoiding summer, with detectors from an accredited laboratory." },
      { q: "Is Spain's level the same as the UK's?", a: "No. Spain uses a reference level of 300 Bq/m³, the same as Germany. The UK Health Security Agency uses an Action Level of 200 Bq/m³ and a Target Level of 100 Bq/m³. Each applies in its own country." }
    ],
    cityLinks: [
      { slug: "vigo", label: "Radon zone in Vigo", kind: "property" },
      { slug: "a-coruna", label: "Radon zone in A Coruña", kind: "property" },
      { slug: "ourense", label: "Radon zone in Ourense", kind: "property" },
      { slug: "getafe", label: "Radon zone in Getafe", kind: "property" },
      { slug: "malaga", label: "Radon zone in Málaga", kind: "property" },
      { slug: "barcelona", label: "Radon zone in Barcelona", kind: "property" }
    ],
    relatedSlugs: [
      "/en/guides/buying-property-spain-checklist",
      "/en/guides/seismic-risk-ground-spain-homes",
      "/en/guides/spain-flood-map-explained"
    ],
    publishAt: "2026-12-20"
  }
];
