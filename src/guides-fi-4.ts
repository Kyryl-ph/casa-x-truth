import type { GuideDef } from "./guides";

const SVG_FLOW_FI = `<figure class="diagram-card"><figcaption class="diagram-cap">Seisovan veden ja nopeasti virtaavan veden ero</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Vertailu tyynen vesialtaan ja nopean virtauksen vyöhykkeen (Zona de Flujo Preferente) välillä"><rect width="720" height="170" fill="#FFFFFF"/><rect x="26" y="24" width="320" height="122" fill="#F8FAFC" stroke="#475569"/><text x="42" y="48" font-size="12" font-weight="700" fill="#1446A0">Kaukana uomasta (hidas vesi)</text><text x="42" y="70" font-size="11" fill="#475569"><tspan x="42" dy="0">Vesi nousee hitaasti kuin altaassa;</tspan><tspan x="42" dy="16">haittaa lähinnä autotalleja ja irtaimistoa.</tspan></text><rect x="374" y="24" width="320" height="122" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.6"/><text x="390" y="48" font-size="12" font-weight="700" fill="#B91C1C">Nopea virtaus (päävirta)</text><text x="390" y="70" font-size="11" fill="#0B1220"><tspan x="390" dy="0">Niin nopea virta, että se vie autoja,</tspan><tspan x="390" dy="16">ja rajoittaa pohjakerroksen töitä.</tspan></text><path d="M392 116 L512 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="512,111 522,116 512,121" fill="#B91C1C"/><path d="M542 116 L662 116" stroke="#B91C1C" stroke-width="2.6"/><polygon points="662,111 672,116 662,121" fill="#B91C1C"/></svg></figure>`;

const SVG_SEISMIC_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Espanjan virallinen maanjäristyskiihtyvyyden asteikko (osuutena painovoimasta g)</figcaption>
  <svg viewBox="0 0 720 205" class="guide-svg" role="img" aria-label="Virallinen maanjäristysvoiman asteikko alle 0,04 g:stä yli 0,12 g:hen">
    <rect x="0" y="0" width="720" height="205" fill="#FFFFFF" />
    <rect x="28" y="28" width="155" height="24" fill="#0F766E" />
    <rect x="187" y="28" width="165" height="24" fill="#1446A0" />
    <rect x="356" y="28" width="165" height="24" fill="#3730A3" />
    <rect x="525" y="28" width="165" height="24" fill="#B91C1C" />
    <text x="105" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">&lt; 0,04 g · Vähäinen</text>
    <text x="269" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,04-0,07 g · Lievä</text>
    <text x="438" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">0,08-0,11 g · Kohtalainen</text>
    <text x="607" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0,12+ g · Korkea</text>

    <line x1="354" y1="18" x2="354" y2="82" stroke="#0B1220" stroke-width="2" />
    <text x="354" y="98" text-anchor="middle" font-size="11.2" font-weight="700" fill="#0B1220">0,08 g:n raja: tästä ylöspäin maanjäristysnormia sovelletaan aina</text>

    <rect x="28" y="116" width="324" height="72" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="40" y="137" font-size="11" font-weight="700" fill="#0F766E">Sisämaa ja pohjoinen (Madrid, Bilbao, Zaragoza)</text>
    <text x="40" y="156" font-size="11" fill="#475569">
      <tspan x="40" dy="0">Hyvin vakaa maaperä, alle 0,04 g:</tspan>
      <tspan x="40" dy="16">tärinä tuskin tuntuu rakennuksissa.</tspan>
    </text>

    <rect x="366" y="116" width="324" height="72" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="378" y="137" font-size="11" font-weight="700" fill="#1446A0">Välimeren rannikko ja etelä (València, Alicante)</text>
    <text x="378" y="156" font-size="11" fill="#475569">
      <tspan x="378" dy="0">0,06-0,23 g: 0,08 g:stä alkaen tarkista,</tspan>
      <tspan x="378" dy="16">onko talo rakennettu vuoden 2002 jälkeen.</tspan>
    </text>
  </svg>
</figure>`;

const SVG_AIR_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Euroopan ilmanlaatuindeksi (0 on puhdas ilma, 100 erittäin saastunut ilma)</figcaption>
  <svg viewBox="0 0 720 185" class="guide-svg" role="img" aria-label="Euroopan ilmanlaatuasteikko 0-100 verrattuna kaupunkien keskiarvoon">
    <rect x="0" y="0" width="720" height="185" fill="#FFFFFF" />
    <rect x="30" y="34" width="165" height="24" fill="#0F766E" />
    <rect x="199" y="34" width="165" height="24" fill="#0284C7" />
    <rect x="368" y="34" width="150" height="24" fill="#3730A3" />
    <rect x="522" y="34" width="168" height="24" fill="#B91C1C" />
    <text x="112" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">0-25 · Erittäin puhdas</text>
    <text x="281" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">26-50 · Hyvä</text>
    <text x="443" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">51-65 · Kohtalainen</text>
    <text x="606" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">66-100 · Huono</text>

    <line x1="265" y1="22" x2="265" y2="86" stroke="#0B1220" stroke-width="2" stroke-dasharray="4 3" />
    <text x="265" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Espanjalaisen kaupungin tavallinen keskiarvo (~35/100)</text>

    <rect x="30" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="42" y="140" font-size="11.2" font-weight="700" fill="#0F766E">Alle 25: erittäin puhdasta ilmaa</text>
    <text x="42" y="157" font-size="10.8" fill="#475569">Ikkunat voi avata ja tuulettaa milloin vain.</text>

    <rect x="370" y="120" width="320" height="48" fill="#F8FAFC" stroke="#CBD5E1" />
    <text x="382" y="140" font-size="11.2" font-weight="700" fill="#B91C1C">Yli 60: paljon hiukkasia ja liikennettä</text>
    <text x="382" y="157" font-size="10.8" fill="#475569">Tuuleta hiljaisina aikoina tai sisäpihan puolelta.</text>
  </svg>
</figure>`;

export const GUIDES_FI_4: GuideDef[] = [
  {
    slug: "/fi/oppaat/nopea-virtaus-virtausvyohyke",
    lang: "fi",
    title: "Nopean virtauksen vyöhyke (Zona de Flujo Preferente): Espanjan tiukin tulvakerros",
    seoTitle: "Nopean virtauksen vyöhyke (Zona de Flujo Preferente)",
    description:
      "Mikä ministeriön Zona de Flujo Preferente on, miksi siinä yhdistyvät veden syvyys ja virtausnopeus ja mitä kaavoitusrajoituksia ostaminen tai remontointi alueella tuo.",
    category: "Vesi ja tulvat",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tarkista, osuuko tontti nopean virtauksen vyöhykkeelle",
    directAnswer:
      "Nopean virtauksen vyöhyke (virallisesti Zona de Flujo Preferente) näyttää, missä tulvan päävirta kulkee voimalla ja suurella nopeudella. Espanjassa se on kerros, jossa fyysinen vaara on suurin ja jota vesialueasetus (Reglamento del Dominio Público Hidráulico) rajoittaa tiukimmin: se rajoittaa laajennuksia, uusia kellareita ja pohjakerroksen käyttötarkoituksen muutoksia.",
    heroImage: {
      webp: "/img/guias/flujo-preferente.webp",
      jpg: "/img/guias/flujo-preferente.jpg",
      alt: "Isometrinen piirros nopeasta virtauksesta kuivassa uomassa matalien talojen ja puutarhamuurin vieressä",
      caption: "Nopea päävirtaus uomassa matalien rakennusten ja kellareiden vieressä."
    },
    diagramHtml: SVG_FLOW_FI,
    sectionsHtml: `
      <h2>Ei pelkkää seisovaa vettä vaan työntävä virta</h2>
      <p>Tasaisella kadulla kaukana joenuomasta vesi nousee hitaasti kuin altaaseen. Nopean virtauksen vyöhykkeellä veden syvyyteen yhdistyy kuitenkin nopeus, joka voi kuljettaa ajoneuvoja, irrottaa katupäällysteitä ja iskeä pohjakerroksen seiniin ja aukkoihin. Siksi virallisessa karttapalvelussa vyöhyke piirretään 100 vuoden tulva-alueen rinnalle turvallisuuden kannalta ensisijaisena alueena.</p>
      <p>Jos tontti tai omakotitalo on tämän kerroksen sisällä, tarkista aina kunnan kaavamääräykset ennen kuin maksat euroakaan varausmaksua. Lue myös <a href="/fi/oppaat/onko-talo-tulva-alueella-espanja">kattava tulvaopas</a> ja katso <a href="/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento">ilmakuva vuodelta 1956</a>, josta näkyy uoman vanha kulku.</p>

      <h2>Jos ostat maaseututalon tai omakotitalon nopean virtauksen vyöhykkeeltä</h2>
      <p>Vakiintuneella asemakaava-alueella (suelo urbano consolidado) vanhat rakennukset saavat jäädä paikalleen, mutta kerrosalan laajennus, kuistin umpeen rakentaminen tai liiketilan muuttaminen asunnoksi kaatuu usein vesistöviranomaisen (Confederación Hidrográfica) kielteiseen lausuntoon. Maaseutumaalla (suelo rústico) tai ilman täyttä rakennuslupaa oikeudellinen ja vakuutuksiin liittyvä riski on suurimmillaan.</p>
    `,
    checklistTitle: "Ennen varausta, jos tulos on nopean virtauksen vyöhyke",
    checklistItems: [
      { title: "Pyydä kaavoitustodistus kunnalta (Ayuntamiento)", detail: "Varmista kirjallisesti, onko kiinteistö täysin laillinen ja mitkä työt siinä ovat sallittuja." },
      { title: "Vältä asuttuja pohjakerroksia ja kellareita ilman selvitystä", detail: "Veden nopeus tekee katutasolla ja sen alapuolella olevista makuuhuoneista erittäin vaarallisia." },
      { title: "Ota yhteys vesistöviranomaiseen (Confederación Hidrográfica)", detail: "Selvitä, onko kohteesta aiempia viranomaiskäsittelyjä tai onko uoman kanavoinnille hyväksyttyjä suunnitelmia." },
      { title: "Tarkista ajoliittymä ja autojen kulku", detail: "Varmista, ettei katu katkea rankkasateella tulvivien alikulkujen vuoksi." }
    ],
    faqs: [
      { q: "Voinko muuttaa liiketilan loft-asunnoksi, jos se on nopean virtauksen vyöhykkeellä?", a: "Vesistöviranomaiset ja kunnat antavat usein kielteisen lausunnon asuinkäyttöön muuttamisesta nopean virtauksen vyöhykkeellä (Zona de Flujo Preferente)." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Nopea virtaus Paiportassa", kind: "flood" },
      { slug: "lorca", label: "Nopea virtaus Lorcassa", kind: "flood" },
      { slug: "orihuela", label: "Nopea virtaus Orihuelassa", kind: "flood" },
      { slug: "valencia", label: "Nopea virtaus Valènciassa", kind: "flood" }
    ],
    relatedSlugs: ["/fi/oppaat/yleinen-tulva-10-vuotta", "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja"]
  },
  {
    slug: "/fi/oppaat/maanjaristysriski-espanja-asunnot",
    lang: "fi",
    title: "Maanjäristysvaara Espanjassa: mitä g-luku ja vuosi 2002 tarkoittavat",
    seoTitle: "Maanjäristysvaara kunnittain Espanjassa: näin luet g-arvon",
    description:
      "Näin tulkitset virallisen maanjäristyskiihtyvyyden (0,04 g, 0,07 g, 0,08 g tai 0,15 g) asuntoa Espanjasta ostaessa, miten kaupungit eroavat toisistaan ja mikä muuttuu vuoden 2002 jälkeen rakennetuissa taloissa.",
    category: "Maaperä ja rakenteet",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Katso kuntasi ja katusi tarkka maanjäristysarvo",
    directAnswer:
      "Espanjan maanjäristysnormi kertoo, kuinka voimakkaasti maa todennäköisessä maanjäristyksessä työntäisi rakennusta sivusuunnassa, ja ilmaisee sen osuutena painovoimasta (g). Alle 0,04 g vaara on vähäinen, 0,04-0,07 g lievä, ja 0,08 g:stä ylöspäin (etenkin kaakossa ja Granadassa) vuoden 2002 jälkeen rakennetuissa taloissa on erityinen maanjäristysmitoitus.",
    heroImage: {
      webp: "/img/guias/riesgo-sismico.webp",
      jpg: "/img/guias/riesgo-sismico.jpg",
      alt: "Isometrinen poikkileikkaus vanhasta tiilikerrostalosta ja modernista betonirunkoisesta talosta maanjäristysaaltojen päällä",
      caption: "Vanha rakennus ja nykynormin mukainen teräsbetonirakenne kallioperän päällä."
    },
    diagramHtml: SVG_SEISMIC_FI,
    sectionsHtml: `
      <h2>Mitä 0,07 g tarkoittaa ilman insinöörikaavoja</h2>
      <p>Ajattele tavallista painovoimaa (1,00 g), joka pitää sinut maassa. Maanjäristyskiihtyvyys 0,07 g tarkoittaa, että kaupungin mitoitusmaanjäristyksessä suurin sivuttainen heilahdus vastaa 7 % rakennuksen painosta. Suurimmassa osassa Välimeren rannikkoa (esimerkiksi <a href="/fi/asuntotarkistus/valencia">València</a>, 0,06-0,07 g) taso on lievä, kun taas Madridissa tai Bilbaossa arvo ei ylitä edes vähimmäisrajaa 0,04 g.</p>
      <p>Espanjan lainsäädännön ratkaiseva raja (maanjäristysnormi NCSE-02, Norma de Construcción Sismorresistente) on <strong>0,08 g</strong>. Esimerkiksi <a href="/fi/asuntotarkistus/alicante">Alicante</a>, <a href="/fi/asuntotarkistus/murcia">Murcia</a>, Lorca ja Granada ylittävät sen (0,10-0,23 g), joten pilarit ja liitokset on raudoitettava lisäteräksellä.</p>

      <h2>Miksi rakennusvuosi on niin tärkeä, jos arvo ylittää 0,08 g</h2>
      <p>Casa × Truth yhdistää kunnan maanjäristystiedon rakennuksen todelliseen rakennusvuoteen Catastrosta (Espanjan kiinteistörekisteri). Jos alueen arvo on yli 0,08 g ja talo on rakennettu vuoden 2002 jälkeen, siihen sovelletaan nykyistä normia. Jos talo on 1980-lukua vanhempi ja sijaitsee kohtalaisen tai korkean maanjäristysvaaran alueella, kannattaa katsoa rakennuksen määräaikaistarkastus (ITE, Inspección Técnica del Edificio) ja välttää kohteita, joiden pohjakerroksen liiketiloissa pilareita on muutettu.</p>
    `,
    checklistTitle: "Mitä tarkistaa, jos kuntasi arvo on 0,08 g tai enemmän",
    checklistItems: [
      { title: "Vertaa rakennusvuotta vuoteen 2002", detail: "Lokakuusta 2002 lähtien on ollut voimassa maanjäristysnormi NCSE-02, joka asettaa pilareille tiukemmat vaatimukset." },
      { title: "Katso, onko pohjakerroksessa liiketiloja", detail: "Vanhojen talojen avoimet pohjakerrokset, joissa on vähän väliseiniä (bajos diáfanos), kärsivät enemmän, jos niitä ei ole jäykistetty kunnolla sivusuunnassa." },
      { title: "Pyydä rakennuksen tarkastusraportti (ITE tai IEE)", detail: "Yli 50 vuotta vanhoissa taloissa varmista, että betonirunko tai kantavat seinät ovat läpäisseet tarkastuksen ilman vaurioita." },
      { title: "Pidä kotivakuutus voimassa Consorcion korvausten vuoksi", detail: "Consorcio de Compensación de Seguros (Espanjan valtiollinen katastrofivahinkojen korvauslaitos) korvaa maanjäristysvahingot maakunnasta riippumatta, kun yksityinen kotivakuutus on voimassa." }
    ],
    faqs: [
      { q: "Onko vaarallista asua kaupungissa, jonka arvo on 0,06 tai 0,07 g, kuten Valènciassa tai Málagassa?", a: "Ei. Arvo tarkoittaa lievää maanjäristysvaaraa, ja se jää alle 0,08 g:n rajan; normia sovelletaan 0,04 g:stä alkaen, mutta alle 0,08 g se vapauttaa monet tavalliset asuinrakennukset." },
      { q: "Korvaako espanjalainen kotivakuutus maanjäristykset?", a: "Kyllä. Kuten tulvissakin, maanjäristysvahingot korvaa Consorcio de Compensación de Seguros, kun sinulla on voimassa oleva yksityinen kotivakuutus." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Maanjäristysvaara Valènciassa", kind: "property" },
      { slug: "alicante", label: "Maanjäristysvaara Alicantessa", kind: "property" },
      { slug: "murcia", label: "Maanjäristysvaara Murciassa", kind: "property" },
      { slug: "granada", label: "Maanjäristysvaara Granadassa", kind: "property" }
    ],
    relatedSlugs: ["/fi/oppaat/radon-kartta-espanja-asunnot", "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja"]
  },
  {
    slug: "/fi/oppaat/ilmanlaatu-indeksi-espanja",
    lang: "fi",
    title: "Ilmanlaatu asuntoa valitessa: näin luet Euroopan indeksiä 0-100",
    seoTitle: "Näin luet ilmanlaatua (0-100) asuntoa ostaessa Espanjassa",
    description:
      "Miksi Euroopan ilmanlaatuindeksissä 0 on puhdas ja 100 saastunut, miten suuren kadun varrella asuminen vaikuttaa ja miten asunnon voi tuulettaa paremmin.",
    category: "Terveys ja ympäristö",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Katso kadun ilmanlaatuindeksi tänään",
    directAnswer:
      "Euroopan ilmanlaatuindeksi (EAQI) toimii päinvastoin kuin kouluarvosana: mitä lähempänä nollaa, sitä puhtaampaa ilma on. Alle 25 tarkoittaa erittäin puhdasta ilmaa, 26-50 on hyvä (Espanjan kaupunkien tavallinen keskiarvo on noin 35), ja 60:stä ylöspäin tuuletusajat kannattaa miettiä, jos asunto on suuren kadun varrella.",
    heroImage: {
      webp: "/img/guias/calidad-aire.webp",
      jpg: "/img/guias/calidad-aire.jpg",
      alt: "Poikkileikkaus puiden reunustamasta espanjalaisesta puistokadusta: liikenne alhaalla ja puhtaammat ilmavirrat ylemmillä parvekkeilla",
      caption: "Katutason liikennehiukkaset ja ylempien kerrosten puhtaampi ilmanvaihto."
    },
    diagramHtml: SVG_AIR_FI,
    sectionsHtml: `
      <h2>Mitä luku oikeasti mittaa</h2>
      <p>Lukema yhdistää ilmassa leijuvat pienhiukkaset (PM2,5 ja PM10), dieselliikenteen typpidioksidin ja maanpinnan otsonin. Meren lähellä tai jatkuvan tuulen alueilla, kuten suuressa osassa <a href="/fi/asuntotarkistus/valencia">Valènciaa</a> tai <a href="/fi/asuntotarkistus/palma">Palmaa</a>, se on tavallisina päivinä yleensä 15-30. Tyyninä päivinä suurissa kaupungeissa, kuten <a href="/fi/asuntotarkistus/madrid">Madridissa</a> tai <a href="/fi/asuntotarkistus/barcelona">Barcelonassa</a>, se voi nousta yli 50:n.</p>

      <h2>Miten se liittyy meluun ja ilmansuuntaan</h2>
      <p>Vilkkaasti liikennöidyllä kadulla on usein kaksi haittaa yhtä aikaa: yli 60 dB <a href="/fi/oppaat/onko-katu-meluisa">ulkomelua</a> ja enemmän pienhiukkaspölyä ikkunalaudoilla. Jos ostat asunnon pääkadun varrelta, etsi aina asuntoa, jonka ikkunat avautuvat sekä kadulle että sisäpihalle, jotta ilman voi vaihtaa takajulkisivun puolelta.</p>
    `,
    checklistTitle: "Mihin kiinnittää huomiota näytössä: asunnon ilma",
    checklistItems: [
      { title: "Läpituuletus sisäpihalle", detail: "Ilman voi vaihtaa avaamatta ikkunoita suoraan bussikaistojen tai liikennevalojen päälle." },
      { title: "Noki ulkokehyksissä", detail: "Kun pyyhkäiset sormella parvekkeen kaidetta, näet hetkessä, kuinka paljon liikennepölyä kerrokseen asti nousee." },
      { title: "Etäisyys liikennevaloristeyksiin", detail: "Liikennevaloista kiihdyttävät autot aiheuttavat typpidioksidipiikkejä alimmissa asuinkerroksissa." },
      { title: "Vertaa arkipäivää sunnuntaihin", detail: "Jos näet asunnon viikonloppuna, palaa tiistaina aikaisin aamulla, niin huomaat todellisen liikenteen." }
    ],
    faqs: [
      { q: "Onko 25/100 huono tulos?", a: "Päinvastoin: 0 on puhdas ilma ja 100 erittäin saastunut. 25/100 tarkoittaa erittäin puhdasta ilmaa." }
    ],
    cityLinks: [
      { slug: "madrid", label: "Ilma ja melu Madridissa", kind: "property" },
      { slug: "barcelona", label: "Ilma ja melu Barcelonassa", kind: "property" },
      { slug: "valencia", label: "Ilma ja melu Valènciassa", kind: "property" }
    ],
    relatedSlugs: ["/fi/oppaat/onko-katu-meluisa", "/fi/oppaat/asunnon-ilmansuunta-talviaurinko"]
  }
];
