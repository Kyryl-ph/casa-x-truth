// Contenido propio de cada municipio para las fichas: superficie inundable, cuenca, sol, radón, sismicidad y precios
// comparados con la provincia y los vecinos. Todo sale de tablas incluidas en el Worker (sin D1).
import INUNDACION from "./data/ref/inundacion.json";
import OTRAS from "./data/ref/inundacion-otras.json";
import SOLAR from "./data/ref/solar.json";
import { SISMICA_RANKED, SISMICA_REST } from "./data/sismica-ranking";
import { allMunis, findRadon, liveMunis, provinceBench, type MuniRow } from "./refdata";
import { muniVariants } from "./sources";
import { isLive } from "./schedule";
import { LOCALES, PSEO_SLUGS, tx, type Lang } from "./langs";

interface FloodArea {
  area_km2: number;
  t10_km2: number | null;
  t10_pct: number | null;
  t100_km2: number | null;
  t100_pct: number | null;
  t500_km2: number | null;
  t500_pct: number | null;
  demarcacion: string[];
}
interface SolarRow {
  kwh_kwp: number;
  enero_kwh: number;
  julio_kwh: number;
}
const FLOOD = (INUNDACION as unknown as { municipios: Record<string, FloodArea> }).municipios;
const SUN = (SOLAR as unknown as { municipios: Record<string, SolarRow | null> }).municipios;
/** Otras capas oficiales (MITECO) que tocan los municipios sin láminas T10/T100/T500: nunca decir que allí no hay zonas. */
const OTHER = OTRAS as Record<string, { zfp: number; arpsi: number; r10: number; r100: number; r500: number }>;
const PATRICOVA_GUIDE = { href: "", from: "2027-01-04" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (l: Lang, v: number, d = 0) => v.toLocaleString(LOCALES[l], { minimumFractionDigits: d, maximumFractionDigits: d });
const km2 = (l: Lang, v: number) => `${num(l, v, v < 1 ? 2 : v < 100 ? 1 : 0)} km²`;
const pct = (l: Lang, v: number) => `${num(l, v, 1)}${l === "en" ? "%" : " %"}`;
const plain = (s: string) => s.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Datos de inundación solo si el Ministerio tiene alguna lámina fluvial dentro del término. Sin láminas no se dice "0 %". */
export function floodArea(slug: string): FloodArea | null {
  const f = FLOOD[slug];
  return f && ((f.t500_km2 || 0) > 0 || (f.t100_km2 || 0) > 0) ? f : null;
}

export const solarYield = (slug: string): number | null => SUN[slug]?.kwh_kwp ?? null;

const dist = (a: MuniRow, b: MuniRow) => (a.lat - b.lat) ** 2 + ((a.lon - b.lon) * 0.77) ** 2;

function neighbours(m: MuniRow, ok: (o: MuniRow) => boolean, max: number): MuniRow[] {
  return liveMunis()
    .filter((o) => o.slug !== m.slug && o.ccaa === m.ccaa && dist(o, m) < 0.36 && ok(o))
    .sort((a, b) => dist(a, m) - dist(b, m))
    .slice(0, max);
}

/** Frase corta para la descripción y la pregunta frecuente. */
export function floodHeadline(m: MuniRow, l: Lang): string | null {
  const f = floodArea(m.slug);
  if (!f || f.t500_pct == null || f.t500_pct < 0.1) return null;
  const p = pct(l, f.t500_pct);
  return tx(
    l,
    `El ${p} del término de ${m.nombre} es zona inundable oficial de 500 años.`,
    `${p} of ${m.nombre}'s municipal area is in the official 500-year flood zone.`,
    `${p} der Gemeindefläche von ${m.nombre} liegen im amtlichen 500-jährlichen Hochwassergebiet.`,
    `${p} kunnan ${m.nombre} pinta-alasta on virallisella kerran 500 vuodessa -tulva-alueella.`
  );
}

export function floodLocalHtml(m: MuniRow, l: Lang, isCoastal: boolean, guideHref: string): string {
  const T = (es: string, en: string, de: string, fi: string) => tx(l, es, en, de, fi);
  const raw = FLOOD[m.slug];
  const f = floodArea(m.slug);
  const n = esc(m.nombre);
  const out: string[] = [];
  const basin = raw?.demarcacion?.length ? esc(raw.demarcacion.join(", ")) : "";

  if (f) {
    const t500 = f.t500_pct || 0;
    const t10 = f.t10_pct || 0;
    out.push(
      t500 >= 40
        ? T(
            `En una parte muy grande de ${n} hay que mirar el mapa del agua: la crecida de 500 años alcanza ${km2(l, f.t500_km2 || 0)} de los ${km2(l, f.area_km2)} del término, el ${pct(l, t500)}. Comprueba la dirección exacta antes de decidirte, sobre todo si es un bajo o incluye garaje.`,
            `In ${n} the flood map matters for a very large area: the 500-year flood reaches ${km2(l, f.t500_km2 || 0)} of ${km2(l, f.area_km2)}, or ${pct(l, t500)} of the municipality. Check the exact address before you decide, especially for a ground-floor flat or a garage.`,
            `In ${n} betrifft die Hochwasserkarte eine sehr große Fläche: Das 500-jährliche Hochwasser erreicht ${km2(l, f.t500_km2 || 0)} von ${km2(l, f.area_km2)}, also ${pct(l, t500)} der Gemeinde. Prüfen Sie die genaue Adresse vor der Entscheidung, vor allem bei Erdgeschoss oder Garage.`,
            `Kunnassa ${n} tulvakartta koskee hyvin suurta aluetta: kerran 500 vuodessa toistuva tulva peittää ${km2(l, f.t500_km2 || 0)} / ${km2(l, f.area_km2)} (${pct(l, t500)}). Tarkista tarkka osoite ennen päätöstä, etenkin jos kyse on pohjakerroksesta tai autotallista.`
          )
        : t500 >= 10
          ? T(
              `En ${n} depende mucho de la calle: la crecida de 500 años cubre ${km2(l, f.t500_km2 || 0)} de ${km2(l, f.area_km2)} (${pct(l, t500)}). La diferencia entre dos pisos puede estar en un par de calles.`,
              `In ${n} it depends on the street: the 500-year flood covers ${km2(l, f.t500_km2 || 0)} of ${km2(l, f.area_km2)} (${pct(l, t500)}). Two flats a couple of streets apart can be in different zones.`,
              `In ${n} kommt es stark auf die Straße an: Das 500-jährliche Hochwasser bedeckt ${km2(l, f.t500_km2 || 0)} von ${km2(l, f.area_km2)} (${pct(l, t500)}). Zwischen zwei Wohnungen können wenige Straßen den Unterschied machen.`,
              `Kunnassa ${n} paljon riippuu kadusta: kerran 500 vuodessa toistuva tulva peittää ${km2(l, f.t500_km2 || 0)} / ${km2(l, f.area_km2)} (${pct(l, t500)}). Muutama katu voi ratkaista.`
            )
          : T(
              `La mayor parte de ${n} queda fuera del mapa fluvial: la crecida de 500 años ocupa ${km2(l, f.t500_km2 || 0)} de ${km2(l, f.area_km2)} (${pct(l, t500)}). Lo que importa es si tu calle cae en esa parte, casi siempre pegada a un cauce.`,
              `Most of ${n} is outside the river flood map: the 500-year flood takes up ${km2(l, f.t500_km2 || 0)} of ${km2(l, f.area_km2)} (${pct(l, t500)}). What matters is whether your street falls in that part, usually close to a watercourse.`,
              `Der größte Teil von ${n} liegt außerhalb der Flusshochwasserkarte: Das 500-jährliche Hochwasser nimmt ${km2(l, f.t500_km2 || 0)} von ${km2(l, f.area_km2)} ein (${pct(l, t500)}). Entscheidend ist, ob Ihre Straße in diesem Teil liegt, meist nahe an einem Gewässer.`,
              `Suurin osa kunnasta ${n} jää jokitulvakartan ulkopuolelle: kerran 500 vuodessa toistuva tulva kattaa ${km2(l, f.t500_km2 || 0)} / ${km2(l, f.area_km2)} (${pct(l, t500)}). Ratkaisevaa on, osuuko katusi tähän osaan, yleensä lähellä uomaa.`
            )
    );
    if (t10 >= 3) {
      out.push(
        T(
          `Ojo a la crecida frecuente, la de 10 años: ya ocupa ${km2(l, f.t10_km2 || 0)}.`,
          `Watch the frequent 10-year flood: it already covers ${km2(l, f.t10_km2 || 0)}.`,
          `Achten Sie auf das häufige 10-jährliche Hochwasser: Es bedeckt bereits ${km2(l, f.t10_km2 || 0)}.`,
          `Huomaa usein toistuva 10 vuoden tulva: se kattaa jo ${km2(l, f.t10_km2 || 0)}.`
        )
      );
    } else if (t500 >= 10 && (f.t100_pct || 0) < t500 / 3) {
      out.push(
        T(
          `Casi todo ese peligro es del excepcional: con la crecida de 100 años la superficie baja a ${km2(l, f.t100_km2 || 0)}.`,
          `Most of that is the exceptional scenario: in the 100-year flood the area drops to ${km2(l, f.t100_km2 || 0)}.`,
          `Das meiste davon ist der Extremfall: Beim 100-jährlichen Hochwasser sinkt die Fläche auf ${km2(l, f.t100_km2 || 0)}.`,
          `Suurin osa tästä on poikkeustilannetta: 100 vuoden tulvassa alue pienenee: ${km2(l, f.t100_km2 || 0)}.`
        )
      );
    }
    if ((f.t100_km2 || 0) > (f.t500_km2 || 0)) {
      out.push(
        T(
          "En este municipio el mapa de 100 años sale mayor que el de 500 porque vienen de estudios distintos: fíate del más desfavorable.",
          "Here the 100-year map is larger than the 500-year one because they come from different studies: go by the less favourable one.",
          "Hier ist die 100-Jahres-Karte größer als die 500-Jahres-Karte, weil sie aus verschiedenen Studien stammen: Richten Sie sich nach der ungünstigeren.",
          "Täällä 100 vuoden kartta on suurempi kuin 500 vuoden, koska ne perustuvat eri selvityksiin: noudata epäedullisempaa."
        )
      );
    }
  } else {
    const o = OTHER[m.slug];
    const flow = !!o && (o.zfp > 0 || o.r10 + o.r100 + o.r500 > 0);
    out.push(
      T(
        `Para ${n} no podemos darte una superficie inundable: el Ministerio no publica aquí las manchas de 10, 100 y 500 años con las que medimos los demás municipios. Que falte la cifra no quiere decir que no haya riesgo.`,
        `We cannot give you a floodable area for ${n}: the Ministry does not publish here the 10, 100 and 500-year flood extents we use to measure other municipalities. A missing figure does not mean there is no risk.`,
        `Für ${n} können wir keine Überschwemmungsfläche angeben: Das Ministerium veröffentlicht hier nicht die 10-, 100- und 500-jährlichen Flächen, mit denen wir andere Gemeinden messen. Eine fehlende Zahl bedeutet nicht, dass kein Risiko besteht.`,
        `Kunnalle ${n} emme voi antaa tulva-alueen pinta-alaa: ministeriö ei julkaise täällä 10, 100 ja 500 vuoden tulva-alueita, joilla mittaamme muut kunnat. Puuttuva luku ei tarkoita, ettei riskiä ole.`
      )
    );
    if (flow) {
      out.push(
        T(
          "De hecho, sí señala en otras capas cauces con peligro dentro del municipio. Si hay un barranco o un torrente cerca, pregunta en el ayuntamiento antes de firmar.",
          "In fact, other official layers do mark hazardous watercourses inside the municipality. If there is a gully or stream nearby, ask the town hall before signing.",
          "Andere amtliche Ebenen weisen in der Gemeinde durchaus gefährliche Wasserläufe aus. Liegt ein Trockental oder Sturzbach in der Nähe, fragen Sie vor der Unterschrift bei der Gemeinde nach.",
          "Muut viralliset tasot osoittavat kunnassa vaarallisia uomia. Jos lähellä on kuiva uoma tai puro, kysy kunnasta ennen allekirjoitusta."
        )
      );
    } else if (o?.arpsi) {
      out.push(
        T(
          "De hecho, el Ministerio sí señala dentro del municipio algún tramo de río o de costa con riesgo importante (lo llama ARPSI). Pregunta en el ayuntamiento si tu calle está cerca.",
          "In fact, the Ministry does mark at least one stretch of river or coast in the municipality as having significant risk (it calls them ARPSI). Ask the town hall whether your street is close to it.",
          "Das Ministerium weist in der Gemeinde durchaus mindestens einen Fluss- oder Küstenabschnitt mit bedeutendem Risiko aus (ARPSI). Fragen Sie bei der Gemeinde, ob Ihre Straße in der Nähe liegt.",
          "Ministeriö osoittaa kunnassa ainakin yhden joki- tai rannikkojakson, jolla on merkittävä riski (ARPSI). Kysy kunnasta, onko katusi sen lähellä."
        )
      );
    }
  }

  const near = f ? neighbours(m, (o) => !!floodArea(o.slug)?.t500_pct, 3) : [];
  if (near.length) {
    const list = near
      .map((o) => `<a href="/${l}/${PSEO_SLUGS.flood[l]}/${o.slug}">${esc(o.nombre)}</a> (${pct(l, floodArea(o.slug)?.t500_pct || 0)})`)
      .join(", ");
    const prov = allMunis.filter((o) => o.provincia === m.provincia && floodArea(o.slug)?.t500_pct);
    const rank = prov.filter((o) => (floodArea(o.slug)?.t500_pct || 0) > (f?.t500_pct || 0)).length + 1;
    out.push(T(`Para comparar, municipios cercanos: ${list}.`, `Nearby, for comparison: ${list}.`, `Zum Vergleich, Gemeinden in der Nähe: ${list}.`, `Vertailuksi lähikunnat: ${list}.`));
    if (prov.length >= 4 && f?.t500_pct) {
      out.push(
        T(
          `Es el número ${rank} de los ${prov.length} municipios de ${esc(m.provincia)} que medimos, de más a menos superficie inundable.`,
          `It ranks number ${rank} of the ${prov.length} municipalities we measure in ${esc(m.provincia)}, from most to least floodable area.`,
          `Damit liegt die Gemeinde auf Platz ${rank} von ${prov.length} untersuchten Gemeinden in ${esc(m.provincia)}, nach Anteil der Überschwemmungsfläche.`,
          `Se on sijalla ${rank} niistä ${prov.length} kunnasta, jotka mittaamme alueella ${esc(m.provincia)} (suurimmasta tulva-alueen osuudesta pienimpään).`
        )
      );
    }
  }

  const row = (label: string, k: number | null | undefined, p: number | null | undefined, odds: string) =>
    `<tr><td><strong>${label}</strong></td><td>${k ? km2(l, k) : T("Sin zona cartografiada", "No mapped zone", "Keine kartierte Zone", "Ei kartoitettua aluetta")}</td><td>${k && p != null ? (p < 0.1 ? `&lt; ${pct(l, 0.1)}` : pct(l, p)) : "·"}</td><td>${odds}</td></tr>`;
  const table = f
    ? `<div class="table-wrap"><table class="guide-table" style="min-width:0;font-size:0.88rem;"><thead><tr>
        <th>${T("Crecida", "Flood", "Hochwasser", "Tulva")}</th>
        <th>${T(`Superficie en ${n}`, `Area in ${n}`, `Fläche in ${n}`, `Pinta-ala: ${n}`)}</th>
        <th>${T("Del término", "Of the municipality", "Anteil der Gemeinde", "Osuus kunnasta")}</th>
        <th>${T("Riesgo en 30 años", "Odds in 30 years", "Risiko in 30 Jahren", "Riski 30 vuodessa")}</th>
      </tr></thead><tbody>
      ${row(T("10 años", "10-year", "10 Jahre", "10 vuotta"), f.t10_km2, f.t10_pct, pct(l, 96).replace(/[.,]0/, ""))}
      ${row(T("100 años", "100-year", "100 Jahre", "100 vuotta"), f.t100_km2, f.t100_pct, pct(l, 26).replace(/[.,]0/, ""))}
      ${row(T("500 años", "500-year", "500 Jahre", "500 vuotta"), f.t500_km2, f.t500_pct, pct(l, 6).replace(/[.,]0/, ""))}
      </tbody></table></div>`
    : "";

  const rules: string[] = [];
  if (basin) rules.push(`<strong>${T("Demarcación hidrográfica", "River basin district", "Flussgebietseinheit", "Vesistöalue")}:</strong> ${basin}.`);
  const guide = l === "es" && isLive(PATRICOVA_GUIDE.from) ? ` <a href="${PATRICOVA_GUIDE.href}">Qué mapa manda</a>.` : "";
  if (m.ccaa === "Comunitat Valenciana") {
    rules.push(
      T(
        `Además del mapa estatal, aquí se aplica el PATRICOVA, el plan valenciano que limita qué se puede construir en zona inundable.${guide}`,
        `On top of the national map, the Valencian regional plan PATRICOVA applies here and limits what can be built in flood areas.`,
        `Neben der staatlichen Karte gilt hier der valencianische Plan PATRICOVA, der das Bauen in Überschwemmungsgebieten einschränkt.`,
        `Valtion kartan lisäksi täällä sovelletaan Valencian alueen PATRICOVA-suunnitelmaa, joka rajoittaa rakentamista tulva-alueilla.`
      )
    );
  } else if (m.ccaa.startsWith("Cataluña")) {
    rules.push(
      T(
        `En Cataluña, el INUNCAT es el plan de emergencias por inundaciones; para el mapa de tu calle consulta también a la Agència Catalana de l'Aigua.${guide}`,
        `In Catalonia, INUNCAT is the flood emergency plan; for street-level maps, also check the Catalan Water Agency (ACA).`,
        `In Katalonien ist INUNCAT der Notfallplan für Hochwasser; für die Karte Ihrer Straße hilft auch die katalanische Wasseragentur (ACA).`,
        `Kataloniassa INUNCAT on tulvien pelastussuunnitelma; katukohtaisen kartan löydät myös Katalonian vesivirastosta (ACA).`
      )
    );
  }
  if (isCoastal) {
    rules.push(
      T(
        "El temporal de costa se mira aparte en el mapa.",
        "Coastal storm surge is a separate layer on the map.",
        "Die Küstensturmflut ist eine eigene Ebene der Karte.",
        "Rannikon myrskytulva on kartalla oma tasonsa."
      )
    );
  }
  const source = f
    ? T(
        "Cálculo propio con las láminas fluviales del SNCZI (MITECO) y los límites municipales del IGN, diciembre de 2026. Es superficie de terreno, no número de viviendas.",
        "Our own calculation from SNCZI river flood layers (MITECO) and IGN municipal boundaries, December 2026. It measures land, not number of homes.",
        "Eigene Berechnung aus den Flusshochwasser-Ebenen des SNCZI (MITECO) und den Gemeindegrenzen des IGN, Dezember 2026. Gemessen wird Fläche, nicht die Zahl der Wohnungen.",
        "Oma laskelma SNCZI:n jokitulvatasoista (MITECO) ja IGN:n kuntarajoista, joulukuu 2026. Luku kuvaa maa-alaa, ei asuntojen määrää."
      )
    : T("Fuente: SNCZI (MITECO), diciembre de 2026.", "Source: SNCZI (MITECO), December 2026.", "Quelle: SNCZI (MITECO), Dezember 2026.", "Lähde: SNCZI (MITECO), joulukuu 2026.");

  return `<section class="flood-levels">
        <h2>${f
          ? T(`¿Qué parte de ${n} es inundable?`, `How much of ${n} can flood?`, `Wie viel von ${n} ist Überschwemmungsgebiet?`, `Kuinka suuri osa kunnasta ${n} on tulva-aluetta?`)
          : T(`Inundación en ${n}: lo que falta en el mapa`, `Flooding in ${n}: what the map is missing`, `Hochwasser in ${n}: was auf der Karte fehlt`, `Tulvat kunnassa ${n}: mitä kartasta puuttuu`)}</h2>
        <p style="margin-bottom:10px;max-width:78ch;">${out.join(" ")}</p>
        ${table}
        <p class="sub" style="margin-bottom:8px;max-width:78ch;">${rules.join(" ")}</p>
        <p class="sub" style="margin-bottom:12px;max-width:78ch;">${source} <a href="${guideHref}">${T("Qué significa cada nivel", "What each level means", "Was jede Stufe bedeutet", "Mitä kukin taso tarkoittaa")}</a>.</p>
      </section>`;
}

export function propertyLocalHtml(m: MuniRow, l: Lang, abG: number, radonZone: number): string {
  const T = (es: string, en: string, de: string, fi: string) => tx(l, es, en, de, fi);
  const n = esc(m.nombre);
  const prov = esc(m.provincia);
  const items: string[] = [];
  const sun = SUN[m.slug];
  if (sun) {
    const all = allMunis.map((o) => SUN[o.slug]?.kwh_kwp).filter((v): v is number => !!v);
    const less = Math.round((all.filter((v) => v < sun.kwh_kwp).length / all.length) * 100);
    items.push(
      `<strong>${T("Placas solares", "Solar panels", "Solaranlage", "Aurinkopaneelit")}:</strong> ` +
        T(
          `1 kWp sobre un tejado al sur produce unos ${num(l, sun.kwh_kwp)} kWh al año en ${n}: ${num(l, sun.enero_kwh)} en enero y ${num(l, sun.julio_kwh)} en julio. ${less >= 50 ? `Es más que en el ${less} % de los municipios que analizamos.` : `El ${100 - less} % de los municipios que analizamos produce lo mismo o más.`} No descuenta la sombra de los edificios vecinos (PVGIS 5.3, 30 grados, 14 % de pérdidas).`,
          `1 kWp on a south-facing roof yields about ${num(l, sun.kwh_kwp)} kWh a year in ${n}: ${num(l, sun.enero_kwh)} in January and ${num(l, sun.julio_kwh)} in July. ${less >= 50 ? `That beats ${less}% of the municipalities we cover.` : `${100 - less}% of the municipalities we cover yield the same or more.`} Shade from neighbouring buildings is not included (PVGIS 5.3, 30 degrees, 14% losses).`,
          `1 kWp auf einem Süddach liefert in ${n} rund ${num(l, sun.kwh_kwp)} kWh im Jahr: ${num(l, sun.enero_kwh)} im Januar und ${num(l, sun.julio_kwh)} im Juli. ${less >= 50 ? `Das ist mehr als in ${less} % der erfassten Gemeinden.` : `${100 - less} % der erfassten Gemeinden erreichen gleich viel oder mehr.`} Schatten von Nachbargebäuden ist nicht berücksichtigt (PVGIS 5.3, 30 Grad, 14 % Verluste).`,
          `1 kWp etelään suunnatulla katolla tuottaa noin ${num(l, sun.kwh_kwp)} kWh vuodessa (${n}): tammikuussa ${num(l, sun.enero_kwh)} ja heinäkuussa ${num(l, sun.julio_kwh)}. ${less >= 50 ? `Se on enemmän kuin ${less} %:ssa tarkastelemistamme kunnista.` : `${100 - less} % tarkastelemistamme kunnista tuottaa saman verran tai enemmän.`} Naapurirakennusten varjoja ei ole huomioitu (PVGIS 5.3, 30 astetta, häviöt 14 %).`
        )
    );
  }
  const f = floodArea(m.slug);
  if (f?.t500_pct) {
    items.push(
      `<strong>${T("Agua", "Water", "Wasser", "Vesi")}:</strong> ${esc(floodHeadline(m, l) || "")} <a href="/${l}/${PSEO_SLUGS.flood[l]}/${m.slug}">${T("Ver superficies", "See the figures", "Flächen ansehen", "Katso luvut")}</a>.`
    );
  }
  const priced = allMunis.filter((o) => o.provincia === m.provincia && o.precio_vivienda_m2 && (!o.publish_at || isLive(o.publish_at)));
  const nearPrice = neighbours(m, (o) => !!o.precio_vivienda_m2, 2);
  if (m.precio_vivienda_m2 && nearPrice.length) {
    const own = m.precio_vivienda_m2;
    const cmp = nearPrice
      .map((o) => {
        const d = Math.round((((o.precio_vivienda_m2 as number) - own) / own) * 100);
        const a = num(l, Math.abs(d)) + (l === "en" ? "%" : " %");
        const word = d === 0 ? T("casi igual", "about the same", "fast gleich", "lähes sama") : d > 0 ? T(`${a} más caro`, `${a} dearer`, `${a} teurer`, `${a} kalliimpi`) : T(`${a} más barato`, `${a} cheaper`, `${a} günstiger`, `${a} halvempi`);
        return `<a href="/${l}/${PSEO_SLUGS.property[l]}/${o.slug}">${esc(o.nombre)}</a> (${word})`;
      })
      .join(", ");
    const rank = priced.filter((o) => (o.precio_vivienda_m2 as number) > own).length + 1;
    items.push(
      `<strong>${T("Precio por metro", "Price per square metre", "Preis pro Quadratmeter", "Neliöhinta")}:</strong> ` +
        T(`comparado con ${n}, ${cmp}.`, `compared with ${n}: ${cmp}.`, `im Vergleich zu ${n}: ${cmp}.`, `verrattuna kuntaan ${n}: ${cmp}.`) +
        (priced.length >= 4
          ? " " +
            T(
              `Es el número ${rank} más caro de los ${priced.length} municipios de ${prov} que seguimos.`,
              `It is number ${rank} by price among the ${priced.length} municipalities we track in ${prov}.`,
              `Nach Preis liegt die Gemeinde auf Platz ${rank} von ${priced.length} erfassten Gemeinden in ${prov}.`,
              `Hinnan mukaan se on sijalla ${rank} / ${priced.length} seuraamastamme kunnasta alueella ${prov}.`
            )
          : "")
    );
  }
  const age = [...SISMICA_RANKED, ...SISMICA_REST].find((p) => p.code === String(m.ine_code).slice(0, 2));
  if (age && abG >= 0.04 && isLive("2026-12-22")) {
    items.push(
      `<strong>${T("Edad de las casas", "Age of homes", "Alter der Häuser", "Talojen ikä")}:</strong> ` +
        T(
          `el ${pct(l, age.pct1980)} de las viviendas de la provincia de ${prov} con año conocido son de 1980 o antes, muy anteriores a la norma sísmica actual, de 2002 (INE, Censo 2021). Mira el año en el Catastro.`,
          `${pct(l, age.pct1980)} of homes in the province of ${prov} with a known build year date from 1980 or earlier, long before the current 2002 seismic code (INE, 2021 Census). Check the year in the Cadastre.`,
          `${pct(l, age.pct1980)} der Wohnungen in der Provinz ${prov} mit bekanntem Baujahr stammen von 1980 oder früher, lange vor der heutigen Erdbebennorm von 2002 (INE, Zensus 2021). Prüfen Sie das Baujahr im Kataster.`,
          `${pct(l, age.pct1980)} maakunnan ${prov} asunnoista, joiden rakennusvuosi tunnetaan, on vuodelta 1980 tai vanhempia, kauan ennen nykyistä vuoden 2002 maanjäristysnormia (INE, väestölaskenta 2021). Tarkista vuosi kiinteistörekisteristä.`
        )
    );
  }
  const rRow = findRadon(muniVariants(m.nombre), m.ine_code.slice(0, 2));
  const bench = provinceBench(rRow ? rRow.prov_norm : plain(m.provincia));
  if (bench.radonTotal > 0) {
    const list = num(l, bench.radonTotal);
    const z2 = num(l, bench.radonZone2);
    items.push(
      `<strong>Radón:</strong> `.replace("Radón", T("Radón", "Radon", "Radon", "Radon")) +
        T(
          `${list} municipios de la provincia están en la lista oficial y ${z2} en la zona más exigente. ${radonZone === 0 ? `${n} no aparece.` : `${n} está en la zona ${radonZone === 2 ? "II" : "I"}.`}`,
          `${list} municipalities in the province are on the official list, ${z2} of them in the stricter zone. ${radonZone === 0 ? `${n} is not listed.` : `${n} is in Zone ${radonZone === 2 ? "II" : "I"}.`}`,
          `${list} Gemeinden der Provinz stehen auf der amtlichen Liste, ${z2} davon in der strengeren Zone. ${radonZone === 0 ? `${n} ist nicht aufgeführt.` : `${n} liegt in Zone ${radonZone === 2 ? "II" : "I"}.`}`,
          `Maakunnan kunnista ${list} on virallisessa luettelossa, niistä ${z2} tiukemmalla vyöhykkeellä. ${radonZone === 0 ? `${n} ei ole luettelossa.` : `${n} kuuluu vyöhykkeeseen ${radonZone === 2 ? "II" : "I"}.`}`
        )
    );
  }
  if (!items.length) return "";
  return `<section class="flood-levels">
        <h2>${T(`${n}, comparado con sus vecinos`, `How ${n} compares with its neighbours`, `${n} im Vergleich zu den Nachbarn`, `${n} verrattuna naapureihin`)}</h2>
        <ul style="max-width:78ch;padding-left:20px;margin:8px 0 20px;">${items.map((i) => `<li style="margin-bottom:8px;">${i}</li>`).join("")}</ul>
      </section>`;
}
