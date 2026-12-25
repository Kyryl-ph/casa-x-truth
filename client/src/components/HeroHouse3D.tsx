import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface HeroHouse3DProps {
  scrollProgress: number;
}

function createSolarGlowTexture(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, "rgba(254, 249, 195, 1)");
    grad.addColorStop(0.28, "rgba(253, 224, 71, 0.96)");
    grad.addColorStop(0.55, "rgba(250, 204, 21, 0.42)");
    grad.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(cv);
}

function addArchitecturalEdges(mesh: THREE.Mesh, color = "#94A3B8", opacity = 0.28) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, 24);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color, transparent: true, opacity })
  );
  line.position.copy(mesh.position);
  line.rotation.copy(mesh.rotation);
  return line;
}

export const HeroHouse3D: React.FC<HeroHouse3DProps> = ({ scrollProgress }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(scrollProgress);
  progressRef.current = scrollProgress;

  const [webglFailed, setWebglFailed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [angles, setAngles] = useState({ x: 26, y: 34 });

  const dragState = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    yawOffset: 0,
    pitchOffset: 0
  });

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth || window.innerWidth, el.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0B1220");
    scene.fog = new THREE.FogExp2("#0B1220", 0.0155);

    const camera = new THREE.PerspectiveCamera(40, (el.clientWidth || 1280) / (el.clientHeight || 720), 0.1, 180);

    const hemi = new THREE.HemisphereLight("#FFFFFF", "#1E293B", 1.05);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight("#FFFDF0", 2.45);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 70;
    const d = 19;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight("#38BDF8", 0.65);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    // Architectural blueprint studio disc + fine engineering grid
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 0.3, 72),
      new THREE.MeshStandardMaterial({ color: "#111B2E", roughness: 0.9, metalness: 0.08 })
    );
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(36, 36, "#1E40AF", "#1E293B");
    grid.position.y = 0.02;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.42;
    });
    scene.add(grid);

    const compassRing = new THREE.Mesh(
      new THREE.RingGeometry(11.1, 11.24, 96),
      new THREE.MeshBasicMaterial({ color: "#38BDF8", side: THREE.DoubleSide, transparent: true, opacity: 0.48 })
    );
    compassRing.rotation.x = -Math.PI / 2;
    compassRing.position.y = 0.03;
    scene.add(compassRing);

    // Architectural Maquette Residence Group
    const house = new THREE.Group();
    scene.add(house);

    const stoneMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.82 });
    const wallMat = new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.48, metalness: 0.04 });
    const cobaltMat = new THREE.MeshStandardMaterial({ color: "#1446A0", roughness: 0.35, metalness: 0.24 });
    const slateMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.38, metalness: 0.35 });
    const interiorGlowMat = new THREE.MeshStandardMaterial({
      color: "#E0F2FE",
      emissive: "#BAE6FD",
      emissiveIntensity: 0.65,
      roughness: 0.4
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#7DD3FC",
      emissive: "#0F357A",
      emissiveIntensity: 0.32,
      roughness: 0.08,
      metalness: 0.2,
      transmission: 0.38,
      transparent: true,
      opacity: 0.72
    });
    const pvMat = new THREE.MeshStandardMaterial({ color: "#0B2559", roughness: 0.16, metalness: 0.8 });

    // Multi-tiered architectural plinth + reflecting pool
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.45, 7.6), stoneMat);
    plinth.position.y = 0.22;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    house.add(plinth, addArchitecturalEdges(plinth, "#64748B", 0.35));

    const courtyardPool = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ color: "#0284C7", emissive: "#0369A1", emissiveIntensity: 0.42, roughness: 0.1, metalness: 0.4 })
    );
    courtyardPool.position.set(3.2, 0.48, 2.3);
    house.add(courtyardPool);

    // Subsoil radon rim under plinth (subtle emerald outline highlighted in Act 3)
    const subsoilMat = new THREE.MeshBasicMaterial({ color: "#0F766E", transparent: true, opacity: 0.0 });
    const subsoilRim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.28, 7.9), subsoilMat);
    subsoilRim.position.y = 0.02;
    house.add(subsoilRim);

    // Ground Floor L-wing + Recessed Interior Living Core
    const groundWing = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.0, 5.2), wallMat);
    groundWing.position.set(-0.9, 1.95, -0.3);
    groundWing.castShadow = true;
    groundWing.receiveShadow = true;
    house.add(groundWing, addArchitecturalEdges(groundWing));

    const wingTerrace = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 4.4), stoneMat);
    wingTerrace.position.set(3.4, 0.56, -0.4);
    wingTerrace.receiveShadow = true;
    house.add(wingTerrace);

    // Interior glowing ceiling strip visible through windows
    const ceilingStrip = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 1.4), interiorGlowMat);
    ceilingStrip.position.set(-1.3, 3.25, 1.4);
    house.add(ceilingStrip);

    // Upper Floor Cantilevered Volume
    const upperBox = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.8, 4.7), wallMat);
    upperBox.position.set(0.85, 4.95, -0.3);
    upperBox.castShadow = true;
    upperBox.receiveShadow = true;
    house.add(upperBox, addArchitecturalEdges(upperBox));

    // Cobalt architectural roof parapets + pergola beams
    const capLower = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.2, 5.45), cobaltMat);
    capLower.position.set(-0.9, 3.55, -0.3);
    capLower.castShadow = true;
    house.add(capLower);

    const capUpper = new THREE.Mesh(new THREE.BoxGeometry(6.85, 0.24, 4.95), cobaltMat);
    capUpper.position.set(0.85, 6.45, -0.3);
    capUpper.castShadow = true;
    house.add(capUpper, addArchitecturalEdges(capUpper, "#38BDF8", 0.4));

    // Cantilevered rooftop pergola slats (cast crisp striped architectural shadows!)
    for (let sx = -3.8; sx <= -1.4; sx += 0.48) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.3), slateMat);
      slat.position.set(sx, 3.82, -0.3);
      slat.castShadow = true;
      house.add(slat);
    }

    // Glazed curtain walls + dark slate vertical brise-soleil louvers
    const lowerGlass = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.15, 0.14), glassMat);
    lowerGlass.position.set(-1.35, 1.95, 2.34);
    house.add(lowerGlass);

    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.85, 0.14), glassMat);
    upperGlass.position.set(0.85, 4.95, 2.08);
    house.add(upperGlass);

    const balconyGlass = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 0.08), glassMat);
    balconyGlass.position.set(-2.5, 4.1, 2.36);
    house.add(balconyGlass);

    [-1.2, 0.0, 1.2, 2.4, 3.05].forEach((mx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.9, 0.28), slateMat);
      fin.position.set(mx, 4.95, 2.12);
      fin.castShadow = true;
      house.add(fin);
    });

    // Rooftop tilted Solar Photovoltaic Array on aluminum rails
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 0.12), stoneMat);
    rail.position.set(0.9, 6.62, -0.2);
    house.add(rail);

    [-0.5, 0.9, 2.3].forEach((px) => {
      const pvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 1.95), slateMat);
      pvFrame.position.set(px, 6.95, -0.25);
      pvFrame.rotation.x = 0.46;
      pvFrame.castShadow = true;
      house.add(pvFrame);

      const pvCell = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.1, 1.82), pvMat);
      pvCell.position.set(px, 6.96, -0.24);
      pvCell.rotation.x = 0.46;
      house.add(pvCell);
    });

    // Flood depth reference gauge post on front plaza (illuminated in Act 2)
    const gaugePost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), stoneMat);
    gaugePost.position.set(4.9, 0.95, 3.1);
    gaugePost.castShadow = true;
    house.add(gaugePost);

    [0.5, 1.0, 1.5].forEach((gy, gi) => {
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.06, 0.2),
        new THREE.MeshBasicMaterial({ color: gi === 2 ? "#B91C1C" : "#38BDF8" })
      );
      tick.position.set(4.9, gy, 3.1);
      house.add(tick);
    });

    // Sculpted Multi-Cluster Architectural Trees (Emerald foliage)
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#0F766E", roughness: 0.72 });
    [
      [-6.2, 2.2, 1.0],
      [-6.5, -2.4, 1.15],
      [6.4, -2.3, 0.92]
    ].forEach(([tx, tz, scale]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * scale, 0.16 * scale, 1.5 * scale, 10), trunkMat);
      trunk.position.set(tx, 0.75 * scale, tz);
      trunk.castShadow = true;
      house.add(trunk);

      const blobs: [number, number, number, number][] = [
        [0, 2.1, 0, 1.05],
        [0.45, 1.75, 0.35, 0.72],
        [-0.42, 1.82, -0.3, 0.78]
      ];
      blobs.forEach(([bx, by, bz, br]) => {
        const sp = new THREE.Mesh(new THREE.IcosahedronGeometry(br * scale, 1), leafMat);
        sp.position.set(tx + bx * scale, by * scale, tz + bz * scale);
        sp.castShadow = true;
        house.add(sp);
      });
    });

    // Minimalist Glassy Neighbor Context Blocks
    const neighborMat = new THREE.MeshStandardMaterial({
      color: "#1E293B",
      transparent: true,
      opacity: 0.38,
      roughness: 0.88
    });
    [
      [-12.2, -7.2, 4.8, 8.6, 5.2],
      [12.4, -6.0, 5.4, 6.2, 5.0],
      [-10.8, 7.6, 4.4, 4.8, 4.2],
      [11.8, 7.5, 5.0, 6.8, 4.6]
    ].forEach(([nx, nz, w, h, dep]) => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(w, h, dep), neighborMat);
      blk.position.set(nx, h / 2, nz);
      blk.receiveShadow = true;
      house.add(blk, addArchitecturalEdges(blk, "#334155", 0.3));
    });

    // Volumetric glowing 3D Sun Sprite + Sky Trajectory Arc
    const arcPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const ang = t * Math.PI;
      const radiusArc = 14.5;
      arcPoints.push(new THREE.Vector3(Math.cos(ang) * radiusArc, Math.sin(ang) * 8.4 + 1.6, Math.sin(ang) * 4.5));
    }
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
    const arcMat = new THREE.LineDashedMaterial({ color: "#FACC15", dashSize: 0.45, gapSize: 0.35, transparent: true, opacity: 0.55 });
    const arcLine = new THREE.Line(arcGeo, arcMat);
    arcLine.computeLineDistances();
    scene.add(arcLine);

    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createSolarGlowTexture(),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      })
    );
    sunSprite.scale.set(4.8, 4.8, 1);
    scene.add(sunSprite);

    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 24, 24),
      new THREE.MeshBasicMaterial({ color: "#FFFDF0" })
    );
    scene.add(sunCore);

    // Animated 3D Flood Water Mesh + Glowing Shoreline Ring (Act 2)
    const waterGeo = new THREE.PlaneGeometry(36, 36, 30, 30);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#0EA5E9",
      emissive: "#0284C7",
      emissiveIntensity: 0.58,
      transparent: true,
      opacity: 0.0,
      roughness: 0.12,
      metalness: 0.3,
      side: THREE.DoubleSide
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = -0.5;
    scene.add(waterMesh);
    const baseWaterPos = waterGeo.attributes.position.array.slice() as Float32Array;

    // Animated Acoustic / Subsoil Wave Rings (Act 3)
    const noiseRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const nr = new THREE.Mesh(
        new THREE.RingGeometry(5.1, 5.34, 72),
        new THREE.MeshBasicMaterial({ color: "#38BDF8", side: THREE.DoubleSide, transparent: true, opacity: 0 })
      );
      nr.rotation.x = -Math.PI / 2;
      nr.position.y = 0.08 + i * 0.03;
      scene.add(nr);
      noiseRings.push(nr);
    }

    const onResize = () => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      if (e.key === "ArrowLeft") dragState.current.yawOffset += 0.16;
      else if (e.key === "ArrowRight") dragState.current.yawOffset -= 0.16;
      else if (e.key === "ArrowUp") dragState.current.pitchOffset = Math.min(0.85, dragState.current.pitchOffset + 0.1);
      else if (e.key === "ArrowDown") dragState.current.pitchOffset = Math.max(-0.35, dragState.current.pitchOffset - 0.1);
    };
    window.addEventListener("keydown", onKeyDown);

    let animId = 0;
    let curYaw = 0.65;
    let curPitch = 0.48;
    let frameCount = 0;
    const t0 = performance.now();

    const tick = () => {
      animId = requestAnimationFrame(tick);
      const t = (performance.now() - t0) * 0.001;
      const p = progressRef.current;

      const scrollYaw = 0.55 + p * 1.9 + Math.sin(t * 0.16) * 0.08;
      const scrollPitch = p < 0.2 ? 0.45 : p < 0.55 ? 0.56 : 0.42;

      const targetYaw = scrollYaw + dragState.current.yawOffset;
      const targetPitch = Math.max(0.2, Math.min(1.3, scrollPitch + dragState.current.pitchOffset));

      curYaw += (targetYaw - curYaw) * 0.08;
      curPitch += (targetPitch - curPitch) * 0.08;

      if (frameCount % 10 === 0) {
        setAngles({
          x: Math.round((curPitch * 180) / Math.PI),
          y: Math.round((((curYaw * 180) / Math.PI) % 360 + 360) % 360)
        });
      }
      frameCount++;

      const radius = window.innerWidth < 768 ? 26 : 22.5;
      camera.position.set(
        Math.sin(curYaw) * Math.cos(curPitch) * radius,
        Math.sin(curPitch) * radius,
        Math.cos(curYaw) * Math.cos(curPitch) * radius
      );
      const desktopShift = window.innerWidth >= 900 ? Math.max(0, 1 - p * 3.4) * -3.6 : 0;
      camera.lookAt(desktopShift, 2.5, 0);

      const sunPhase = Math.max(0.18, Math.min(0.84, 0.26 + p * 0.65 + Math.sin(t * 0.45) * 0.06));
      const sunAng = sunPhase * Math.PI;
      const sx = Math.cos(sunAng) * 14.5;
      const sy = Math.sin(sunAng) * 8.4 + 1.6;
      const sz = Math.sin(sunAng) * 4.5;
      sunSprite.position.set(sx, sy, sz);
      sunCore.position.set(sx, sy, sz);
      sunLight.position.set(sx, sy, sz);

      const waterAct = p >= 0.26 && p <= 0.68 ? Math.sin(((p - 0.26) / 0.42) * Math.PI) : 0;
      const targetWaterOp = waterAct * 0.62;
      waterMat.opacity += (targetWaterOp - waterMat.opacity) * 0.09;
      const targetWaterY = waterAct > 0.05 ? 0.28 + waterAct * 1.18 : -0.6;
      waterMesh.position.y += (targetWaterY - waterMesh.position.y) * 0.09;

      if (waterMat.opacity > 0.03) {
        const pos = waterGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const bx = baseWaterPos[i * 3];
          const bz = baseWaterPos[i * 3 + 2];
          pos.setY(i, Math.sin(bx * 0.48 + t * 2.2) * 0.085 + Math.cos(bz * 0.42 + t * 1.7) * 0.065);
        }
        pos.needsUpdate = true;
      }

      const pulseAct = p >= 0.54 && p <= 0.9 ? Math.sin(((p - 0.54) / 0.36) * Math.PI) : 0;
      subsoilMat.opacity += (pulseAct * 0.6 - subsoilMat.opacity) * 0.08;
      noiseRings.forEach((nr, idx) => {
        const cyc = (t * 0.55 + idx * 0.33) % 1;
        const sc = 0.85 + cyc * 1.9;
        nr.scale.set(sc, sc, 1);
        (nr.material as THREE.MeshBasicMaterial).opacity = pulseAct * (1 - cyc) * 0.58;
      });

      renderer.render(scene, camera);
    };

    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragState.current.active = true;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - camLast(dragState.current.lastX);
    const dy = e.clientY - dragState.current.lastY;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    dragState.current.yawOffset -= dx * 0.009;
    dragState.current.pitchOffset = Math.max(-0.4, Math.min(0.85, dragState.current.pitchOffset + dy * 0.007));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragState.current.active = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  if (webglFailed) {
    return (
      <div className="hero-3d-fallback" aria-hidden="true">
        <svg viewBox="0 0 600 420" width="100%" height="100%">
          <rect width="600" height="420" fill="#0B1220" />
          <path d="M90 280 Q300 60 510 280" fill="none" stroke="#FACC15" strokeDasharray="5 5" strokeOpacity="0.6" />
          <circle cx="395" cy="145" r="14" fill="#FEF08A" />
          <polygon points="180,290 300,235 420,290 420,350 180,350" fill="#F8FAFC" opacity="0.92" />
          <polygon points="180,290 300,235 420,290" fill="#1446A0" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`hero-3d-canvas ${dragging ? "is-dragging" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      title="Arrastra en X e Y o usa las flechas del teclado para rotar la maqueta 3D"
    >
      <div className="hero-3d-hud" aria-hidden="true">
        <span className="hud-dot" />
        <span>3D · X {angles.x}° · Y {angles.y}°</span>
      </div>
    </div>
  );
};

function camLast(v: number) {
  return v;
}
