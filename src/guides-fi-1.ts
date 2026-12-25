import type { GuideDef } from "./guides";

const SVG_FLOOD_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Miten viisi virallista tulvakarttatasoa porrastuvat asuinrakennuksen kohdalla</figcaption>
  <svg viewBox="0 0 720 260" class="guide-svg" role="img" aria-label="Vertailukaavio SNCZI-järjestelmän viidestä virallisesta tulvatasosta suhteessa autotalliin ja alimpiin kerroksiin">
    <rect x="0" y="0" width="720" height="260" fill="#FFFFFF" />
    <line x1="20" y1="184" x2="700" y2="184" stroke="#0B1220" stroke-width="2" />
    <rect x="52" y="184" width="160" height="54" fill="#F1F5F9" stroke="#475569" stroke-width="1.5" />
    <text x="132" y="215" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Autotalli / kellari</text>
    <rect x="52" y="116" width="160" height="68" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="154" text-anchor="middle" font-size="12" font-weight="600" fill="#0B1220">Pohjakerros / aula</text>
    <rect x="52" y="54" width="160" height="62" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8" />
    <text x="132" y="88" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Ensimmäinen kerros</text>
    <polygon points="44,54 132,20 220,54" fill="#0B1220" />
    <rect x="248" y="160" width="444" height="24" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="260" y="176" font-size="10.5" font-weight="600" fill="#1446A0">Yleinen tulva (kerran 10 vuodessa): vähän vettä kadulla ja rampeilla</text>

    <rect x="248" y="128" width="444" height="26" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.3" />
    <text x="260" y="145" font-size="10.5" font-weight="700" fill="#0B1220">Suuri tulva (kerran 100 vuodessa): vakuuttajien ja pankkien mittapuu</text>

    <rect x="248" y="96" width="444" height="26" fill="#F8FAFC" stroke="#475569" stroke-width="1" stroke-dasharray="4 3" />
    <text x="260" y="113" font-size="10.5" font-weight="600" fill="#475569">Poikkeuksellinen tulva ja rannikon myrskytulva (kerran 500 vuodessa)</text>

    <rect x="248" y="42" width="444" height="44" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5" />
    <text x="260" y="61" font-size="11.8" font-weight="700" fill="#B91C1C">Nopean virtauksen vyöhyke (pääuoma)</text>
    <text x="260" y="78" font-size="10.5" fill="#475569">Nopea ja syvä vesi: rajoittaa laajennuksia, perustukset tarkistettava</text>
  </svg>
</figure>`;

const SVG_NOISE_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Julkisivuun kohdistuva yömelu verrattuna Maailman terveysjärjestön (WHO) suosittamaan 45 dB:n rajaan</figcaption>
  <svg viewBox="0 0 720 190" class="guide-svg" role="img" aria-label="Jatkuva desibelipalkki vihreästä punaiseen ja WHO:n 45 dB:n yöraja">
    <defs>
      <linearGradient id="noiseGradGuideFi" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#15803D" />
        <stop offset="35%" stop-color="#0F766E" />
        <stop offset="68%" stop-color="#1446A0" />
        <stop offset="100%" stop-color="#B91C1C" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />
    <text x="36" y="34" font-size="12" font-weight="700" fill="#15803D">35 dB</text>
    <text x="180" y="34" font-size="12" font-weight="700" fill="#0F766E">45 dB (WHO:n yöraja)</text>
    <text x="390" y="34" font-size="12" font-weight="700" fill="#1446A0">55 dB</text>
    <text x="535" y="34" font-size="12" font-weight="700" fill="#B91C1C">65 dB</text>
    <text x="646" y="34" font-size="12" font-weight="700" fill="#B91C1C">75+ dB</text>
    <rect x="36" y="48" width="648" height="22" rx="2" fill="url(#noiseGradGuideFi)" />
    <line x1="230" y1="42" x2="230" y2="96" stroke="#0B1220" stroke-width="2" />
    <text x="236" y="92" font-size="11.5" font-weight="700" fill="#0B1220">Terveellinen raja, kun nukut ikkuna raollaan</text>

    <rect x="36" y="114" width="204" height="54" fill="#ECFDF5" stroke="#15803D" stroke-width="1" />
    <text x="48" y="136" font-size="11" font-weight="700" fill="#15803D">Hiljainen katu (enint. 49 dB)</text>
    <text x="48" y="155" font-size="11" fill="#475569">Tavallinen ikkuna riittää</text>

    <rect x="258" y="114" width="204" height="54" fill="#EFF6FF" stroke="#1446A0" stroke-width="1" />
    <text x="270" y="136" font-size="11" font-weight="700" fill="#1446A0">Tasainen liikenne (50-62 dB)</text>
    <text x="270" y="155" font-size="11" fill="#475569">Tarvitaan kaksinkertainen lasi</text>

    <rect x="480" y="114" width="204" height="54" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1" />
    <text x="492" y="136" font-size="11" font-weight="700" fill="#B91C1C">Pääväylä tai kehätie (63+ dB)</text>
    <text x="492" y="155" font-size="11" fill="#475569">Vaatii äänieristävän lasin</text>
  </svg>
</figure>`;

const SVG_SUN_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Miksi etelään avautuva alakerran asunto voi jäädä ilman talviaurinkoa</figcaption>
  <svg viewBox="0 0 720 245" class="guide-svg" role="img" aria-label="Auringon korkeuskulma kesäkuussa noin 73 astetta ja joulukuussa noin 27 astetta naapuritalon edessä">
    <rect x="0" y="0" width="720" height="245" fill="#FFFFFF" />
    <line x1="24" y1="205" x2="696" y2="205" stroke="#0B1220" stroke-width="2" />
    <rect x="130" y="74" width="90" height="131" fill="#E2E8F0" stroke="#475569" stroke-width="1.5" />
    <text x="175" y="142" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Naapuritalo</text>
    <text x="175" y="158" text-anchor="middle" font-size="10" fill="#475569">(7 kerrosta, vastapäätä)</text>

    <rect x="330" y="88" width="110" height="117" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <line x1="330" y1="145" x2="440" y2="145" stroke="#CBD5E1" stroke-width="1" />
    <line x1="330" y1="175" x2="440" y2="175" stroke="#CBD5E1" stroke-width="1" />
    <rect x="330" y="175" width="32" height="30" fill="#EFF6FF" />
    <text x="385" y="120" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">Ylimmät kerrokset</text>
    <text x="385" y="194" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">Alakerrat varjossa</text>

    <line x1="255" y1="22" x2="365" y2="175" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3" />
    <circle cx="255" cy="24" r="9" fill="#0F766E" />
    <text x="272" y="29" font-size="11.5" font-weight="700" fill="#0F766E">Kesäkuun aurinko (~73°): paistaa naapuritalon yli</text>

    <line x1="56" y1="104" x2="130" y2="128" stroke="#1446A0" stroke-width="2.5" />
    <line x1="130" y1="128" x2="330" y2="193" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="4 4" />
    <circle cx="52" cy="102" r="8" fill="#1446A0" />
    <text x="466" y="114" font-size="11.5" font-weight="700" fill="#0B1220">Joulukuun aurinko (~27°)</text>
    <text x="466" y="132" font-size="11" fill="#475569">Kun aurinko kulkee matalalla,</text>
    <text x="466" y="148" font-size="11" fill="#475569">vastapäinen talo peittää valon</text>
    <text x="466" y="164" font-size="11" fill="#475569">alimmista kerroksista lähes</text>
    <text x="466" y="180" font-size="11" fill="#475569">neljäksi kuukaudeksi vuodessa.</text>
  </svg>
</figure>`;

export const GUIDES_FI_1: GuideDef[] = [
  {
    slug: "/fi/oppaat/onko-talo-tulva-alueella-espanja",
    lang: "fi",
    title: "Näin selvität, onko talo tai tontti tulva-alueella Espanjassa",
    seoTitle: "Onko talo tulva-alueella Espanjassa? Virallinen tulvakartta",
    description:
      "Käytännön opas: tarkista maksutta virallisesta tulvakartasta, onko asunto, autotalli tai tontti Espanjassa 10, 100 tai 500 vuoden tulva-alueella.",
    category: "Vesi ja tulvat",
    readTime: "5 min lukuaika",
    updatedIso: "2026-12-08",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Kirjoita katu ja kaupunki (esim. Calle Antic Regne Valencia 10, Paiporta)",
    directAnswer:
      "Asunnon tulvavaara selviää, kun sen tarkka kiinteistötunnus (referencia catastral) yhdistetään MITECOn (Espanjan ekologisen siirtymän ministeriö) viiteen viralliseen tulva-aluetasoon SNCZI-järjestelmässä: nopean virtauksen vyöhyke, 10, 100 ja 500 vuoden tulvat sekä rannikon äärimmäinen myrskytulva.",
    heroImage: {
      webp: "/img/guias/casa-inundable.webp",
      jpg: "/img/guias/casa-inundable.jpg",
      alt: "Arkkitehtoninen piirros espanjalaisesta kerrostalosta kuivan joenuoman vieressä: vesi peittää kadun, autotallin rampin ja pohjakerroksen",
      caption: "Katu, autotalli ja pohjakerros tulvavedessä; ylemmät kerrokset pysyvät kuivina."
    },
    diagramHtml: SVG_FLOOD_FI,
    sectionsHtml: `
      <h2>Miksi ei riitä katsoa, onko lähellä jokea</h2>
      <p>Monet asuinalueet ja kokonaiset kaupunginosat on vuosikymmenten aikana rakennettu vanhojen kuivien uomien (rambla), jokilaaksojen tai viljelytasankojen päälle, jotka ovat nyt kokonaan asfaltoituja. Paikan päällä näkyy vain tasaisia jalkakäytäviä, alikulkuja ja autotallien ramppeja. Kun tulee rankkasade tai rotko tulvii ylävirralla, vesi seuraa alkuperäisen maaston kaltevuutta välittämättä uusista porraskäytävistä.</p>
      <p>Siksi kiinteistöportaalin kaupallinen kartta ei koskaan riitä. Espanjan virallisen tiedon julkaisee MITECO (Espanjan ekologisen siirtymän ministeriö) tulva-alueiden rekisterissään SNCZI (kansallinen tulva-alueiden karttajärjestelmä). Sen tasoittain toimivaa karttapalvelua on kuitenkin vaikea lukea, jos ei tiedä, mitä kukin alue tarkoittaa ja miten se vaikuttaa asuntolainaan ja kotivakuutukseen. Jos haluat ensin tutkia koko kaupunginosan ennen asuntoilmoituksia, avaa <a href="/fi/kartta">interaktiivinen tulva- ja melukartta</a> tai katso yksittäisiä kuntia, kuten <a href="/fi/tulvakartta/valencia">València</a> ja <a href="/fi/tulvakartta/paiporta">Paiporta</a>.</p>

      <h2>Mitä kukin viidestä virallisesta tasosta tarkoittaa</h2>
      <p>Kun syötät osoitteen Casa × Truthiin tai avaat valtion karttapalvelun, näet viisi eri skenaariota vakavimmasta lievimpään:</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Virallinen skenaario</th>
              <th>Mitä käytännössä tapahtuu</th>
              <th>Tavallinen vaikutus ostajalle</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nopean virtauksen vyöhyke (zona de flujo preferente)</td>
              <td>Nopea ja syvä virtaus lähellä aktiivista uomaa.</td>
              <td>Tiukat rajoitukset uudisrakentamiselle, kellareille ja käyttötarkoituksen muutoksille kunnan kaavassa (PGOU).</td>
            </tr>
            <tr>
              <td>Yleinen tulva (kerran 10 vuodessa)</td>
              <td>Todennäköinen tulva, joka koettelee ensin matalia katuja ja autotalleja.</td>
              <td>Toistuva vahinkoriski autoille ja kellarin teknisille tiloille.</td>
            </tr>
            <tr>
              <td>Suuri tulva (kerran 100 vuodessa)</td>
              <td>Kaavoituksen vertailuskenaario koko Espanjassa ja Euroopassa.</td>
              <td>Pankin arvioija pyytää yleensä erillisen tarkistuksen ja merkinnän rasitteesta.</td>
            </tr>
            <tr>
              <td>Poikkeuksellinen tulva (kerran 500 vuodessa)</td>
              <td>Laajin alue, jonka vesi on peittänyt poikkeuksellisissa historiallisissa tulvissa.</td>
              <td>Olemassa oleva asuminen on sallittua, mutta pohjakerroksen sähkökeskus kannattaa nostaa ylemmäs.</td>
            </tr>
            <tr>
              <td>Äärimmäinen rannikon myrskytulva (kerran 500 vuodessa)</td>
              <td>Rajut aallot ja tilapäinen merenpinnan nousu rantakaduilla ja ensimmäisessä rivissä.</td>
              <td>Suolaisuutta ja veden pääsy merenpinnan tasolla olevien yhdistettyjen autotallien kautta.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Mikä muuttuu, jos ostat autotallin, pohjakerroksen tai ylemmän kerroksen asunnon</h2>
      <p>100 vuoden tulva-alue ei vaikuta kaikkiin ostajiin samalla tavalla. Kolmannessa tai viidennessä kerroksessa, kun sisäänkäynti on korotettu, suurin käytännön riski kohdistuu hisseihin (hissikuilun pohja kellarissa), mittarihuoneisiin ja autopaikkaan. Omakotitalossa tai kadun tasolla olevassa pohjakerroksen asunnossa taas 60 senttimetrin vedennousu pilaa väliseinät, kodinkoneet ja sisäpuusepäntyöt.</p>
      <p>Ennen varaussopimuksen allekirjoittamista tulva-alueen kunnassa, kuten <a href="/fi/tulvakartta/catarroja">Catarrojassa</a> tai <a href="/fi/tulvakartta/zaragoza">Zaragozassa</a>, nykyistä tulva-aluetta kannattaa aina verrata <a href="/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento">historialliseen ilmakuvaan vuodelta 1956 (amerikkalainen kuvauslento)</a>. Kun näet, mitä paikalla oli ennen rakentamista, selviää kymmenessä sekunnissa, onko talo vanhan joenmutkan päällä tai kulkeeko kadun luontainen valumareitti suoraan autotallin rampin kohdalta.</p>

      <h2>Mitä puhdas kartta ei yksin sulje pois</h2>
      <p>Jos osoite on kaikkien viiden virallisen tason ulkopuolella, se on erittäin hyvä merkki. Muista kuitenkin yksi tärkeä asia: valtion kartta kattaa jo tutkitut pääjoet, kuivat uomat ja rannikkoalueet. Pienissä kaupunkirotkoissa tai matalissa kohdissa, joissa sadevesi valuu ilman virallista selvitystä, kannattaa katsoa myös naapuritalojen sisäänkäyntien portaat, kysyä isännöitsijältä viemäritukoksista ja käydä läpi tämä <a href="/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja">tarkistuslista ennen varausmaksusopimusta (arras)</a>.</p>
    `,
    checklistTitle: "Mitä tarkistaa paikan päällä, jos alue on lähellä uomaa",
    checklistItems: [
      {
        title: "Autotallin rampin kaltevuus",
        detail: "Katso, onko jalkakäytävällä suojakynnys ennen rampin alkua vai valuuko katu suoraan kellarin ovea kohti."
      },
      {
        title: "Sähköhuoneen ja hissin korkeus",
        detail: "Jos mittarit ovat yhä kellarikerroksessa, puolen metrin vesi katkaisee sähköt koko taloyhtiöltä päiviksi."
      },
      {
        title: "Taloyhtiön vakuutus ja Consorcio",
        detail: "Espanjassa poikkeukselliset tulvavahingot korvaa Consorcio de Compensación de Seguros (valtion vakuutusten korvauslaitos), jos yksityinen vakuutus on voimassa ja maksut ajan tasalla."
      },
      {
        title: "Historiallinen ilmakuva vuodelta 1956",
        detail: "Liu'uta 70 vuoden takaista ilmakuvaa ja katso, kulkiko korttelin alta kastelukanava, rotko tai syvä kuja."
      }
    ],
    faqs: [
      {
        q: "Saako asuntolainaa, jos asunto on 100 vuoden tulva-alueella?",
        a: "Kyllä. Pankit myöntävät lainaa laillisille, valmiille asunnoille asemakaava-alueella, mutta arvioija kirjaa riskin raporttiin. Kannattaa tarkistaa etukäteen, mitä vaadittu kotivakuutus kattaa."
      },
      {
        q: "Jos talo on puhdas kaikilla tasoilla, voiko vettä silti tulla sisään?",
        a: "Virallinen kartta näyttää MITECOn mallintamat jokien, kuivien uomien ja rannikon tulvat. Se ei suojaa putkivuodoilta eikä paikallisilta sateilta kujilla, joissa viemäröinti ei riitä."
      }
    ],
    cityLinks: [
      { slug: "valencia", label: "Tulvakartta València", kind: "flood" },
      { slug: "paiporta", label: "Tulvakartta Paiporta", kind: "flood" },
      { slug: "catarroja", label: "Tulvakartta Catarroja", kind: "flood" },
      { slug: "zaragoza", label: "Tulvakartta Zaragoza", kind: "flood" },
      { slug: "malaga", label: "Tulvakartta Málaga", kind: "flood" },
      { slug: "murcia", label: "Tulvakartta Murcia", kind: "flood" }
    ],
    relatedSlugs: [
      "/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento",
      "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja"
    ]
  },
  {
    slug: "/fi/oppaat/onko-katu-meluisa",
    lang: "fi",
    title: "Näin selvität, onko katu todella meluisa, ennen kuin ostat tai vuokraat",
    seoTitle: "Onko katu meluisa? Tarkista ennen asunnon ostoa Espanjassa",
    description:
      "Miten virallisia melukarttoja (päivä ja yö) luetaan, mitä 45, 55 tai 65 desibeliä tarkoittavat Maailman terveysjärjestön mukaan ja miksi sunnuntainen näyttö johtaa harhaan.",
    category: "Melu ja lepo",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-08",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tarkista kadun desibelit (dB) (esim. Camino de Ronda 100, Granada)",
    directAnswer:
      "Vertaa osoitetta MITECOn (Espanjan ekologisen siirtymän ministeriö) strategisiin melukarttoihin (SICA-järjestelmä) ja katso ennen kaikkea öistä keskimelua. Jos se ylittää Maailman terveysjärjestön suosittamat 45 desibeliä (dB) tai kaupunkikadulla 55 dB, ikkunat auki ei saa nukuttua ilman ääneneristystä.",
    heroImage: {
      webp: "/img/guias/calle-ruidosa.webp",
      jpg: "/img/guias/calle-ruidosa.jpg",
      alt: "Poikkileikkaus espanjalaisesta kaupunkikadusta yöllä: liikenteen ja terassin ääniaallot suuntautuvat asunnon ikkunoihin",
      caption: "Yömelu kadulla: voimakkaimmat ääniaallot osuvat alimpiin kerroksiin."
    },
    diagramHtml: SVG_NOISE_FI,
    sectionsHtml: `
      <h2>Klassinen temppu: näyttö sunnuntaina ikkunat kiinni</h2>
      <p>Useimmat asuntonäytöt pidetään iltapäivällä tai lauantaiaamuna, ja kaksinkertaiset ikkunat ovat tiiviisti kiinni. Kymmenen minuutin keskustelun aikana välittäjän kanssa taustalta kuuluu tuskin muuta kuin hiljaista huminaa. Ongelma paljastuu ensimmäisenä arkimaanantaina kello 7.30 tai heinäkuussa, kun ikkunaluukut on avattava nukkumista varten ja huomaat, että kadulla kulkevat kaupunkibussit ja jakeluliikenne.</p>
      <p>Tuntuman sijaan kannattaa luottaa Espanjan virallisiin melukarttoihin (SICA), joihin ministeriö kokoaa julkisivuun kohdistuvan vuotuisen keskimelun sekä päivällä että yöllä. Jos haluat verrata kokonaisia katuja esimerkiksi <a href="/fi/asuntotarkistus/madrid">Madridissa</a> tai <a href="/fi/asuntotarkistus/barcelona">Barcelonassa</a>, voit kytkeä melutason päälle myös <a href="/fi/kartta">interaktiivisessa riskikartassamme</a>.</p>

      <h2>Miten julkisivun desibelejä (dB) tulkitaan</h2>
      <p>Desibelit (dB) eivät kasva suoraviivaisesti vaan logaritmisesti: jokainen 3 dB:n lisäys kaksinkertaistaa äänienergian, mutta se ei tarkoita, että kuulisit melun kaksi kertaa kovempana. Ihmiskorva kokee äänen noin kaksinkertaiseksi vasta noin 10 dB:n nousulla: siirtyminen 50 dB:stä 60 dB:iin ei siis ole kahtakymmentä prosenttia enemmän melua, vaan koettu äänekkyys kaksinkertaistuu.</p>
      <p>Maailman terveysjärjestö (WHO) suosittaa yöajan enimmäistasoksi 45 dB, jotta uni ei katkeile. Välillä 46-54 dB asunto, jossa on hyvät liuku- tai sisäänaukeavat ikkunat, toimii hyvin ikkunat kiinni. Yli 62 dB:n yömelussa, joka on tyypillistä kehäteille ja pääväylille, nukut hiljaisuudessa vain, jos julkisivussa on erikoisääneneristyslasi välitilalla ja eristetty rullaluukkukotelo. Jos vertailet useita loppusuoran asuntoja, voit asettaa ne rinnakkain <a href="/fi/vertailu">viiden asunnon vertailussa</a> yhdessä niiden <a href="/fi/oppaat/asunnon-ilmansuunta-talviaurinko">talviauringon ilmansuunnan</a> kanssa.</p>

      <h2>Miksi pieniltä kaduilta puuttuu tietoja valtion kartasta</h2>
      <p>EU-säännöt velvoittavat kartoittamaan suuret tieväylät, rautatiet, lentoasemat ja yli 100&nbsp;000 asukkaan kaupungit. Jos sivukatu näkyy kartalla puhtaana ilman liikennemelua, se on yleensä hyvä merkki raskaan liikenteen osalta. Virallinen kartta ei kuitenkaan näytä terassiravintoloiden satunnaista melua eikä öistä jätehuoltoa. Käy myös läpi <a href="/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja">tarkistuslistamme ennen varausmaksusopimusta (arras)</a> ennen kuin varaat asunnon.</p>
    `,
    checklistTitle: "Neljä äänitestiä toisella näyttökerralla",
    checklistItems: [
      {
        title: "Käy kulmalla kello 8.30 ja 23.30",
        detail: "Katso, onko julkisivu ylämäessä olevien liikennevalojen tai bussipysäkin vieressä. Liikkeellelähdöt moninkertaistavat öiset melupiikit."
      },
      {
        title: "Katso rullaluukun koteloa, älä vain lasia",
        detail: "Laadukaskin kaksinkertainen lasi menettää puolet tehostaan, jos luukkukotelo on ontto ja yhteydessä suoraan kadulle."
      },
      {
        title: "Selvitä, onko makuuhuone kadun vai sisäpihan puolella",
        detail: "Kun kadun melu ylittää 60 dB, sisäpihalle antavat makuuhuoneet muuttavat unen laadun täysin."
      },
      {
        title: "Tarkista, onko makuuhuoneen alla metallisia jäteastioita tai liiketiloja",
        detail: "Liikennemelukartta ei mittaa lasinkeräysastioiden tyhjennystä keskiyöllä eikä välikerroksen liiketilojen ilmastointikoneita."
      }
    ],
    faqs: [
      {
        q: "Mikä yömelun taso on kaupungissa hyvä?",
        a: "Alle 45-50 dB yöllä pidetään espanjalaisessa kaupungissa rauhallisena asuinympäristönä. Yli 55 dB:n tasolla tiiviisiin ikkunoihin kannattaa investoida."
      },
      {
        q: "Kuuluuko melu seitsemännessä kerroksessa vähemmän kuin ensimmäisessä?",
        a: "Ensimmäinen kerros kärsii eniten läheisistä kolahduksista ja pakoputkista. Kapeilla kaduilla korkeiden talojen välissä kanjoni-ilmiö kuitenkin heijastaa liikenteen ja moottoripyörien melun ylempiin kerroksiin."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "Melu ja aurinko Madridissa", kind: "property" },
      { slug: "barcelona", label: "Melu ja aurinko Barcelonassa", kind: "property" },
      { slug: "valencia", label: "Melu ja aurinko Valènciassa", kind: "property" },
      { slug: "sevilla", label: "Melu ja aurinko Sevillassa", kind: "property" },
      { slug: "bilbao", label: "Melu ja aurinko Bilbaossa", kind: "property" },
      { slug: "alicante", label: "Melu ja aurinko Alicantessa", kind: "property" }
    ],
    relatedSlugs: [
      "/fi/oppaat/asunnon-ilmansuunta-talviaurinko",
      "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja"
    ]
  },
  {
    slug: "/fi/oppaat/asunnon-ilmansuunta-talviaurinko",
    lang: "fi",
    title: "Paras ilmansuunta asunnolle ja miksi naapuritalojen varjot ratkaisevat talvella",
    seoTitle: "Paras ilmansuunta ja naapuritalojen varjot Espanjassa",
    description:
      "Etelän, idän, lännen ja pohjoisen käytännön erot Espanjassa kaupungin ilmaston mukaan ja miten tarkistat 3D-mallista, viekö vastapäinen talo auringon.",
    category: "Aurinko ja mukavuus",
    readTime: "5 min lukuaika",
    updatedIso: "2026-12-08",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Simuloi aurinko ja naapuritalot 3D:nä (esim. oma katusi)",
    directAnswer:
      "Etelä ja kaakko ovat useimmissa osissa Espanjaa tasapainoisin ilmansuunta: matala talviaurinko lämmittää asuntoa ja kesän ylikuumeneminen pysyy kurissa. Silti alle neljännen kerroksen etelään avautuva asunto voi olla koko talven varjossa, jos vastapäinen talo on yhtä korkea.",
    heroImage: {
      webp: "/img/guias/orientacion-sol-invierno.webp",
      jpg: "/img/guias/orientacion-sol-invierno.jpg",
      alt: "Isometrinen leikkaus asuintalosta matalassa talviauringossa ja korkeamman naapuritalon heittämä pitkä varjo",
      caption: "Matala talviaurinko: vastapäinen korkeampi rakennus varjostaa alimpia kerroksia."
    },
    diagramHtml: SVG_SUN_FI,
    sectionsHtml: `
      <h2>Miksi ilmoitus lupaa "valoisa, kaikki ikkunat ulospäin" ja joulukuussa sytytät valot jo neljältä</h2>
      <p>Lähes kaikki ostajat katsovat puhelimen kompassia, näkevät olohuoneen avautuvan etelään ja olettavat saavansa aurinkoa ympäri vuoden. Se pitää paikkansa vain, jos näkymä horisonttiin on vapaa. Kesäkuussa aurinko nousee Espanjassa yli 70 asteen korkeuteen: säteet tulevat lähes pystysuoraan ja yltävät kapeillekin kaduille. Joulu- ja tammikuussa aurinko nousee keskipäivällä vain 25-30 asteeseen.</p>
      <p>Näin matalassa kulmassa mikä tahansa vastapäinen kerrostalo luo pitkän varjon, joka peittää pohjakerroksen sekä ensimmäisen ja toisen kerroksen kolmeksi tai neljäksi kuukaudeksi. Kun katsot korttelin todellisia rakennuksia 3D:nä ja siirrät kuukauden joulukuulle, näet heti, muuttuuko kesän valoisa olohuone talvella kylmäksi huoneeksi. Tämä on ratkaisevaa tiiviissä keskustoissa, kuten <a href="/fi/asuntotarkistus/madrid">Madridissa</a>, <a href="/fi/asuntotarkistus/valencia">Valènciassa</a> tai <a href="/fi/asuntotarkistus/bilbao">Bilbaossa</a>.</p>

      <h2>Mitä kultakin ilmansuunnalta voi odottaa ilmaston mukaan</h2>
      <p>Paras ilmansuunta on eri Välimeren rannikolla tai Guadalquivirin laaksossa kuin pohjoisen tai ylätasangon (meseta) kylmissä kaupungeissa. Pitkän ja kostean kesän ilmastossa puhdas länsisuunta rasittaa iltapäivisin, koska seinä kerää lämpöä kello 14:stä pimeän tuloon asti, juuri ennen nukkumaanmenoa. Valon lisäksi ilmansuuntaa kannattaa verrata <a href="/fi/oppaat/onko-katu-meluisa">kadun melutasoon</a> ennen kuin valitset kerroksen tai sisäpihan puolen.</p>
      <div class="table-wrap">
        <table class="guide-table">
          <thead>
            <tr>
              <th>Ilmansuunta</th>
              <th>Milloin aurinko paistaa</th>
              <th>Mihin sopii parhaiten</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Etelä / kaakko</td>
              <td>Keskipäivällä ja suuren osan talvipäivästä.</td>
              <td>Monipuolisin vaihtoehto: lämpöä talvella ja kesällä varjostus markiisilla.</td>
            </tr>
            <tr>
              <td>Itä</td>
              <td>Viileänä aamuna auringonnoususta keskipäivään.</td>
              <td>Hyvin miellyttävä lämpimillä rannikoilla, kuten Valènciassa, Málagassa tai Palmassa.</td>
            </tr>
            <tr>
              <td>Länsi</td>
              <td>Voimakkaasti iltapäivästä auringonlaskuun.</td>
              <td>Hyödyllinen pohjoisen kylmillä tai pilvisillä alueilla. Etelässä ja niemimaan idässä tarvitaan hyvä markiisi.</td>
            </tr>
            <tr>
              <td>Pohjoinen</td>
              <td>Tasaista hajavaloa ilman suoraa aurinkoa julkisivulla.</td>
              <td>Arvostettu vain, jos haluat kesällä viileyttä tai työhuoneen ilman häikäisyä. Vaatii hyvän eristyksen.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Aurinkopaneelit taloyhtiökokouksessa (junta)</h2>
      <p>Kun omistajayhteisö (comunidad de propietarios) harkitsee aurinkopaneeleja kattoterassille, ei riitä laskea katon kilowatteja pinta-alan mukaan. Pitää tarkistaa myös, millaisia varjoja hissikonehuoneet ja viereiset korkeammat talot luovat lyhyinä kuukausina. 3D-laskurimme avulla voit kääntää koko rakennusta ja tulostaa selkeän sivun suoraan kokoukseen. Voit myös käydä ostoprosessin vaiheet läpi <a href="/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja">tarkistuslistassamme ennen varausmaksusopimusta (arras)</a>.</p>
    `,
    checklistTitle: "Mitä tarkistaa auringosta ja energialaskusta ennen ostoa",
    checklistItems: [
      {
        title: "Simuloi aina joulukuun klo 12.30 ja elokuun klo 17.30",
        detail: "Ne ovat vuoden ääripäät: matala talviaurinko, jolloin naapuritalo voi varjostaa, ja paahtava kesäiltapäivä länsijulkisivulla."
      },
      {
        title: "Tarkista, onko asunnossa läpituuletus",
        detail: "Läpitalon asunto, jossa on ikkunat kahteen vastakkaiseen suuntaan, viilenee kesäöinä ilmaiseksi ilman, että ilmastointi on päällä kaksitoista tuntia."
      },
      {
        title: "Vertaa kadun leveyttä vastapäisen talon korkeuteen",
        detail: "Nyrkkisääntö Espanjassa: jos vastapäinen talo on korkeampi kuin katu on leveä, se peittää talviauringon alakerroksista."
      },
      {
        title: "Älä sekoita taivaan valoisuutta suoraan aurinkoon",
        detail: "Aurinkoisena päivänä sininen taivas antaa paljon hajavaloa, mutta vain suora auringonsäde lämmittää olohuonetta tammikuussa."
      }
    ],
    faqs: [
      {
        q: "Kuinka paljon päivänvaloa on enemmän Etelä-Espanjassa kuin pohjoisessa talvella?",
        a: "Joulukuussa eteläisissä kaupungeissa on päivänvaloa yli puoli tuntia enemmän päivässä kuin pohjoisessa, ja aurinko on keskipäivällä useita asteita korkeammalla."
      },
      {
        q: "Voiko ennen näyttöä selvittää, viekö naapuritalo auringon?",
        a: "Kyllä. 3D-katselimessa näet Catastron (Espanjan kiinteistörekisteri) virallisen geometrian perusteella kiinteistön ja naapuritonttien varjot kuukausittain ja tunneittain."
      }
    ],
    cityLinks: [
      { slug: "madrid", label: "3D-aurinkokatselin Madridissa", kind: "property" },
      { slug: "barcelona", label: "3D-aurinkokatselin Barcelonassa", kind: "property" },
      { slug: "valencia", label: "3D-aurinkokatselin Valènciassa", kind: "property" },
      { slug: "malaga", label: "3D-aurinkokatselin Málagassa", kind: "property" },
      { slug: "palma", label: "3D-aurinkokatselin Palmassa", kind: "property" },
      { slug: "bilbao", label: "3D-aurinkokatselin Bilbaossa", kind: "property" }
    ],
    relatedSlugs: [
      "/fi/oppaat/onko-katu-meluisa",
      "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja"
    ]
  }
];
