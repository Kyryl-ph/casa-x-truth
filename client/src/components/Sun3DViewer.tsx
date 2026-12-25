import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { PropertyPayload } from "../types";
import { tx, type Lang } from "../i18n";
import { buildShadowGeoJson, computeNeighborShadowTimeline, computeSolarPosition } from "../solarClient";

const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_NAMES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MONTHS_DE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MONTHS_FI = ["Tammi", "Helmi", "Maalis", "Huhti", "Touko", "Kesä", "Heinä", "Elo", "Syys", "Loka", "Marras", "Joulu"];
const MONTH_NAMES_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
// Finnish: inessive ("in January"), used as "tammikuussa kello 13:30"
const MONTH_NAMES_FI = ["tammikuussa", "helmikuussa", "maaliskuussa", "huhtikuussa", "toukokuussa", "kesäkuussa", "heinäkuussa", "elokuussa", "syyskuussa", "lokakuussa", "marraskuussa", "joulukuussa"];
const MONTH_NAMES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface Sun3DViewerProps {
  property: PropertyPayload;
  lang: Lang;
  canvasRef?: React.MutableRefObject<HTMLCanvasElement | null>;
  month?: number;
  onMonthChange?: (m: number) => void;
  waterOverlay?: boolean;
  onWaterOverlayChange?: (v: boolean) => void;
}

function solarDirVector(azDeg: number, elDeg: number, dist: number): THREE.Vector3 {
  const az = (azDeg * Math.PI) / 180;
  const el = (Math.max(-5, elDeg) * Math.PI) / 180;
  const cEl = Math.cos(el);
  return new THREE.Vector3(cEl * Math.sin(az) * dist, Math.sin(el) * dist, -cEl * Math.cos(az) * dist);
}

function compassDirectionEs(azDeg: number, lang: Lang): string {
  const dirsDe = ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"];
  const dirsFi = ["pohjoinen", "koillinen", "itä", "kaakko", "etelä", "lounas", "länsi", "luode"];
  const dirsEs = ["Norte", "Noreste", "Este", "Sureste", "Sur", "Suroeste", "Oeste", "Noroeste"];
  const dirsEn = ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"];
  const idx = Math.round((((azDeg % 360) + 360) % 360) / 45) % 8;
  return tx(lang, dirsEs[idx], dirsEn[idx], dirsDe[idx], dirsFi[idx]);
}

export const Sun3DViewer: React.FC<Sun3DViewerProps> = ({
  property,
  lang,
  canvasRef,
  month: controlledMonth,
  onMonthChange,
  waterOverlay: controlledWater,
  onWaterOverlayChange
}) => {
  const threeHostRef = useRef<HTMLDivElement>(null);
  const mapHostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [internalMonth, setInternalMonth] = useState(12);
  const month = controlledMonth ?? internalMonth;
  const setMonth = (m: number) => {
    setInternalMonth(m);
    if (onMonthChange) onMonthChange(m);
  };

  const [internalWater, setInternalWater] = useState(false);
  const showWater = controlledWater ?? internalWater;
  const toggleWater = () => {
    const next = !showWater;
    setInternalWater(next);
    if (onWaterOverlayChange) onWaterOverlayChange(next);
  };

  const [hour, setHour] = useState(12.5);
  const [playing, setPlaying] = useState(false);
  const [viewMode, setViewMode] = useState<"three" | "street">("three");
  const [webglError, setWebglError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [orbitHud, setOrbitHud] = useState({ x: 34, y: 38 });

  const arcDistRef = useRef(68);
  const maxZoomRef = useRef(220);
  const initialFitRadiusRef = useRef(88);
  const camState = useRef({
    yaw: 0.62,
    pitch: 0.56,
    radius: 88,
    targetYaw: 0.62,
    targetPitch: 0.56,
    targetRadius: 88,
    dragActive: false,
    lastX: 0,
    lastY: 0
  });

  const solar = useMemo(() => computeSolarPosition(property.lat, property.lon, month, hour), [property.lat, property.lon, month, hour]);
  const shadowGeo = useMemo(
    () => buildShadowGeoJson(property.building.partsGeoJson || property.building.footprintGeoJson, property.lat, solar.azimuthDeg, solar.elevationDeg),
    [property, solar.azimuthDeg, solar.elevationDeg]
  );

  const targetMidHeightM = useMemo(
    () => Math.max(4, ((property.building.floorsAboveGround || 4) * 3.1) * 0.5),
    [property.building.floorsAboveGround]
  );

  const shadowTimeline = useMemo(
    () => computeNeighborShadowTimeline(property.lat, property.lon, month, targetMidHeightM, property.building.neighborsGeoJson),
    [property.lat, property.lon, month, targetMidHeightM, property.building.neighborsGeoJson]
  );

  const neighborCount = property.building.neighborsGeoJson?.features.length || 0;

  const liveSolarRef = useRef({ month, solar });
  liveSolarRef.current = { month, solar };
  const liveWaterRef = useRef(showWater);
  liveWaterRef.current = showWater;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setHour((h) => (h >= 21 ? 7 : Math.round((h + 0.5) * 10) / 10));
    }, 340);
    return () => window.clearInterval(id);
  }, [playing]);

  const sunSceneObjectsRef = useRef<{
    scene: THREE.Scene;
    sunOrb: THREE.Mesh;
    sunLight: THREE.DirectionalLight;
    arcLine: THREE.Line;
    ambientHemi: THREE.HemisphereLight;
    waterMesh: THREE.Mesh;
  } | null>(null);

  useEffect(() => {
    if (viewMode !== "three" || !threeHostRef.current) return;
    const el = threeHostRef.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth || 640, el.clientHeight || 420);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    if (canvasRef) canvasRef.current = renderer.domElement;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#F4F6F9");

    const camera = new THREE.PerspectiveCamera(40, (el.clientWidth || 640) / (el.clientHeight || 420), 0.5, 550);

    const ambientHemi = new THREE.HemisphereLight("#FFFFFF", "#CBD5E1", 0.72);
    scene.add(ambientHemi);

    const sunLight = new THREE.DirectionalLight("#FFFFFF", 2.05);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.bias = -0.00045;
    scene.add(sunLight);

    const mPerDegLat = 111132.92;
    const mPerDegLon = 111412.84 * Math.cos((property.lat * Math.PI) / 180);

    // Target building: Prussian Blueprint Cobalt (#1446A0)
    const targetWallMat = new THREE.MeshStandardMaterial({ color: "#1446A0", roughness: 0.45, metalness: 0.08 });
    const targetRoofMat = new THREE.MeshStandardMaterial({ color: "#0F357A", roughness: 0.35, metalness: 0.12 });
    // Real surrounding Catastro/OSM neighbors: matte white architectural maquette plaster
    const neighborWallMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.88, metalness: 0.01 });

    const buildingGroup = new THREE.Group();
    const neighborsGroup = new THREE.Group();
    scene.add(neighborsGroup);
    scene.add(buildingGroup);

    const targetData = property.building.partsGeoJson?.features.length
      ? property.building.partsGeoJson
      : property.building.footprintGeoJson;

    let maxSpan = 18;
    let maxH = 14;
    let offsetX = 0;
    let offsetZ = 0;

    if (targetData && targetData.features.length > 0) {
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;

      targetData.features.forEach((feat) => {
        const ring = feat.geometry?.coordinates?.[0] || [];
        if (ring.length < 4) return;
        const hMeters = Math.max(3.4, Number(feat.properties?.height || (property.building.floorsAboveGround || 4) * 3.1));
        if (hMeters > maxH) maxH = hMeters;

        const pts = ring.map(([lon, lat]) => {
          const mx = (lon - property.lon) * mPerDegLon;
          const my = (lat - property.lat) * mPerDegLat;
          minX = Math.min(minX, mx);
          maxX = Math.max(maxX, mx);
          minZ = Math.min(minZ, -my);
          maxZ = Math.max(maxZ, -my);
          return new THREE.Vector2(mx, my);
        });

        const shape = new THREE.Shape(pts);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: hMeters, bevelEnabled: false });
        const mesh = new THREE.Mesh(geo, targetWallMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        buildingGroup.add(mesh);

        const wallEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo, 22),
          new THREE.LineBasicMaterial({ color: "#93C5FD", transparent: true, opacity: 0.5 })
        );
        wallEdges.rotation.x = -Math.PI / 2;
        buildingGroup.add(wallEdges);

        const capGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false });
        const cap = new THREE.Mesh(capGeo, targetRoofMat);
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = hMeters;
        cap.castShadow = true;
        buildingGroup.add(cap);

        const floors = Math.max(1, Math.round(hMeters / 3.1));
        for (let fl = 1; fl < floors; fl++) {
          const bandGeo = new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false }));
          const band = new THREE.LineSegments(bandGeo, new THREE.LineBasicMaterial({ color: "#DBEAFE", transparent: true, opacity: 0.45 }));
          band.rotation.x = -Math.PI / 2;
          band.position.y = fl * 3.1;
          buildingGroup.add(band);
        }
      });

      if (Number.isFinite(minX) && Number.isFinite(maxX)) {
        offsetX = (minX + maxX) / 2;
        offsetZ = (minZ + maxZ) / 2;
        buildingGroup.position.set(-offsetX, 0, -offsetZ);
        maxSpan = Math.max(18, maxX - minX, maxZ - minZ);
      }
    } else {
      const hFallback = Math.max(6, (property.building.floorsAboveGround || 4) * 3.1);
      maxH = hFallback;
      const box = new THREE.Mesh(new THREE.BoxGeometry(14, hFallback, 10), targetWallMat);
      box.position.y = hFallback / 2;
      box.castShadow = true;
      box.receiveShadow = true;
      buildingGroup.add(box);
    }

    // Add real surrounding neighbors aligned with exact same center offset
    const neighbors = property.building.neighborsGeoJson?.features || [];
    const neighborDists: number[] = [];
    neighbors.forEach((feat) => {
      const ring = feat.geometry?.coordinates?.[0] || [];
      if (ring.length < 4) return;
      const hMeters = Math.max(3.2, Number(feat.properties?.height || 12));
      let cx = 0;
      let cz = 0;
      const pts = ring.map(([lon, lat]) => {
        const mx = (lon - property.lon) * mPerDegLon;
        const my = (lat - property.lat) * mPerDegLat;
        cx += mx;
        cz += -my;
        return new THREE.Vector2(mx, my);
      });
      cx = cx / ring.length - offsetX;
      cz = cz / ring.length - offsetZ;
      neighborDists.push(Math.hypot(cx, cz));

      const shape = new THREE.Shape(pts);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: hMeters, bevelEnabled: false });
      const mesh = new THREE.Mesh(geo, neighborWallMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      neighborsGroup.add(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo, 24),
        new THREE.LineBasicMaterial({ color: "#CBD5E1", transparent: true, opacity: 0.65 })
      );
      edges.rotation.x = -Math.PI / 2;
      neighborsGroup.add(edges);
    });
    neighborsGroup.position.set(-offsetX, 0, -offsetZ);
    neighborDists.sort((a, b) => a - b);

    const hasNeighbors = neighbors.length > 0;
    const maxNeighborDist = neighborDists.length > 0 ? neighborDists[neighborDists.length - 1] : 60;
    const contextRefDist = neighborDists.length > 0 ? neighborDists[Math.min(5, neighborDists.length - 1)] : 45;
    const groundRadius = Math.max(160, Math.min(360, Math.round(maxNeighborDist + 55)));
    const fitRadius = hasNeighbors
      ? Math.max(88, Math.min(220, Math.max(maxSpan * 1.9 + maxH * 1.5, contextRefDist * 1.85)))
      : Math.max(54, maxSpan * 1.5 + maxH * 1.5);
    const ringRadius = Math.max(62, Math.min(135, Math.round(fitRadius * 0.62)));
    const arcDist = hasNeighbors
      ? Math.max(68, Math.min(155, Math.round(fitRadius * 0.78)))
      : Math.max(40, maxSpan + maxH * 0.8);
    const sd = Math.min(200, Math.max(100, Math.round(maxNeighborDist * 0.95)));

    camera.far = Math.max(650, groundRadius * 3.2);
    camera.updateProjectionMatrix();
    sunLight.shadow.camera.far = Math.max(380, groundRadius * 2.2);
    sunLight.shadow.camera.left = -sd;
    sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd;
    sunLight.shadow.camera.bottom = -sd;
    sunLight.shadow.camera.updateProjectionMatrix();

    // Architectural studio paper ground plane scaled to neighborhood radius
    const groundDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(groundRadius, groundRadius, 0.5, 72),
      new THREE.MeshStandardMaterial({ color: "#ECEFF4", roughness: 0.96, metalness: 0 })
    );
    groundDisc.position.y = -0.25;
    groundDisc.receiveShadow = true;
    scene.add(groundDisc);

    const grid = new THREE.GridHelper(Math.round(groundRadius * 1.9), 44, "#CBD5E1", "#E2E8F0");
    grid.position.y = 0.02;
    const gmats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gmats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.45;
    });
    scene.add(grid);

    // Cardinal compass ring + N/S/E/O markers around block
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(ringRadius - 0.16, ringRadius + 0.16, 96),
      new THREE.MeshBasicMaterial({ color: "#1446A0", side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.04;
    scene.add(ringMesh);

    const makeCompassLabel = (char: string, color: string, lx: number, lz: number) => {
      const cv = document.createElement("canvas");
      cv.width = 96;
      cv.height = 96;
      const ctx = cv.getContext("2d");
      if (ctx) {
        ctx.fillStyle = color;
        ctx.font = "bold 56px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(char, 48, 48);
      }
      const tex = new THREE.CanvasTexture(cv);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.set(lx, 1.5, lz);
      sp.scale.set(5.2, 5.2, 1);
      scene.add(sp);
    };
    makeCompassLabel(tx(lang, "N", "N", "N", "P"), "#1446A0", 0, -(ringRadius + 5));
    makeCompassLabel(tx(lang, "S", "S", "S", "E"), "#0F766E", 0, ringRadius + 5);
    makeCompassLabel(tx(lang, "E", "E", "O", "I"), "#475569", ringRadius + 5, 0);
    makeCompassLabel(tx(lang, "O", "W", "W", "L"), "#475569", -(ringRadius + 5), 0);

    maxZoomRef.current = Math.max(220, Math.round(groundRadius * 1.15));
    initialFitRadiusRef.current = fitRadius;
    arcDistRef.current = arcDist;
    camState.current.radius = fitRadius;
    camState.current.targetRadius = fitRadius;

    const buildArcPoints = (m: number) => {
      const pts: THREE.Vector3[] = [];
      for (let h = 6; h <= 22; h += 0.5) {
        const sp = computeSolarPosition(property.lat, property.lon, m, h);
        if (sp.elevationDeg > -2) {
          pts.push(solarDirVector(sp.azimuthDeg, Math.max(2, sp.elevationDeg), arcDist));
        }
      }
      return pts.length >= 2 ? pts : [new THREE.Vector3(-40, 6, 20), new THREE.Vector3(40, 6, 20)];
    };

    const arcGeo = new THREE.BufferGeometry().setFromPoints(buildArcPoints(month));
    const arcMat = new THREE.LineDashedMaterial({ color: "#1446A0", dashSize: 1.4, gapSize: 0.9, transparent: true, opacity: 0.68 });
    const arcLine = new THREE.Line(arcGeo, arcMat);
    arcLine.computeLineDistances();
    scene.add(arcLine);

    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 24, 24),
      new THREE.MeshBasicMaterial({ color: "#F8FAFC" })
    );
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 24, 24),
      new THREE.MeshBasicMaterial({ color: "#93C5FD", transparent: true, opacity: 0.35 })
    );
    sunOrb.add(halo);
    scene.add(sunOrb);

    const waterMesh = new THREE.Mesh(
      new THREE.CircleGeometry(Math.max(120, Math.round(groundRadius * 0.88)), 64),
      new THREE.MeshStandardMaterial({
        color: "#0284C7",
        emissive: "#0369A1",
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0,
        roughness: 0.2,
        side: THREE.DoubleSide
      })
    );
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = 1.05;
    scene.add(waterMesh);

    sunSceneObjectsRef.current = { scene, sunOrb, sunLight, arcLine, ambientHemi, waterMesh };

    const onResize = () => {
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    let frame = 0;
    const renderTick = () => {
      animId = requestAnimationFrame(renderTick);
      const cs = camState.current;
      cs.yaw += (cs.targetYaw - cs.yaw) * 0.14;
      cs.pitch += (cs.targetPitch - cs.pitch) * 0.14;
      cs.radius += (cs.targetRadius - cs.radius) * 0.14;

      if (frame % 8 === 0) {
        setOrbitHud({
          x: Math.round((cs.pitch * 180) / Math.PI),
          y: Math.round((((cs.yaw * 180) / Math.PI) % 360 + 360) % 360)
        });
      }
      frame++;

      camera.position.set(
        Math.sin(cs.yaw) * Math.cos(cs.pitch) * cs.radius,
        Math.sin(cs.pitch) * cs.radius,
        Math.cos(cs.yaw) * Math.cos(cs.pitch) * cs.radius
      );
      camera.lookAt(0, maxH * 0.35, 0);

      const { solar: sNow } = liveSolarRef.current;
      const sVec = solarDirVector(sNow.azimuthDeg, Math.max(4, sNow.elevationDeg), arcDistRef.current);
      sunOrb.position.copy(sVec);
      sunOrb.visible = sNow.isDay;
      sunLight.position.copy(sVec.clone().multiplyScalar(1.35));
      sunLight.intensity = sNow.isDay ? 2.0 : 0.35;
      ambientHemi.intensity = sNow.isDay ? 0.72 : 0.42;
      scene.background = new THREE.Color(sNow.isDay ? "#F4F6F9" : "#0B1220");

      const wmMat = waterMesh.material as THREE.MeshStandardMaterial;
      const targetOp = liveWaterRef.current ? 0.56 : 0;
      wmMat.opacity += (targetOp - wmMat.opacity) * 0.12;
      waterMesh.visible = wmMat.opacity > 0.02;

      renderer.render(scene, camera);
    };
    renderTick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      sunSceneObjectsRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [viewMode, property.rc, property.lat, property.lon, neighborCount, property.building.footprintGeoJson?.features.length || 0]);

  useEffect(() => {
    const objs = sunSceneObjectsRef.current;
    if (!objs) return;
    const pts: THREE.Vector3[] = [];
    for (let h = 6; h <= 22; h += 0.5) {
      const sp = computeSolarPosition(property.lat, property.lon, month, h);
      if (sp.elevationDeg > -2) {
        pts.push(solarDirVector(sp.azimuthDeg, Math.max(2, sp.elevationDeg), arcDistRef.current));
      }
    }
    if (pts.length >= 2) {
      objs.arcLine.geometry.dispose();
      objs.arcLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      objs.arcLine.computeLineDistances();
    }
  }, [month, property.lat, property.lon]);

  // Mode 2: Street 3D MapLibre fallback view ("Ver nombres de calle")
  useEffect(() => {
    if (viewMode !== "street" || !mapHostRef.current) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: mapHostRef.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        center: [property.lon, property.lat],
        zoom: 17.6,
        pitch: 56,
        bearing: -20,
        dragRotate: true,
        touchPitch: true,
        preserveDrawingBuffer: true
      });
    } catch {
      return;
    }

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.on("load", () => {
      const layers = map.getStyle().layers || [];
      if (map.getSource("openmaptiles") && !map.getLayer("neighbors-3d")) {
        const labelLayer = layers.find((l) => l.type === "symbol")?.id;
        map.addLayer(
          {
            id: "neighbors-3d",
            type: "fill-extrusion",
            source: "openmaptiles",
            "source-layer": "building",
            minzoom: 15,
            paint: {
              "fill-extrusion-color": "#CBD5E1",
              "fill-extrusion-height": ["coalesce", ["get", "render_height"], 12],
              "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
              "fill-extrusion-opacity": 0.78
            }
          },
          labelLayer
        );
      }

      map.addSource("target-shadow", { type: "geojson", data: shadowGeo as GeoJSON.GeoJSON });
      map.addLayer({ id: "target-shadow-fill", type: "fill", source: "target-shadow", paint: { "fill-color": "#0B1220", "fill-opacity": 0.3 } });

      const targetData = property.building.partsGeoJson?.features.length ? property.building.partsGeoJson : property.building.footprintGeoJson;
      if (targetData && targetData.features.length > 0) {
        map.addSource("target-building", { type: "geojson", data: targetData as GeoJSON.GeoJSON });
        map.addLayer({
          id: "target-building-3d",
          type: "fill-extrusion",
          source: "target-building",
          paint: {
            "fill-extrusion-color": "#1446A0",
            "fill-extrusion-height": ["coalesce", ["get", "height"], 12],
            "fill-extrusion-base": 0,
            "fill-extrusion-opacity": 0.94
          }
        });
      } else {
        new maplibregl.Marker({ color: "#1446A0" }).setLngLat([property.lon, property.lat]).addTo(map);
      }
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [viewMode, property.rc, property.lat, property.lon]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource("target-shadow") as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData(shadowGeo as GeoJSON.GeoJSON);
  }, [shadowGeo]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    camState.current.dragActive = true;
    camState.current.lastX = e.clientX;
    camState.current.lastY = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!camState.current.dragActive) return;
    const dx = e.clientX - camState.current.lastX;
    const dy = e.clientY - camState.current.lastY;
    camState.current.lastX = e.clientX;
    camState.current.lastY = e.clientY;
    camState.current.targetYaw -= dx * 0.009;
    camState.current.targetPitch = Math.max(0.18, Math.min(1.44, camState.current.targetPitch + dy * 0.008));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    camState.current.dragActive = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    camState.current.targetRadius = Math.max(24, Math.min(maxZoomRef.current, camState.current.targetRadius + e.deltaY * 0.05));
  };

  const applyCameraPreset = (yaw: number, pitch: number, radiusDelta = 0) => {
    camState.current.targetYaw = yaw;
    camState.current.targetPitch = pitch;
    if (radiusDelta !== 0) {
      camState.current.targetRadius = Math.max(24, Math.min(maxZoomRef.current, camState.current.targetRadius + radiusDelta));
    }
  };

  const nudgeCamera = (dyaw: number, dpitch: number) => {
    camState.current.targetYaw += dyaw;
    camState.current.targetPitch = Math.max(0.18, Math.min(1.44, camState.current.targetPitch + dpitch));
  };

  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);
  const timeStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  const months = tx(lang, MONTHS_ES, MONTHS_EN, MONTHS_DE, MONTHS_FI);
  const monthName = tx(lang, MONTH_NAMES_ES, MONTH_NAMES_EN, MONTH_NAMES_DE, MONTH_NAMES_FI)[month - 1];
  const sunDir = compassDirectionEs(solar.azimuthDeg, lang);
  const commaNum = (n: number) => String(n).replace(".", ",");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <div className="segmented-tabs">
          <button type="button" className={`seg-btn ${viewMode === "three" ? "active" : ""}`} onClick={() => setViewMode("three")}>
            {tx(lang, "Maqueta 3D con vecinos", "3D model with neighbours", "3D-Modell mit Nachbargebäuden", "3D-malli naapureineen")}
          </button>
          <button type="button" className={`seg-btn ${viewMode === "street" ? "active" : ""}`} onClick={() => setViewMode("street")}>
            {tx(lang, "Ver plano de calles", "Show street map", "Straßenkarte anzeigen", "Näytä katukartta")}
          </button>
        </div>

        {viewMode === "three" && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button type="button" className="chip chip-sm" onClick={() => applyCameraPreset(0, 1.42)}>{tx(lang, "Desde arriba", "Top view", "Draufsicht", "Ylhäältä")}</button>
            <button type="button" className="chip chip-sm" onClick={() => applyCameraPreset(0, 0.34)}>{tx(lang, "Fachada sur", "South facade", "Südfassade", "Eteläjulkisivu")}</button>
            <button
              type="button"
              className="chip chip-sm"
              onClick={() => {
                camState.current.targetYaw = 0.62;
                camState.current.targetPitch = 0.56;
                camState.current.targetRadius = initialFitRadiusRef.current;
              }}
            >
              {tx(lang, "Reiniciar", "Reset", "Zurücksetzen", "Palauta")}
            </button>
          </div>
        )}
      </div>

      <div className="viewer-legend-strip" style={{ marginTop: 0, marginBottom: 8 }} role="note" aria-label={tx(lang, "Leyenda de colores del visor 3D", "3D viewer color legend", "Farblegende der 3D-Ansicht", "3D-näkymän värien selite")}>
        <span>
          <strong style={{ color: "#1446A0" }}>■</strong> {tx(lang, "Azul: tu edificio", "Blue: target building", "Blau: Ihr Gebäude", "Sininen: rakennuksesi")}
        </span>
        {(neighborCount > 0 || viewMode === "street") && (
          <span>
            <strong style={{ color: "#CBD5E1", textShadow: "0 0 1px #475569" }}>■</strong>{" "}
            {tx(lang, `Gris claro: ${neighborCount || ""} bloques vecinos`, `Light grey: ${neighborCount || ""} neighbors`, `Hellgrau: ${neighborCount || ""} Nachbargebäude`, `Vaaleanharmaa: ${neighborCount || ""} naapurirakennusta`)}
          </span>
        )}
        <span>
          <strong style={{ color: "#475569" }}>■</strong> {tx(lang, "Gris oscuro: sombra", "Dark grey: shadow", "Dunkelgrau: Schatten", "Tummanharmaa: varjo")}
        </span>
        {viewMode === "three" && (
          <span className="hud-hint">{tx(lang, "Arrastra para girar 360°", "Drag to orbit 360°", "Ziehen, um 360° zu drehen", "Vedä kääntääksesi 360°")}</span>
        )}
      </div>

      <div className="map-frame">
        {viewMode === "three" ? (
          webglError ? (
            <div style={{ padding: 24, textAlign: "center", color: "#475569" }}>
              {tx(lang, "Cambia a 'Ver plano de calles' arriba si este dispositivo no puede mostrar gráficos 3D (WebGL).", "Switch to Show street map above if 3D graphics (WebGL) are unavailable.", "Wechseln Sie oben zur Straßenkarte, wenn dieses Gerät keine 3D-Grafik (WebGL) darstellen kann.", "Vaihda yllä katukarttaan, jos laite ei pysty näyttämään 3D-grafiikkaa (WebGL).")}
            </div>
          ) : (
            <div
              ref={threeHostRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={onWheel}
              style={{ width: "100%", height: "100%", cursor: dragging ? "grabbing" : "grab", touchAction: "pan-y" }}
            />
          )
        ) : (
          <div ref={mapHostRef} style={{ width: "100%", height: "100%" }} />
        )}

        {viewMode === "three" && (
          <div className="viewer-zoom-bar">
            <button type="button" className="zoom-btn" onClick={() => nudgeCamera(0, 0.14)} title={tx(lang, "Subir cámara", "Tilt up", "Kamera nach oben", "Kamera ylös")} aria-label={tx(lang, "Subir cámara", "Tilt up", "Kamera nach oben", "Kamera ylös")}>↑</button>
            <div style={{ display: "flex", gap: 4 }}>
              <button type="button" className="zoom-btn" onClick={() => nudgeCamera(0.28, 0)} title={tx(lang, "Girar izquierda", "Rotate left", "Nach links drehen", "Käännä vasemmalle")} aria-label={tx(lang, "Girar izquierda", "Rotate left", "Nach links drehen", "Käännä vasemmalle")}>←</button>
              <button type="button" className="zoom-btn" onClick={() => nudgeCamera(-0.28, 0)} title={tx(lang, "Girar derecha", "Rotate right", "Nach rechts drehen", "Käännä oikealle")} aria-label={tx(lang, "Girar derecha", "Rotate right", "Nach rechts drehen", "Käännä oikealle")}>→</button>
            </div>
            <button type="button" className="zoom-btn" onClick={() => nudgeCamera(0, -0.14)} title={tx(lang, "Bajar cámara", "Tilt down", "Kamera nach unten", "Kamera alas")} aria-label={tx(lang, "Bajar cámara", "Tilt down", "Kamera nach unten", "Kamera alas")}>↓</button>
            <button type="button" className="zoom-btn" onClick={() => applyCameraPreset(camState.current.targetYaw, camState.current.targetPitch, -14)} title={tx(lang, "Acercar zoom", "Zoom in", "Hineinzoomen", "Lähennä")} aria-label={tx(lang, "Acercar zoom", "Zoom in", "Hineinzoomen", "Lähennä")}>+</button>
            <button type="button" className="zoom-btn" onClick={() => applyCameraPreset(camState.current.targetYaw, camState.current.targetPitch, 14)} title={tx(lang, "Alejar zoom", "Zoom out", "Herauszoomen", "Loitonna")} aria-label={tx(lang, "Alejar zoom", "Zoom out", "Herauszoomen", "Loitonna")}>−</button>
          </div>
        )}
      </div>

      <div className="slider-bar">
        <div className="months-row" role="group" aria-label={tx(lang, "Mes del año", "Month", "Monat", "Kuukausi")}>
          {months.map((label, idx) => (
            <button
              key={`${label}-${idx}`}
              type="button"
              className={`month-btn ${month === idx + 1 ? "active" : ""}`}
              onClick={() => setMonth(idx + 1)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (tx(lang, "Pausar", "Pause", "Pause", "Tauko")) : (tx(lang, "Recorrer día", "Play day", "Tag abspielen", "Toista päivä"))}
          </button>
          <input
            type="range"
            min={6}
            max={22}
            step={0.25}
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            style={{ flex: 1, accentColor: "#1446A0" }}
            aria-label={tx(lang, "Hora del día", "Time of day", "Uhrzeit", "Kellonaika")}
          />
          <strong style={{ minWidth: 52, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{timeStr}</strong>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
          {[
            { h: 9.5, es: "Mañana 9:30", en: "9:30 AM", de: "Vormittag 9:30", fi: "Aamu 9:30" },
            { h: 13.5, es: "Mediodía 13:30", en: "1:30 PM", de: "Mittag 13:30", fi: "Keskipäivä 13:30" },
            { h: 18.0, es: "Tarde 18:00", en: "6:00 PM", de: "Nachmittag 18:00", fi: "Iltapäivä 18:00" }
          ].map((p) => (
            <button key={p.h} type="button" className="chip chip-sm" onClick={() => { setPlaying(false); setHour(p.h); }}>
              {tx(lang, p.es, p.en, p.de, p.fi)}
            </button>
          ))}
        </div>

        {/* Neighbor shadow timeline + plain Spanish takeaway */}
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #CBD5E1" }}>
          <div style={{ display: "flex", gap: 2, height: 10, marginBottom: 6 }} role="img" aria-label={tx(lang, "Franjas de sol y sombra de edificios vecinos", "Direct sun vs neighbor shade hours", "Zeiten mit Sonne und Verschattung durch Nachbargebäude", "Auringonpaiste ja naapurirakennusten varjot tunneittain")}>
            {shadowTimeline.slots.map((s) => (
              <div
                key={s.hour}
                title={`${Math.floor(s.hour)}:${s.hour % 1 ? "30" : "00"}`}
                style={{
                  flex: 1,
                  background: s.state === "sun" ? "#1446A0" : s.state === "shaded" ? "#94A3B8" : "#E2E8F0"
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "4px 12px", fontSize: "0.78rem", color: "#475569", marginBottom: 6 }}>
            <span style={{ whiteSpace: "nowrap" }}><strong style={{ color: "#1446A0" }}>■</strong> {tx(lang, `Sol directo en edificio (${String(shadowTimeline.sunHours).replace(".", ",")} h)`, `Building direct sun (${shadowTimeline.sunHours} h)`, `Direkte Sonne am Gebäude (${commaNum(shadowTimeline.sunHours)} h)`, `Suora aurinko rakennukseen (${commaNum(shadowTimeline.sunHours)} h)`)}</span>
            <span style={{ whiteSpace: "nowrap" }}><strong style={{ color: "#94A3B8" }}>■</strong> {tx(lang, `Con sombra vecina (${String(shadowTimeline.shadedHours).replace(".", ",")} h)`, `Neighbor shade (${shadowTimeline.shadedHours} h)`, `Nachbarschatten (${commaNum(shadowTimeline.shadedHours)} h)`, `Naapurien varjo (${commaNum(shadowTimeline.shadedHours)} h)`)}</span>
            <span style={{ whiteSpace: "nowrap" }}><strong style={{ color: "#CBD5E1" }}>■</strong> {tx(lang, "Noche", "Night", "Nacht", "Yö")}</span>
          </div>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#0B1220" }}>
            {solar.isDay
              ? (() => {
                  const noShade = shadowTimeline.shadedHours <= 0;
                  return tx(
                    lang,
                    `A las ${timeStr} de ${monthName} el sol está a ${solar.elevationDeg}° sobre el ${sunDir}. El edificio recibe hasta ${String(shadowTimeline.sunHours).replace(".", ",")} h de sol directo (gira la maqueta o pulsa tu fachada para ver si llega a tu planta)${neighborCount > 0 ? (noShade ? " y ningún edificio vecino le hace sombra ese día." : ` y los vecinos hacen sombra durante ${String(shadowTimeline.shadedHours).replace(".", ",")} h (en gris).`) : "."}`,
                    `At ${timeStr} in ${monthName} the sun sits at ${solar.elevationDeg}° (${sunDir}), with up to ${shadowTimeline.sunHours} h of direct sun on the building (rotate or tap a facade to check your floor).`,
                    `Im ${monthName} um ${timeStr} Uhr steht die Sonne ${solar.elevationDeg}° hoch (Richtung ${sunDir}). Das Gebäude bekommt bis zu ${commaNum(shadowTimeline.sunHours)} h direkte Sonne (drehen Sie das Modell für Ihre Fassade)${neighborCount > 0 ? (noShade ? ", ohne Nachbarschatten an diesem Tag." : ` und Nachbarn verschatten ${commaNum(shadowTimeline.shadedHours)} h (grau).`) : "."}`,
                    `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} kello ${timeStr} aurinko on ${solar.elevationDeg}° korkeudella (${sunDir}). Rakennus saa enintään ${commaNum(shadowTimeline.sunHours)} h suoraa aurinkoa (käännä mallia nähdäksesi julkisivusi)${neighborCount > 0 ? (noShade ? ", eikä naapuritaloista tule varjoa sinä päivänä." : ` ja naapurit varjostavat ${commaNum(shadowTimeline.shadedHours)} h (harmaa).`) : "."}`
                  );
                })()
              : tx(
                  lang,
                  `A las ${timeStr} de ${monthName} ya es de noche en esta coordenada.`,
                  `At ${timeStr} in ${monthName} it is nighttime at this location.`,
                  `Im ${monthName} um ${timeStr} Uhr ist es an diesem Standort bereits Nacht.`,
                  `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} kello ${timeStr} on tässä sijainnissa jo yö.`
                )}
          </p>
        </div>
      </div>
    </div>
  );
};
