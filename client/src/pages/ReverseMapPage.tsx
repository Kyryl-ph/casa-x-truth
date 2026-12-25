import React, { useEffect, useRef, useState } from "react";
import type maplibregl from "maplibre-gl";
import { tx, routePath } from "../i18n";
import type { Lang } from "../i18n";
import { SearchBox } from "../components/SearchBox";
import { BackButton } from "../components/BackButton";

interface ReverseMapPageProps {
  lang: Lang;
  searchParams: URLSearchParams;
  onNavigate: (path: string) => void;
}

function parseSpainCoordParam(v: string | null): number | null {
  if (!v || !v.trim()) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export const ReverseMapPage: React.FC<ReverseMapPageProps> = ({ lang, searchParams, onNavigate }) => {
  const rawLat = parseSpainCoordParam(searchParams.get("lat"));
  const rawLon = parseSpainCoordParam(searchParams.get("lon"));
  const validCenter =
    rawLat !== null && rawLon !== null && rawLat > 27 && rawLat < 44.5 && rawLon > -18.5 && rawLon < 4.7 && !(rawLat === 0 && rawLon === 0);
  const latInit = validCenter ? rawLat! : 40.2;
  const lonInit = validCenter ? rawLon! : -3.7;
  const rawZoom = Number(searchParams.get("z") || "");
  const zoomInit = Number.isFinite(rawZoom) && rawZoom >= 4 && rawZoom <= 19 ? rawZoom : validCenter ? 13.5 : 5.3;
  const initNoise = searchParams.get("layer") === "noise";

  const mapContainer = useRef<HTMLDivElement>(null);
  const maplibreglModRef = useRef<typeof maplibregl | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const centerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const userMovedRef = useRef(false);
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;
  const [layerT100, setLayerT100] = useState(!initNoise);
  const [layerT10, setLayerT10] = useState(!initNoise);
  const [layerT500, setLayerT500] = useState(!initNoise);
  const [layerNoise, setLayerNoise] = useState(initNoise);
  const [geoBusy, setGeoBusy] = useState(false);
  const [markBusy, setMarkBusy] = useState(false);
  const [marked, setMarked] = useState(false);
  const markReqRef = useRef(0);
  const [geoErr, setGeoErr] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(
    () => typeof window === "undefined" || !window.matchMedia || window.matchMedia("(min-width: 721px)").matches
  );
  const langRef = useRef(lang);
  langRef.current = lang;
  const layerStateRef = useRef({ t10: !initNoise, t100: !initNoise, t500: !initNoise, noise: initNoise });
  layerStateRef.current = { t10: layerT10, t100: layerT100, t500: layerT500, noise: layerNoise };

  useEffect(() => {
    if (popupRef.current) {
      popupRef.current.remove();
      popupRef.current = null;
    }
  }, [lang]);

  const openPointPopup = (map: maplibregl.Map, lngLat: { lng: number; lat: number }) => {
    const ml = maplibreglModRef.current;
    if (!ml) return;
    const l = langRef.current;
    const target = routePath(l, "property");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-accent btn-sm";
    btn.textContent = tx(l, "Ver edificio", "View building", "Gebäude ansehen", "Näytä rakennus");
    btn.onclick = () => onNavigateRef.current(`${target}?lat=${lngLat.lat.toFixed(6)}&lon=${lngLat.lng.toFixed(6)}`);
    if (popupRef.current) popupRef.current.remove();
    popupRef.current = new ml.Popup({ closeButton: true }).setLngLat(lngLat).setDOMContent(btn).addTo(map);
  };

  useEffect(() => {
    if (!mapContainer.current) return;
    userMovedRef.current = false;
    let cancelled = false;
    const geoAbort = new AbortController();
    let timerId = 0;

    const mountMap = async () => {
      const [mod] = await Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]);
      if (cancelled || !mapContainer.current) return;
      const ml = mod.default;
      maplibreglModRef.current = ml;
      const map = new ml.Map({
        container: mapContainer.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        center: [lonInit, latInit],
        zoom: zoomInit
      });
      map.addControl(new ml.NavigationControl(), "top-right");
      centerMarkerRef.current = validCenter
        ? new ml.Marker({ color: "#1446A0" }).setLngLat([lonInit, latInit]).addTo(map)
        : null;

      const markMoved = () => {
        userMovedRef.current = true;
      };
      map.on("dragstart", markMoved);
      map.on("mousedown", markMoved);
      map.on("touchstart", markMoved);
      map.on("wheel", markMoved);

      map.on("load", () => {
        map.addSource("wms-q500", {
          type: "raster",
          tiles: [
            "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=agua:Zi_laminas_q500&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
          ],
          tileSize: 256
        });
        map.addLayer({ id: "wms-q500-layer", type: "raster", source: "wms-q500", paint: { "raster-opacity": 0.45 } });

        map.addSource("wms-q100", {
          type: "raster",
          tiles: [
            "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=agua:Zi_laminas_q100,agua:ZI_Laminas_ZFP&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
          ],
          tileSize: 256
        });
        map.addLayer({ id: "wms-q100-layer", type: "raster", source: "wms-q100", paint: { "raster-opacity": 0.65 } });

        map.addSource("wms-q10", {
          type: "raster",
          tiles: [
            "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=agua:Zi_laminas_q10&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
          ],
          tileSize: 256
        });
        map.addLayer({ id: "wms-q10-layer", type: "raster", source: "wms-q10", paint: { "raster-opacity": 0.65 } });

        map.addSource("wms-noise", {
          type: "raster",
          tiles: [
            "https://gis.miteco.gob.es/geoserver/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=evaluacionambiental:mer_aglomeracion_ln,evaluacionambiental:mer_carretera_ln,evaluacionambiental:mer_ferrocarril_ln,evaluacionambiental:mer_aeropuerto_ln&STYLES=&CRS=EPSG:3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}"
          ],
          tileSize: 256
        });
        map.addLayer({
          id: "wms-noise-layer",
          type: "raster",
          source: "wms-noise",
          layout: { visibility: "none" },
          paint: { "raster-opacity": 0.55 }
        });
        const st = layerStateRef.current;
        map.setLayoutProperty("wms-q10-layer", "visibility", st.t10 ? "visible" : "none");
        map.setLayoutProperty("wms-q100-layer", "visibility", st.t100 ? "visible" : "none");
        map.setLayoutProperty("wms-q500-layer", "visibility", st.t500 ? "visible" : "none");
        map.setLayoutProperty("wms-noise-layer", "visibility", st.noise ? "visible" : "none");
      });

      map.on("click", (ev) => {
        userMovedRef.current = true;
        openPointPopup(map, ev.lngLat);
      });

      if (!validCenter) {
        fetch("/api/geo", { signal: geoAbort.signal })
          .then((r) => (r.ok ? (r.json() as Promise<{ ok?: boolean; lat?: number; lon?: number }>) : null))
          .then((d) => {
            if (
              !d?.ok ||
              userMovedRef.current ||
              !mapRef.current ||
              typeof d.lat !== "number" ||
              typeof d.lon !== "number" ||
              d.lat <= 27 ||
              d.lat >= 44.5 ||
              d.lon <= -18.5 ||
              d.lon >= 4.7
            ) {
              return;
            }
            mapRef.current.jumpTo({ center: [d.lon, d.lat], zoom: 12 });
          })
          .catch(() => {});
      }

      mapRef.current = map;
    };

    const rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => {
        void mountMap();
      }, 150);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      geoAbort.abort();
      if (centerMarkerRef.current) {
        centerMarkerRef.current.remove();
        centerMarkerRef.current = null;
      }
      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latInit, lonInit, zoomInit]);

  const handleLocateMe = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator) || geoBusy) return;
    setGeoBusy(true);
    setGeoErr(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat <= 27 || lat >= 44.5 || lon <= -18.5 || lon >= 4.7) {
          setGeoErr(tx(lang, "Tu ubicación está fuera de España.", "Your location is outside Spain.", "Ihr Standort liegt außerhalb Spaniens.", "Sijaintisi on Espanjan ulkopuolella."));
          return;
        }
        const map = mapRef.current;
        const ml = maplibreglModRef.current;
        if (!map || !ml) return;
        userMovedRef.current = true;
        map.flyTo({ center: [lon, lat], zoom: 16.5 });
        if (centerMarkerRef.current) centerMarkerRef.current.setLngLat([lon, lat]);
        else centerMarkerRef.current = new ml.Marker({ color: "#1446A0" }).setLngLat([lon, lat]).addTo(map);
        openPointPopup(map, { lng: lon, lat });
      },
      () => {
        setGeoBusy(false);
        setGeoErr(tx(lang, "No pudimos leer tu ubicación actual.", "Could not read your location.", "Standort konnte nicht ermittelt werden.", "Sijaintia ei saatu haettua."));
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (map.getLayer("wms-q10-layer")) map.setLayoutProperty("wms-q10-layer", "visibility", layerT10 ? "visible" : "none");
    if (map.getLayer("wms-q100-layer")) map.setLayoutProperty("wms-q100-layer", "visibility", layerT100 ? "visible" : "none");
    if (map.getLayer("wms-q500-layer")) map.setLayoutProperty("wms-q500-layer", "visibility", layerT500 ? "visible" : "none");
    if (map.getLayer("wms-noise-layer")) map.setLayoutProperty("wms-noise-layer", "visibility", layerNoise ? "visible" : "none");
  }, [layerT10, layerT100, layerT500, layerNoise]);

  const openBuilding = (p: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => {
    if (p.lat !== undefined && p.lon !== undefined) {
      onNavigate(`${routePath(lang, "property")}?lat=${p.lat}&lon=${p.lon}`);
      return;
    }
    onNavigate(`${routePath(lang, "property")}?q=${encodeURIComponent(p.q)}&id=${encodeURIComponent(p.id || "")}&type=${encodeURIComponent(p.type || "")}`);
  };

  const markAddressOnMap = async (p: { q: string; id?: string; type?: string; lat?: number; lon?: number }) => {
    const map = mapRef.current;
    if (!map) return;
    setGeoErr(null);
    const reqId = ++markReqRef.current;
    const stale = () => reqId !== markReqRef.current || mapRef.current !== map;

    const placePin = (lat: number, lon: number) => {
      if (stale()) return;
      setMarked(true);
      userMovedRef.current = true;
      map.flyTo({ center: [lon, lat], zoom: 17 });
      if (centerMarkerRef.current) centerMarkerRef.current.setLngLat([lon, lat]);
      else if (maplibreglModRef.current) centerMarkerRef.current = new maplibreglModRef.current.Marker({ color: "#1446A0" }).setLngLat([lon, lat]).addTo(map);
      openPointPopup(map, { lng: lon, lat });
    };

    if (p.lat !== undefined && p.lon !== undefined) {
      placePin(p.lat, p.lon);
      return;
    }

    setMarkBusy(true);
    try {
      if (p.id && p.type && p.type !== "rc") {
        const cc = await fetch(
          `https://www.cartociudad.es/geocoder/api/geocoder/find?id=${encodeURIComponent(p.id)}&type=${encodeURIComponent(p.type)}`,
          { signal: AbortSignal.timeout(7000) }
        );
        if (cc.ok) {
          const d = (await cc.json()) as { lat?: number; lng?: number };
          if (typeof d.lat === "number" && typeof d.lng === "number" && d.lat > 27 && d.lat < 44.5) {
            placePin(d.lat, d.lng);
            return;
          }
        }
      }
      const sp = new URLSearchParams({ q: p.q, nolog: "1" });
      if (p.id) sp.set("id", p.id);
      if (p.type) sp.set("type", p.type);
      const r = await fetch(`/api/property?${sp.toString()}`, { signal: AbortSignal.timeout(10000) });
      if (r.ok) {
        const d = (await r.json()) as { lat?: number; lon?: number };
        if (typeof d.lat === "number" && typeof d.lon === "number") {
          placePin(d.lat, d.lon);
          return;
        }
      }
      if (stale()) return;
      setGeoErr(tx(lang, "No pudimos situar esa dirección en el mapa. Prueba eligiendo una sugerencia o usa 'Ver edificio'.", "Could not locate that address on the map. Try picking a suggestion or click 'View building'.", "Adresse konnte auf der Karte nicht verortet werden.", "Osoitetta ei voitu paikantaa kartalle."));
    } catch {
      if (stale()) return;
      setGeoErr(tx(lang, "No pudimos situar esa dirección en el mapa. Prueba eligiendo una sugerencia.", "Could not locate that address on the map. Try picking a suggestion.", "Adresse konnte auf der Karte nicht verortet werden.", "Osoitetta ei voitu paikantaa kartalle."));
    } finally {
      if (reqId === markReqRef.current) setMarkBusy(false);
    }
  };

  return (
    <main className="wrap" style={{ paddingTop: 28 }}>
      <BackButton lang={lang} label={tx(lang, "Cerrar mapa", "Close map", "Karte schließen", "Sulje kartta")} fallback={`/${lang}/`} onNavigate={onNavigate} />
      <h1 className="h1-tool">{tx(lang, "Mapa de ruido y zonas inundables de España, calle a calle", "Spain noise map and flood risk map, street by street", "Hochwasser- und Lärmkarte, Straße für Straße", "Tulva- ja melukartta katu kerrallaan")}</h1>

      <div style={{ marginBottom: 14 }}>
        <SearchBox
          lang={lang}
          buttonLabel={tx(lang, "Ver edificio", "View building", "Gebäude ansehen", "Näytä rakennus")}
          secondaryAction={{
            label: markBusy
              ? tx(lang, "Situando...", "Locating...", "Wird verortet...", "Paikannetaan...")
              : tx(lang, "Señalar en el mapa", "Mark on map", "Auf Karte zeigen", "Merkitse kartalle"),
            onSelect: (p) => {
              void markAddressOnMap(p);
            }
          }}
          onSelectAddress={openBuilding}
        />
        <p style={{ margin: "8px 2px 0", fontSize: "0.9rem", color: marked ? "#1446A0" : "#475569", fontWeight: marked ? 600 : 400 }}>
          {tx(
            lang,
            "Pulsa en cualquier punto del mapa y luego en «Ver edificio» para analizar ese edificio.",
            "Click anywhere on the map, then \"View building\" to analyse that building.",
            "Klicken Sie auf einen beliebigen Punkt der Karte und dann auf „Gebäude ansehen“.",
            "Napsauta mitä tahansa kohtaa kartalla ja sitten ”Näytä rakennus”."
          )}
        </p>
      </div>

      <div className="map-stage">
      <div ref={mapContainer} className="map-frame map-frame-tall map-stage-map" />

      <div className="map-chips-row map-float map-float-layers">
        {typeof navigator !== "undefined" && "geolocation" in navigator && (
          <button type="button" className="chip" disabled={geoBusy} onClick={handleLocateMe}>
            {geoBusy
              ? tx(lang, "Localizando...", "Locating...", "Standort...", "Paikannetaan...")
              : tx(lang, "Mi ubicación", "My location", "Mein Standort", "Oma sijainti")}
          </button>
        )}
        <button type="button" className={`chip ${layerT10 ? "chip-toggle-active" : ""}`} onClick={() => setLayerT10((v) => !v)}>
          {layerT10 ? "✓ " : ""}{tx(lang, "Crecida frecuente (10 años)", "Frequent Flood (10-year)", "Häufiges Hochwasser (alle 10 Jahre)", "Yleinen tulva (kerran 10 vuodessa)")}
        </button>
        <button type="button" className={`chip ${layerT100 ? "chip-toggle-active" : ""}`} onClick={() => setLayerT100((v) => !v)}>
          {layerT100 ? "✓ " : ""}{tx(lang, "Crecida importante (100 años) y paso rápido", "Major Flood (100-yr) & Fast Flow", "Großes Hochwasser (alle 100 Jahre) und schnelle Strömung", "Suuri tulva (kerran 100 vuodessa) ja nopea virtaus")}
        </button>
        <button type="button" className={`chip ${layerT500 ? "chip-toggle-active" : ""}`} onClick={() => setLayerT500((v) => !v)}>
          {layerT500 ? "✓ " : ""}{tx(lang, "Crecida excepcional (500 años)", "Extreme Flood (500-year)", "Außergewöhnliches Hochwasser (alle 500 Jahre)", "Poikkeuksellinen tulva (kerran 500 vuodessa)")}
        </button>
        <button type="button" className={`chip ${layerNoise ? "chip-toggle-active" : ""}`} onClick={() => setLayerNoise((v) => !v)}>
          {layerNoise ? "✓ " : ""}{tx(lang, "Ruido nocturno (ciudad, carreteras y tren)", "Night noise (city, roads and rail)", "Nachtlärm (Stadt, Straße und Bahn)", "Yömelu (kaupunki, tiet ja rautatie)")}
        </button>
      </div>
      {geoErr && (
        <p role="alert" style={{ margin: "6px 0 0", fontSize: "0.85rem", color: "#B91C1C" }}>
          {geoErr}
        </p>
      )}

      <details
        className="map-legend-bar map-float map-float-legend"
        open={legendOpen}
        onToggle={(e) => setLegendOpen((e.currentTarget as HTMLDetailsElement).open)}
        aria-label={tx(lang, "Significado de cada color en el mapa", "Map color legend", "Bedeutung der Farben auf der Karte", "Kartan värien selitys")}
      >
        <summary className="map-legend-title">
          {tx(lang, "Qué significa cada color en este mapa", "What each color means on this map", "Was jede Farbe auf dieser Karte bedeutet", "Mitä kukin väri tällä kartalla tarkoittaa")}
        </summary>
        <div className="map-legend-items">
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
        {layerNoise && (
          <div className="map-legend-items" style={{ marginTop: 8, paddingTop: 8, borderTop: "1px dashed #CBD5E1" }}>
            <span style={{ fontWeight: 700, fontSize: "0.82rem", color: "#0B1220", marginRight: 4 }}>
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
          </div>
        )}
      </details>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>
          {tx(lang, "Cómo interpretar estas capas oficiales", "How to read these official map layers", "So lesen Sie diese amtlichen Kartenebenen", "Näin luet näitä virallisia karttatasoja")}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {lang === "es" ? (
            <>
              <a className="chip" href="/es/guias/como-saber-si-una-casa-esta-en-zona-inundable">Guía: zonas inundables (10, 100 y 500 años)</a>
              <a className="chip" href="/es/guias/como-saber-si-una-calle-es-ruidosa">Guía: cómo leer el ruido nocturno</a>
              <a className="chip" href="/es/guias/foto-aerea-1956-vuelo-americano-terreno">Guía: foto aérea histórica de 1956</a>
            </>
          ) : lang === "de" ? (
            <>
              <a className="chip" href="/de/ratgeber/hochwasserzone-haus-pruefen-spanien">Ratgeber: Überschwemmungsgebiete (10, 100 und 500 Jahre)</a>
              <a className="chip" href="/de/ratgeber/wie-laut-ist-die-strasse">Ratgeber: Nachtlärm richtig lesen</a>
              <a className="chip" href="/de/ratgeber/luftbild-1956-amerikanischer-bildflug">Ratgeber: historisches Luftbild von 1956</a>
            </>
          ) : lang === "fi" ? (
            <>
              <a className="chip" href="/fi/oppaat/onko-talo-tulva-alueella-espanja">Opas: tulva-alueet (10, 100 ja 500 vuotta)</a>
              <a className="chip" href="/fi/oppaat/onko-katu-meluisa">Opas: yömelu oikein luettuna</a>
              <a className="chip" href="/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento">Opas: historiallinen ilmakuva vuodelta 1956</a>
            </>
          ) : (
            <>
              <a className="chip" href="/en/guides/spain-flood-map-explained">Guide: Spain flood risk layers explained</a>
              <a className="chip" href="/en/guides/buying-property-spain-checklist">Guide: buying property checklist</a>
            </>
          )}
        </div>
      </div>
    </main>
  );
};
