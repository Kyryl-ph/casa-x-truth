import React from "react";
import { tx, type Lang } from "../i18n";

type L4 = { es: string; en: string; de: string; fi: string };
/** fix = un fallo que había y ya está arreglado. Sin marca = algo nuevo o mejorado. */
type Item = L4 & { fix?: boolean };
type Day = { date: string; items: Item[] };

/**
 * Registro público, lo más nuevo arriba. Una fecha y debajo todo lo que pasó ese día,
 * incluidos los fallos que hubo y se arreglaron. Solo cosas que un visitante puede ver o notar.
 */
const DAYS: Day[] = [
  {
    date: "2026-12-14",
    items: [
      {
        es: "Portada rediseñada con corte visual de una vivienda, tarjetas comparativas de sol, inundación y ruido, y un gato interactivo con 5 estados según los decibelios.",
        en: "Redesigned home page with a visual cutaway of a home, comparison cards for sun, flooding and noise, and an interactive cat with 5 states by decibel level.",
        de: "Neu gestaltete Startseite mit Gebäudeschnitt, Vergleichskarten für Sonne, Hochwasser und Lärm sowie einer interaktiven Katze mit 5 Zuständen je nach Lautstärke.",
        fi: "Uudistettu etusivu, jossa on talon leikkauskuva, vertailukortit auringolle, tulvalle ja melulle sekä interaktiivinen kissa viidellä melutasolla."
      },
      {
        es: "Nueva maqueta 3D de ventilación de radón bajo solera en la guía sobre cómo medir y reducir el radón en casa.",
        en: "New 3D cutaway model of sub-slab radon ventilation in the guide on how to measure and reduce radon at home.",
        de: "Neues 3D-Schnittmodell zur Radon-Unterbodenlüftung im Ratgeber zum Messen und Senken von Radon im Haus.",
        fi: "Uusi 3D-leikkausmalli radonin alapohjan tuuletuksesta oppaassa radonin mittaamisesta ja vähentämisestä kotona."
      },
      {
        es: "Acceso directo a MCP en la barra superior para conectar Casa × Truth a Claude o ChatGPT en dos clics.",
        en: "Direct MCP link in the top navigation bar to connect Casa × Truth to Claude or ChatGPT in two clicks.",
        de: "Direkter MCP-Link in der oberen Navigationsleiste, um Casa × Truth mit zwei Klicks mit Claude oder ChatGPT zu verbinden.",
        fi: "Suora MCP-linkki ylävalikossa, jolla yhdistät Casa × Truthin Claudeen tai ChatGPT:hen kahdella napsautuksella."
      }
    ]
  },
  {
    date: "2026-12-13",
    items: [
      {
        es: "Nuevo logotipo e iconos actualizados en toda la web y en las tarjetas de vista previa al compartir.",
        en: "New logo and updated icons across the site and on shared preview cards.",
        de: "Neues Logo und aktualisierte Symbole auf der gesamten Website sowie auf den Vorschaubildern beim Teilen.",
        fi: "Uusi logo ja päivitetyt kuvakkeet koko sivustolla sekä jakokorteissa."
      },
      {
        es: "Fotos reales de licencia libre (Wikimedia Commons) en 24 páginas de municipios y en las de datos abiertos, y nueva maqueta 3D de corte para explicar la entrada de agua en garajes.",
        en: "Real open-licence photos (Wikimedia Commons) on 24 municipality pages and on the open-data pages, plus a new 3D cutaway showing how floodwater enters garages.",
        de: "Echte Fotos unter freier Lizenz (Wikimedia Commons) auf 24 Gemeindeseiten und den Seiten für offene Daten sowie ein neues 3D-Schnittmodell zum Wassereintritt in Garagen.",
        fi: "Aitoja vapaan lisenssin valokuvia (Wikimedia Commons) 24 kuntasivulla ja avoimen datan sivuilla sekä uusi 3D-leikkausmalli veden tulosta autotalliin."
      },
      {
        es: "Ilustraciones nuevas en todas las guías (en español, inglés, alemán y finés), accesos directos a 12 municipios costeros en la versión finlandesa y textos más claros sin jerga técnica (con probabilidad acumulada de inundación a 30 años y aviso cuando un anuncio oculta el número del portal).",
        en: "New illustrations across all guides (in Spanish, English, German and Finnish), quick links to 12 coastal municipalities in the Finnish version and clearer plain-language copy (with 30-year cumulative flood odds and a tip when a listing hides the street number).",
        de: "Neue Illustrationen in allen Ratgebern (auf Spanisch, Englisch, Deutsch und Finnisch), Direktlinks zu 12 Küstengemeinden in der finnischen Version und klarere Texte ohne Fachjargon (mit kumulierter 30-Jahres-Hochwasserwahrscheinlichkeit und Hinweis bei fehlender Hausnummer).",
        fi: "Uudet kuvitukset kaikkiin oppaisiin (espanjaksi, englanniksi, saksaksi ja suomeksi), suorat linkit 12 rannikkokuntaan suomenkielisessä versiossa sekä selkeämpi kieli ilman ammattijargonia (mukana 30 vuoden kumulatiivinen tulvatodennäköisyys ja vinkki, kun ilmoitus piilottaa talon numeron)."
      },
      {
        es: "Más direcciones cercanas al buscar por ubicación (mayor radio y hasta 20 resultados), páginas de zona inundable adaptadas a cada municipio (costa frente a interior y clima real de AEMET) y ficha del edificio más ordenada.",
        en: "More nearby addresses when searching by location (wider radius and up to 20 results), flood-zone pages tailored to each municipality (coast vs inland and real AEMET climate data) and a cleaner building report layout.",
        de: "Mehr nahegelegene Adressen bei der Standortsuche (größerer Radius und bis zu 20 Ergebnisse), auf jede Gemeinde zugeschnittene Hochwasserseiten (Küste vs. Binnenland mit echten AEMET-Klimadaten) und ein übersichtlicherer Gebäudebericht.",
        fi: "Enemmän lähiosoitteita sijaintihaussa (laajempi säde ja jopa 20 tulosta), kuntaan mukautetut tulva-aluesivut (rannikko vs. sisämaa ja aidot AEMET-ilmastotiedot) sekä selkeämpi rakennusraportti."
      },
      {
        fix: true,
        es: "En municipios de islas (como Calvià), la lista de localidades cercanas mostraba municipios de la península. Corregido para sugerir solo municipios de la misma isla o provincia.",
        en: "On island municipalities (such as Calvià), the nearby municipalities list showed mainland towns. Fixed so it only suggests municipalities on the same island or province.",
        de: "Bei Inselgemeinden (wie Calvià) zeigte die Liste naher Orte Gemeinden vom Festland. Behoben, sodass nur noch Gemeinden derselben Insel oder Provinz erscheinen.",
        fi: "Saarikuntien (kuten Calviàn) lähikuntalistassa näkyi mantereen kuntia. Korjattu näyttämään vain saman saaren tai maakunnan kunnat."
      }
    ]
  },
  {
    date: "2026-12-12",
    items: [
      {
        es: "Botón único «Compartir» en cada ficha: abre el menú nativo en el móvil y copia el enlace en ordenador.",
        en: "Single “Share” button on every report: opens the native share sheet on mobile and copies the link on desktop.",
        de: "Eine einzige Schaltfläche „Teilen“ in jedem Bericht: öffnet auf dem Handy das Teilen-Menü und kopiert auf dem Computer den Link.",
        fi: "Yksi ”Jaa”-painike jokaisessa raportissa: avaa mobiilissa jakovalikon ja kopioi tietokoneella linkin."
      },
      {
        es: "Opción voluntaria para suscribirse a novedades de la web desde la portada o tras varias consultas.",
        en: "Optional sign-up to receive site updates from the home page or after several searches.",
        de: "Freiwillige Anmeldung für Neuigkeiten zur Website auf der Startseite oder nach mehreren Abfragen.",
        fi: "Vapaaehtoinen tilaus sivuston uutisille etusivulta tai useamman haun jälkeen."
      },
      {
        es: "Nueva ilustración editorial como imagen al compartir enlaces de la web en mensajería y redes.",
        en: "New editorial illustration as the preview image when sharing links to the site in messaging apps and social media.",
        de: "Neue redaktionelle Illustration als Vorschaubild beim Teilen von Links in Messengern und sozialen Netzwerken.",
        fi: "Uusi kuvitus esikatselukuvaksi, kun sivuston linkkejä jaetaan viestisovelluksissa ja sosiaalisessa mediassa."
      },
      {
        es: "Si no encuentras una dirección, pega las coordenadas: una ayuda con vídeo para ordenador, móvil y iPhone te enseña cómo sacarlas.",
        en: "If an address is not found, paste the coordinates: a video help for computer, phone and iPhone shows how to get them.",
        de: "Wird eine Adresse nicht gefunden, fügen Sie die Koordinaten ein: eine Videohilfe für Computer, Handy und iPhone zeigt, wie man sie findet.",
        fi: "Jos osoitetta ei löydy, liitä koordinaatit: video-ohje tietokoneelle, puhelimelle ja iPhonelle näyttää, miten ne löytää."
      },
      {
        es: "Botones «Cerrar mapa» y «Volver» para regresar a donde estabas, y «Obtener resumen» reúne el PDF y el envío por email en un solo menú.",
        en: "“Close map” and “Back” buttons to return to where you were, and “Get summary” puts the PDF and the email in one menu.",
        de: "Schaltflächen „Karte schließen“ und „Zurück“ führen dorthin zurück, wo Sie waren; „Zusammenfassung holen“ bündelt PDF und E-Mail in einem Menü.",
        fi: "”Sulje kartta” ja ”Takaisin” -painikkeet palauttavat edelliseen paikkaan, ja ”Hae yhteenveto” kokoaa PDF:n ja sähköpostin yhteen valikkoon."
      },
      {
        es: "Si la ficha no es la dirección que buscabas, un botón destacado abre el buscador con la recomendación de usar coordenadas.",
        en: "If the report is not the address you wanted, a highlighted button opens the search with a tip to use coordinates.",
        de: "Ist der Bericht nicht die gesuchte Adresse, öffnet eine hervorgehobene Schaltfläche die Suche mit dem Tipp, Koordinaten zu verwenden.",
        fi: "Jos raportti ei ole etsimäsi osoite, korostettu painike avaa haun ja vinkin käyttää koordinaatteja."
      },
      {
        es: "Ilustraciones nuevas en las guías de inundabilidad, ruido, sol de invierno, radón y arras.",
        en: "New illustrations in the guides on flooding, noise, winter sun, radon and deposit contracts.",
        de: "Neue Illustrationen in den Ratgebern zu Hochwasser, Lärm, Wintersonne, Radon und Anzahlung.",
        fi: "Uudet kuvitukset oppaissa tulvista, melusta, talviauringosta, radonista ja varausmaksusta."
      },
      {
        es: "La portada enseña ahora un top 10 de lo que comprobamos, y el gato se desespera de verdad cuando el ruido es inaguantable.",
        en: "The home page now shows a top 10 of what we check, and the cat really loses it when the noise is unbearable.",
        de: "Die Startseite zeigt jetzt eine Top 10 unserer Prüfpunkte, und die Katze rastet bei unerträglichem Lärm richtig aus.",
        fi: "Etusivu näyttää nyt top 10 tarkistuksistamme, ja kissa menettää todella malttinsa, kun melu on sietämätöntä."
      },
      {
        es: "Portada nueva: ejemplo real de un piso con horas de sol, inundación y ruido de noche, y un buscador con ejemplos escritos.",
        en: "New home page: a real flat example with sun hours, flooding and night noise, and a search box with typed examples.",
        de: "Neue Startseite: ein echtes Wohnungsbeispiel mit Sonnenstunden, Hochwasser und Nachtlärm sowie ein Suchfeld mit Beispielen.",
        fi: "Uusi etusivu: oikea asuntoesimerkki auringontunneilla, tulvalla ja yömelulla sekä hakukenttä esimerkkeineen."
      },
      {
        es: "Mapa de inundación y ruido: señala una dirección, pulsa en cualquier punto del mapa y abre la ficha de ese edificio.",
        en: "Flood and noise map: mark an address, click any spot on the map and open that building's report.",
        de: "Hochwasser- und Lärmkarte: Adresse markieren, beliebigen Punkt anklicken und den Bericht dieses Gebäudes öffnen.",
        fi: "Tulva- ja melukartta: merkitse osoite, napsauta mitä tahansa kohtaa kartalla ja avaa rakennuksen raportti."
      },
      {
        es: "Listado de ciudades con buscador y una tarjeta de mapa en la página de cada municipio.",
        en: "City list with a filter and a map card on every municipality page.",
        de: "Städteliste mit Filter und eine Kartenkachel auf jeder Gemeindeseite.",
        fi: "Kaupunkilista suodattimella ja karttakortti jokaisella kuntasivulla."
      },
      {
        es: "Página para apoyar el proyecto: por qué existe, quién lo hace y cómo ayudar.",
        en: "A page to support the project: why it exists, who builds it and how to help.",
        de: "Eine Seite zur Unterstützung des Projekts: warum es existiert, wer es baut und wie man helfen kann.",
        fi: "Sivu projektin tukemiseen: miksi se on olemassa, kuka sen tekee ja miten voit auttaa."
      },
      {
        fix: true,
        es: "En el mapa, el pin y el botón «Abrir la ficha de este punto» no se veían, así que no se podía pulsar sobre el mapa para analizar un edificio. Faltaba una hoja de estilos.",
        en: "On the map the pin and the “Open the report for this spot” button were invisible, so you could not click the map to analyse a building. A stylesheet was missing.",
        de: "Auf der Karte waren der Pin und die Schaltfläche „Objektbericht für diesen Punkt öffnen“ unsichtbar, ein Klick zur Analyse eines Gebäudes war nicht möglich. Es fehlte ein Stylesheet.",
        fi: "Kartalla neula ja painike ”Avaa tämän pisteen raportti” eivät näkyneet, joten rakennusta ei voinut analysoida kartalta. Tyylitiedosto puuttui."
      },
      {
        fix: true,
        es: "Las palabras que giran en la portada se cortaban en seco por arriba y por abajo.",
        en: "The rotating words on the home page were cut off sharply at the top and bottom.",
        de: "Die rotierenden Wörter auf der Startseite wurden oben und unten hart abgeschnitten.",
        fi: "Etusivun pyörivät sanat leikkautuivat jyrkästi ylä- ja alareunasta."
      },
      {
        fix: true,
        es: "Si elegías una dirección de la lista y pulsabas «Ver edificio», podía abrirse otro edificio.",
        en: "If you picked an address from the list and pressed “View building”, a different building could open.",
        de: "Wenn Sie eine Adresse aus der Liste wählten und „Gebäude ansehen“ drückten, konnte sich ein anderes Gebäude öffnen.",
        fi: "Jos valitsit osoitteen listasta ja painoit ”Näytä rakennus”, saattoi aueta eri rakennus."
      },
      {
        fix: true,
        es: "El dibujo de inundación de la portada enseñaba una profundidad de agua que no era un dato oficial. Se ha quitado y ahora avisa de que es un dibujo de ejemplo.",
        en: "The flood drawing on the home page showed a water depth that was not official data. It was removed and the drawing is now labelled as an example.",
        de: "Die Hochwasser-Grafik auf der Startseite zeigte eine Wassertiefe, die kein amtlicher Wert war. Sie wurde entfernt und die Grafik ist nun als Beispiel gekennzeichnet.",
        fi: "Etusivun tulvapiirros näytti vedensyvyyden, joka ei ollut virallista tietoa. Se poistettiin ja piirros on nyt merkitty esimerkiksi."
      }
    ]
  },
  {
    date: "2026-12-11",
    items: [
      {
        es: "Temperatura media de la estación de AEMET más cercana en cada ficha.",
        en: "Average temperature from the nearest AEMET weather station in every report.",
        de: "Durchschnittstemperatur der nächstgelegenen AEMET-Wetterstation in jedem Bericht.",
        fi: "Lähimmän AEMET-sääaseman keskilämpötila jokaisessa raportissa."
      },
      {
        es: "Formularios para contactar y reportar un fallo, y la ficha en PDF por correo.",
        en: "Forms to contact us and report a problem, and the report as a PDF by email.",
        de: "Formulare für Kontakt und Fehlermeldungen, dazu der Bericht als PDF per E-Mail.",
        fi: "Lomakkeet yhteydenottoon ja virheilmoituksiin sekä raportti PDF-tiedostona sähköpostiin."
      },
      {
        es: "Buscar con tu ubicación o pegando un enlace de Google Maps, en cualquier formato.",
        en: "Search with your location or by pasting a Google Maps link in any format.",
        de: "Suche mit Ihrem Standort oder per eingefügtem Google-Maps-Link in jedem Format.",
        fi: "Haku sijaintisi avulla tai liittämällä Google Maps -linkki missä tahansa muodossa."
      },
      {
        es: "Índice con todos los municipios y un widget por municipio para blogs y administradores de fincas.",
        en: "Index of every municipality and a per-municipality widget for blogs and property managers.",
        de: "Verzeichnis aller Gemeinden und ein Widget pro Gemeinde für Blogs und Hausverwaltungen.",
        fi: "Hakemisto kaikista kunnista ja kuntakohtainen widget blogeille ja isännöitsijöille."
      },
      {
        es: "Imagen propia al compartir cada ficha en redes y mensajería.",
        en: "Each report now has its own preview image when shared on social media and messaging apps.",
        de: "Jeder Bericht hat jetzt sein eigenes Vorschaubild beim Teilen in sozialen Netzwerken und Messengern.",
        fi: "Jokaisella raportilla on nyt oma esikatselukuva jaettaessa sosiaalisessa mediassa ja viestisovelluksissa."
      },
      {
        es: "Donativo voluntario con PayPal para sostener el proyecto, sin cuentas ni suscripciones.",
        en: "Optional PayPal donation to keep the project going, no accounts or subscriptions.",
        de: "Freiwillige PayPal-Spende für das Projekt, ohne Konto und ohne Abo.",
        fi: "Vapaaehtoinen PayPal-lahjoitus projektin tukemiseksi, ilman tiliä tai tilausta."
      },
      {
        es: "Aviso legal y política de privacidad, enlazados en todos los pies de página.",
        en: "Legal notice and privacy policy, linked in every footer.",
        de: "Impressum und Datenschutzerklärung, in jeder Fußzeile verlinkt.",
        fi: "Oikeudellinen huomautus ja tietosuojaseloste, linkitetty jokaisen sivun alatunnisteessa."
      },
      {
        es: "Revisión técnica de seguridad, redirecciones y páginas de error para que Google indexe mejor.",
        en: "Technical review of security, redirects and error pages so Google can index the site better.",
        de: "Technische Überprüfung von Sicherheit, Weiterleitungen und Fehlerseiten für eine bessere Indexierung.",
        fi: "Tekninen tarkistus turvallisuudesta, uudelleenohjauksista ja virhesivuista parempaa indeksointia varten."
      },
      {
        es: "Foto aérea de 1956 con pistas para compararla con el mapa actual, y avisos más claros sobre el ruido (+3 dB) y el radón.",
        en: "1956 aerial photo with hints to compare it with today's map, and clearer notes on noise (+3 dB) and radon.",
        de: "Luftbild von 1956 mit Hinweisen zum Vergleich mit der heutigen Karte und klarere Hinweise zu Lärm (+3 dB) und Radon.",
        fi: "Vuoden 1956 ilmakuva vihjeineen nykykarttaan vertaamiseksi sekä selkeämmät huomautukset melusta (+3 dB) ja radonista."
      },
      {
        fix: true,
        es: "Un pico de visitas agotó las lecturas gratuitas de la base de datos y la web falló durante un rato. Ahora las tablas oficiales viajan dentro de la propia web y, si la base de datos falla, hay un plan B.",
        en: "A traffic spike used up the free database reads and the site failed for a while. The official tables now ship inside the site itself, and there is a fallback if the database fails.",
        de: "Ein Besucheransturm verbrauchte die kostenlosen Datenbankabfragen und die Website fiel eine Zeit lang aus. Die amtlichen Tabellen liegen jetzt direkt in der Website, und bei einem Datenbankausfall gibt es eine Ersatzlösung.",
        fi: "Kävijäpiikki kulutti tietokannan ilmaiset lukukerrat ja sivusto ei toiminut hetkeen. Viralliset taulukot ovat nyt sivuston sisällä, ja tietokannan vikaantuessa on varajärjestelmä."
      },
      {
        fix: true,
        es: "La memoria de fichas guardadas se llenaba en pocos días. Ahora se comprime y se limpia cada noche.",
        en: "The store of saved reports was filling up within days. It is now compressed and cleaned every night.",
        de: "Der Speicher für gespeicherte Berichte füllte sich innerhalb weniger Tage. Er wird jetzt komprimiert und jede Nacht bereinigt.",
        fi: "Tallennettujen raporttien muisti täyttyi muutamassa päivässä. Se pakataan nyt ja puhdistetaan joka yö."
      },
      {
        fix: true,
        es: "El contador de visitas no contaba por usar un código equivocado. Ya cuenta.",
        en: "The visit counter was not counting because it used the wrong code. It counts now.",
        de: "Der Besucherzähler zählte nicht, weil ein falscher Code verwendet wurde. Er zählt jetzt.",
        fi: "Kävijälaskuri ei laskenut, koska siinä oli väärä koodi. Nyt se laskee."
      },
      {
        fix: true,
        es: "El botón de donar a veces lo bloqueaba el antivirus. Ahora lleva directo a paypal.com.",
        en: "The donate button was sometimes blocked by antivirus software. It now goes straight to paypal.com.",
        de: "Die Spenden-Schaltfläche wurde manchmal von Antivirensoftware blockiert. Sie führt jetzt direkt zu paypal.com.",
        fi: "Virustorjunta esti joskus lahjoituspainikkeen. Nyt se vie suoraan osoitteeseen paypal.com."
      },
      {
        fix: true,
        es: "Las imágenes para compartir salían sin texto porque no cargaban las fuentes. Ahora las llevan incrustadas.",
        en: "Share images came out without text because the fonts did not load. The fonts are now embedded.",
        de: "Die Vorschaubilder erschienen ohne Text, weil die Schriften nicht geladen wurden. Die Schriften sind jetzt eingebettet.",
        fi: "Jakokuvat tulivat ilman tekstiä, koska fontit eivät latautuneet. Fontit on nyt upotettu."
      },
      {
        fix: true,
        es: "La temperatura de AEMET no llegaba a las fichas que ya estaban guardadas.",
        en: "The AEMET temperature was missing from reports that were already saved.",
        de: "Die AEMET-Temperatur fehlte in bereits gespeicherten Berichten.",
        fi: "AEMET-lämpötila puuttui jo tallennetuista raporteista."
      },
      {
        fix: true,
        es: "Radón y sismicidad se explicaban con palabras de riesgo en lugar de como lo dice el Código Técnico (fuera de la lista, zona I, zona II). Corregido, y la norma sísmica cuenta desde 0,04 g.",
        en: "Radon and seismicity were described with risk wording instead of the Technical Building Code's own terms (not listed, zone I, zone II). Fixed, and the seismic code now counts from 0.04 g.",
        de: "Radon und Erdbebengefahr wurden mit Risikobegriffen statt in den Worten des Technischen Baukodex beschrieben (nicht gelistet, Zone I, Zone II). Korrigiert; die Erdbebennorm gilt ab 0,04 g.",
        fi: "Radonia ja seismisyyttä kuvattiin riskisanoin eikä rakennusmääräyskokoelman termein (ei listalla, vyöhyke I, vyöhyke II). Korjattu, ja seismistä normia sovelletaan 0,04 g:stä alkaen."
      },
      {
        fix: true,
        es: "El gráfico del sol tenía líneas fijas invertidas y le faltaba la etiqueta del eje vertical. Arreglado.",
        en: "The sun chart had its fixed lines inverted and was missing the vertical axis label. Fixed.",
        de: "Im Sonnendiagramm waren feste Linien vertauscht und die Beschriftung der senkrechten Achse fehlte. Behoben.",
        fi: "Aurinkokaaviossa kiinteät viivat olivat väärin päin ja pystyakselin selite puuttui. Korjattu."
      },
      {
        fix: true,
        es: "Al arrastrar el comparador de la foto de 1956 se seleccionaba el texto en azul. Arreglado.",
        en: "Dragging the 1956 photo comparer selected text in blue. Fixed.",
        de: "Beim Ziehen des Vergleichsreglers für das Foto von 1956 wurde Text blau markiert. Behoben.",
        fi: "Vuoden 1956 kuvavertailun vetäminen valitsi tekstiä sinisellä. Korjattu."
      }
    ]
  },
  {
    date: "2026-12-10",
    items: [
      {
        es: "Alta en el registro oficial MCP: los asistentes de IA pueden consultar Casa × Truth.",
        en: "Listed in the official MCP registry: AI assistants can query Casa × Truth.",
        de: "Eintrag im offiziellen MCP-Verzeichnis: KI-Assistenten können Casa × Truth abfragen.",
        fi: "Mukana virallisessa MCP-rekisterissä: tekoälyavustajat voivat käyttää Casa × Truthia."
      },
      {
        es: "Imagen propia para compartir cada municipio, en los cuatro idiomas.",
        en: "Own share image for every municipality, in all four languages.",
        de: "Eigenes Vorschaubild für jede Gemeinde, in allen vier Sprachen.",
        fi: "Oma jakokuva jokaiselle kunnalle kaikilla neljällä kielellä."
      },
      {
        es: "Web mucho más ligera: la portada pasó de 643 kB a 74 kB, así que carga antes en el móvil.",
        en: "A much lighter site: the home page dropped from 643 kB to 74 kB, so it loads faster on mobile.",
        de: "Deutlich schlankere Website: Die Startseite schrumpfte von 643 kB auf 74 kB und lädt auf dem Handy schneller.",
        fi: "Selvästi kevyempi sivusto: etusivu pieneni 643 kt:sta 74 kt:hen ja latautuu nopeammin mobiilissa."
      },
      {
        es: "Primeras guías prácticas y ranking de radón por provincia con descarga en CSV.",
        en: "First practical guides and a radon ranking by province with a CSV download.",
        de: "Erste praktische Ratgeber und ein Radon-Ranking nach Provinz mit CSV-Download.",
        fi: "Ensimmäiset käytännön oppaat ja radonin maakuntakohtainen ranking CSV-latauksella."
      },
      {
        fix: true,
        es: "Algunas direcciones que no figuran tal cual en el callejero oficial no se encontraban. Ahora se buscan también por otros caminos.",
        en: "Some addresses that are not listed exactly as typed in the official street register could not be found. They are now looked up in other ways too.",
        de: "Einige Adressen, die nicht genau so im amtlichen Straßenverzeichnis stehen, wurden nicht gefunden. Sie werden jetzt auch auf anderen Wegen gesucht.",
        fi: "Osa osoitteista, jotka eivät ole virallisessa katuluettelossa täsmälleen kirjoitetussa muodossa, ei löytynyt. Ne haetaan nyt myös muilla tavoin."
      },
      {
        fix: true,
        es: "Varios textos de las guías se corrigieron tras una revisión: zona tensionada, nota simple, pisos antiguos y orientación norte.",
        en: "Several guide texts were corrected after a review: rent-capped zones, land-registry extract, older flats and north-facing orientation.",
        de: "Mehrere Ratgebertexte wurden nach einer Überprüfung korrigiert: angespannter Wohnungsmarkt, Grundbuchauszug, Altbauwohnungen und Nordausrichtung.",
        fi: "Useita opastekstejä korjattiin tarkistuksen jälkeen: painealueet, kiinteistörekisteriote, vanhat asunnot ja pohjoissuunta."
      }
    ]
  },
  {
    date: "2026-12-09",
    items: [
      {
        es: "La web, las guías y las páginas de municipio, también en alemán y finés.",
        en: "The site, guides and municipality pages, now also in German and Finnish.",
        de: "Website, Ratgeber und Gemeindeseiten jetzt auch auf Deutsch und Finnisch.",
        fi: "Sivusto, oppaat ja kuntasivut nyt myös saksaksi ja suomeksi."
      },
      {
        es: "Ficha más fácil de leer: cada cifra dice si es dato oficial, cálculo o ejemplo.",
        en: "Easier report: every figure says whether it is official data, a calculation or an example.",
        de: "Leichter lesbarer Bericht: Jede Zahl zeigt, ob sie amtlich, berechnet oder ein Beispiel ist.",
        fi: "Helpommin luettava raportti: jokainen luku kertoo, onko se virallinen tieto, laskelma vai esimerkki."
      },
      {
        fix: true,
        es: "En alemán y finés, el aviso del dibujo del agua se salía del recuadro. Ahora se ajusta.",
        en: "In German and Finnish the note on the water drawing overflowed its box. It now fits.",
        de: "Auf Deutsch und Finnisch lief der Hinweis in der Wasser-Grafik aus dem Rahmen. Er passt jetzt.",
        fi: "Saksaksi ja suomeksi vesipiirroksen huomautus meni laatikon ulkopuolelle. Nyt se mahtuu."
      }
    ]
  },
  {
    date: "2026-12-08",
    items: [
      {
        es: "Maqueta 3D con los edificios vecinos del Catastro y primeras guías prácticas.",
        en: "3D model with the neighbouring buildings from the Cadastre and the first practical guides.",
        de: "3D-Modell mit den Nachbargebäuden aus dem Kataster und die ersten praktischen Ratgeber.",
        fi: "3D-malli kiinteistörekisterin naapurirakennuksineen ja ensimmäiset käytännön oppaat."
      }
    ]
  }
];

export const ChangelogPage: React.FC<{ lang: Lang }> = ({ lang }) => {
  const fmt = (iso: string) => {
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };
  const fixLabel = tx(lang, "Arreglado", "Fixed", "Behoben", "Korjattu");
  return (
    <main className="wrap" style={{ maxWidth: 760, padding: "48px 24px 72px" }}>
      <h1 style={{ fontFamily: "'Newsreader', Georgia, serif", fontWeight: 500, fontSize: "2.4rem", margin: "0 0 8px" }}>
        {tx(lang, "Diario de mejoras", "Changelog", "Änderungen", "Muutosloki")}
      </h1>
      <p style={{ color: "#475569", margin: "0 0 28px" }}>
        {tx(
          lang,
          "Lo que ha pasado en Casa × Truth, día a día: lo nuevo y también los fallos que hubo y ya están arreglados.",
          "What has happened at Casa × Truth, day by day: what is new and also the problems we had and have fixed.",
          "Was bei Casa × Truth passiert ist, Tag für Tag: Neues und auch die Fehler, die es gab und die behoben sind.",
          "Mitä Casa × Truthissa on tapahtunut päivä päivältä: uutta ja myös virheet, jotka on korjattu."
        )}
      </p>
      {DAYS.map((day) => (
        <section key={day.date} style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: 16, padding: "18px 0", borderTop: "1px solid #E2E8F0" }}>
          <time dateTime={day.date} style={{ color: "#1446A0", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{fmt(day.date)}</time>
          <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8 }}>
            {day.items.map((e, i) => (
              <li key={i}>
                {e.fix && (
                  <span
                    style={{
                      display: "inline-block",
                      marginRight: 8,
                      padding: "0 7px",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: "#92400E",
                      background: "#FEF3C7",
                      border: "1px solid #FCD34D"
                    }}
                  >
                    {fixLabel}
                  </span>
                )}
                {tx(lang, e.es, e.en, e.de, e.fi)}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
};
