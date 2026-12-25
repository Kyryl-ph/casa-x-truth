import React, { useEffect, useState } from "react";
import { Activity, AlertTriangle, ArrowDown, Box, Camera, Home, Sun, Volume2, VolumeX, Wallet, Waves, Wind } from "lucide-react";
import { routePath, tx, type Lang } from "../i18n";

function noiseCopy(db: number, lang: Lang): { title: string; bullet2: string; pill: string; tone: "teal" | "blue" | "rose"; whoNote: string } {
  if (db <= 44) {
    return {
      title: tx(lang, `Calle silenciosa (${db} dB)`, `Quiet street (${db} dB)`, `Ruhige Straße (${db} dB)`, `Hiljainen katu (${db} dB)`),
      bullet2: tx(lang, "Dentro del límite nocturno de la OMS (45 dB).", "Within the WHO healthy night limit (45 dB).", "Innerhalb des WHO-Nachtrichtwerts (45 dB).", "WHO:n terveellisen yörajan (45 dB) sisällä."),
      pill: tx(lang, "Descanso tranquilo", "Quiet sleep", "Ruhiger Schlaf", "Rauhallinen uni"),
      tone: "teal",
      whoNote: tx(lang, "Límite nocturno OMS: 45 dB", "WHO night limit: 45 dB", "WHO-Nachtrichtwert: 45 dB", "WHO:n yöraja: 45 dB")
    };
  }
  if (db <= 54) {
    return {
      title: tx(lang, `Tráfico moderado (${db} dB)`, `Moderate traffic (${db} dB)`, `Mäßiger Verkehr (${db} dB)`, `Kohtalainen liikenne (${db} dB)`),
      bullet2: tx(lang, "Supera el límite nocturno de 45 dB de la OMS.", "Exceeds the WHO 45 dB night recommendation.", "Übersteigt die WHO-Empfehlung (45 dB nachts).", "Ylittää WHO:n 45 dB yösuosituksen."),
      pill: tx(lang, "Ruido moderado", "Moderate noise", "Mäßiger Lärm", "Kohtalainen melu"),
      tone: "blue",
      whoNote: tx(lang, "Límite nocturno OMS: 45 dB", "WHO night limit: 45 dB", "WHO-Nachtrichtwert: 45 dB", "WHO:n yöraja: 45 dB")
    };
  }
  if (db <= 69) {
    return {
      title: tx(lang, `Ruido de los coches (${db} dB)`, `Traffic noise (${db} dB)`, `Autolärm (${db} dB)`, `Liikennemelu (${db} dB)`),
      bullet2: tx(lang, "Toca cerrar la ventana para descansar.", "Window must stay shut to sleep.", "Fenster muss zum Schlafen zu bleiben.", "Ikkuna on suljettava nukkuessa."),
      pill: tx(lang, "Comprobar aislamiento", "Check glazing", "Verglasung prüfen", "Tarkista äänieristys"),
      tone: "rose",
      whoNote: tx(lang, "Límite nocturno OMS: 45 dB", "WHO night limit: 45 dB", "WHO-Nachtrichtwert: 45 dB", "WHO:n yöraja: 45 dB")
    };
  }
  return {
    title: tx(lang, `Tráfico muy intenso (${db} dB)`, `Heavy traffic noise (${db} dB)`, `Starker Verkehrslärm (${db} dB)`, `Voimakas liikennemelu (${db} dB)`),
    bullet2: tx(lang, "Nivel molesto incluso con ventana cerrada.", "Disruptive even with windows closed.", "Störend selbst bei geschlossenem Fenster.", "Häiritsevää myös ikkunat kiinni."),
    pill: tx(lang, "Ruido extremo", "Extreme noise", "Extremer Lärm", "Äärimmäinen melu"),
    tone: "rose",
    whoNote: tx(lang, "Límite nocturno OMS: 45 dB", "WHO night limit: 45 dB", "WHO-Nachtrichtwert: 45 dB", "WHO:n yöraja: 45 dB")
  };
}

const CAT_IMGS = [
  "/img/home/gato-1-dormido.webp",
  "/img/home/gato-2-despertando.webp",
  "/img/home/gato-3-molesto.webp",
  "/img/home/gato-4-alterado.webp",
  "/img/home/gato-5-extremo.webp"
];

function catForDb(db: number, lang: Lang): { src: string; stage: string; alt: string } {
  if (db <= 44) {
    return {
      src: CAT_IMGS[0],
      stage: "is-sleep",
      alt: tx(
        lang,
        "Gato negro durmiendo tranquilo con su gorro y antifaz",
        "Black cat sleeping peacefully with nightcap and sleep mask",
        "Schwarze Katze schläft ruhig mit Schlafmütze und Maske",
        "Musta kissa nukkuu rauhallisesti unimyssy päässä"
      )
    };
  }
  if (db <= 54) {
    return {
      src: CAT_IMGS[1],
      stage: "is-stir",
      alt: tx(
        lang,
        "Gato negro despertándose con un ojo abierto por el tráfico moderado",
        "Black cat waking up with one eye open from moderate traffic",
        "Schwarze Katze wacht mit einem offenen Auge durch mäßigen Verkehr auf",
        "Musta kissa heräilee toinen silmä auki kohtalaisen liikenteen vuoksi"
      )
    };
  }
  if (db <= 69) {
    return {
      src: CAT_IMGS[2],
      stage: "is-annoyed",
      alt: tx(
        lang,
        "Gato negro molesto levantando el antifaz por el ruido nocturno",
        "Grumpy black cat lifting its sleep mask at night noise",
        "Genervte schwarze Katze hebt die Schlafmaske wegen Nachtlärms",
        "Ärtynyt musta kissa nostaa silmälappua yömelun takia"
      )
    };
  }
  if (db <= 79) {
    return {
      src: CAT_IMGS[3],
      stage: "is-rage",
      alt: tx(
        lang,
        "Gato negro erizado y alterado por el ruido intenso de los coches",
        "Black cat bristling and agitated by intense traffic noise",
        "Schwarze Katze gesträubt und aufgeregt durch starken Verkehrslärm",
        "Musta kissa karvat pystyssä kovan liikennemelun vuoksi"
      )
    };
  }
  return {
    src: CAT_IMGS[4],
    stage: "is-extreme",
    alt: tx(
      lang,
      "Gato negro tapándose los oídos desesperado por el ruido extremo",
      "Black cat covering its ears in distress at extreme noise",
      "Schwarze Katze hält sich die Ohren wegen extremen Lärms zu",
      "Musta kissa peittää korvansa äärimmäisen melun takia"
    )
  };
}

const NoiseCat: React.FC<{ db: number; lang: Lang }> = ({ db, lang }) => {
  const { src, stage, alt } = catForDb(db, lang);
  return (
    <div className={`vc-cat-stage ${stage}`}>
      <img src={src} className="vc-cat" alt={alt} width={320} height={163} decoding="async" />
    </div>
  );
};

export const HomeCutaway: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [db, setDb] = useState(60);

  useEffect(() => {
    for (const src of CAT_IMGS) {
      const img = new window.Image();
      img.src = src;
    }
  }, []);
  const noise = noiseCopy(db, lang);
  const pct = ((db - 30) / 60) * 100;
  const exampleReportUrl = `${routePath(lang, "property")}?q=${encodeURIComponent("Avenida Blasco Ibáñez 100, València")}`;

  const focusSearch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const box = document.getElementById("buscar");
    const input = box?.querySelector("input");
    if (!box || !input) return;
    e.preventDefault();
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => (input as HTMLInputElement).focus({ preventScroll: true }), 220);
  };

  const months =
    lang === "en"
      ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : lang === "de"
      ? ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"]
      : lang === "fi"
      ? ["Tam", "Hel", "Maa", "Huh", "Tou", "Kes", "Hei", "Elo", "Syy", "Lok", "Mar", "Jou"]
      : ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

  const sunHeights = [6, 8, 36, 62, 86, 98, 98, 86, 62, 36, 8, 6];

  const moreItems = [
    {
      icon: AlertTriangle,
      title: tx(lang, "Gas radón", "Radon gas", "Radongas", "Radonkaasu"),
      sub: tx(lang, "Nivel oficial del terreno", "Official ground level", "Amtliche Bodenstufe", "Virallinen maaperätaso")
    },
    {
      icon: Activity,
      title: tx(lang, "Riesgo sísmico", "Seismic risk", "Erdbebenrisiko", "Maanjäristysriski"),
      sub: tx(lang, "Norma y aceleración", "Seismic code & g-value", "Erdbebennorm & g-Wert", "Normi ja kiihtyvyys")
    },
    {
      icon: Camera,
      title: tx(lang, "Foto aérea 1956", "1956 aerial photo", "Luftbild 1956", "Ilmakuva 1956"),
      sub: tx(lang, "Vuelo Americano", "Historical flight", "Historischer Bildflug", "Historiallinen lento")
    },
    {
      icon: Box,
      title: tx(lang, "Simulador 3D", "3D Simulator", "3D-Simulator", "3D-simulaattori"),
      sub: tx(lang, "Sombras por hora y mes", "Shadows by hour & month", "Schatten nach Uhrzeit", "Varjot tunneittain")
    },
    {
      icon: Sun,
      title: tx(lang, "Placas solares", "Solar panels", "Solarmodule", "Aurinkopaneelit"),
      sub: tx(lang, "Potencial en el tejado", "Rooftop output", "Dachpotenzial", "Katon tuotto")
    },
    {
      icon: Wind,
      title: tx(lang, "Calidad de aire", "Air quality", "Luftqualität", "Ilmanlaatu"),
      sub: "AQI, PM2.5"
    },
    {
      icon: Wallet,
      title: tx(lang, "Renta media", "Average income", "Durchschnittseinkommen", "Keskitulot"),
      sub: tx(lang, "Ingresos del barrio", "District income", "Einkommen im Viertel", "Alueen tulotaso")
    },
    {
      icon: Home,
      title: tx(lang, "Alquiler medio", "Average rent", "Durchschnittsmiete", "Keskivuokra"),
      sub: tx(lang, "Tope y zona tensionada", "Rent cap & stressed area", "Mietpreisbremse", "Vuokrakatto ja alue")
    }
  ];

  const adLabel = tx(lang, "EL ANUNCIO", "THE LISTING", "DIE ANZEIGE", "ILMOITUS");
  const truthLabel = tx(lang, "LA VERDAD", "THE REALITY", "DIE REALITÄT", "TOTUUS");

  return (
    <section className="hc-section">
      <div className="wrap">
        <div className="hc-wrap">
          <div className="vc-head">
            <h2 className="vc-title">
              {tx(
                lang,
                "Detrás de cada anuncio hay datos que nadie te enseña",
                "Behind every listing are facts nobody shows you",
                "Hinter jeder Anzeige stecken Daten, die Ihnen niemand zeigt",
                "Jokaisen ilmoituksen takana on tietoja, joita kukaan ei näytä"
              )}
            </h2>
          </div>

          <div className="vc-ad-bar">
            <div className="vc-ad-bar-left">
              <img
                className="vc-ad-thumb"
                src="/img/home/salon.webp"
                width={96}
                height={96}
                loading="lazy"
                alt={tx(lang, "Salón de un anuncio inmobiliario", "Living room from a property listing", "Wohnzimmer aus einer Anzeige", "Olohuone ilmoituksesta")}
              />
              <p className="vc-ad-text">
                <strong>{tx(lang, "Anuncio típico en portal", "Typical portal listing", "Typische Portalanzeige", "Tyypillinen portaali-ilmoitus")}</strong>{" "}
                <span>
                  {tx(
                    lang,
                    "· 1.350 €/mes · 3 hab. · 92 m² · 4ª planta",
                    "· €1,350/mo · 3 bed · 92 m² · 4th floor",
                    "· 1.350 €/Monat · 3 Zi. · 92 m² · 4. OG",
                    "· 1 350 €/kk · 3 mh · 92 m² · 4. krs"
                  )}
                </span>
              </p>
            </div>
            <span className="vc-example-tag">
              {tx(lang, "Ejemplo ilustrativo", "Illustrative example", "Beispielgrafik", "Havainnekuva")}
            </span>
          </div>

          <div className="vc-grid">
            {/* Card 1: Sun */}
            <article className="vc-card">
              <div className="vc-promise">
                <span className="vc-box-label is-green">{adLabel}</span>
                <strong className="vc-promise-quote">
                  {tx(lang, "«Piso soleado»", "«Sunny flat»", "«Sonnige Wohnung»", "«Aurinkoinen asunto»")}
                </strong>
              </div>

              <div className="vc-divider-arrow" aria-hidden="true">
                <ArrowDown size={15} strokeWidth={2.2} />
              </div>

              <div className="vc-truth tone-rose">
                <div className="vc-truth-label">
                  <Sun size={15} aria-hidden="true" />
                  <span>{truthLabel}</span>
                </div>
                <h3 className="vc-truth-title">
                  {tx(lang, "0 h de sol en invierno", "0 h winter sun", "0 Std. Wintersonne", "0 h talviaurinkoa")}
                </h3>
                <ul className="vc-bullets">
                  <li>
                    {tx(
                      lang,
                      "El bloque de enfrente tapa la ventana.",
                      "The block opposite blocks the window.",
                      "Das Gebäude gegenüber verdeckt das Fenster.",
                      "Vastapäinen kerrostalo peittää ikkunan."
                    )}
                  </li>
                  <li>
                    {tx(
                      lang,
                      "A la sombra todo el 21 de diciembre.",
                      "In full shade all day on 21 December.",
                      "Am 21. Dezember ganztägig im Schatten.",
                      "Koko päivän varjossa 21. joulukuuta."
                    )}
                  </li>
                </ul>

                <div className="vc-viz-box">
                  <div className="vc-viz-top">
                    <span>{tx(lang, "Horas de sol:", "Sun hours:", "Sonnenstunden:", "Aurinkotunnit:")}</span>
                    <strong className="vc-viz-crimson">{tx(lang, "0 h en invierno", "0 h in winter", "0 Std. im Winter", "0 h talvella")}</strong>
                  </div>
                  <div className="vc-sun-bars" role="img" aria-label={tx(lang, "Gráfica mensual de horas de sol con cero horas en invierno", "Monthly sunlight bar chart showing zero winter hours", "Monatliches Sonnendiagramm mit null Stunden im Winter", "Kuukausittainen aurinkopylväs, jossa talvella nolla tuntia")}>
                    {months.map((m, i) => {
                      const h = sunHeights[i];
                      const isWinter = h <= 10;
                      const isPeak = h >= 85;
                      return (
                        <div key={m} className="vc-sun-col">
                          <div className="vc-sun-track">
                            <span
                              className={`vc-sun-bar ${isWinter ? "is-winter" : isPeak ? "is-peak" : "is-mid"}`}
                              style={{ height: `${h}%` }}
                            />
                          </div>
                          <span className="vc-sun-m">{m}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="vc-truth-foot">
                  <span className="vc-verdict tone-rose">
                    <span className="vc-dot" aria-hidden="true" />
                    {tx(lang, "Sombra total", "Full shade", "Vollschatten", "Täysin varjossa")}
                  </span>
                </div>
              </div>
            </article>

            {/* Card 2: Noise + Interactive Slider + Reactive Cat */}
            <article className="vc-card">
              <div className="vc-promise">
                <span className="vc-box-label is-green">{adLabel}</span>
                <strong className="vc-promise-quote">
                  {tx(lang, "«Piso tranquilo»", "«Quiet flat»", "«Ruhige Wohnung»", "«Rauhallinen asunto»")}
                </strong>
              </div>

              <div className="vc-divider-arrow" aria-hidden="true">
                <ArrowDown size={15} strokeWidth={2.2} />
              </div>

              <div className={`vc-truth tone-${noise.tone}`}>
                <div className="vc-truth-label">
                  <Volume2 size={15} aria-hidden="true" />
                  <span>{truthLabel}</span>
                </div>
                <h3 className="vc-truth-title">{noise.title}</h3>
                <ul className="vc-bullets">
                  <li>
                    {tx(
                      lang,
                      "Tránsito constante de vehículos fuera.",
                      "Steady street traffic outside the facade.",
                      "Ständiger Straßenverkehr vor dem Haus.",
                      "Jatkuva ajoneuvoliikenne ulkopuolella."
                    )}
                  </li>
                  <li>{noise.bullet2}</li>
                </ul>

                <div className="vc-viz-box">
                  <div className="vc-viz-top">
                    <span className="vc-drag-hint">
                      <VolumeX size={13} aria-hidden="true" />
                      {tx(lang, "Arrastra para simular (sin audio)", "Drag to simulate (muted)", "Zum Testen ziehen (stumm)", "Simuloi liu'uttamalla (äänetön)")}
                    </span>
                    <strong className={db >= 55 ? "vc-viz-crimson" : ""}>{db} dB</strong>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={90}
                    step={1}
                    value={db}
                    onChange={(e) => setDb(Number(e.target.value))}
                    className="hc-noise-range"
                    style={{ ["--pct" as string]: `${pct}%` }}
                    aria-label={tx(lang, "Simular nivel de ruido nocturno en decibelios", "Simulate night noise level in decibels", "Nachtlärmpegel in Dezibel simulieren", "Simuloi yön melutasoa desibeleinä")}
                  />
                  <div className="vc-noise-ticks" aria-hidden="true">
                    <span>30 dB</span>
                    <span>50</span>
                    <span>70</span>
                    <span>90 dB</span>
                  </div>
                  <p className="vc-who-line">{noise.whoNote}</p>
                </div>

                <div className="vc-truth-foot vc-foot-with-cat">
                  <span className={`vc-verdict tone-${noise.tone}`}>
                    <span className="vc-dot" aria-hidden="true" />
                    {noise.pill}
                  </span>
                  <NoiseCat db={db} lang={lang} />
                </div>
              </div>
            </article>

            {/* Card 3: Flood (Short aligned bullets + SVG) */}
            <article className="vc-card">
              <div className="vc-promise">
                <span className="vc-box-label is-green">{adLabel}</span>
                <strong className="vc-promise-quote">
                  {tx(lang, "«Plaza incluida»", "«Garage included»", "«Stellplatz inklusive»", "«Autotalli sisältyy»")}
                </strong>
              </div>

              <div className="vc-divider-arrow" aria-hidden="true">
                <ArrowDown size={15} strokeWidth={2.2} />
              </div>

              <div className="vc-truth tone-rose">
                <div className="vc-truth-label">
                  <Waves size={15} aria-hidden="true" />
                  <span>{truthLabel}</span>
                </div>
                <h3 className="vc-truth-title">
                  {tx(lang, "Zona inundable cada 100 años", "100-year flood zone", "100-Jahres-Hochwasserzone", "100 vuoden tulva-alue")}
                </h3>
                <ul className="vc-bullets">
                  <li>
                    {tx(
                      lang,
                      "26% de riesgo en 30 años (1 de cada 4).",
                      "26% flood chance in 30 years (1 in 4).",
                      "26 % Risiko in 30 Jahren (1 von 4).",
                      "26 % riski 30 vuodessa (1 neljästä)."
                    )}
                  </li>
                  <li>
                    {tx(
                      lang,
                      "El agua llega a planta baja y garaje.",
                      "Water reaches ground floor and garage.",
                      "Wasser erreicht EG und Tiefgarage.",
                      "Vesi yltää pohjakerrokseen ja talliin."
                    )}
                  </li>
                </ul>

                <div className="vc-viz-box">
                  <div className="vc-viz-top">
                    <span>{tx(lang, "Cota de agua estimada", "Estimated water level", "Geschätzter Wasserstand", "Arvioitu vedenkorkeus")}</span>
                    <strong className="vc-viz-crimson">26% · 30a</strong>
                  </div>
                  <svg
                    className="vc-flood-svg"
                    viewBox="0 0 260 66"
                    role="img"
                    aria-label={tx(lang, "Esquema de cota de inundación alcanzando planta baja y garaje subterráneo", "Diagram showing floodwater reaching ground floor and underground garage", "Schema des Hochwasserstands in Erdgeschoss und Tiefgarage", "Kaavio tulvaveden noususta pohjakerrokseen ja autotalliin")}
                  >
                    <rect x="74" y="4" width="112" height="30" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" rx="1" />
                    <rect x="74" y="34" width="112" height="27" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.2" rx="1" />
                    <rect x="86" y="7.5" width="14" height="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" rx="1" />
                    <rect x="108" y="7.5" width="14" height="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" rx="1" />
                    <rect x="138" y="7.5" width="14" height="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" rx="1" />
                    <rect x="160" y="7.5" width="14" height="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" rx="1" />
                    <path d="M 4 30 Q 20 27 36 30 T 68 30 T 100 30 T 132 30 T 164 30 T 196 30 T 228 30 T 256 30 L 256 63 L 4 63 Z" fill="#93C5FD" fillOpacity="0.45" />
                    <path d="M 4 30 Q 20 27 36 30 T 68 30 T 100 30 T 132 30 T 164 30 T 196 30 T 228 30 T 256 30" fill="none" stroke="#2563EB" strokeWidth="1.6" />
                    <line x1="4" y1="34" x2="74" y2="34" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
                    <line x1="186" y1="34" x2="256" y2="34" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
                    <text x="130" y="24.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1E293B">
                      {tx(lang, "Planta baja", "Ground floor", "Erdgeschoss", "Pohjakerros")}
                    </text>
                    <text x="130" y="50" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F172A">
                      {tx(lang, "Garaje subterráneo", "Underground garage", "Tiefgarage", "Maanalainen talli")}
                    </text>
                    <text x="222" y="21" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1D4ED8">
                      {tx(lang, "Inundación", "Floodwater", "Hochwasser", "Tulva")}
                    </text>
                    <text x="222" y="47" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1E40AF">
                      T=100
                    </text>
                  </svg>
                </div>

                <div className="vc-truth-foot">
                  <span className="vc-verdict tone-rose">
                    <span className="vc-dot" aria-hidden="true" />
                    {tx(lang, "Riesgo alto", "High risk", "Hohes Risiko", "Korkea riski")}
                  </span>
                </div>
              </div>
            </article>
          </div>

          {/* Bottom Action Bar */}
          <div className="hc-cta-bar">
            <span className="hc-cta-text">
              {tx(
                lang,
                "¿Qué esconde el piso que estás mirando?",
                "What is the flat you are viewing hiding?",
                "Was verbirgt die Wohnung, die Sie sich ansehen?",
                "Mitä katsomasi asunto kätkee?"
              )}
            </span>
            <div className="hc-cta-actions">
              <a className="hc-cta-secondary" href={exampleReportUrl}>
                {tx(lang, "Ver informe real", "View real report", "Echten Bericht ansehen", "Näytä todellinen raportti")} →
              </a>
              <a href="#buscar" className="hc-cta-btn" onClick={focusSearch}>
                {tx(lang, "Comprobar mi calle", "Check my street", "Meine Straße prüfen", "Tarkista katuni")} ↑
              </a>
            </div>
          </div>

          {/* Separated 4x2 grid: "Otras cosas que verás" */}
          <div className="hc-more-box">
            <div className="hc-more-head">
              <span className="hc-more-title">
                {tx(
                  lang,
                  "Otras cosas que verás en cada informe",
                  "More details you get in every report",
                  "Weitere Daten in jedem Bericht",
                  "Muita tietoja, jotka näet jokaisessa raportissa"
                )}
              </span>
            </div>
            <div className="hc-more-grid">
              {moreItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="hc-more-item">
                    <span className="hc-more-ico" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <div className="hc-more-text">
                      <strong>{item.title}</strong>
                      <span>{item.sub}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
