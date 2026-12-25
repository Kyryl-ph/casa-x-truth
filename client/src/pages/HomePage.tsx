import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { SearchBox } from "../components/SearchBox";
import { NewsletterSection } from "../components/ContactForms";
import { HomeCutaway } from "../components/HomeCutaway";
import { CheckWheel, SupportersPlaque, useTypedExamples } from "../components/HomeDemos";
import { TEXT, routePath, tx, type Lang } from "../i18n";
import { MUNI_INDEX_PATHS, PSEO_SLUGS } from "../../../src/langs";
import "../styles-home.css";

interface HomePageProps {
  lang: Lang;
  onNavigate: (path: string) => void;
}

interface GuideCardDef {
  href: string;
  img: string;
  meta: string;
  title: string;
  desc: string;
}

interface GuideGroupDef {
  heading: string;
  cards: [GuideCardDef, GuideCardDef];
}

function guideGroups(lang: Lang): GuideGroupDef[] {
  if (lang === "en") {
    return [
      {
        heading: "Water & Ground",
        cards: [
          {
            href: "/en/guides/spain-flood-map-explained",
            img: "/img/guias/casa-inundable.webp",
            meta: "Flood risk · 5 min",
            title: "Spain flood risk maps explained for home buyers",
            desc: "What the 10-year, 100-year, 500-year, coastal surge and fast water flow layers mean."
          },
          {
            href: "/en/guides/seismic-risk-ground-spain-homes",
            img: "/img/guias/riesgo-sismico.webp",
            meta: "Subsoil & structure · 4 min",
            title: "Seismic ground risk in Spain: what 'g' values and 2002 code mean",
            desc: "How to read seismic acceleration values and why post-2002 construction matters."
          }
        ]
      },
      {
        heading: "Comfort & Surroundings",
        cards: [
          {
            href: "/en/guides/north-facing-flat-spain-sunlight",
            img: "/img/guias/piso-norte.webp",
            meta: "Sun & shade · 4 min",
            title: "North-facing flat in Spain: when it gets sun and what to check",
            desc: "How latitude, street width and neighbouring blocks decide real winter daylight."
          },
          {
            href: "/en/guides/air-quality-index-spain-homes",
            img: "/img/guias/calidad-aire.webp",
            meta: "Environment · 4 min",
            title: "Air quality index when buying a flat in Spain (0 to 100 scale)",
            desc: "Why 0 is purest air and 100 heavy pollution, plus traffic and cross-ventilation tips."
          }
        ]
      },
      {
        heading: "Health & Paperwork",
        cards: [
          {
            href: "/en/guides/radon-map-spain-homes",
            img: "/img/guias/radon-viviendas.webp",
            meta: "Radon gas · 5 min",
            title: "Radon gas map in Spain: which floors and regions need checks",
            desc: "What Zone I and Zone II mean across 4,049 municipalities under Spain's Building Code."
          },
          {
            href: "/en/guides/buying-property-spain-checklist",
            img: "/img/guias/antes-de-firmar-arras.webp",
            meta: "Buying guide · 6 min",
            title: "Buying property in Spain: technical checks before arras",
            desc: "Spanish Cadastre geometry, winter sun shadows, street noise and ground checks before signing."
          }
        ]
      }
    ];
  }

  if (lang === "de") {
    return [
      {
        heading: "Wasser & Boden",
        cards: [
          {
            href: "/de/ratgeber/hochwasserzone-haus-pruefen-spanien",
            img: "/img/guias/casa-inundable.webp",
            meta: "Wasser & Hochwasser · 5 Min.",
            title: "So prüfen Sie, ob ein Haus in Spanien im Überschwemmungsgebiet liegt",
            desc: "Die fünf amtlichen Kartenebenen verständlich erklärt für Garagen, Erdgeschosse und Wohnungen."
          },
          {
            href: "/de/ratgeber/luftbild-1956-amerikanischer-bildflug",
            img: "/img/guias/foto-aerea-1956.webp",
            meta: "Geländehistorie · 6 Min.",
            title: "Mit dem Luftbild von 1956 sehen, was unter Ihrem Gebäude war",
            desc: "Erkennen Sie frühere Trockenflussbetten, Gräben oder verfüllte Becken im Vergleich zu heute."
          }
        ]
      },
      {
        heading: "Komfort & Umfeld",
        cards: [
          {
            href: "/de/ratgeber/wohnungsausrichtung-sonne-winter",
            img: "/img/guias/orientacion-sol-invierno.webp",
            meta: "Sonne & Schatten · 4 Min.",
            title: "Beste Ausrichtung einer Wohnung und Nachbarschatten im Winter",
            desc: "Warum eine Südwohnung im Erdgeschoss im Winter im Schatten liegt, wenn das Haus gegenüber hoch ist."
          },
          {
            href: "/de/ratgeber/wie-laut-ist-die-strasse",
            img: "/img/guias/calle-ruidosa.webp",
            meta: "Lärm & Ruhe · 4 Min.",
            title: "So erkennen Sie vor dem Kauf, ob eine Straße wirklich laut ist",
            desc: "Wie Sie nächtliche Dezibelwerte (dB) gegenüber dem Richtwert der WHO (45 dB) einordnen."
          }
        ]
      },
      {
        heading: "Gesundheit & Kauf",
        cards: [
          {
            href: "/de/ratgeber/radon-karte-spanien-wohnungen",
            img: "/img/guias/radon-viviendas.webp",
            meta: "Radongas · 5 Min.",
            title: "Radon in spanischen Wohnungen: wann es je nach Geschoss zählt",
            desc: "Was die Stufen 0, 1 und 2 bedeuten und wann Lüften in Erdgeschossen besonders wichtig ist."
          },
          {
            href: "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung",
            img: "/img/guias/antes-de-firmar-arras.webp",
            meta: "Immobilienkauf · 5 Min.",
            title: "Was Sie vor der Anzahlung (arras) beim Kauf prüfen sollten",
            desc: "Die Checkliste vor der Unterschrift: Catastro, Hochwasser, Lärm, Schatten und Radon."
          }
        ]
      }
    ];
  }

  if (lang === "fi") {
    return [
      {
        heading: "Vesi ja maaperä",
        cards: [
          {
            href: "/fi/oppaat/onko-talo-tulva-alueella-espanja",
            img: "/img/guias/casa-inundable.webp",
            meta: "Vesi ja tulvat · 5 min",
            title: "Kuinka selvittää, onko talo tulva-alueella Espanjassa",
            desc: "Viisi virallista tulvatasoa ja 100 vuoden tulvavaara autotalleille ja pohjakerroksille."
          },
          {
            href: "/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento",
            img: "/img/guias/foto-aerea-1956.webp",
            meta: "Tontin historia · 6 min",
            title: "Vuoden 1956 ilmakuvan avulla näet, mitä rakennuksesi alla oli",
            desc: "Tunnista entiset kuivat uomat ja täytetyt vesialueet vertaamalla vuotta 1956 ja nykyhetkeä."
          }
        ]
      },
      {
        heading: "Mukavuus ja ympäristö",
        cards: [
          {
            href: "/fi/oppaat/asunnon-ilmansuunta-talviaurinko",
            img: "/img/guias/orientacion-sol-invierno.webp",
            meta: "Aurinko ja varjot · 4 min",
            title: "Asunnon paras ilmansuunta ja naapurien varjot talvella",
            desc: "Miksi vastapäinen kerrostalo voi viedä talviauringon kokonaan marraskuusta helmikuuhun."
          },
          {
            href: "/fi/oppaat/onko-katu-meluisa",
            img: "/img/guias/calle-ruidosa.webp",
            meta: "Melu ja lepo · 4 min",
            title: "Kuinka selvittää ennen ostoa, onko katu todella meluisa",
            desc: "Näin luet yön desibelit (dB) ja vertaat niitä WHO:n suosittelemaan leporajaan."
          }
        ]
      },
      {
        heading: "Terveys ja kauppa",
        cards: [
          {
            href: "/fi/oppaat/radon-kartta-espanja-asunnot",
            img: "/img/guias/radon-viviendas.webp",
            meta: "Radonkaasu · 5 min",
            title: "Radon espanjalaisissa asunnoissa: milloin sillä on merkitystä",
            desc: "Mitä tasot 0, 1 ja 2 tarkoittavat ja milloin pohjakerrokset kannattaa tarkistaa."
          },
          {
            href: "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja",
            img: "/img/guias/antes-de-firmar-arras.webp",
            meta: "Asuntokauppa · 5 min",
            title: "Mitä tarkistaa ennen varausmaksusopimuksen (arras) allekirjoittamista",
            desc: "Oleellinen tarkistuslista ennen ostoa: Catastro, melu, varjot, tulvariski ja radon."
          }
        ]
      }
    ];
  }

  return [
    {
      heading: "Agua y Terreno",
      cards: [
        {
          href: "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable",
          img: "/img/guias/casa-inundable.webp",
          meta: "Agua e inundación · 5 min",
          title: "Cómo saber si una casa está en zona inundable",
          desc: "Zonas de riesgo, recurrencia de 100 años y efectos en garajes."
        },
        {
          href: "/es/guias/foto-aerea-1956-vuelo-americano-terreno",
          img: "/img/guias/foto-aerea-1956.webp",
          meta: "Historia del terreno · 6 min",
          title: "Usa la foto aérea de 1956 para ver qué había bajo tu edificio",
          desc: "Descubre antiguas ramblas, cauces y acequias soterradas."
        }
      ]
    },
    {
      heading: "Confort y Entorno",
      cards: [
        {
          href: "/es/guias/mejor-orientacion-piso-sol-invierno",
          img: "/img/guias/orientacion-sol-invierno.webp",
          meta: "Sol y sombras · 4 min",
          title: "Mejor orientación de un piso y sombras vecinas en invierno",
          desc: "Cómo comprobar si el edificio de enfrente te dejará a la sombra."
        },
        {
          href: "/es/guias/como-saber-si-una-calle-es-ruidosa",
          img: "/img/guias/calle-ruidosa.webp",
          meta: "Ruido y descanso · 4 min",
          title: "Cómo saber si una calle es ruidosa antes de comprar",
          desc: "Decibelios nocturnos y límites de descanso de la OMS."
        }
      ]
    },
    {
      heading: "Salud y Trámites",
      cards: [
        {
          href: "/es/guias/mapa-gas-radon-espana-viviendas",
          img: "/img/guias/radon-viviendas.webp",
          meta: "Gas radón · 5 min",
          title: "Gas radón en viviendas: cuándo importa según la planta",
          desc: "Zonas afectadas en España y niveles en plantas bajas."
        },
        {
          href: "/es/guias/que-comprobar-antes-de-firmar-arras",
          img: "/img/guias/antes-de-firmar-arras.webp",
          meta: "Compraventa · 5 min",
          title: "Qué comprobar antes de firmar arras al comprar vivienda",
          desc: "La checklist esencial: Catastro, ruido, sombras y radón."
        }
      ]
    }
  ];
}

const FEATURED_CITIES: Array<{ slug: string; name: string }> = [
  { slug: "madrid", name: "Madrid" },
  { slug: "barcelona", name: "Barcelona" },
  { slug: "valencia", name: "València" },
  { slug: "paiporta", name: "Paiporta" },
  { slug: "malaga", name: "Málaga" },
  { slug: "sevilla", name: "Sevilla" },
  { slug: "zaragoza", name: "Zaragoza" },
  { slug: "bilbao", name: "Bilbao" },
  { slug: "palma", name: "Palma" },
  { slug: "alicante", name: "Alicante" },
  { slug: "murcia", name: "Murcia" },
  { slug: "granada", name: "Granada" },
  { slug: "valladolid", name: "Valladolid" }
];

const FI_CITIES: Array<{ slug: string; name: string }> = [
  { slug: "fuengirola", name: "Fuengirola" },
  { slug: "calvia", name: "Calvià" },
  { slug: "torrevieja", name: "Torrevieja" },
  { slug: "mijas", name: "Mijas" },
  { slug: "marbella", name: "Marbella" },
  { slug: "palma", name: "Palma" },
  { slug: "madrid", name: "Madrid" },
  { slug: "barcelona", name: "Barcelona" },
  { slug: "valencia", name: "València" },
  { slug: "malaga", name: "Málaga" },
  { slug: "alicante", name: "Alicante" },
  { slug: "sevilla", name: "Sevilla" },
  { slug: "granada", name: "Granada" }
];

export const HomePage: React.FC<HomePageProps> = ({ lang, onNavigate }) => {
  const t = TEXT[lang];
  const [searchFocused, setSearchFocused] = useState(false);
  const typed = useTypedExamples(lang, !searchFocused);

  useEffect(() => {
    const focusSearch = () => {
      if (window.location.hash !== "#buscar") return;
      const box = document.getElementById("buscar");
      const input = box?.querySelector("input");
      if (!box || !input) return;
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      (input as HTMLInputElement).focus({ preventScroll: true });
    };
    const timer = window.setTimeout(focusSearch, 60);
    window.addEventListener("hashchange", focusSearch);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", focusSearch);
    };
  }, []);

  const goProperty = (params: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => {
    if (params.lat !== undefined && params.lon !== undefined) {
      const sp = new URLSearchParams({ lat: String(params.lat), lon: String(params.lon) });
      onNavigate(`${routePath(lang, "property")}?${sp.toString()}`);
      return;
    }
    const sp = new URLSearchParams({ q: params.q });
    if (params.id) sp.set("id", params.id);
    if (params.type) sp.set("type", params.type);
    onNavigate(`${routePath(lang, "property")}?${sp.toString()}`);
  };

  const mapPath = routePath(lang, "map");
  const exampleReportUrl = `${routePath(lang, "property")}?q=${encodeURIComponent("Avenida Blasco Ibáñez 100, València")}`;
  const groups = guideGroups(lang);
  const cities = lang === "fi" ? FI_CITIES : FEATURED_CITIES;
  const cityPrefix = `/${lang}/${PSEO_SLUGS.property[lang]}`;

  return (
    <main className="home-v3">
      {/* HERO: light-blue subtle map backdrop, centered serif title, unified search card */}
      <section className="hv3-hero">
        <div className="hv3-hero-map" aria-hidden="true" />

        <div className="wrap hv3-hero-inner">
          <h1 className="hv3-title">
            {tx(
              lang,
              "Descubre los riesgos ocultos de cualquier vivienda antes de decidir",
              "Uncover the hidden risks of any home in Spain before you decide",
              "Entdecken Sie versteckte Risiken jeder Immobilie vor Ihrer Entscheidung",
              "Selvitä minkä tahansa asunnon piilevät riskit ennen päätöstä"
            )}
          </h1>
          <p className="hv3-subtitle">
            {tx(
              lang,
              "Analiza gratis y sin registro las horas reales de sol, el nivel de ruido y el riesgo de inundación de cualquier dirección en España.",
              "Check real sunlight hours, night noise and official flood risk for any address in Spain, free and with no sign-up.",
              "Prüfen Sie kostenlos und ohne Anmeldung echte Sonnenstunden, Lärmpegel und Hochwasserrisiko für jede Adresse in Spanien.",
              "Tarkista ilmaiseksi ilman rekisteröitymistä todelliset aurinkotunnit, melutaso ja tulvariski mille tahansa osoitteelle Espanjassa."
            )}
          </p>

          <div className="hv3-search-row">
            <div
              id="buscar"
              className={`hv3-search ${searchFocused ? "is-focused" : ""}`}
              onFocus={() => setSearchFocused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSearchFocused(false);
              }}
            >
              <svg className="hv3-lupa" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.6-3.6" />
              </svg>
              <SearchBox
                lang={lang}
                placeholder={searchFocused ? t.searchPlaceholder : typed}
                buttonLabel={tx(lang, "Buscar", "Search", "Suchen", "Hae")}
                showLinkHint={false}
                onOpenMap={() => onNavigate(mapPath)}
                onSelectAddress={goProperty}
              />
            </div>
            <CheckWheel lang={lang} />
          </div>

          <p className="hv3-trust-line">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              {tx(
                lang,
                "Datos oficiales del Catastro, MITECO y mapas de ruido ·",
                "Official Spanish Cadastre, MITECO and noise maps ·",
                "Amtliche Daten von Catastro, MITECO und Lärmkarten ·",
                "Viralliset Catastron, MITECO:n ja melukarttojen tiedot ·"
              )}
            </span>
            <a href={exampleReportUrl}>
              {tx(lang, "Ver un informe real", "View a real report", "Echten Bericht ansehen", "Katso oikea raportti")} →
            </a>
          </p>
        </div>
      </section>

      {/* CUTAWAY SCENE + SEPARATE "OTRAS COSAS QUE VERÁS" 2x3 BLOCK */}
      <HomeCutaway lang={lang} />

      {/* PRACTICAL GUIDES: 3 GROUPED COLUMNS */}
      <section className="hv4-guides">
        <div className="wrap">
          <h2 className="hv4-guides-title">
            {tx(
              lang,
              "Guías prácticas antes de comprar o alquilar",
              "Practical guides before buying or renting",
              "Praktische Ratgeber vor Kauf oder Miete",
              "Käytännön oppaita ennen ostoa tai vuokrausta"
            )}
          </h2>

          <div className="hv4-guide-cols">
            {groups.map((col) => (
              <div key={col.heading} className="hv4-guide-col">
                <h3 className="hv4-guide-col-title">{col.heading}</h3>
                <div className="hv4-guide-stack">
                  {col.cards.map((card) => (
                    <a key={card.href} href={card.href} className="hv4-guide-card">
                      <img
                        src={card.img}
                        alt={card.title}
                        width={1200}
                        height={675}
                        loading="lazy"
                        decoding="async"
                        className="hv4-guide-img"
                      />
                      <div className="hv4-guide-body">
                        <span className="hv4-guide-meta">{card.meta}</span>
                        <h4 className="hv4-guide-card-title">{card.title}</h4>
                        <p className="hv4-guide-desc">{card.desc}</p>
                        <span className="hv4-guide-read">
                          {tx(lang, "Leer guía", "Read guide", "Ratgeber lesen", "Lue opas")} →
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="hv4-guides-more">
            <a className="hv4-guides-all-btn" href={routePath(lang, "guides")}>
              {tx(lang, "Ver todas las guías", "View all guides", "Alle Ratgeber ansehen", "Näytä kaikki oppaat")} →
            </a>
          </div>
        </div>
      </section>

      {/* EXPLORE BY MUNICIPALITY PILL BAND */}
      <section className="hv4-munis">
        <div className="wrap hv4-munis-inner">
          <h2 className="hv4-munis-title">
            {tx(lang, "Explora por municipio", "Explore by municipality", "Nach Gemeinde erkunden", "Tutustu kunnittain")}
          </h2>
          <p className="hv4-munis-sub">
            {tx(
              lang,
              "Localidades con más consultas y análisis de riesgos:",
              "Cities and towns with the most searches and risk reports:",
              "Städte und Gemeinden mit den meisten Risikoanalysen:",
              "Kaupungit ja kunnat, joista haetaan eniten riskiraportteja:"
            )}
          </p>
          <div className="hv4-muni-pills">
            {cities.map((c) => (
              <a key={c.slug} className="hv4-muni-pill" href={`${cityPrefix}/${c.slug}`}>
                {c.name}
              </a>
            ))}
            <a className="hv4-muni-pill is-all" href={MUNI_INDEX_PATHS[lang]}>
              {tx(lang, "Ver los 152 municipios", "View all 152 municipalities", "Alle 152 Gemeinden ansehen", "Näytä kaikki 152 kuntaa")} →
            </a>
          </div>
        </div>
      </section>

      <section className="hv4-supporters-band">
        <div className="wrap">
          <SupportersPlaque lang={lang} />
        </div>
      </section>

      <NewsletterSection lang={lang} />
    </main>
  );
};
