import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// =========================================================================
// PROCEDURAL MEDICAL & ROBOTICS TEXTURES
// =========================================================================
function createBoneTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ece4d2";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle cortical bone pores and mineral mottling
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    ctx.fillStyle = i % 3 === 0 ? "rgba(180, 162, 134, 0.25)" : "rgba(255, 252, 245, 0.3)";
    ctx.beginPath();
    ctx.arc(px, py, 1 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(165, 146, 118, 0.16)";
  ctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(90, y + 3, 170, y - 3, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTumourTexture(greyClinical = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = greyClinical ? "#8b7d82" : "#d95f76";
  ctx.fillRect(0, 0, 256, 256);

  // Lobular cellular mottling
  for (let i = 0; i < 160; i++) {
    const px = Math.abs((Math.sin(i * 23.1) * 913.7) % 1) * 256;
    const py = Math.abs((Math.sin(i * 51.7) * 613.3) % 1) * 256;
    ctx.fillStyle = greyClinical
      ? i % 2 === 0
        ? "rgba(110, 92, 98, 0.38)"
        : "rgba(175, 152, 156, 0.28)"
      : i % 2 === 0
        ? "rgba(155, 28, 62, 0.38)"
        : "rgba(253, 164, 175, 0.32)";
    ctx.beginPath();
    ctx.arc(px, py, 5 + (i % 9), 0, Math.PI * 2);
    ctx.fill();
  }

  // Angiogenic micro-capillaries
  ctx.strokeStyle = greyClinical ? "rgba(140, 35, 50, 0.45)" : "rgba(125, 15, 38, 0.55)";
  ctx.lineWidth = 1.4;
  for (let v = 0; v < 28; v++) {
    const sx = (v * 37) % 256;
    const sy = (v * 73) % 256;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 18, sy - 14, sx + 32, sy + 12);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDrapeTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2b6cb0";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  for (let i = 0; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function setupCanvas(container, camPos = [0, 3.2, 4.8]) {
  const w = Math.max(container.clientWidth, 320);
  const h = Math.max(container.clientHeight, 360);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.className = "webgl";
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.05, 100);
  camera.position.set(...camPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.2));
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
  keyLight.position.set(4.5, 7.5, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  const ro = new ResizeObserver(() => {
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw > 0 && ch > 0) {
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    }
  });
  ro.observe(container);

  return { renderer, scene, camera, controls, keyLight };
}

// =========================================================================
// REALISTIC SCULPTED LUMBAR VERTEBRA, DISCS, NERVES & ORGANIC TUMOURS
// =========================================================================
function createRealisticVertebraMesh(boneMat, scale = 1.0) {
  const vGroup = new THREE.Group();

  // Kidney-bean shaped lumbar vertebral body (extruded & beveled)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, -0.22 * scale);
  bodyShape.bezierCurveTo(0.32 * scale, -0.26 * scale, 0.36 * scale, 0.16 * scale, 0.16 * scale, 0.24 * scale);
  bodyShape.bezierCurveTo(0.06 * scale, 0.19 * scale, -0.06 * scale, 0.19 * scale, -0.16 * scale, 0.24 * scale);
  bodyShape.bezierCurveTo(-0.36 * scale, 0.16 * scale, -0.32 * scale, -0.26 * scale, 0, -0.22 * scale);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.36 * scale,
    bevelEnabled: true,
    bevelThickness: 0.045 * scale,
    bevelSize: 0.035 * scale,
    bevelSegments: 4
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, boneMat);
  bodyMesh.rotation.y = Math.PI / 2;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  vGroup.add(bodyMesh);

  // Vertebral Arch (Left & Right Pedicles + Curved Laminae forming real Spinal Canal!)
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02 * scale, -0.20 * scale),
    new THREE.Vector3(0, 0.22 * scale, -0.25 * scale),
    new THREE.Vector3(0, 0.38 * scale, 0),
    new THREE.Vector3(0, 0.22 * scale, 0.25 * scale),
    new THREE.Vector3(0, 0.02 * scale, 0.20 * scale)
  ]);
  const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 22, 0.065 * scale, 10, false), boneMat);
  archMesh.position.y = 0.04 * scale;
  archMesh.castShadow = true;
  vGroup.add(archMesh);

  // Blade-like Spinous Process projecting posteriorly (upward in prone surgical box)
  const spShape = new THREE.Shape();
  spShape.moveTo(-0.08 * scale, 0);
  spShape.lineTo(0.12 * scale, 0.02 * scale);
  spShape.lineTo(0.05 * scale, 0.34 * scale);
  spShape.lineTo(-0.14 * scale, 0.30 * scale);
  spShape.closePath();
  const spGeo = new THREE.ExtrudeGeometry(spShape, {
    depth: 0.07 * scale,
    bevelEnabled: true,
    bevelThickness: 0.02 * scale,
    bevelSize: 0.02 * scale,
    bevelSegments: 2
  });
  spGeo.center();
  const spinous = new THREE.Mesh(spGeo, boneMat);
  spinous.position.set(0.04 * scale, 0.48 * scale, 0);
  spinous.castShadow = true;
  vGroup.add(spinous);

  // Winged Transverse Processes (left & right) + Superior Articular Facets
  [-1, 1].forEach((side) => {
    const tpCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.22 * scale, side * 0.18 * scale),
      new THREE.Vector3(-0.04 * scale, 0.25 * scale, side * 0.36 * scale),
      new THREE.Vector3(-0.08 * scale, 0.23 * scale, side * 0.48 * scale)
    ]);
    const tp = new THREE.Mesh(new THREE.TubeGeometry(tpCurve, 10, 0.045 * scale, 8, false), boneMat);
    tp.castShadow = true;
    vGroup.add(tp);

    const facet = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 10, 10), boneMat);
    facet.scale.set(1.1, 1.3, 0.7);
    facet.position.set(-0.12 * scale, 0.32 * scale, side * 0.18 * scale);
    vGroup.add(facet);
  });

  return vGroup;
}

function createOrganicTumourMesh(radius, tumourMat, seed = 1) {
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Multi-frequency organic lobulation
    const n1 = Math.sin(v.x * 16 + seed) * Math.cos(v.y * 14 - seed) * 0.22;
    const n2 = Math.sin(v.z * 22 + seed * 2.1) * 0.12;
    const disp = 1 + n1 + n2;
    v.multiplyScalar(disp);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, tumourMat);
  mesh.castShadow = true;
  return mesh;
}

function buildRealisticSpineUnit({ transparentBones = false, greyTumours = false, includeBox = true, includeTorsoContext = false } = {}) {
  const root = new THREE.Group();
  const boneTex = createBoneTexture();
  const tumourTex = createTumourTexture(greyTumours);

  const boneMat = new THREE.MeshPhysicalMaterial({
    map: boneTex,
    color: 0xf7f2e7,
    roughness: 0.48,
    clearcoat: 0.15,
    transparent: transparentBones,
    opacity: transparentBones ? 0.26 : 1.0
  });

  const discMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    roughness: 0.32,
    clearcoat: 0.45,
    transparent: true,
    opacity: 0.88
  });

  const nerveMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    emissive: 0xb45309,
    emissiveIntensity: 0.22,
    roughness: 0.3,
    clearcoat: 0.55
  });

  const duraMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.22,
    roughness: 0.15
  });

  const tumourMat = new THREE.MeshPhysicalMaterial({
    map: tumourTex,
    roughness: 0.28,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    sheen: 0.4,
    sheenColor: new THREE.Color(greyClinicalColor(greyTumours))
  });

  // Surgical phantom housing box (used in Hero, Endoscope, Robot)
  if (includeBox) {
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.3 });
    const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.85), housingMat);
    trayFloor.position.y = 0.07;
    trayFloor.receiveShadow = true;
    root.add(trayFloor);

    const walls = [
      [2.65, 0.62, 0.1, 0, 0.35, 0.88],
      [2.65, 0.62, 0.1, 0, 0.35, -0.88],
      [0.1, 0.62, 1.85, -1.28, 0.35, 0],
      [0.1, 0.62, 1.85, 1.28, 0.35, 0]
    ];
    walls.forEach(([w, h, d, x, y, z]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), housingMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      root.add(m);
    });

    // Translucent silicone tissue bed & fascia inside box
    const tissueBed = new THREE.Mesh(
      new THREE.BoxGeometry(2.42, 0.24, 1.62),
      new THREE.MeshPhysicalMaterial({ color: 0x4b242c, roughness: 0.45, clearcoat: 0.35, transparent: true, opacity: 0.86 })
    );
    tissueBed.position.y = 0.26;
    root.add(tissueBed);
  }

  // Layer Groups (for ZygoteBody / Innerbody style inspection!)
  const skinGroup = new THREE.Group();
  const skeletonGroup = new THREE.Group();
  const spineGroup = new THREE.Group();
  const nervesGroup = new THREE.Group();
  const vesselsGroup = new THREE.Group();
  root.add(skinGroup, skeletonGroup, spineGroup, nervesGroup, vesselsGroup);

  if (includeTorsoContext) {
    // Translucent anatomical torso silhouette (ZygoteBody reference)
    const torsoPts = [
      new THREE.Vector2(0.01, -0.2),
      new THREE.Vector2(0.95, -0.15),
      new THREE.Vector2(0.86, 0.55),
      new THREE.Vector2(0.76, 1.05),
      new THREE.Vector2(0.92, 1.65),
      new THREE.Vector2(1.05, 2.05),
      new THREE.Vector2(0.45, 2.35),
      new THREE.Vector2(0.01, 2.4)
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 28);
    torsoGeo.rotateZ(-Math.PI / 2);
    torsoGeo.scale(1.05, 0.68, 0.92);
    const torsoMesh = new THREE.Mesh(
      torsoGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xe6b89c,
        transparent: true,
        opacity: 0.16,
        roughness: 0.6,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    torsoMesh.position.set(1.05, 0.65, 0);
    skinGroup.add(torsoMesh);

    // Lower Ribcage Arches + Iliac Pelvis Crest (Innerbody skelfov reference!)
    [-1, 1].forEach((side) => {
      // 3 lower floating/false ribs framing upper lumbar region
      for (let r = 0; r < 3; r++) {
        const ribCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.85 - r * 0.25, 0.62, side * 0.15),
          new THREE.Vector3(-0.9 - r * 0.25, 0.42, side * (0.68 + r * 0.08)),
          new THREE.Vector3(-0.75 - r * 0.25, 0.12, side * (0.55 + r * 0.08))
        ]);
        const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 16, 0.042, 8, false), boneMat);
        skeletonGroup.add(rib);
      }

      // Iliac Pelvis Wing framing L5-Sacrum
      const iliumCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.18, 0.62, side * 0.22),
        new THREE.Vector3(1.38, 0.56, side * 0.68),
        new THREE.Vector3(1.56, 0.25, side * 0.82),
        new THREE.Vector3(1.36, 0.05, side * 0.55)
      ]);
      const ilium = new THREE.Mesh(new THREE.TubeGeometry(iliumCurve, 18, 0.09, 10, false), boneMat);
      skeletonGroup.add(ilium);
    });

    // Sacrum wedge at base of L5
    const sacrum = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 6), boneMat);
    sacrum.rotation.z = -Math.PI / 2;
    sacrum.scale.set(1, 1, 0.55);
    sacrum.position.set(1.26, 0.46, 0);
    skeletonGroup.add(sacrum);
  }

  // Build 4 Lumbar Vertebrae (L2–L5) or 3 (L3–L5) inside box
  const xPositions = includeBox ? [-0.66, 0, 0.66] : [-0.88, -0.30, 0.28, 0.86];
  const vertebrae = [];
  xPositions.forEach((x, idx) => {
    const v = createRealisticVertebraMesh(boneMat, 1.0);
    // Natural lumbar lordosis curve!
    const archY = 0.52 + Math.sin(((idx + 0.5) / xPositions.length) * Math.PI) * 0.06;
    v.position.set(x, archY, 0);
    spineGroup.add(v);
    vertebrae.push(v);

    if (idx < xPositions.length - 1) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 20), discMat);
      disc.rotation.z = Math.PI / 2;
      disc.scale.set(1, 1, 1.2);
      disc.position.set((x + xPositions[idx + 1]) / 2, archY, 0);
      spineGroup.add(disc);
    }
  });

  // Spinal Cord + Dural Sac + Cauda Equina Nerve Roots
  const cordLen = includeBox ? 2.18 : 2.55;
  const duralSac = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, cordLen, 18), duraMat);
  duralSac.rotation.z = Math.PI / 2;
  duralSac.position.set(0, 0.72, 0);
  nervesGroup.add(duralSac);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.055, cordLen, 16), nerveMat);
  cord.rotation.z = Math.PI / 2;
  cord.position.set(0, 0.72, 0);
  cord.userData = { kind: "nerve", label: "Spinal Cord & Cauda Equina" };
  nervesGroup.add(cord);

  const nerveBranches = [];
  [-0.36, 0.34].forEach((nx) => {
    [-1, 1].forEach((side) => {
      const nrCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(nx - 0.12, 0.72, 0),
        new THREE.Vector3(nx + 0.04, 0.68, side * 0.24),
        new THREE.Vector3(nx + 0.18, 0.52, side * 0.58)
      ]);
      const br = new THREE.Mesh(new THREE.TubeGeometry(nrCurve, 14, 0.026, 8, false), nerveMat);
      br.userData = { kind: "nerve", label: "Lumbar Nerve Root" };
      nervesGroup.add(br);
      nerveBranches.push(br);
    });
  });

  // Realistic Tortuous Arteries & Veins (Abdominal Aorta / Epidural Plexus)
  const arteryMat = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.28, clearcoat: 0.55 });
  const veinMat = new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.32, clearcoat: 0.5 });

  const arteryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, 0.42, 0.42),
    new THREE.Vector3(-0.35, 0.48, 0.46),
    new THREE.Vector3(0.35, 0.45, 0.42),
    new THREE.Vector3(1.05, 0.40, 0.48)
  ]);
  const veinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, 0.42, -0.40),
    new THREE.Vector3(-0.35, 0.46, -0.44),
    new THREE.Vector3(0.35, 0.44, -0.38),
    new THREE.Vector3(1.05, 0.40, -0.45)
  ]);
  vesselsGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(arteryCurve, 22, 0.048, 10, false), arteryMat),
    new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 22, 0.052, 10, false), veinMat)
  );

  // 3 Lobulated Organic Tumours nestled beside vertebrae & nerve roots
  const tumourConfigs = [
    { pos: [-0.34, 0.78, -0.17], radius: 0.145, name: "Tumour A (L3–L4 Lateral)", seed: 1.2 },
    { pos: [0.33, 0.75, 0.22], radius: 0.135, name: "Tumour B (L4–L5 Foraminal)", seed: 3.7 },
    { pos: [0.02, 0.87, -0.19], radius: 0.125, name: "Tumour C (Dorsal Epidural)", seed: 6.4 }
  ];
  const tumours = tumourConfigs.map((cfg, i) => {
    const mesh = createOrganicTumourMesh(cfg.radius, tumourMat, cfg.seed);
    mesh.position.set(...cfg.pos);
    mesh.userData = { kind: "tumour", index: i, name: cfg.name, clicks: 0, removed: false };
    root.add(mesh);
    return mesh;
  });

  return {
    root,
    boneMat,
    nerveMat,
    cord,
    nerveBranches,
    tumours,
    vertebrae,
    layers: { skinGroup, skeletonGroup, spineGroup, nervesGroup, vesselsGroup }
  };
}

function greyClinicalColor(grey) {
  return grey ? 0x9ca3af : 0xfda4af;
}

// =========================================================================
// REALISTIC 7-DOF MEDICAL SURGICAL ROBOTIC MACHINE
// =========================================================================
function buildSurgicalTable() {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
  const drapeMat = new THREE.MeshStandardMaterial({ map: createDrapeTexture(), roughness: 0.82 });

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 3.2), steelMat);
  tableTop.position.set(0.1, -0.12, 0);
  tableTop.receiveShadow = true;

  const drape = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 2.8), drapeMat);
  drape.position.set(0.1, -0.02, 0);
  drape.receiveShadow = true;
  g.add(tableTop, drape);
  return g;
}

// =========================================================================
// 1. HERO 3D PREVIEW (Realistic Spine Box + EndoWrist Robotic Arm)
// =========================================================================
export function createHeroSpineScene(container) {
  const { renderer, scene, camera, controls } = setupCanvas(container, [2.1, 2.3, 3.1]);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  scene.add(buildSurgicalTable());
  const spine = buildRealisticSpineUnit({ includeBox: true, greyTumours: false });
  scene.add(spine.root);

  // Sleek Carbon-Fiber Laparoscopic Arm & LED Ring hovering over spine
  const armGroup = new THREE.Group();
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.28 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.2 });
  const ledRingMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x14b8a6, emissiveIntensity: 1.1 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.035, 1.45, 16), carbonMat);
  const trocar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.18, 16), titaniumMat);
  trocar.position.y = 0.2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 10, 20), ledRingMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.72;
  armGroup.add(shaft, trocar, ring);
  armGroup.position.set(0.15, 1.68, 0.08);
  armGroup.rotation.z = -0.22;
  scene.add(armGroup);

  let rafId = 0;
  let t = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    t += 0.03;
    armGroup.position.y = 1.66 + Math.sin(t) * 0.07;
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    dispose() {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    }
  };
}

// =========================================================================
// 2. STAGE 2 EXPLORE: ZYGOTEBODY / INNERBODY LAYERED ANATOMY INSPECTOR
// =========================================================================
export function createAnatomyInspectorScene(container) {
  const { renderer, scene, camera, controls } = setupCanvas(container, [0.3, 2.1, 3.6]);
  const spine = buildRealisticSpineUnit({ includeBox: false, includeTorsoContext: true, greyTumours: false });
  scene.add(spine.root);

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    setXRay(xray) {
      spine.boneMat.transparent = xray;
      spine.boneMat.opacity = xray ? 0.22 : 1.0;
      spine.boneMat.needsUpdate = true;
    },
    setLayers({ skin, skeleton, nerves, vessels }) {
      spine.layers.skinGroup.visible = skin;
      spine.layers.skeletonGroup.visible = skeleton;
      spine.layers.nervesGroup.visible = nerves;
      spine.layers.vesselsGroup.visible = vessels;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    }
  };
}

// =========================================================================
// 3. STAGE 3 BUILD: REALISTIC ENDOSCOPIC SPINE SURGERY + AI VISION
// =========================================================================
export function createEndoscopeSurgeryScene(container, overlayCanvas, callbacks) {
  const w = Math.max(container.clientWidth, 320);
  const h = Math.max(container.clientHeight, 440);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.className = "webgl";
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e14);
  scene.fog = new THREE.Fog(0x0b0e14, 1.7, 4.4);

  const camera = new THREE.PerspectiveCamera(56, w / h, 0.05, 20);
  let camPos = { x: 0, y: 1.52, z: 1.4 };
  camera.position.set(camPos.x, camPos.y, camPos.z);
  camera.lookAt(0, 0.65, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));

  const scopeLight = new THREE.SpotLight(0xfffbeb, 4.6, 6, Math.PI / 4, 0.45, 1.2);
  scopeLight.position.copy(camera.position);
  const lightTarget = new THREE.Object3D();
  lightTarget.position.set(0, 0.65, 0);
  scene.add(scopeLight, lightTarget);
  scopeLight.target = lightTarget;

  const spine = buildRealisticSpineUnit({ includeBox: true, greyTumours: true });
  scene.add(spine.root);

  let aiEnabled = false;
  let aiSamples = 150;
  let dimMode = false;
  let stickyMode = false;
  let nerveFlash = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  renderer.domElement.addEventListener("pointerdown", (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [...spine.tumours.filter((t) => !t.userData.removed), spine.cord, ...spine.nerveBranches];
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length === 0) return;

    const hitObj = hits[0].object;
    if (hitObj.userData.kind === "nerve") {
      nerveFlash = 24;
      if (callbacks.onNerveHit) callbacks.onNerveHit();
    } else if (hitObj.userData.kind === "tumour") {
      hitObj.userData.clicks += 1;
      const needed = stickyMode ? 2 : 1;
      if (hitObj.userData.clicks >= needed) {
        hitObj.userData.removed = true;
        hitObj.visible = false;
        const remaining = spine.tumours.filter((t) => !t.userData.removed).length;
        if (callbacks.onTumourRemoved) callbacks.onTumourRemoved(hitObj.userData.name, remaining);
      } else {
        hitObj.scale.multiplyScalar(0.75);
        if (callbacks.onStickyPartial) callbacks.onStickyPartial(hitObj.userData.name);
      }
    }
  });

  const ro = new ResizeObserver(() => {
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw > 0 && ch > 0) {
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      overlayCanvas.width = cw;
      overlayCanvas.height = ch;
    }
  });
  ro.observe(container);
  overlayCanvas.width = w;
  overlayCanvas.height = h;

  function drawAIOverlay() {
    const ctx = overlayCanvas.getContext("2d");
    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    if (!aiEnabled) return;

    const drawBox = (worldPos, boxSize, label, color, conf) => {
      const p = worldPos.clone().project(camera);
      if (p.z > 1) return;
      const sx = (p.x * 0.5 + 0.5) * overlayCanvas.width;
      const sy = (-p.y * 0.5 + 0.5) * overlayCanvas.height;

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(sx - boxSize / 2, sy - boxSize / 2, boxSize, boxSize);

      ctx.fillStyle = color;
      ctx.fillRect(sx - boxSize / 2, sy - boxSize / 2 - 18, 134, 18);
      ctx.fillStyle = "#060b16";
      ctx.font = "bold 11px JetBrains Mono, monospace";
      ctx.fillText(`${label} ${conf}%`, sx - boxSize / 2 + 4, sy - boxSize / 2 - 5);
    };

    spine.tumours.forEach((t, idx) => {
      if (t.userData.removed) return;
      if (aiSamples < 50 && dimMode && idx === 2) return;
      const conf = aiSamples >= 100 ? (dimMode ? 87 : 95) : 62;
      drawBox(t.position, 46, "TUMOUR", "#fb7185", conf - idx * 2);
    });

    drawBox(new THREE.Vector3(0, 0.72, 0), 56, "NERVE_SAFE", "#facc15", 98);
  }

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);

    camera.position.lerp(new THREE.Vector3(camPos.x, camPos.y, camPos.z), 0.12);
    camera.lookAt(camPos.x * 0.45, 0.68, camPos.z * 0.25 - 0.15);
    scopeLight.position.copy(camera.position);
    lightTarget.position.set(camPos.x * 0.45, 0.68, camPos.z * 0.25 - 0.15);
    scopeLight.intensity = dimMode ? 1.5 : 4.6;

    if (nerveFlash > 0) {
      nerveFlash -= 1;
      spine.nerveMat.emissive.setHex(nerveFlash % 4 < 2 ? 0xef4444 : 0xfacc15);
      spine.nerveMat.emissiveIntensity = 1.2;
    } else {
      spine.nerveMat.emissive.setHex(0xb45309);
      spine.nerveMat.emissiveIntensity = 0.22;
    }

    renderer.render(scene, camera);
    drawAIOverlay();
  }
  animate();

  return {
    nudge(dx, dy, dz) {
      camPos.x = THREE.MathUtils.clamp(camPos.x + dx, -0.9, 0.9);
      camPos.y = THREE.MathUtils.clamp(camPos.y + dy, 1.05, 2.1);
      camPos.z = THREE.MathUtils.clamp(camPos.z + dz, 0.25, 1.8);
    },
    setAI(enabled, samples) {
      aiEnabled = enabled;
      aiSamples = samples;
    },
    setDifficulty({ dim, sticky }) {
      dimMode = dim;
      stickyMode = sticky;
    },
    resetTumours() {
      camPos = { x: 0, y: 1.52, z: 1.4 };
      spine.tumours.forEach((t) => {
        t.userData.removed = false;
        t.userData.clicks = 0;
        t.scale.setScalar(1);
        t.visible = true;
      });
    },
    dispose() {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    }
  };
}

// =========================================================================
// 4. STAGE 4 ROBOTICS: 7-DOF MEDICAL SURGICAL ROBOT ARM + ENDOWRIST JAWS
// =========================================================================
export function createRobotArmScene(container, onStatus) {
  const { renderer, scene, camera, controls } = setupCanvas(container, [2.3, 2.75, 4.0]);

  scene.add(buildSurgicalTable());
  const spine = buildRealisticSpineUnit({ includeBox: true, greyTumours: false });
  spine.root.position.set(0.6, 0, 0);
  scene.add(spine.root);

  // Precision Medical Robotics Materials
  const whiteMedicalMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.28, clearcoat: 0.6 });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.3 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.88, roughness: 0.18 });
  const goldServoMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
  const tealHaloMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x14b8a6, emissiveIntensity: 0.85 });

  // Patient-Side Mobile Surgical Cart Pedestal
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-1.65, 0, 0);
  scene.add(cartGroup);

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.24, 24), darkAnodizedMat);
  basePlinth.position.y = 0.12;
  basePlinth.castShadow = true;
  const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 10, 32), tealHaloMat);
  statusRing.rotation.x = Math.PI / 2;
  statusRing.position.y = 0.24;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 20), whiteMedicalMat);
  column.position.y = 0.42;
  cartGroup.add(basePlinth, statusRing, column);

  // Joint 1: Rotating Yaw Turret
  const yawPivot = new THREE.Group();
  yawPivot.position.set(-1.65, 0.65, 0);
  scene.add(yawPivot);

  const turretHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.28, 22), darkAnodizedMat);
  const turretCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 22), goldServoMat);
  turretCollar.position.y = 0.14;
  yawPivot.add(turretHousing, turretCollar);

  // Joint 2: Twin Parallel-Linkage Shoulder Boom
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.set(0, 0.18, 0);
  yawPivot.add(shoulderPivot);

  const shoulderDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.44, 18), titaniumMat);
  shoulderDrum.rotation.x = Math.PI / 2;
  shoulderPivot.add(shoulderDrum);

  [-0.14, 0.14].forEach((zOff) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.08), whiteMedicalMat);
    rail.position.set(0, 0.75, zOff);
    rail.castShadow = true;
    shoulderPivot.add(rail);
  });
  const actuatorCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.25, 14), darkAnodizedMat);
  actuatorCyl.position.set(0, 0.72, 0);
  shoulderPivot.add(actuatorCyl);

  // Joint 3: Articulated Elbow & Carbon-Fiber Surgical Forearm
  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, 1.5, 0);
  shoulderPivot.add(elbowPivot);

  const elbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.38, 18), goldServoMat);
  elbowDrum.rotation.x = Math.PI / 2;
  elbowPivot.add(elbowDrum);

  const foreArmHousing = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 0.22), whiteMedicalMat);
  foreArmHousing.position.x = 0.88;
  foreArmHousing.castShadow = true;
  const foreArmStrip = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.05, 0.24), tealHaloMat);
  foreArmStrip.position.x = 0.88;
  elbowPivot.add(foreArmHousing, foreArmStrip);

  // EndoWrist Gimbal + Trocar Cannula + Dual Animated Micro-Jaws + Coaxial Cold Light
  const wristMount = new THREE.Group();
  wristMount.position.set(1.76, -0.06, 0);
  elbowPivot.add(wristMount);

  const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), titaniumMat);
  const cannula = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.72, 16), darkAnodizedMat);
  cannula.position.y = -0.38;

  const coldLightRing = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 10, 18), tealHaloMat);
  coldLightRing.rotation.x = Math.PI / 2;
  coldLightRing.position.y = -0.72;

  const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.03), titaniumMat);
  jawL.position.set(-0.025, -0.78, 0);
  const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.03), titaniumMat);
  jawR.position.set(0.025, -0.78, 0);

  const tipMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.9 })
  );
  tipMarker.position.y = -0.82;

  wristMount.add(gimbal, cannula, coldLightRing, jawL, jawR, tipMarker);

  // Flexible corrugated cable conduit curving from turret to forearm
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(-0.32, 0.95, 0.18),
    new THREE.Vector3(0.45, 1.56, 0.16)
  ]);
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 20, 0.038, 10, false),
    darkAnodizedMat
  );
  yawPivot.add(cableMesh);

  const joints = { yaw: 0.0, shoulder: -0.25, elbow: -0.25 };
  let extractedCount = 0;
  let jawPinchTimer = 0;

  function applyJoints() {
    yawPivot.rotation.y = joints.yaw;
    shoulderPivot.rotation.z = joints.shoulder;
    elbowPivot.rotation.z = joints.elbow;
  }
  applyJoints();

  function getTipWorldPos() {
    const v = new THREE.Vector3();
    tipMarker.getWorldPosition(v);
    return v;
  }

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    applyJoints();

    if (jawPinchTimer > 0) {
      jawPinchTimer -= 1;
      const pinch = Math.sin((jawPinchTimer / 22) * Math.PI) * 0.35;
      jawL.rotation.z = -pinch;
      jawR.rotation.z = pinch;
    } else {
      jawL.rotation.z = 0.2;
      jawR.rotation.z = -0.2;
    }

    const tip = getTipWorldPos();
    let nearTumour = null;
    spine.tumours.forEach((t) => {
      if (t.userData.removed) return;
      const wp = new THREE.Vector3();
      t.getWorldPosition(wp);
      if (tip.distanceTo(wp) < 0.38) nearTumour = t;
    });
    tipMarker.material.color.setHex(nearTumour ? 0xfacc15 : 0x10b981);
    tipMarker.material.emissive.setHex(nearTumour ? 0xfacc15 : 0x10b981);

    // Physical USB/Bluetooth Gamepad polling
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.2) joints.yaw = THREE.MathUtils.clamp(joints.yaw - pad.axes[0] * 0.03, -0.75, 0.75);
      if (Math.abs(pad.axes[1]) > 0.2) joints.shoulder = THREE.MathUtils.clamp(joints.shoulder - pad.axes[1] * 0.025, -0.9, 0.3);
      if (Math.abs(pad.axes[3]) > 0.2) joints.elbow = THREE.MathUtils.clamp(joints.elbow - pad.axes[3] * 0.025, -0.9, 0.5);
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    move(dyaw, dsh, del) {
      joints.yaw = THREE.MathUtils.clamp(joints.yaw + dyaw, -0.75, 0.75);
      joints.shoulder = THREE.MathUtils.clamp(joints.shoulder + dsh, -0.9, 0.35);
      joints.elbow = THREE.MathUtils.clamp(joints.elbow + del, -0.95, 0.5);
      if (onStatus) onStatus(joints, extractedCount);
    },
    grabTumour() {
      jawPinchTimer = 22;
      const tip = getTipWorldPos();
      let grabbed = null;
      spine.tumours.forEach((t) => {
        if (t.userData.removed) return;
        const wp = new THREE.Vector3();
        t.getWorldPosition(wp);
        if (tip.distanceTo(wp) < 0.44) grabbed = t;
      });
      if (grabbed) {
        grabbed.userData.removed = true;
        grabbed.visible = false;
        extractedCount += 1;
        if (onStatus) onStatus(joints, extractedCount, grabbed.userData.name);
        return grabbed.userData.name;
      }
      return null;
    },
    reset() {
      joints.yaw = 0;
      joints.shoulder = -0.25;
      joints.elbow = -0.25;
      extractedCount = 0;
      spine.tumours.forEach((t) => {
        t.userData.removed = false;
        t.visible = true;
      });
      if (onStatus) onStatus(joints, 0);
    },
    dispose() {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    }
  };
}
