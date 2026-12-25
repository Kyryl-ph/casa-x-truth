import type { GuideDef } from "./guides";

const SVG_RADON_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Mistä radonkaasu pääsee rakennukseen ja miten asunnon kerros vaikuttaa siihen</figcaption>
  <svg viewBox="0 0 720 220" class="guide-svg" role="img" aria-label="Radonkaasu nousee graniittisesta maaperästä kellareihin, pohjakerroksiin ja ylempiin kerroksiin">
    <rect x="0" y="0" width="720" height="220" fill="#FFFFFF" />
    <rect x="24" y="156" width="672" height="46" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <text x="42" y="184" font-size="11.5" font-weight="600" fill="#475569">Luonnollinen maaperä (pitoisuudet suurimpia graniitti- ja liuskekivialueilla)</text>
    <rect x="86" y="34" width="210" height="122" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <line x1="86" y1="76" x2="296" y2="76" stroke="#CBD5E1" stroke-width="1.2" />
    <line x1="86" y1="116" x2="296" y2="116" stroke="#CBD5E1" stroke-width="1.2" />
    <rect x="88" y="117" width="206" height="38" fill="#FEF2F2" />
    <text x="191" y="60" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0F766E">3. krs ja ylemmät: hyvin laimea</text>
    <text x="191" y="100" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1446A0">1. kerros: helppo tuulettaa</text>
    <text x="191" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B91C1C">Pohja / kellari: eniten kertymää</text>
    <path d="M130 170 L130 144 M191 170 L191 144 M252 170 L252 144" stroke="#B91C1C" stroke-width="2" />
    <text x="330" y="64" font-size="12" font-weight="700" fill="#0B1220">Mitä rakennusmääräysten radontasot tarkoittavat</text>
    <text x="330" y="88" font-size="11.5" fill="#475569">Ei listalla: ei vaatimusta.</text>
    <text x="330" y="110" font-size="11.5" fill="#1446A0">Vyöhyke I: suojaus uudisrakennuksessa.</text>
    <text x="330" y="132" font-size="11.5" font-weight="600" fill="#B91C1C">Vyöhyke II: tehostettu suojaus uudisrakennuksessa.</text>
  </svg>
</figure>`;

const SVG_1956_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Mitä vuoden 1956 amerikkalainen kuvauslento paljastaa, kun sitä liu'uttaa nykyisen ilmakuvan päällä</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Kaaviovertailu: viljelymaa ja kuiva joenuoma vuonna 1956 ja nykyinen asuinalue samassa paikassa">
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <rect x="28" y="24" width="318" height="142" fill="#F8FAFC" stroke="#475569" stroke-width="1.5" />
    <text x="44" y="48" font-size="12.5" font-weight="700" fill="#0B1220">Ilmakuva vuodelta 1956</text>
    <path d="M44 102 Q140 72 220 112 T330 96" fill="none" stroke="#1446A0" stroke-width="4" stroke-dasharray="6 4" />
    <text x="44" y="132" font-size="11.5" fill="#475569">Luonnollinen uoma, kuivan joenuoman mutka,</text>
    <text x="44" y="148" font-size="11.5" fill="#475569">kostea maa tai kasteltu viljelymaa.</text>

    <rect x="374" y="24" width="318" height="142" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="390" y="48" font-size="12.5" font-weight="700" fill="#1446A0">Nykyinen ilmakuva</text>
    <rect x="422" y="72" width="106" height="44" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.5" />
    <rect x="546" y="72" width="106" height="44" fill="#F1F5F9" stroke="#475569" stroke-width="1.2" />
    <text x="475" y="98" text-anchor="middle" font-size="10" font-weight="700" fill="#1446A0">Katu ja autohalli</text>
    <text x="390" y="138" font-size="11.5" fill="#475569">Asfaltti peittää vanhan uoman, mutta vesi</text>
    <text x="390" y="154" font-size="11.5" fill="#475569">hakeutuu yhä alkuperäiseen notkoon.</text>
  </svg>
</figure>`;

export const GUIDES_FI_2: GuideDef[] = [
  {
    slug: "/fi/oppaat/radon-kartta-espanja-asunnot",
    lang: "fi",
    title: "Radon espanjalaisissa asunnoissa: milloin sillä on merkitystä kunnan ja kerroksen mukaan",
    seoTitle: "Radonkartta Espanjassa: kunnan radontaso ja tarkistus",
    description:
      "Mitä radon on, mitä tasot 0, 1 ja 2 tarkoittavat Espanjan rakennusmääräysten (CTE) luokittelemissa 4 049 kunnassa ja missä kerroksissa kaasua kertyy.",
    category: "Maaperä ja terveys",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-08",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Katso kuntasi ja katusi virallinen radontaso",
    directAnswer:
      "Radon on luonnollinen kaasu, joka nousee tietyistä kivilajeista maaperästä ja voi kertyä kellareihin, pohjakerroksiin ja omakotitaloihin, joiden alla ei ole tuuletettua alapohjaa. Espanjassa 4 049 kuntaa on rakennusmääräysten (CTE, Código Técnico de la Edificación) radonluettelossa, vyöhykkeellä I tai II; niissä määräykset velvoittavat suojaamaan uudisrakennukset. Toisesta tai kolmannesta kerroksesta ylöspäin riski yleensä laimenee lähes kokonaan.",
    heroImage: {
      webp: "/img/guias/radon-viviendas.webp",
      jpg: "/img/guias/radon-viviendas.jpg",
      alt: "Maaperän poikkileikkaus espanjalaisen talon alla: radonkaasu nousee kallioperästä kellariin ja pohjakerrokseen",
      caption: "Maaperän radonkaasu nousee erityisesti kellareihin ja pohjakerroksiin."
    },
    diagramHtml: SVG_RADON_FI,
    sectionsHtml: `
      <h2>Miksi radonista puhutaan asuntokaupoissa yhä enemmän</h2>
      <p>Radon on hajuton ja näkymätön, eikä se johdu siitä, että asunto olisi vanha tai huonosti hoidettu. Kaasua syntyy luonnostaan maaperässä, etenkin graniitti- ja liuskekivialueilla sekä alueilla, joiden kallioperässä on luonnon uraania. Suurin osa virallisesti luokitelluista kunnista sijaitsee Galiciassa (<a href="/fi/asuntotarkistus/vigo">Vigo</a>, <a href="/fi/asuntotarkistus/a-coruna">A Coruña</a>, <a href="/fi/asuntotarkistus/ourense">Ourense</a>), laajoilla alueilla Kastilia ja Leónissa, <a href="/fi/asuntotarkistus/madrid">Madridissa</a>, Extremadurassa sekä osassa Kataloniaa ja Länsi-Andalusiaa.</p>
      <p>Espanjan rakennusmääräysten radonsuojausta koskeva osa (DB HS 6) velvoittaa jo suojaamaan uudisrakennukset ja laajat peruskorjaukset, jos kunta on Espanjan ydinturvallisuusviranomaisen (Consejo de Seguridad Nuclear, CSN) virallisissa taulukoissa. Miljoonissa vanhemmissa, ennen säännöstä rakennetuissa asunnoissa betonisessa pohjalaatassa ei kuitenkaan ole minkäänlaista radoneristettä.</p>

      <h2>Näin luet kunnan radonvyöhykkeen turhaan huolestumatta</h2>
      <p>Jos Casa × Truthin yhteenvedossa näkyy "Vyöhyke I" tai "Vyöhyke II", se ei tee talosta asumiskelvotonta eikä tarkoita, että viidennen kerroksen asuntosi olisi saastunut. Merkintä kertoo vain, että määräykset velvoittavat suojaamaan kunnan uudisrakennukset (vyöhykkeellä II enemmillä toimenpiteillä); yksittäisen asunnon taso selviää vain vähintään 3 kuukauden mittauksella (CSN).</p>
      <p>Kerrostalon ylemmissä kerroksissa päivittäinen tuuletus ja etäisyys maanpinnasta pienentävät maaperästä tulevaa pitoisuutta tuntuvasti. Todellista huomiota asia vaatii rivi- ja omakotitaloissa, asuinkäytössä olevissa puolikellareissa sekä vanhojen talojen pohjakerroksissa, jotka on rakennettu suoraan maan varaan ilman tuuletettua ilmatilaa alla. Jos punnitset pohjakerroksen ja ylemmän kerroksen asunnon välillä, voit käyttää <a href="/fi/vertailu">vertailua, johon mahtuu enintään 5 asuntoa</a>, ja lukea myös <a href="/fi/oppaat/onko-talo-tulva-alueella-espanja">oppaan tulva-alueista</a>.</p>

      <h2>Yksinkertaisia ratkaisuja, jos ihastut vyöhykkeen II pohjakerroksen asuntoon</h2>
      <p>Mittaus ennen kauppaa tai heti sen jälkeen on edullinen: hyväksytyt yksinkertaiset mittalaitteet pidetään asunnossa kahdesta kolmeen kuukautta talvella. Jos tulos ylittää 300 becquereliä kuutiometrissä (Bq/m³, yksikkö, jolla ilman radonmäärä mitataan), eli viitearvon, jota ei suositella ylitettävän ja joka ei ole lakisääteinen raja olemassa oleville asunnoille, yleensä riittää alapohjan tuuletuksen parantaminen, putkiläpivientien tiivistäminen kellarissa tai pienen jatkuvasti käyvän poistopuhaltimen asentaminen alapohjan ilmatilaan. Lisää tämä tarkistus <a href="/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja">listaan asioista, jotka tarkistetaan ennen varausmaksusopimusta</a>.</p>
    `,
    checklistTitle: "Milloin mittaus tai alapohjan tarkistus kannattaa",
    checklistItems: [
      {
        title: "Ostat omakotitalon tai pohjakerroksen asunnon vyöhykkeen I tai II kunnasta",
        detail: "Suora kosketus perustuksiin tekee juuri näistä asunnoista ne, joissa maaperän radon voi todella kertyä."
      },
      {
        title: "Ennen vuotta 2020 rakennettu talo ilman tuuletettua alapohjaa",
        detail: "Kysy rakennusinsinööriltä tai omistajalta, onko asunnon lattian alla tuuletettu ilmatila (forjado sanitario)."
      },
      {
        title: "Makuuhuoneeksi tai etätyötilaksi muutettu kellari",
        detail: "Jos aiot viettää kuusi tuntia päivässä huonosti tuulettuvassa puolikellarissa radonluettelon kunnassa, mittaa ensin."
      },
      {
        title: "Valitse kolmas kerros tai ylempi ja tuuleta",
        detail: "Uudemmissa kerrostaloissa, joiden alla on tuuletettu yhteinen autohalli, kaasu tuskin yltää ylempiin asuinkerroksiin."
      }
    ],
    faqs: [
      {
        q: "Pitääkö käytettyä asuntoa Espanjassa myydessä esittää radontodistus?",
        a: "Ei. Espanjan säännökset edellyttävät rakenteellista radonsuojausta uudisrakennuksissa ja tietyissä peruskorjauksissa vyöhykkeiden I ja II kunnissa, mutta käytetyn asunnon myynti ei vaadi etukäteen radontodistusta."
      },
      {
        q: "Jos kuntani ei ole radonluettelossa, pitääkö minun tehdä jotain?",
        a: "Kunnissa, jotka eivät ole rakennusmääräysten luettelossa, määräykset eivät vaadi uusilta rakennuksilta erityistä radonsuojausta. Se ei kerro yksittäisen asunnon tasoa, joka selviää vain mittaamalla."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Radon ja maanjäristysvaara Madridissa", kind: "property" },
      { slug: "vigo", label: "Radon ja maanjäristysvaara Vigossa", kind: "property" },
      { slug: "a-coruna", label: "Radon ja maanjäristysvaara A Coruñassa", kind: "property" },
      { slug: "ourense", label: "Radon ja maanjäristysvaara Ourensessa", kind: "property" },
      { slug: "pontevedra", label: "Radon ja maanjäristysvaara Pontevedrassa", kind: "property" },
      { slug: "salamanca", label: "Radon ja maanjäristysvaara Salamancassa", kind: "property" }
    ],
    relatedSlugs: [
      "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja",
      "/fi/oppaat/onko-talo-tulva-alueella-espanja"
    ]
  },
  {
    slug: "/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento",
    lang: "fi",
    title: "Näin käytät vuoden 1956 ilmakuvaa (amerikkalainen kuvauslento) nähdäksesi, mitä talosi paikalla oli",
    seoTitle: "Ilmakuva 1956 Espanjassa: mitä talon paikalla oli ennen",
    description:
      "Näin vertaat vuoden 1956 historiallista ilmakuvaa nykyiseen karttaan ja löydät vanhat kuivat joenuomat, kosteikot, täytetyt altaat tai tehtaat ennen asunnon ostoa.",
    category: "Maaperän historia",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-08",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Liu'uta vuotta 1956 ja nykyhetkeä millä tahansa kadulla Espanjassa",
    directAnswer:
      "Amerikkalainen kuvauslento, sarja B (Vuelo Americano, 1956-1957), on Espanjan maantieteellisen instituutin (IGN, Instituto Geográfico Nacional) julkaisema ilmakuvasarja. Se kattaa suuren osan Espanjasta, mutta ei Kanariansaaria, ja sen tarkkuus riittää näyttämään maaston ennen suurta rakennusbuumia. Kun liu'utat sitä nykyisen kuvan päällä, näet sekunneissa peitetyt kuivat uomat, kosteat viljelymaat, täytetyt kaatopaikat tai vanhat teollisuushallit nykyisen rakennuksen alla.",
    heroImage: {
      webp: "/img/guias/foto-aerea-1956.webp",
      jpg: "/img/guias/foto-aerea-1956.jpg",
      alt: "Ilmakuvavertailu vuoden 1956 vanhasta uomasta ja sen päälle rakennetuista nykyisistä kerrostaloista",
      caption: "Vasemmalla: vanha uoma ja viljelyksiä vuonna 1956. Oikealla: nykypäivän kortteli."
    },
    diagramHtml: SVG_1956_FI,
    sectionsHtml: `
      <h2>Mikä amerikkalainen kuvauslento on ja miksi se on ostajalle kultaa</h2>
      <p>Vuosina 1956 ja 1957 Yhdysvaltain armeijan karttapalvelu kuvasi ilmasta suuren osan Espanjasta ennen 1960- ja 1970-lukujen sekä 2000-luvun kaupunkirakentamista. Nykyään Espanjan maantieteellinen instituutti (IGN) tarjoaa nämä pystyilmakuvat (ortokuvat) avoimesti ja maastoon kohdistettuina, joten ne voi asettaa nykyisten asuinalueiden päälle metrin tarkkuudella.</p>
      <p>Kun katsoo tämän päivän päällystettyä katua, on lähes mahdotonta arvata, mitä maa oli seitsemänkymmentä vuotta sitten. Kun liu'utat vuoden 1956 kerrosta, näet omin silmin, oliko asuinalue, johon olet sijoittamassa säästösi, silloin kuivaa ja kantavaa peltomaata vai keskellä notkoa, johon puolen kunnan vedet valuivat. Näin on monin paikoin esimerkiksi <a href="/fi/tulvakartta/paiporta">Paiportassa</a>, <a href="/fi/tulvakartta/alfafar">Alfafarissa</a> ja <a href="/fi/tulvakartta/valencia">Valenciassa (València)</a>.</p>

      <h2>Neljä merkkiä, joita vanhasta kuvasta kannattaa etsiä</h2>
      <p>Historiallisen ilmakuvan hyödyntäminen ei vaadi maanmittarin koulutusta. Kun siirrät Casa × Truthin asuntoraportin vertailupalkkia, kiinnitä huomiota neljään selvään vihjeeseen:</p>
      <div class="checklist-grid">
        <div class="check-box">
          <h3>Pitkänomaiset kasvillisuus- tai sorakaistaleet</h3>
          <p>Mustavalkoisessa kuvassa vanhat kuivat joenuomat (rambla) ja purot näkyvät epäsäännöllisinä nauhoina, joiden sisällä ei ole neliönmuotoisia palstoja ja jotka katkaisevat maanteitä.</p>
        </div>
        <div class="check-box">
          <h3>Kastelukanavat, suot ja hyvin tummat palstat</h3>
          <p>Luonnostaan vettynyt maa näkyy tummempana ja jakautuu kapeisiin kaistoihin, jotka ovat tyypillisiä kostealle kasteluviljelylle tai vanhoille riisipelloille.</p>
        </div>
        <div class="check-box">
          <h3>Vanhat louhokset, altaat tai täyttömaat</h3>
          <p>Suljetut painanteet, jotka myöhemmin täytettiin rakentamista varten, voivat vuosien mittaan aiheuttaa epätasaista painumista ja halkeamia pohjakerroksiin tai autohalleihin.</p>
        </div>
        <div class="check-box">
          <h3>Kemianteollisuuden hallit tai vanhat korjaamot</h3>
          <p>Jos tontilla näkyi vuonna 1956 teollisuuden säiliöitä ja se kaavoitettiin uudelleen vuosikymmeniä myöhemmin, tontin kaavoitushistoriaan kannattaa tutustua huolella.</p>
        </div>
      </div>

      <h2>Näin yhdistät vuoden 1956 kuvan nykyiseen tulvakarttaan</h2>
      <p>Vuoden 1956 kuva näyttää hyvin, miten alue on muuttunut: jos kuvassa näkyy vanha uoma, kastelukanava tai painanne, käytä sitä vihjeenä siitä, mitä kohtaa katsoa tarkemmin <a href="/fi/oppaat/onko-talo-tulva-alueella-espanja">viidellä virallisella tulvakarttatasolla</a>. Usein ne osuvat yksiin millilleen: katu, jolla autot nyt seisovat, seuraa tarkalleen vuoden 1956 kuvassa näkyvän rotkouoman kaarta. Toisinaan se antaa lisäkohteen tarkistettavaksi käynnillä, jos pientä sivu-uomaa ei koskaan piirretty viralliseen karttaan. Voit tutkia alueita suoraan <a href="/fi/kartta">interaktiivisella kartalla</a> tai käydä läpi kaiken tarvittavan <a href="/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja">oppaassa ennen varausmaksusopimuksen allekirjoitusta</a>.</p>
    `,
    checklistTitle: "Näin luet vertailun 1956 ja nykyhetki 60 sekunnissa",
    checklistItems: [
      {
        title: "Katso sata metriä rakennuksen ympäriltä, älä vain tonttia",
        detail: "Vuoden 1956 rotkouoma, joka kääntyi juuri takana olevan korttelin kohdalla, selittää, miksi vesi tulee sisään tietystä autohallista."
      },
      {
        title: "Kiinnitä huomiota siltoihin ja vanhoihin rumpuihin",
        detail: "Siellä, missä vuoden 1956 tiellä oli pieni silta tai matala ylitys, vesi virtasi usein."
      },
      {
        title: "Tarkista, oliko alueella rautatie tai vanhoja tehtaita",
        detail: "Tieto auttaa ymmärtämään maaperän täyttöjä ja arvioimaan, mitä käyttöä alueella oli ennen nykyisiä asuintaloja."
      },
      {
        title: "Tallenna kuvakaappaus PDF-raportin rinnalle",
        detail: "Kun viet molemmat kuvat näytölle, voit kysyä myyjältä tai omistajayhteisön (comunidad de propietarios) puheenjohtajalta asiallisesti tosiasiat käsissäsi."
      }
    ],
    faqs: [
      {
        q: "Kattaako vuoden 1956 ilmakuva koko Espanjan saaret mukaan lukien?",
        a: "Ei. Tarkistimme joulukuussa 2026 seuraamiemme 152 kunnan keskustat: kuva löytyy 143 kunnasta mantereella ja Baleaareilla, mutta ei yhdeksästä Kanariansaarten kunnasta."
      },
      {
        q: "Jos vuonna 1956 alueen halki kulki pieni kastelukanava, onko se riski vielä tänään?",
        a: "Monet maatalouden kastelukanavat on putkitettu asianmukaisesti, eikä niissä enää kulje pintavettä, mutta matalat kohdat, joihin maasto viettää, keräävät yhä sadevettä rankkasateissa."
      }
    ],
    cityLinks: [
      { slug: "paiporta", label: "Vuosi 1956 ja tulvat: Paiporta", kind: "flood" },
      { slug: "alfafar", label: "Vuosi 1956 ja tulvat: Alfafar", kind: "flood" },
      { slug: "alzira", label: "Vuosi 1956 ja tulvat: Alzira", kind: "flood" },
      { slug: "valencia", label: "Vuosi 1956 ja tulvat: València", kind: "flood" },
      { slug: "orihuela", label: "Vuosi 1956 ja tulvat: Orihuela", kind: "flood" },
      { slug: "lorca", label: "Vuosi 1956 ja tulvat: Lorca", kind: "flood" }
    ],
    relatedSlugs: [
      "/fi/oppaat/onko-talo-tulva-alueella-espanja",
      "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja"
    ]
  },
  {
    slug: "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja",
    lang: "fi",
    title: "Mitä tarkistaa ennen varausmaksusopimuksen (arras) allekirjoittamista, kun ostat asunnon tai talon Espanjasta",
    seoTitle: "Tarkistuslista arras-sopimukseen Espanjassa",
    description:
      "Käytännön lista teknisistä, juridisista ja ympäristöön liittyvistä tarkistuksista ennen varausmaksun maksamista Espanjassa: Catastro, tulvat, melu, aurinko, ylimääräiset vastikkeet ja asumiskelpoisuustodistus.",
    category: "Asuntokauppa",
    readTime: "6 min lukuaika",
    updatedIso: "2026-12-08",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tee asunnon ilmainen läpivalaisu ennen varausmaksua",
    directAnswer:
      "Ennen kuin allekirjoitat varausmaksusopimuksen (arras penitenciales, jossa menetät varausmaksun, jos perääntyt), tarkista kaksi yhtä tärkeää kokonaisuutta: rekisteri- ja taloyhtiöasiakirjat (rasitteeton rekisteriote, hyväksytyt ylimääräiset vastikkeet pöytäkirjoista ja todellinen pinta-ala) sekä asunnon virallinen fyysinen ympäristö (talviaurinko naapuritalot huomioiden 3D:nä, viisi tulvakarttatasoa, yömelu ja maaperän tila).",
    heroImage: {
      webp: "/img/guias/antes-de-firmar-arras.webp",
      jpg: "/img/guias/antes-de-firmar-arras.jpg",
      alt: "Työpöytä, jossa on sopimus, asunnon avaimet, pieni rakennusmalli ja suurennuslasi tonttikartan päällä",
      caption: "Ennen varausmaksua (arras): sopimus, tonttikartta ja ennakkotarkistukset."
    },
    diagramHtml: "",
    sectionsHtml: `
      <h2>Kallein virhe asuntoa varatessa: katsoa vain asunnon sisälle</h2>
      <p>Kun asunto miellyttää ja kiinteistönvälittäjä kertoo toisesta kiinnostuneesta, kiire painaa allekirjoittamaan varausmaksusopimuksen (arras) pelkän keittiöremontin ja nopean rekisteriotteen perusteella. Asuntokaupan vakavat puutteet korjaantuvat kuitenkin harvoin laattoja vaihtamalla: jos jälkikäteen selviää, ettei olohuoneeseen osu auringonsädettä marraskuun ja helmikuun välillä, että kadun yömelu on 66 desibeliä (dB) tai että autohallin ramppi on kerran 100 vuodessa toistuvan tulvan alueella, olet jo maksanut kymmenestä kolmeenkymmeneentuhanteen euroa.</p>

      <h2>Ympäristötarkistukset kahdessa minuutissa ennen allekirjoitustapaamista</h2>
      <p>Tarkan osoitteen tai kiinteistötunnuksen (referencia catastral) avulla voit tarkistaa ilmaiseksi virallisia lähteitä, joita varten piti viisi vuotta sitten avata viisi eri ministeriön portaalia. Jos sinulla on useita loppusuoran asuntoja, tallenna ne rinnakkain <a href="/fi/vertailu">vertailuun, johon mahtuu enintään 5 asuntoa</a>, tai katso suoraan kaupunkeja kuten <a href="/fi/asuntotarkistus/madrid">Madrid</a> ja <a href="/fi/asuntotarkistus/valencia">València</a>:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Mitä tarkistaa</th>
              <th>Virallinen lähde Espanjassa</th>
              <th>Varoitusmerkki ennen arras-sopimusta</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Todellinen rakennusvuosi, kerrokset ja tontin m²</td>
              <td>Catastro (Espanjan kiinteistörekisteri, Dirección General del Catastro)</td>
              <td>Suuri ero välittäjän ilmoittamien neliöiden ja kiinteistörekisterin todellisten tietojen välillä.</td>
            </tr>
            <tr>
              <td><a href="/fi/oppaat/asunnon-ilmansuunta-talviaurinko">Aurinko ja naapurirakennusten varjot</a></td>
              <td>Catastron rakennusgeometria ja auringon rata</td>
              <td>Korkeampi rakennus suoraan etelässä tai lounaassa varjostaa alempia ikkunoita talvella.</td>
            </tr>
            <tr>
              <td><a href="/fi/oppaat/onko-talo-tulva-alueella-espanja">Vesi ja tulvat</a></td>
              <td>MITECO (Espanjan ekologisen siirtymän ministeriö, 5 karttatasoa) ja <a href="/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento">ilmakuva vuodelta 1956</a></td>
              <td>Autohalli tai pohjakerros on 10 tai 100 vuoden tulva-alueella tai nopean virtauksen vyöhykkeellä.</td>
            </tr>
            <tr>
              <td><a href="/fi/oppaat/onko-katu-meluisa">Yömelu julkisivulla</a></td>
              <td>Viralliset liikennemelukartat</td>
              <td>Keskimääräinen yömelu yli 55 dB, jos makuuhuoneet ovat kadun puolella ja ikkunat ovat vanhat.</td>
            </tr>
            <tr>
              <td><a href="/fi/oppaat/radon-kartta-espanja-asunnot">Radon ja maanjäristysvaara</a></td>
              <td>CTE (Espanjan rakennusmääräykset, Código Técnico de la Edificación) ja virallinen maanjäristyskartta</td>
              <td>Pohjakerros tai omakotitalo radonvyöhykkeellä II tai ennen vuotta 2002 rakennettu talo korkean maanjäristysvaaran alueella.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Mitä pitää yhä pyytää suoraan myyjältä ja isännöitsijältä</h2>
      <p>Casa × Truth kokoaa virallisen julkisen karttatiedon näyttämättä henkilötietoja tai omistajia. Jotta kauppa sujuu täysin rauhallisin mielin, pyydä myyjältä ennen yksityisen sopimuksen allekirjoitusta seuraavat lisäasiakirjat:</p>
      <p>Pyydä ajantasainen rekisteriote (Nota Simple) Registro de la Propiedadista (Espanjan kiinteistöjen omistus- ja kiinnitysrekisteri) omistuksen, aiempien kiinnitysten tai ulosmittausten tarkistamiseksi. Pyydä todistus siitä, ettei omistajayhteisölle (comunidad de propietarios) ole maksamattomia maksuja, sekä kolmen viimeisimmän taloyhtiökokouksen (junta) pöytäkirjat, jotta tiedät, onko hissiä tai julkisivua varten hyväksytty ylimääräisiä vastikkeita (derramas). Vertaa huoneistoalaa ja yhteiset tilat sisältävää rakennettua alaa ja tarkista, onko yli 50 vuotta vanhalla talolla voimassa oleva hyväksytty rakennuksen tekninen tarkastus (ITE, Inspección Técnica de Edificios) tai rakennuksen arviointiraportti (Informe de Evaluación del Edificio). Jos haluat nähdä koko alueen kartalla ennen näyttöä, avaa <a href="/fi/kartta">interaktiivinen vesi- ja melukartta</a>.</p>
    `,
    checklistTitle: "Viimeinen lista ostokansioon ennen varausmaksun siirtoa",
    checklistItems: [
      {
        title: "Arras-ehto, joka on sidottu arvioon tai vakavaan piilevään virheeseen",
        detail: "Jos tarvitset asuntolainaa, neuvottele riittävä määräaika äläkä allekirjoita ehdotonta arras-sopimusta ilman pelivaraa pankin arviolle."
      },
      {
        title: "Rekisteriote verrattuna kiinteistötunnukseen",
        detail: "Tarkista, että rekisterin kuvaus, autopaikan tai varaston osuudet ja neliömäärät täsmäävät."
      },
      {
        title: "Omistajayhteisön kolmen viimeisimmän kokouksen pöytäkirjat",
        detail: "Ennen allekirjoitusta hyväksytty 8 000 euron ylimääräinen vastike julkisivuun tai viemäreihin tulee usein maksettavaksi, jos maksajasta ei ole sovittu."
      },
      {
        title: "Ympäristön 3D-raportti tallennettuna PDF:nä",
        detail: "Lataa Casa × Truthin kolmisivuinen asuntoraportti ja vertaa sitä enintään viiteen loppusuoran asuntoon ennen päätöstä."
      }
    ],
    faqs: [
      {
        q: "Jos asunto on puhdas tulvakartalla eikä rekisterissä ole rasitteita, onko kauppa jo turvallinen?",
        a: "Ympäristön ja asiakirjojen osalta katat suurimmat julkisesti kartoitetut riskit. Vanhoissa asunnoissa kannattaa silti aina tarkistaa paikan päällä kosteus, sähkökeskuksen ajantasaisuus, vedenpaine ja viemäriputket."
      },
      {
        q: "Toimiiko Casa × Truth, jos ostan asunnon Baskimaasta tai Navarrasta?",
        a: "Foraalialueilla (Baskimaa ja Navarra) omat foraaliset kiinteistörekisterit hallinnoivat 3D-geometriaa erillään valtion yleisestä Catastrosta. Siksi näet tulva-, melu-, radon-, maanjäristys- ja ilmastohuomautukset, mutta rakennusta ei näytetä 3D-mallina."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Tarkista asunto Madridissa", kind: "property" },
      { slug: "barcelona", label: "Tarkista asunto Barcelonassa", kind: "property" },
      { slug: "valencia", label: "Tarkista asunto Valenciassa (València)", kind: "property" },
      { slug: "malaga", label: "Tarkista asunto Málagassa", kind: "property" },
      { slug: "sevilla", label: "Tarkista asunto Sevillassa", kind: "property" },
      { slug: "palma", label: "Tarkista asunto Palmassa", kind: "property" }
    ],
    relatedSlugs: [
      "/fi/oppaat/onko-talo-tulva-alueella-espanja",
      "/fi/oppaat/onko-katu-meluisa",
      "/fi/oppaat/asunnon-ilmansuunta-talviaurinko"
    ]
  }
];
