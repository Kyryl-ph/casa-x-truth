import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { tx } from "../i18n";
import type { Lang } from "../i18n";

interface FloodNoiseMapProps {
  lat: number;
  lon: number;
  lang: Lang;
}

export const FloodNoiseMap: React.FC<FloodNoiseMapProps> = ({ lat, lon, lang }) => {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const orthoBoxRef = useRef<HTMLDivElement>(null);

  const [showFlood500, setShowFlood500] = useState(true);
  const [showFlood100, setShowFlood100] = useState(true);
  const [showFlood10, setShowFlood10] = useState(true);
  const [showNoise, setShowNoise] = useState(false);
  const [orthoSlider, setOrthoSlider] = useState(50);
  const visRef = useRef({ q500: true, q100: true, q10: true, noise: false });
  visRef.current = { q500: showFlood500, q100: showFlood100, q10: showFlood10, noise: showNoise };
  const applyVisibility = (map: maplibregl.Map) => {
    if (!map.isStyleLoaded()) return;
    const v = visRef.current;
    const set = (id: string, on: boolean) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    };
    set("miteco-q500-layer", v.q500);
    set("miteco-q100-layer", v.q100);
    set("miteco-q10-layer", v.q10);
    set("miteco-noise-layer", v.noise);
  };
  const [draggingSplit, setDraggingSplit] = useState(false);

  useEffect(() => {
    if (!mapEl.current) return;
    const map = new maplibregl.Map({
      container: mapEl.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: [lon, lat],
      zoom: 16,
      cooperativeGestures: true
    });
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("load", () => {
      map.addSource("miteco-q500", {
        type: "raster",
        tiles: [
          "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=agua:Zi_laminas_q500&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
        ],
        tileSize: 256
      });
      map.addLayer({ id: "miteco-q500-layer", type: "raster", source: "miteco-q500", paint: { "raster-opacity": 0.45 } });

      map.addSource("miteco-q100", {
        type: "raster",
        tiles: [
          "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=agua:Zi_laminas_q100,agua:ZI_Laminas_ZFP&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
        ],
        tileSize: 256
      });
      map.addLayer({ id: "miteco-q100-layer", type: "raster", source: "miteco-q100", paint: { "raster-opacity": 0.65 } });

      map.addSource("miteco-q10", {
        type: "raster",
        tiles: [
          "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=agua:Zi_laminas_q10&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
        ],
        tileSize: 256
      });
      map.addLayer({ id: "miteco-q10-layer", type: "raster", source: "miteco-q10", paint: { "raster-opacity": 0.65 } });

      map.addSource("miteco-noise", {
        type: "raster",
        tiles: [
          "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=evaluacionambiental:mer_aglomeracion_ln,evaluacionambiental:mer_carretera_ln,evaluacionambiental:mer_ferrocarril_ln,evaluacionambiental:mer_aeropuerto_ln&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
        ],
        tileSize: 256
      });
      map.addLayer({
        id: "miteco-noise-layer",
        type: "raster",
        source: "miteco-noise",
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0.85 }
      });

      markerRef.current = new maplibregl.Marker({ color: "#1446A0" }).setLngLat([lon, lat]).addTo(map);
      // Si el usuario pulsó un botón antes de que cargara el mapa, se aplica ahora.
      applyVisibility(map);
    });

    mapRef.current = map;
    return () => {
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setCenter([lon, lat]);
    }
    if (markerRef.current) {
      markerRef.current.setLngLat([lon, lat]);
    }
  }, [lat, lon]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    applyVisibility(map);
  }, [showFlood500, showFlood100, showFlood10, showNoise]);

  // Ruido e inundación no se mezclan: si se ven a la vez, las manchas de agua tapan el ruido.
  const toggleNoise = () => {
    const next = !showNoise;
    setShowNoise(next);
    setShowFlood10(!next);
    setShowFlood100(!next);
    setShowFlood500(!next);
    mapRef.current?.easeTo({ zoom: next ? 14.6 : 16, duration: 600 });
  };
  const toggleFlood = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    setter((v) => !v);
    if (showNoise) {
      setShowNoise(false);
      mapRef.current?.easeTo({ zoom: 16, duration: 600 });
    }
  };

  const updateSplitFromPointer = (clientX: number) => {
    if (!orthoBoxRef.current) return;
    const rect = orthoBoxRef.current.getBoundingClientRect();
    const pct = Math.max(5, Math.min(95, Math.round(((clientX - rect.left) / rect.width) * 100)));
    setOrthoSlider(pct);
  };

  const dLat = 0.0018;
  const dLon = 0.0024;
  const bbox = `${(lat - dLat).toFixed(5)},${(lon - dLon).toFixed(5)},${(lat + dLat).toFixed(5)},${(lon + dLon).toFixed(5)}`;
  const url1956 = `https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=AMS_1956-1957&STYLES=&CRS=EPSG:4326&BBOX=${bbox}&WIDTH=800&HEIGHT=500&FORMAT=image/jpeg`;
  const urlNow = `https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:4326&BBOX=${bbox}&WIDTH=800&HEIGHT=500&FORMAT=image/jpeg`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <button type="button" className={`chip ${showFlood10 ? "btn-primary" : ""}`} onClick={() => toggleFlood(setShowFlood10)}>
            {tx(lang, "Crecida frecuente (10 años)", "Frequent Flood (10-year)", "Häufiges Hochwasser (alle 10 Jahre)", "Yleinen tulva (kerran 10 vuodessa)")}
          </button>
          <button type="button" className={`chip ${showFlood100 ? "btn-primary" : ""}`} onClick={() => toggleFlood(setShowFlood100)}>
            {tx(lang, "Crecida importante (100 años) y paso rápido", "Major Flood (100-yr) & Fast Flow", "Großes Hochwasser (alle 100 Jahre) und schnelle Strömung", "Suuri tulva (kerran 100 vuodessa) ja nopea virtaus")}
          </button>
          <button type="button" className={`chip ${showFlood500 ? "btn-primary" : ""}`} onClick={() => toggleFlood(setShowFlood500)}>
            {tx(lang, "Crecida excepcional (500 años)", "Extreme Flood (500-year)", "Außergewöhnliches Hochwasser (alle 500 Jahre)", "Poikkeuksellinen tulva (kerran 500 vuodessa)")}
          </button>
          <button type="button" className={`chip ${showNoise ? "btn-primary" : ""}`} onClick={toggleNoise}>
            {tx(lang, "Ruido nocturno (ciudad, carreteras y tren)", "Night noise (city, roads and rail)", "Nachtlärm (Stadt, Straße und Bahn)", "Yömelu (kaupunki, tiet ja rautatie)")}
          </button>
        </div>
        <div ref={mapEl} className="map-frame map-frame-embed" />

        <div className="map-legend-bar" role="region" aria-label={tx(lang, "Significado de cada color en el mapa", "Map color legend", "Bedeutung der Farben auf der Karte", "Kartan värien selitys")}>
          <div className="map-legend-title">
            {tx(lang, "Qué significa cada color en el mapa oficial:", "What each color means on this official map:", "Was jede Farbe auf der amtlichen Karte bedeutet:", "Mitä kukin väri virallisella kartalla tarkoittaa:")}
          </div>
          <div className="map-legend-items">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#1446A0", borderColor: "#0B1220" }} />
              {tx(lang, "Marcador azul: tu vivienda", "Blue pin: selected property", "Blauer Marker: Ihre Immobilie", "Sininen merkki: asuntosi")}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#FF0000", borderColor: "#A80000" }} />
              {tx(lang, "Rojo intenso: inundación frecuente (cada 10 años)", "Deep red: 10-year frequent flood", "Kräftiges Rot: häufiges Hochwasser (alle 10 Jahre)", "Voimakas punainen: yleinen tulva (kerran 10 vuodessa)")}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#64748B", borderColor: "#334155" }} />
              {tx(lang, "Gris oscuro: paso rápido del agua (corriente peligrosa)", "Dark grey: fast water flow channel", "Dunkelgrau: Abflusszone mit schneller Strömung (starke Strömung)", "Tummanharmaa: nopean virtauksen vyöhyke (voimakas virta)")}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#E8BEFF", borderColor: "#BF94FE" }} />
              {tx(lang, "Lila: inundación importante (cada 100 años)", "Lilac: 100-year major flood", "Flieder: großes Hochwasser (alle 100 Jahre)", "Vaaleanvioletti: suuri tulva (kerran 100 vuodessa)")}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#FF73DF", borderColor: "#FA3FDB" }} />
              {tx(lang, "Rosa: inundación excepcional (cada 500 años)", "Pink: 500-year extreme flood", "Rosa: außergewöhnliches Hochwasser (alle 500 Jahre)", "Vaaleanpunainen: poikkeuksellinen tulva (kerran 500 vuodessa)")}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#FFFFFF", borderColor: "#CBD5E1" }} />
              {tx(lang, "Sin color: fuera de mapas oficiales de inundación", "Unshaded: outside official flood maps", "Ohne Farbe: außerhalb der amtlichen Hochwasserkarten", "Ei väriä: virallisten tulvakarttojen ulkopuolella")}
            </span>
          </div>
          {showNoise && (
            <div className="map-legend-items" style={{ marginTop: 8, paddingTop: 8, borderTop: "1px dashed #CBD5E1" }}>
              <span style={{ fontWeight: 700, fontSize: "0.875rem", color: "#0B1220", marginRight: 4 }}>
                {tx(lang, "Ruido nocturno oficial:", "Official night noise:", "Amtlicher Nachtlärm:", "Virallinen yömelu:")}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#64C800", borderColor: "#4D9A00" }} />
                {tx(lang, "Verde: 50 dB (tranquilo)", "Green: 50 dB (calm)", "Grün: 50 dB (ruhig)", "Vihreä: 50 dB (hiljainen)")}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#FFFF00", borderColor: "#94A3B8" }} />
                {tx(lang, "Amarillo: 55 dB (límite atención)", "Yellow: 55 dB (threshold)", "Gelb: 55 dB (Aufmerksamkeitsschwelle)", "Keltainen: 55 dB (huomioraja)")}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#FEF08A", borderColor: "#94A3B8" }} />
                {tx(lang, "Amarillo suave: 60 dB (tráfico continuo)", "Soft yellow: 60 dB (steady traffic)", "Hellgelb: 60 dB (Dauerverkehr)", "Vaaleankeltainen: 60 dB (tasainen liikenne)")}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#DC2626", borderColor: "#991B1B" }} />
                {tx(lang, "Rojo vivo: 65 dB (avenida con tráfico intenso)", "Bright red: 65 dB (heavy traffic)", "Leuchtendes Rot: 65 dB (Straße mit starkem Verkehr)", "Kirkkaanpunainen: 65 dB (vilkas liikenneväylä)")}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#7F1D1D", borderColor: "#450A0A" }} />
                {tx(lang, "Rojo oscuro: 70+ dB (tráfico muy alto)", "Dark red: 70+ dB (very loud)", "Dunkelrot: 70+ dB (sehr starker Verkehr)", "Tummanpunainen: 70+ dB (erittäin voimakas liikenne)")}
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: "#FFFFFF", borderColor: "#CBD5E1" }} />
                {tx(lang, "Sin color: por debajo de 50 a 55 dB, o calle que el Ministerio no ha medido (solo mide ciudades grandes, carreteras, tren y aeropuertos)", "Unshaded: below 50 to 55 dB, or a street the Ministry has not measured (it only maps large cities, roads, rail and airports)", "Ohne Farbe: unter 50 bis 55 dB oder eine Straße, die das Ministerium nicht erfasst hat (erfasst werden nur Großstädte, Straßen, Bahnstrecken und Flughäfen)", "Ei väriä: alle 50 tai 55 dB tai katu, jota ministeriö ei ole mitannut (se kartoittaa vain suuret kaupungit, tiet, rautatiet ja lentokentät)")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* El Vuelo Americano del IGN no cubre Canarias: sin esto, la mitad de la comparación sale en blanco. */}
      {lat < 30 ? null : <div>
        <h3 style={{ marginBottom: 6 }}>
          {tx(lang, "La parcela en 1956 y hoy", "The plot in 1956 and today", "Das Grundstück 1956 und heute", "Tontti vuonna 1956 ja nyt")}
        </h3>
        <p style={{ margin: "0 0 10px", fontSize: "1rem", color: "#475569" }}>
          {tx(
            lang,
            "Arrastra sobre la fotografía para ver cómo ha cambiado el barrio desde 1956. Si ves un cauce antiguo, huerta o rellenos, úsalo como pista de dónde mirar con más atención en el mapa de inundabilidad actual.",
            "Drag across the photo to see how the area has changed since 1956. If you spot an old channel, farmland or filled ground, use it as a clue of where to look closer on the current flood map.",
            "Ziehen Sie über das Foto, um zu sehen, wie sich das Viertel seit 1956 verändert hat. Wenn Sie ein altes Flussbett, Ackerland oder Auffüllungen sehen, nutzen Sie es als Hinweis darauf, wo Sie auf der aktuellen Hochwasserkarte genauer hinsehen sollten.",
            "Vedä kuvan päällä nähdäksesi, miten alue on muuttunut vuodesta 1956. Jos huomaat vanhan uoman, viljelysmaata tai täyttömaata, käytä sitä vihjeenä siitä, mitä kohtaa katsoa tarkemmin nykyisellä tulvakartalla."
          )}
        </p>
        <div
          ref={orthoBoxRef}
          className="ortho-compare"
          onPointerDown={(e) => {
            e.preventDefault();
            setDraggingSplit(true);
            updateSplitFromPointer(e.clientX);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (draggingSplit) updateSplitFromPointer(e.clientX);
          }}
          onPointerUp={() => setDraggingSplit(false)}
          onPointerCancel={() => setDraggingSplit(false)}
          onLostPointerCapture={() => setDraggingSplit(false)}
          onDragStart={(e) => e.preventDefault()}
          style={{ cursor: "ew-resize", touchAction: "pan-y" }}
        >
          <img
            src={urlNow}
            alt={tx(lang, "Foto aérea actual", "Current aerial photo", "Aktuelles Luftbild", "Nykyinen ilmakuva")}
            draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - orthoSlider}% 0 0)`, pointerEvents: "none" }}>
            <img
              src={url1956}
              alt={tx(lang, "Foto aérea de 1956", "1956 aerial photo", "Luftbild von 1956", "Ilmakuva vuodelta 1956")}
              draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${orthoSlider}%`, width: 2, background: "#FFFFFF", pointerEvents: "none" }} />
          <div
            style={{
              position: "absolute",
              top: "86%",
              left: `${orthoSlider}%`,
              transform: "translate(-50%, -50%)",
              width: 34,
              height: 34,
              borderRadius: "2px",
              background: "#1446A0",
              color: "#FFFFFF",
              border: "2px solid #FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "1rem"
            }}
          >
            ↔
          </div>
          <div className="ortho-parcel-ring" aria-hidden="true" />
          <span className="ortho-parcel-label">{tx(lang, "Tu parcela", "Your plot", "Ihr Grundstück", "Tonttisi")}</span>
          <span style={{ position: "absolute", top: 10, left: 10, background: "rgba(11,18,32,0.88)", color: "#fff", padding: "3px 9px", borderRadius: 2, fontSize: "1rem" }}>1956</span>
          <span style={{ position: "absolute", top: 10, right: 10, background: "rgba(11,18,32,0.88)", color: "#fff", padding: "3px 9px", borderRadius: 2, fontSize: "1rem" }}>{tx(lang, "Hoy", "Today", "Heute", "Nyt")}</span>
        </div>
        <input
          type="range"
          min={5}
          max={95}
          value={orthoSlider}
          onChange={(e) => setOrthoSlider(Number(e.target.value))}
          style={{ width: "100%", marginTop: 8, accentColor: "#1446A0" }}
          aria-label={tx(lang, "1956 vs Today", "1956 vs Today", "1956 im Vergleich zu heute", "1956 ja nyt")}
        />
        <div className="map-legend-bar" style={{ marginTop: 8 }}>
          <div className="map-legend-items">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "#475569", borderColor: "#0B1220" }} />
              {tx(lang, "Blanco y negro (1956): franjas oscuras o sin parcelas suelen marcar antiguas acequias o ramblas", "B&W (1956): dark irregular strips often trace old gullies or marshland", "Schwarzweiß (1956): dunkle Streifen oder unparzellierte Flächen zeichnen oft frühere Bewässerungskanäle oder Trockenflussbetten nach", "Mustavalkoinen (1956): tummat tai jakamattomat kaistat jäljittävät usein vanhoja kastelukanavia tai kuivia jokiuomia")}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: "linear-gradient(135deg, #CBD5E1 50%, #64748B 50%)", borderColor: "#475569" }} />
              {tx(lang, "Color real (Hoy): edificios, asfalto y calles actuales", "True color (Today): current buildings and paved streets", "Echtfarben (heute): aktuelle Gebäude, Asphalt und Straßen", "Todelliset värit (nyt): nykyiset rakennukset, asfaltti ja kadut")}
            </span>
          </div>
        </div>
      </div>}
    </div>
  );
};
