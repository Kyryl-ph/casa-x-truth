import type { GuideDef } from "./guides";

const SVG_COSTA_FI = `
<figure class="diagram-card">
  <figcaption class="diagram-cap">Miten äärimmäinen rannikon myrskytulva (kerran 500 vuodessa) nousee merestä autotalleihin ja pohjakerroksiin</figcaption>
  <svg viewBox="0 0 720 225" class="guide-svg" role="img" aria-label="Kaavio meren pinnan tilapäisestä noususta ja äärimmäisestä aallokosta rantakadulla">
    <rect x="0" y="0" width="720" height="225" fill="#FFFFFF" />
    <rect x="20" y="136" width="210" height="68" fill="#E0F2FE" />
    <path d="M20 136 Q65 124 110 136 T200 136 L230 120 L230 166 L20 166 Z" fill="#0284C7" fill-opacity="0.35" />
    <text x="115" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">Meri ankarassa myrskyssä</text>
    <rect x="230" y="148" width="468" height="56" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1" />
    <line x1="230" y1="148" x2="698" y2="148" stroke="#0B1220" stroke-width="2" />
    <text x="305" y="170" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Rantabulevardi</text>
    <rect x="405" y="54" width="170" height="94" fill="#FFFFFF" stroke="#0B1220" stroke-width="2" />
    <rect x="405" y="148" width="170" height="44" fill="#E0F2FE" stroke="#0B1220" stroke-width="1.6" />
    <text x="490" y="174" text-anchor="middle" font-size="10" font-weight="700" fill="#B91C1C">Autotalli merenpinnan alla</text>
    <text x="490" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B1220">Pohjakerros / aula</text>
    <text x="490" y="76" text-anchor="middle" font-size="11" fill="#0F766E">Yläkerrokset kuivana</text>
    <path d="M20 124 Q140 116 260 130 T405 138" fill="none" stroke="#1446A0" stroke-width="2.5" stroke-dasharray="6 3" />
    <text x="310" y="106" text-anchor="middle" font-size="11.2" font-weight="700" fill="#1446A0">Merivesi kerran 500 vuodessa (~0,8 m kadulla)</text>
  </svg>
</figure>`;

const SVG_500_FI = `<figure class="diagram-card"><figcaption class="diagram-cap">500 vuoden tulvan ulottuvuus verrattuna yleisempiin tulviin</figcaption><svg viewBox="0 0 720 175" class="guide-svg" role="img" aria-label="Kerran 10, 100 ja 500 vuodessa toistuvien tulvien vertailu"><rect width="720" height="175" fill="#FFFFFF"/><rect x="28" y="30" width="205" height="110" fill="#FEF2F2" stroke="#B91C1C"/><text x="130" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B91C1C">Kerran 10 tai 100 vuodessa</text><text x="130" y="84" text-anchor="middle" font-size="11" fill="#475569">Tavallinen riski, tärkeä</text><text x="130" y="102" text-anchor="middle" font-size="11" fill="#475569">pankeille ja vakuuttajille.</text><rect x="255" y="30" width="210" height="110" fill="#EFF6FF" stroke="#1446A0" stroke-width="1.8"/><text x="360" y="60" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1446A0">500 vuoden tulva (tämä opas)</text><text x="360" y="84" text-anchor="middle" font-size="11" fill="#0B1220">Historiallinen enimmäisraja</text><text x="360" y="102" text-anchor="middle" font-size="11" fill="#0B1220">poikkeuksellisissa sateissa.</text><rect x="487" y="30" width="205" height="110" fill="#ECFDF5" stroke="#0F766E"/><text x="589" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">Ei 500 vuoden alueella</text><text x="589" y="84" text-anchor="middle" font-size="11" fill="#475569">Tontti kuiva kaikissa viidessä</text><text x="589" y="102" text-anchor="middle" font-size="11" fill="#475569">ministeriön skenaariossa.</text></svg></figure>`;

const SVG_PROB_FI = `<figure class="diagram-card"><figcaption class="diagram-cap">Kertynyt todennäköisyys 30 vuoden asuntolainan aikana</figcaption><div class="prob-bars"><p class="prob-title">30 vuoden asumisen aikana:</p><div class="prob-row"><div class="prob-label">Kerran 10 vuodessa: ~96 % todennäköisyys kokea se ainakin kerran</div><div class="prob-track"><div class="prob-fill is-red" style="width:96%"></div></div></div><div class="prob-row"><div class="prob-label">Kerran 100 vuodessa: ~26 % todennäköisyys lainan aikana</div><div class="prob-track"><div class="prob-fill is-blue" style="width:26%"></div></div></div><div class="prob-row"><div class="prob-label">Kerran 500 vuodessa: ~6 % todennäköisyys 30 vuodessa</div><div class="prob-track"><div class="prob-fill is-grey" style="width:6%"></div></div></div></div></figure>`;

const SVG_10_FI = `<figure class="diagram-card"><figcaption class="diagram-cap">Miten yleisen tulvan puolen metrin vesi pääsee autotalleihin ja kellareihin</figcaption><svg viewBox="0 0 720 170" class="guide-svg" role="img" aria-label="Kaavio kerran 10 vuodessa toistuvasta tulvasta, joka valuu autotallin rampista sisään"><rect width="720" height="170" fill="#FFFFFF"/><line x1="20" y1="98" x2="700" y2="98" stroke="#0B1220" stroke-width="2"/><rect x="44" y="98" width="632" height="56" fill="#F1F5F9" stroke="#CBD5E1"/><rect x="250" y="42" width="210" height="56" fill="#FFFFFF" stroke="#0B1220" stroke-width="1.8"/><rect x="250" y="98" width="210" height="44" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/><rect x="20" y="76" width="230" height="22" fill="#0284C7" fill-opacity="0.32"/><text x="135" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#0369A1">~0,5 m kadulla ja rampissa</text><text x="355" y="124" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B91C1C">Autotalli ja varastot veden alla</text><text x="355" y="74" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0B1220">Pohjakerros / aula</text><text x="580" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">~96 % todennäköisyys 30 vuodessa</text></svg></figure>`;

export const GUIDES_FI_3: GuideDef[] = [
  {
    slug: "/fi/oppaat/rannikon-myrskytulva-500-vuotta",
    lang: "fi",
    title: "Äärimmäinen rannikon myrskytulva (kerran 500 vuodessa): mitä se tarkoittaa autotalleille ja rantakortteleille",
    seoTitle: "Rannikon myrskytulva kerran 500 vuodessa Espanjassa: riski",
    description:
      "Mitä Espanjan virallinen rannikon myrskytulvan karttataso kertoo, miksi se koskee ensimmäisenä rantakadun talojen autotalleja ja mitä kannattaa tarkistaa ennen asunnon ostoa meren läheltä.",
    category: "Vesi ja tulvat",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tarkista, ulottuuko myrskytulva rantakadulle",
    directAnswer:
      "Äärimmäinen rannikon myrskytulva (kerran 500 vuodessa) näyttää, kuinka pitkälle meri voi nousta poikkeuksellisessa merimyrskyssä, kun samaan aikaan on kevätvuoksi ja matala ilmanpaine. Espanjassa se kaataa harvoin kerrostaloa, mutta suolainen merivesi voi tulvia rantabulevardien maanalaisiin autotalleihin, varastoihin ja katutason liiketiloihin.",
    heroImage: {
      webp: "/img/guias/marea-costera.webp",
      jpg: "/img/guias/marea-costera.jpg",
      alt: "Poikkileikkaus Välimeren rantabulevardista ja kerrostalosta, jonka autotallin luiskaan merivesi nousee myrskyssä",
      caption: "Myrskytulva yltää rannan autotalliluiskiin; ylemmät kerrokset pysyvät kuivina."
    },
    diagramHtml: SVG_COSTA_FI,
    sectionsHtml: `
      <h2>Miksi meri voi nousta, vaikka lähellä ei ole jokea</h2>
      <p>Moni ostaja tarkistaa, onko asunnon lähellä kuivia jokiuomia (barranco), ja unohtaa meren. Välimeren tasaisilla rannikkopaikkakunnilla, Mar Menorilla, Cádizin rannikolla ja Galician vuonoilla (rías) rantabulevardi on vain metrin tai puolitoista keskimääräistä merenpintaa korkeammalla. Kun syvä matalapaine osuu yksiin pitkän aallokon kanssa, vesi loiskuu rantamuurin yli ja hakeutuu matalimpiin aukkoihin: autotallien rampeille ja hissikuiluihin.</p>
      <p>Voit tarkistaa vaikutuksen minkä tahansa rakennuksen kohdalta <a href="/fi/tulvakartta/valencia">Valènciassa</a>, <a href="/fi/tulvakartta/malaga">Málagassa</a> tai <a href="/fi/tulvakartta/alicante">Alicantessa</a> ja nähdä kaikki viisi karttatasoa yhdessä <a href="/fi/oppaat/onko-talo-tulva-alueella-espanja">tulva-alueiden yleisoppaassa</a>.</p>

      <h2>Entä jos asunto on kolmannessa kerroksessa mutta autopaikka kellarissa?</h2>
      <p>Suolainen vesi vahingoittaa automoottoreita, sähköasennuksia ja rakenneterästä paljon enemmän kuin makea sadevesi. Jos asuntoraportissa näkyy äärimmäisen rannikon myrskytulvan vaikutus, ylempi asunto pysyy kuivana. Omistajayhteisön (comunidad de propietarios) puheenjohtajalta kannattaa silti kysyä, onko autotallin rampissa irrotettava tulvaluukku, onko pumpuilla varavoimakone ja missä sähkömittarit sijaitsevat.</p>
    `,
    checklistTitle: "Neljä tarkistettavaa asiaa rantakadun taloissa",
    checklistItems: [
      { title: "Rampin reunakorotuksen korkeus", detail: "Jo 25 cm:n matala korotus jalkakäytävän reunassa pysäyttää suuren osan yli loiskuvasta aallokosta." },
      { title: "Mittarihuone muualla kuin kellarissa", detail: "Jos sähkökeskukset ovat korotetussa pohjakerroksessa, vältät sähkökatkon myrskyn jälkeen." },
      { title: "Korroosio autohallin pilareissa", detail: "Tarkista maanalaisten pilareiden juuresta valkoiset suolalohkeamat ja ruostunut raudoitus." },
      { title: "Taloyhtiön vakuutus poikkeuksellisten riskien varalta", detail: "Varmista, että rakennuksen vakuutus on voimassa, jotta Consorcio de Compensación de Seguros (Espanjan valtiollinen luonnonkatastrofivahinkojen korvausjärjestelmä) korvaa vahingot." }
    ],
    faqs: [
      { q: "Tarkoittaako kerran 500 vuodessa, että sitä tapahtuu vain kerran viidessä vuosisadassa?", a: "Ei. Se tarkoittaa tilastollisesti 0,2 %:n vuotuista todennäköisyyttä: sitä voi sattua kahtena peräkkäisenä talvena tai ei vuosikymmeniin." },
      { q: "Koskeeko se rantabulevardin talon viidettä kerrosta?", a: "Ylhäällä oleva asunto pysyy kuivana, mutta hissit, aula ja maanalainen autohalli kärsivät, jos vettä pääsee sisään kadulta." }
    ],
    cityLinks: [
      { slug: "valencia", label: "Myrskytulva Valènciassa", kind: "flood" },
      { slug: "malaga", label: "Myrskytulva Málagassa", kind: "flood" },
      { slug: "alicante", label: "Myrskytulva Alicantessa", kind: "flood" },
      { slug: "palma", label: "Myrskytulva Palmassa", kind: "flood" }
    ],
    relatedSlugs: ["/fi/oppaat/onko-talo-tulva-alueella-espanja", "/fi/oppaat/poikkeuksellinen-tulva-500-vuotta"]
  },
  {
    slug: "/fi/oppaat/poikkeuksellinen-tulva-500-vuotta",
    lang: "fi",
    title: "Poikkeuksellinen tulva (kerran 500 vuodessa): mitä se on ja milloin sillä on merkitystä ostaessa",
    seoTitle: "Tulva kerran 500 vuodessa Espanjassa: koti ja asuntolaina",
    description:
      "Mitä tarkoittaa, kun rakennus on virallisella 500 vuoden tulvan karttatasolla, miten se eroaa 100 vuoden tasosta ja mitä se muuttaa pohjakerroksessa tai ylemmässä kerroksessa.",
    category: "Vesi ja tulvat",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tarkista, onko rakennus 500 vuoden tulva-alueella",
    directAnswer:
      "Poikkeuksellinen tulva (kerran 500 vuodessa) näyttää suurimman alueen, jolle harvinainen historiallinen suurtulva voi ulottua (todennäköisyys 0,2 % vuodessa). Toisin kuin 10 tai 100 vuoden alueilla, rakentaminen on yleensä sallittua vakiintuneella kaupunkimaalla, mutta poikkeuksellisessa tulvassa vettä voi olla kadulla yli puolitoista metriä.",
    heroImage: {
      webp: "/img/guias/inundacion-500-anos.webp",
      jpg: "/img/guias/inundacion-500-anos.jpg",
      alt: "Poikkileikkauspienoismalli espanjalaisesta kerrostalosta, jossa laaja 500 vuoden tulvavesi ympäröi sokkelia",
      caption: "Autohalli ja hissikuilu tulvavedessä; ylemmät kerrokset pysyvät kuivina."
    },
    diagramHtml: SVG_500_FI,
    sectionsHtml: `
      <h2>Miksi 500 vuoden ja 100 vuoden tulva kannattaa erottaa toisistaan</h2>
      <p>Moni näkee merkinnän ”tulva-alue” ja hylkää asunnon katsomatta, mistä toistuvuusajasta kartta kertoo. Jos kiinteistö osuu vain 500 vuoden vaaleanpunaiselle alueelle (eikä 10 tai 100 vuoden tulvan tai nopean virtauksen vyöhykkeelle), tulvavesi ulottuu korttelille vain äärimmäisissä historiallisissa sateissa.</p>
      <p>Tasaisissa kunnissa kuten <a href="/fi/tulvakartta/paiporta">Paiportassa</a>, <a href="/fi/tulvakartta/catarroja">Catarrojassa</a> tai <a href="/fi/tulvakartta/valencia">Valènciassa</a> 500 vuoden tulva-alue kattaa kokonaisia vanhoja kaupunginosia. Kannattaa myös katsoa <a href="/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento">ilmakuva vuodelta 1956</a>: siitä näet, kulkiko korttelin kohdalla luonnollinen vesiuoma vai oliko paikka avointa tasankoa.</p>

      <h2>Mitä tehdä, jos kohdetta koskee vain 500 vuoden taso</h2>
      <p>Jos ostat asunnon ylempää (toisesta kerroksesta ylöspäin), suurin riski koskee autotallissa olevaa autoa ja taloyhtiön sähkökeskusta, jos se on yhä kellarissa. Jos taas harkitset pohjakerroksen asuntoa tai omakotitaloa tulva-alueen tontilla, nosta pistorasiat ylemmäs, asenna vesitiivis ovi ja selvitä alueen todellinen tulvahistoria kadun asukkailta.</p>
    `,
    checklistTitle: "Mitä tarkistaa, jos näkyy vain 500 vuoden taso",
    checklistItems: [
      { title: "Sulje ensin pois 10 ja 100 vuoden tasot", detail: "Pelkkä 500 vuoden taso tarkoittaa paljon pienempää todennäköisyyttä kuin 10 tai 100 vuoden alueet." },
      { title: "Sisäänkäynnin korkeus jalkakäytävästä", detail: "Kolme tai neljä porrasaskelmaa sisäänkäynnillä ratkaisee paljon poikkeuksellisessa tulvassa." },
      { title: "Taloyhtiön tyhjennyspumput", detail: "Katso kokouspöytäkirjoista, onko autohallissa kaksi pumppua, jotka huolletaan vuosittain." },
      { title: "Vertaa alueen muihin asuntoihin", detail: "Avaa katukartta ja katso, oletko jo parin korttelin päässä kokonaan tulva-alueen ulkopuolella." },
      { title: "Kysy laajan kotivakuutuksen hintaa", detail: "Pyydä vakuutusyhtiöltä tarjous etukäteen ja kerro, että kyse on pohjakerroksesta tai autotallista, jotta varausmaksusopimuksen (arras) jälkeen ei tule yllätyksiä." }
    ],
    faqs: [
      { q: "Myöntävätkö pankit asuntolainaa 500 vuoden tulva-alueelle?", a: "Kyllä. Laillisella, vakiintuneella kaupunkimaalla se ei yleensä estä lainaa, vaikka arvioija voi mainita sen arviolausunnossa." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "500 vuoden tulvakartta Paiporta", kind: "flood" },
      { slug: "catarroja", label: "500 vuoden tulvakartta Catarroja", kind: "flood" },
      { slug: "valencia", label: "500 vuoden tulvakartta València", kind: "flood" },
      { slug: "zaragoza", label: "500 vuoden tulvakartta Zaragoza", kind: "flood" }
    ],
    relatedSlugs: ["/fi/oppaat/suuri-tulva-100-vuotta", "/fi/oppaat/onko-talo-tulva-alueella-espanja"]
  },
  {
    slug: "/fi/oppaat/suuri-tulva-100-vuotta",
    lang: "fi",
    title: "Suuri tulva (kerran 100 vuodessa): raja, jota pankit ja vakuuttajat katsovat",
    seoTitle: "Tulva kerran 100 vuodessa Espanjassa: laina ja vakuutus",
    description:
      "Miksi 100 vuoden toistuvuusaika on Espanjan kaavoituksen tärkein raja, mitä se tarkoittaa pankin arviolle ja kuinka korkealle vesi nousee pohjakerroksissa ja autotalleissa.",
    category: "Vesi ja tulvat",
    readTime: "5 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tarkista, onko talo 100 vuoden tulva-alueella",
    directAnswer:
      "Suuri tulva (kerran 100 vuodessa) on virallinen mittapuu Espanjassa ja koko Euroopassa: se tarkoittaa tulvaa, jonka todennäköisyys on 1 % joka vuosi (yli 26 % 30 vuoden asuntolainan aikana). Tätä tasoa tarkastelevat pankkien arvioijat, kuntien kaavoitus ja vakuutusyhtiöt.",
    heroImage: {
      webp: "/img/guias/inundacion-100-anos.webp",
      jpg: "/img/guias/inundacion-100-anos.jpg",
      alt: "Poikkileikkauspienoismalli kerrostalosta: 100 vuoden tulvavesi täyttää autotallin luiskan ja ympäröi pohjakerrosta",
      caption: "100 vuoden tulvassa vesi täyttää ensin autotallien luiskat ja kellarit."
    },
    diagramHtml: SVG_PROB_FI,
    sectionsHtml: `
      <h2>Miksi ”kerran 100 vuodessa” ei tarkoita sadan vuoden odotusta</h2>
      <p>Yleisin virhe on ajatella, että jos tulva sattui kymmenen vuotta sitten, edessä on yhdeksänkymmentä rauhallista vuotta. Tilastolla ei ole muistia: tavallisen kolmenkymmenen vuoden asuntolainan aikana 100 vuoden tulva-alueella todennäköisyys kokea suuri tulva on noin yksi neljästä.</p>
      <p>Käytännössä, kun tontti on tällä tasolla (liila väri Casa × Truthin kartalla), vesi yleensä täyttää maanalaisen autohallin ja nousee pohjakerroksessa puolesta metristä yli metriin. Voit tarkistaa kokonaisia kuntia, esimerkiksi <a href="/fi/tulvakartta/valencia">Valèncian</a>, <a href="/fi/tulvakartta/murcia">Murcian</a> tai <a href="/fi/tulvakartta/zaragoza">Zaragozan</a>.</p>

      <h2>Mitä se muuttaa arviossa, vakuutuksessa ja hintaneuvottelussa</h2>
      <p>Pankin puolesta asunnon käyvä arvioija kirjaa lausuntoon yleensä, jos tontti on 100 vuoden tulva-alueella. Se ei automaattisesti estä laillisen kaupunkiasunnon kauppaa, mutta on vahva peruste neuvotella hinnasta, jos ostat pohjakerroksen asunnon tai omakotitalon. Lue myös <a href="/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja">tarkistuslistamme ennen varausmaksusopimuksen (arras) allekirjoitusta</a>.</p>
    `,
    checklistTitle: "Näin suojaudut, jos asunto on 100 vuoden tulva-alueella",
    checklistItems: [
      { title: "Pyydä omistajayhteisön pöytäkirjat kolmelta viime vuodelta", detail: "Niistä näet ylimääräiset maksut (derrama) kellarin kosteusvaurioista, tulvan vaurioittaman hissin uusimisesta tai vesipumpuista." },
      { title: "Vakuuta rakennus todellisesta arvosta", detail: "Consorcio korvaa yksityisen vakuutuksen vakuutusmäärän mukaan: älä alivakuuta säästääksesi 40 euroa." },
      { title: "Valitse ylempi kerros, jos pidät alueesta", detail: "Kolmannessa kerroksessa asunnon vahingot jäävät pienemmiksi, vaikka auto ja hissi ovat yhä alhaalla." },
      { title: "Tarkista vuoden 1956 ilmakuva", detail: "Jos tontin kohdalla kulki kuiva jokiuoma, ole erityisen varovainen autotallien suhteen." }
    ],
    faqs: [
      { q: "Saako pohjakerroksen asuntoa remontoida 100 vuoden tulva-alueella?", a: "Tavalliset sisäremontit ovat yleensä sallittuja, mutta autotallin muuttamista asunnoksi voivat rajoittaa kaavamääräykset." }
    ],
    cityLinks: [
      { slug: "valencia", label: "100 vuoden tulva-alue Valènciassa", kind: "flood" },
      { slug: "paiporta", label: "100 vuoden tulva-alue Paiportassa", kind: "flood" },
      { slug: "murcia", label: "100 vuoden tulva-alue Murciassa", kind: "flood" },
      { slug: "zaragoza", label: "100 vuoden tulva-alue Zaragozassa", kind: "flood" }
    ],
    relatedSlugs: ["/fi/oppaat/yleinen-tulva-10-vuotta", "/fi/oppaat/nopea-virtaus-virtausvyohyke"]
  },
  {
    slug: "/fi/oppaat/yleinen-tulva-10-vuotta",
    lang: "fi",
    title: "Yleinen tulva (kerran 10 vuodessa): miksi autotalli on herkin kohta",
    seoTitle: "Tulva-alue kerran 10 vuodessa Espanjassa: riski ostajalle",
    description:
      "Mitä Espanjan suuren todennäköisyyden 10 vuoden tulvataso tarkoittaa: toistuvaa vettä matalilla kaduilla, kellareissa ja autoissa, ja miten se eroaa 100 vuoden tasosta.",
    category: "Vesi ja tulvat",
    readTime: "4 min lukuaika",
    updatedIso: "2026-12-09",
    updatedHuman: "Päivitetty joulukuussa 2026",
    searchPlaceholder: "Tarkista, onko katu yleisen tulvan alueella (10 vuotta)",
    directAnswer:
      "Yleinen tulva (kerran 10 vuodessa) osoittaa alueet, joilla vettä nousee kadulle ja autotallien rampeille suurella todennäköisyydellä (10 % joka vuosi). Jos tontti on tällä tasolla, tavallisen 30 vuoden asumisen aikana on lähes varmaa kokea ainakin yksi tulva lähiympäristössä.",
    heroImage: {
      webp: "/img/guias/inundacion-10-anos.webp",
      jpg: "/img/guias/inundacion-10-anos.jpg",
      alt: "Poikkileikkauspienoismalli rakennuksesta, jossa toistuva 10 vuoden tulva valuu kadulta autotallin luiskaan",
      caption: "Toistuva tulva tavoittaa ensimmäisenä matalat kadut, luiskat ja autohallit."
    },
    diagramHtml: SVG_10_FI,
    sectionsHtml: `
      <h2>Autojen, varastojen ja hissien hiljainen vihollinen</h2>
      <p>Vaikka 10 vuoden tulvan vesi on yleensä matalampaa kuin 100 tai 500 vuoden tulvissa (usein noin puoli metriä ajoradalla), sen toistuvuus tekee ongelmasta arkista: kellarissa vaurioituneita autoja, jatkuvaa kosteutta varastoissa ja hissikatkoja muutaman syksyn välein.</p>
      <p>Alueeseen liittyy usein myös tiukkoja rajoituksia uudisrakentamiselle, kellareille ja pohjakerroksen asuinkäyttöön. Lue <a href="/fi/oppaat/onko-talo-tulva-alueella-espanja">tulvavaaran kattava opas</a> ja katso tulva-alueen korttelit <a href="/fi/kartta">interaktiivisesta kartasta</a>.</p>

      <h2>Milloin kannattaa jättää väliin tai neuvotella tiukasti</h2>
      <p>Jos asuntoraportissa näkyy punaisella ”Yleinen tulva (kerran 10 vuodessa)”, älä osta pohjakerroksen asuntoa tai asunnoksi muutettua liiketilaa näkemättä jalkakäytävän todellista korkeustasoa ja teknistä selvitystä. Jos rakennus on vanha ja autotalli on alakerrassa, juttele ensin kahden naapurin kanssa: he tietävät parhaiten, kuinka monta kertaa kellarista on jouduttu pumppaamaan vettä.</p>
    `,
    checklistTitle: "Fyysiset merkit, jotka on tarkistettava 10 vuoden alueella",
    checklistItems: [
      { title: "Vesirajat tai tuore maali metrin korkeuteen autohallissa", detail: "Tuore maali vain kellarin seinien alaosassa kertoo usein äskettäisestä siivouksesta." },
      { title: "Tulvaluukku tai lankkuja rampin vieressä", detail: "Jos omistajayhteisö säilyttää metallisia tulvaesteitä sisäänkäynnillä, vettä on tullut sisään ennenkin." },
      { title: "Kysy saman kadun liikkeistä", detail: "Katutason kaupat muistavat tarkasti jokaisen rankkasateen viimeisen kymmenen vuoden ajalta." }
    ],
    faqs: [
      { q: "Onko tavallista, että kaupungin katu on 10 vuoden tasolla?", a: "Ei. Useimmissa kaupungeissa 10 vuoden tasolle osuvat vain aivan joenuoman tai matalien kuivien uomien (rambla) vieressä olevat reuna-alueet." }
    ],
    cityLinks: [
      { slug: "paiporta", label: "10 vuoden tulva Paiportassa", kind: "flood" },
      { slug: "alzira", label: "10 vuoden tulva Alzirassa", kind: "flood" },
      { slug: "orihuela", label: "10 vuoden tulva Orihuelassa", kind: "flood" },
      { slug: "murcia", label: "10 vuoden tulva Murciassa", kind: "flood" }
    ],
    relatedSlugs: ["/fi/oppaat/nopea-virtaus-virtausvyohyke", "/fi/oppaat/suuri-tulva-100-vuotta"]
  }
];
