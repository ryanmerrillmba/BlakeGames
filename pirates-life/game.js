(() => {
  const container = document.getElementById('game-container');
  const statusMsg = document.getElementById('status-msg');
  const modeBadge = document.getElementById('mode-badge');
  const krakenPill = document.getElementById('kraken-pill');
  const enemyPill = document.getElementById('enemy-pill');
  const cannonBtn = document.getElementById('btn-horn');
  const slashBtn = document.getElementById('btn-slash');
  const modeBtn = document.getElementById('btn-spin');

  if (!container || typeof THREE === 'undefined') {
    if (statusMsg) statusMsg.textContent = '⚓ Loading Pirate Cove 3D...';
    return;
  }

  // --- Renderer ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd8a882, 0.0062);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 320);

  // --- Procedural PBR Textures ---
  function makeWoodTexture(baseHex, grainHex, planks) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    const rowH = 256 / planks;
    for (let r = 0; r < planks; r++) {
      const y0 = r * rowH;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,220,170,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y0, 256, rowH);
      ctx.strokeStyle = grainHex;
      ctx.lineWidth = 1.4;
      for (let g = 0; g < 8; g++) {
        ctx.beginPath();
        const gy = y0 + (g + 0.5) * (rowH / 8);
        for (let x = 0; x <= 256; x += 16) {
          const wy = gy + Math.sin(x * 0.04 + r * 2.1 + g) * 2.0;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(15,8,3,0.72)';
      ctx.fillRect(0, y0, 256, 2.2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeSailTexture(withSkull, topCol = '#e5dac1', botCol = '#c5b190') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(40,25,18,0.22)';
    ctx.lineWidth = 2;
    for (let x = 64; x < 512; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    for (let y = 96; y < 512; y += 96) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    if (withSkull) {
      ctx.save();
      ctx.translate(256, 250);
      ctx.fillStyle = 'rgba(20, 18, 22, 0.88)';
      ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#efe7d5'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-100, -30); ctx.lineTo(100, 86); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(100, -30); ctx.lineTo(-100, 86); ctx.stroke();
      ctx.fillStyle = '#f3ecdc';
      ctx.beginPath(); ctx.ellipse(0, -24, 60, 54, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-32, 16, 64, 40);
      ctx.fillStyle = '#18161a';
      ctx.beginPath(); ctx.arc(-23, -18, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(23, -18, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(-9, 16); ctx.lineTo(9, 16); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeSandTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dec48a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,215,0.22)' : 'rgba(145,112,62,0.18)';
      ctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    return tex;
  }

  const oakTex = makeWoodTexture('#5c3419', 'rgba(28,14,5,0.45)', 8);
  oakTex.repeat.set(2, 2);
  const darkOakTex = makeWoodTexture('#2e180a', 'rgba(10,5,2,0.55)', 10);
  const deckTex = makeWoodTexture('#7c532e', 'rgba(42,24,10,0.42)', 12);
  deckTex.repeat.set(2, 4);

  const oakMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.78 });
  const darkOakMat = new THREE.MeshStandardMaterial({ map: darkOakTex, roughness: 0.82 });
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.74 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.25, metalness: 0.86 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xa68757, roughness: 0.95 });
  const sailMat = new THREE.MeshStandardMaterial({ map: makeSailTexture(false), roughness: 0.9, side: THREE.DoubleSide });
  const skullSailMat = new THREE.MeshStandardMaterial({ map: makeSailTexture(true), roughness: 0.88, side: THREE.DoubleSide });
  const enemySailMat = new THREE.MeshStandardMaterial({ map: makeSailTexture(true, '#7f1d1d', '#450a0a'), roughness: 0.88, side: THREE.DoubleSide });
  const sandMat = new THREE.MeshStandardMaterial({ map: makeSandTexture(), roughness: 0.92 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x356b2c, roughness: 0.88 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c5955, roughness: 0.94, flatShading: true });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x29752b, roughness: 0.65, side: THREE.DoubleSide });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe28a, emissive: 0xff9d2e, emissiveIntensity: 2.2, roughness: 0.2 });

  // Realistic human pirate materials
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8a37f, roughness: 0.62 });
  const skinDarkMat = new THREE.MeshStandardMaterial({ color: 0x9b6b4c, roughness: 0.64 });
  const coatRedMat = new THREE.MeshStandardMaterial({ color: 0x8a1c1e, roughness: 0.78 });
  const coatNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e2d4d, roughness: 0.8 });
  const coatBlackMat = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.76 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd1, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3a2f26, roughness: 0.86 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x231710, roughness: 0.55 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x2a1b12, roughness: 0.9 });

  // Glistening Giant Kraken Squid Monster materials
  const krakenSkinMat = new THREE.MeshStandardMaterial({ color: 0x4f132b, roughness: 0.22, metalness: 0.14 });
  const krakenSuckerMat = new THREE.MeshStandardMaterial({ color: 0xc98c8a, roughness: 0.36 });

  // --- Golden-Hour Sky & Lighting ---
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64; skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const sgrad = sctx.createLinearGradient(0, 0, 0, 256);
  sgrad.addColorStop(0.0, '#1d467a');
  sgrad.addColorStop(0.34, '#4a7ba8');
  sgrad.addColorStop(0.5, '#f2aa6b');
  sgrad.addColorStop(0.56, '#ffd49b');
  sgrad.addColorStop(0.64, '#1c4f6b');
  sgrad.addColorStop(1.0, '#0a2235');
  sctx.fillStyle = sgrad; sctx.fillRect(0, 0, 64, 256);
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(240, 24, 16),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCanvas), side: THREE.BackSide, fog: false })
  ));

  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(7.5, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff0c2, fog: false }));
  sunDisc.position.set(95, 36, -125);
  scene.add(sunDisc);

  scene.add(new THREE.HemisphereLight(0xffe7c2, 0x16425b, 0.88));
  const sunLight = new THREE.DirectionalLight(0xffd79e, 1.85);
  sunLight.position.set(55, 34, -65);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 180;
  const sd = 55;
  sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // --- Animated Sunlit Ocean ---
  const oceanGeo = new THREE.PlaneGeometry(300, 300, 86, 86);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanPosAttr = oceanGeo.attributes.position;
  const oceanColors = new Float32Array(oceanPosAttr.count * 3);
  oceanGeo.setAttribute('color', new THREE.BufferAttribute(oceanColors, 3));
  const ocean = new THREE.Mesh(oceanGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.22 }));
  ocean.receiveShadow = true;
  scene.add(ocean);

  function updateOcean(t) {
    const pos = oceanGeo.attributes.position;
    const col = oceanGeo.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = Math.sin(x * 0.16 + t * 1.3) * Math.cos(z * 0.14 + t * 0.9) * 0.24 + Math.sin(x * 0.38 - z * 0.28 + t * 1.9) * 0.1;
      pos.setY(i, h);
      const distCove = Math.hypot(x - 22, z + 24);
      const shallow = Math.max(0, 1 - Math.max(0, distCove - 10) / 22);
      const foam = h > 0.24 ? (h - 0.24) * 3.0 : 0;
      col.setXYZ(i, Math.min(1, 0.02 + shallow * 0.05 + foam * 0.85), Math.min(1, 0.19 + shallow * 0.28 + foam * 0.75), Math.min(1, 0.31 + shallow * 0.26 + foam * 0.7));
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    oceanGeo.computeVertexNormals();
  }

  // --- Geometry Helpers ---
  function addBox(parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function addCyl(parent, rt, rb, h, x, y, z, mat, rx = 0, ry = 0, rz = 0, segs = 12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function addSphere(parent, r, x, y, z, mat, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildCurvedHull(mat) {
    const sections = [
      { z: 5.2, hw: 1.65, dy: 2.4, ky: 0.4 },
      { z: 3.8, hw: 2.15, dy: 2.15, ky: -0.4 },
      { z: 1.5, hw: 2.45, dy: 1.65, ky: -0.75 },
      { z: -1.5, hw: 2.4, dy: 1.65, ky: -0.75 },
      { z: -3.8, hw: 1.85, dy: 1.9, ky: -0.35 },
      { z: -5.6, hw: 0.72, dy: 2.25, ky: 0.35 },
      { z: -6.8, hw: 0.12, dy: 2.55, ky: 1.1 },
    ];
    const rings = sections.map((s) => {
      const my = s.ky + (s.dy - s.ky) * 0.48;
      return [
        [-s.hw * 0.96, s.dy, s.z], [-s.hw, my, s.z], [-s.hw * 0.52, s.ky + 0.18, s.z],
        [0, s.ky, s.z],
        [s.hw * 0.52, s.ky + 0.18, s.z], [s.hw, my, s.z], [s.hw * 0.96, s.dy, s.z],
      ];
    });
    const verts = [], uvs = [];
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i], r1 = rings[i + 1];
      const v0 = i / (rings.length - 1), v1 = (i + 1) / (rings.length - 1);
      for (let j = 0; j < r0.length - 1; j++) {
        const u0 = j / (r0.length - 1), u1 = (j + 1) / (r0.length - 1);
        const p00 = r0[j], p01 = r0[j + 1], p10 = r1[j], p11 = r1[j + 1];
        verts.push(...p00, ...p01, ...p11, ...p00, ...p11, ...p10);
        uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  function buildBillowingSail(w, h, billow, mat) {
    const geo = new THREE.PlaneGeometry(w, h, 12, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (w * 0.5);
      const ny = pos.getY(i) / (h * 0.5);
      pos.setZ(i, -Math.cos(ny * Math.PI * 0.5) * (0.65 + 0.35 * Math.cos(nx * Math.PI * 0.5)) * billow);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return m;
  }

  const lanternLights = [];
  function addLantern(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    addCyl(g, 0.16, 0.12, 0.3, 0, 0, 0, glowMat, 0, 0, 0, 6);
    addCyl(g, 0.04, 0.22, 0.15, 0, 0.21, 0, brassMat, 0, 0, 0, 6);
    const l = new THREE.PointLight(0xffb554, 1.3, 12);
    g.add(l);
    lanternLights.push(l);
  }

  function buildGalleon(isEnemy) {
    const g = new THREE.Group();
    g.add(buildCurvedHull(isEnemy ? darkOakMat : oakMat));
    addBox(g, 4.3, 0.18, 8.8, 0, 1.62, -0.2, deckMat);
    addBox(g, 3.6, 1.15, 3.0, 0, 2.35, 3.65, isEnemy ? darkOakMat : oakMat);
    addBox(g, 3.75, 0.18, 3.15, 0, 2.98, 3.65, deckMat);
    addBox(g, 3.72, 0.16, 0.16, 0, 2.82, 5.18, brassMat);
    [-1.05, -0.35, 0.35, 1.05].forEach((wx) => addBox(g, 0.45, 0.55, 0.08, wx, 2.35, 5.18, glowMat));
    [-1, 1].forEach((side) => {
      addBox(g, 0.16, 0.14, 7.6, side * 2.18, 2.38, -0.4, darkOakMat);
      [-3.4, -2.2, -1.0, 0.2, 1.4, 2.6].forEach((pz) => addBox(g, 0.12, 0.72, 0.12, side * 2.18, 2.0, pz, darkOakMat));
    });
    // Helm wheel
    const helm = new THREE.Group();
    helm.position.set(0, 3.65, 2.55);
    g.add(helm);
    addBox(helm, 0.24, 0.9, 0.24, 0, -0.35, 0.15, darkOakMat);
    for (let i = 0; i < 8; i++) addCyl(helm, 0.035, 0.035, 1.15, 0, 0, 0, brassMat, 0, 0, (i * Math.PI) / 8, 6);
    // Masts & Sails
    addCyl(g, 0.1, 0.22, 4.6, 0, 2.95, -7.8, darkOakMat, Math.PI * 0.38, 0, 0, 10);
    addCyl(g, 0.16, 0.28, 10.6, 0, 6.8, -0.2, darkOakMat, 0, 0, 0, 12);
    addCyl(g, 0.13, 0.22, 8.2, 0, 5.7, -3.5, darkOakMat, 0, 0, 0, 10);
    addCyl(g, 0.78, 0.62, 0.75, 0, 10.2, -0.2, darkOakMat, 0, 0, 0, 10);
    [
      { x: 0, y: 6.0, z: -0.4, w: 5.8, h: 4.2, b: 0.95, mat: isEnemy ? enemySailMat : skullSailMat },
      { x: 0, y: 5.4, z: -3.68, w: 4.2, h: 3.2, b: 0.78, mat: isEnemy ? enemySailMat : sailMat },
    ].forEach((sp) => {
      addCyl(g, 0.08, 0.1, sp.w + 0.8, sp.x, sp.y + sp.h * 0.5, sp.z + 0.15, darkOakMat, 0, 0, Math.PI / 2, 8);
      const s = buildBillowingSail(sp.w, sp.h, sp.b, sp.mat);
      s.position.set(sp.x, sp.y, sp.z);
      g.add(s);
    });
    [-1, 1].forEach((side) => {
      addCyl(g, 0.025, 0.025, 8.2, side * 1.15, 5.9, -0.2, ropeMat, 0, 0, side * 0.24, 6);
      [-2.2, -0.4, 1.3].forEach((cz) => {
        addCyl(g, 0.13, 0.2, 1.35, side * 1.8, 2.15, cz, ironMat, 0, 0, side * Math.PI * 0.48, 10);
      });
    });
    if (!isEnemy) {
      addLantern(g, -1.65, 3.45, 5.15);
      addLantern(g, 1.65, 3.45, 5.15);
    }
    return g;
  }

  // --- Realistic Articulated Human Pirate Builder ---
  const humans = [];
  function buildRealisticHuman(parent, x, y, z, opts = {}) {
    const { isCaptain = false, isPlayer = false, coat = coatRedMat, skin = skinMat } = opts;
    const root = new THREE.Group();
    root.position.set(x, y, z);
    parent.add(root);

    // Legs (hips -> thighs -> pirate boots)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.14, 0.88, 0);
    root.add(leftLeg);
    addCyl(leftLeg, 0.095, 0.08, 0.48, 0, -0.24, 0, pantsMat, 0, 0, 0, 10);
    addCyl(leftLeg, 0.09, 0.1, 0.42, 0, -0.66, 0.02, bootMat, 0, 0, 0, 10);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.14, 0.88, 0);
    root.add(rightLeg);
    addCyl(rightLeg, 0.095, 0.08, 0.48, 0, -0.24, 0, pantsMat, 0, 0, 0, 10);
    addCyl(rightLeg, 0.09, 0.1, 0.42, 0, -0.66, 0.02, bootMat, 0, 0, 0, 10);

    // Sculpted Torso, Pirate Coat, Shirt, Leather Belt & Brass Buckle
    addCyl(root, 0.23, 0.19, 0.68, 0, 1.24, 0, coat, 0, 0, 0, 12);
    addBox(root, 0.22, 0.46, 0.22, 0, 1.26, -0.14, shirtMat);
    addCyl(root, 0.22, 0.22, 0.1, 0, 0.94, 0, bootMat, 0, 0, 0, 12);
    addBox(root, 0.14, 0.12, 0.08, 0, 0.94, -0.21, brassMat);

    // Shoulders
    addSphere(root, 0.12, -0.25, 1.5, 0, coat);
    addSphere(root, 0.12, 0.25, 1.5, 0, coat);

    // Neck & Realistic Head + Eyes + Beard + Hat
    addCyl(root, 0.07, 0.08, 0.16, 0, 1.63, 0, skin, 0, 0, 0, 10);
    addSphere(root, 0.165, 0, 1.8, 0, skin, 0.92, 1.08, 0.96);
    addSphere(root, 0.024, -0.055, 1.82, -0.145, ironMat);
    addSphere(root, 0.024, 0.055, 1.82, -0.145, ironMat);
    addBox(root, 0.15, 0.09, 0.09, 0, 1.69, -0.11, beardMat);

    if (isCaptain) {
      // Tricorn Pirate Captain Hat with gold band
      addCyl(root, 0.15, 0.18, 0.14, 0, 1.95, 0, bootMat, 0, 0, 0, 10);
      addCyl(root, 0.34, 0.34, 0.04, 0, 1.91, 0, bootMat, 0.14, 0, 0, 3);
      addCyl(root, 0.175, 0.175, 0.035, 0, 1.92, 0, brassMat, 0, 0, 0, 10);
    } else {
      addCyl(root, 0.168, 0.168, 0.09, 0, 1.89, 0, coatRedMat, 0, 0, 0, 10);
    }

    // Articulated Arms + Hands + Cutlass Sword
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.29, 1.5, 0);
    root.add(leftArm);
    addCyl(leftArm, 0.075, 0.065, 0.52, 0, -0.25, 0, coat, 0, 0, 0, 10);
    addSphere(leftArm, 0.068, 0, -0.54, 0, skin);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.29, 1.5, 0);
    root.add(rightArm);
    addCyl(rightArm, 0.075, 0.065, 0.52, 0, -0.25, 0, coat, 0, 0, 0, 10);
    addSphere(rightArm, 0.068, 0, -0.54, 0, skin);

    if (isCaptain) {
      // Cutlass sword in right hand
      addBox(rightArm, 0.05, 0.05, 0.22, 0, -0.54, -0.14, brassMat);
      addBox(rightArm, 0.028, 0.075, 0.88, 0, -0.52, -0.64, steelMat);
    }

    const h = { root, leftLeg, rightLeg, leftArm, rightArm, isPlayer };
    humans.push(h);
    return h;
  }

  // --- Player Ship, Enemy Raider Ship, Pirate Cove & Crew ---
  const ship = buildGalleon(false);
  scene.add(ship);
  const flag = addBox(ship, 2.1, 1.0, 0.06, 1.05, 11.7, -0.2, ironMat);

  const enemyShip = buildGalleon(true);
  enemyShip.position.set(-28, 0, -24);
  scene.add(enemyShip);

  // YOU: Realistic Human Pirate Captain on deck!
  const playerLocalPos = new THREE.Vector3(0, 1.72, 0.8);
  const playerObj = buildRealisticHuman(ship, playerLocalPos.x, playerLocalPos.y, playerLocalPos.z, {
    isCaptain: true,
    isPlayer: true,
    coat: coatRedMat,
    skin: skinMat,
  });

  // Friendly realistic human crewmates on your ship
  buildRealisticHuman(ship, -1.25, 1.72, -1.8, { coat: coatNavyMat, skin: skinDarkMat });
  buildRealisticHuman(ship, 1.15, 1.72, -2.6, { coat: coatNavyMat, skin: skinMat });
  buildRealisticHuman(ship, 0.0, 3.08, 3.3, { coat: coatBlackMat, skin: skinMat });

  // Enemy human pirate captain on the enemy raider ship
  buildRealisticHuman(enemyShip, 0.0, 3.08, 3.0, { isCaptain: true, coat: coatBlackMat, skin: skinDarkMat });

  // Pirate Cove Island + Dock + Palms + Crewman on Dock
  const cove = new THREE.Group();
  cove.position.set(22, 0, -24);
  scene.add(cove);
  addCyl(cove, 10.5, 14.8, 2.2, 0, 0.4, 0, sandMat, 0, 0, 0, 22);
  addCyl(cove, 6.2, 9.2, 2.6, 2.2, 2.1, -1.8, grassMat, 0, 0, 0, 18);
  const dock = new THREE.Group();
  dock.position.set(-9.5, 0, 5.0);
  dock.rotation.y = -0.48;
  cove.add(dock);
  for (let p = 0; p < 12; p++) addBox(dock, 3.2, 0.16, 0.68, 0, 1.55, p * 0.78 - 3.5, deckMat);
  [-1.4, 1.4].forEach((sx) => [-3, -0.5, 2, 4.5].forEach((pz) => addCyl(dock, 0.18, 0.22, 3.6, sx, 0.5, pz, darkOakMat, 0, 0, 0, 8)));
  addLantern(dock, -1.1, 4.2, 4.5);
  buildRealisticHuman(dock, 0.2, 1.65, 2.4, { coat: coatRedMat, skin: skinDarkMat });

  // --- HUGE KRAKEN SQUID ARMS MONSTER TRYING TO GRAB YOU! ---
  const krakenArms = [];
  const NUM_ARMS = 6;
  const SEG_COUNT = 7;
  for (let a = 0; a < NUM_ARMS; a++) {
    const armRoot = new THREE.Group();
    scene.add(armRoot);
    const segs = [];
    let parentNode = armRoot;
    for (let s = 0; s < SEG_COUNT; s++) {
      const pivot = new THREE.Group();
      pivot.position.set(0, s > 0 ? 1.55 : 0, 0);
      parentNode.add(pivot);
      const frac = s / SEG_COUNT;
      const rBot = 0.72 * (1 - frac) + 0.16 * frac;
      const rTop = 0.62 * (1 - frac) + 0.08 * frac;
      addCyl(pivot, rTop, rBot, 1.65, 0, 0.82, 0, krakenSkinMat, 0, 0, 0, 10);
      // Realistic pale suction cups along the inner side facing the player
      for (let k = 0; k < 2; k++) {
        addSphere(pivot, rBot * 0.34, 0, 0.45 + k * 0.65, -rBot * 0.84, krakenSuckerMat);
      }
      segs.push(pivot);
      parentNode = pivot;
    }
    krakenArms.push({
      root: armRoot,
      segs,
      angle: (a * Math.PI * 2) / NUM_ARMS,
      phase: a * 1.15,
    });
  }

  // --- Gameplay State ---
  const keys = Object.create(null);
  let mode = 'human'; // 'human' or 'sail'
  let shipSpeed = 0;
  let shipYaw = 0.25;
  let playerYaw = 0;
  let walkCycle = 0;
  let swordSwing = 0;

  let enemyHp = 5;
  let enemyAlive = true;
  let enemyAngle = 0;

  let krakenHp = 6;
  let krakenActive = true;
  let grabbedAlert = false;

  let camYawOffset = 0;
  let dragging = false;
  let lastX = 0;
  const cannonballs = [];

  function getCannonTarget() {
    if (enemyAlive && ship.position.distanceTo(enemyShip.position) < 42) {
      return { type: 'enemy', pos: enemyShip.position.clone().add(new THREE.Vector3(0, 2.2, 0)) };
    }
    if (krakenActive) {
      return { type: 'kraken', pos: ship.position.clone().add(new THREE.Vector3(0, 3.0, -5.0)) };
    }
    return { type: 'none', pos: null };
  }

  function updateHudBadges() {
    if (krakenPill) krakenPill.textContent = krakenActive ? `🦑 Kraken: ${krakenHp} HP` : '🦑 Kraken Defeated!';
    if (enemyPill) enemyPill.textContent = enemyAlive ? `🏴‍☠️ Enemy Ship: ${enemyHp} HP` : '🏴‍☠️ Enemy Ship Sunk!';
    if (modeBadge) modeBadge.textContent = mode === 'human' ? '🧑 CAPTAIN WALKING' : '⛵ STEERING SHIP';
    if (modeBtn) modeBtn.textContent = mode === 'human' ? '⛵ Steer Ship' : '🧑 Walk Deck';

    const t = getCannonTarget();
    if (cannonBtn) {
      if (t.type === 'enemy') {
        cannonBtn.classList.remove('locked');
        cannonBtn.textContent = '💥 Shoot Enemy Ship!';
      } else if (t.type === 'kraken') {
        cannonBtn.classList.remove('locked');
        cannonBtn.textContent = '💥 Blast Kraken!';
      } else {
        cannonBtn.classList.add('locked');
        cannonBtn.textContent = '🔒 No Target';
      }
    }
  }

  function tryFireCannon() {
    const target = getCannonTarget();
    if (target.type === 'none') {
      if (statusMsg) statusMsg.textContent = '🔭 All clear! No enemy ship or Kraken monster in range — cannons stay locked!';
      return;
    }
    const startPos = ship.position.clone().add(new THREE.Vector3(0, 2.2, 0));
    const dir = target.pos.clone().sub(startPos).normalize();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), ironMat);
    ball.position.copy(startPos).addScaledVector(dir, 2.6);
    scene.add(ball);
    cannonballs.push({
      mesh: ball,
      vel: dir.multiplyScalar(32).add(new THREE.Vector3(0, 3.5, 0)),
      targetType: target.type,
    });
    if (statusMsg) {
      statusMsg.textContent = target.type === 'enemy'
        ? '💥 BOOM! Firing cannons at the Enemy Pirate Ship!'
        : '💥 BOOM! Blasting the Giant Kraken Monster!';
    }
  }

  function slashSword() {
    swordSwing = 1.0;
    if (krakenActive) {
      krakenHp = Math.max(0, krakenHp - 1);
      grabbedAlert = false;
      if (krakenHp <= 0) {
        krakenActive = false;
        if (statusMsg) statusMsg.textContent = '🎉 VICTORY! You slashed the Giant Kraken back into the ocean!';
      } else if (statusMsg) {
        statusMsg.textContent = `⚔️ SLASH! You chopped a Kraken tentacle! (${krakenHp} HP left!)`;
      }
      updateHudBadges();
    } else if (statusMsg) {
      statusMsg.textContent = '⚔️ Swish! Your pirate cutlass gleams in the sun!';
    }
  }

  if (cannonBtn) cannonBtn.addEventListener('click', tryFireCannon);
  if (slashBtn) slashBtn.addEventListener('click', slashSword);
  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      mode = mode === 'human' ? 'sail' : 'human';
      if (statusMsg) {
        statusMsg.textContent = mode === 'sail'
          ? '⛵ You grabbed the ship wheel! Sail with WASD/Arrows to chase the Enemy Ship!'
          : '🧑 You are walking on deck as your realistic Pirate Captain! Dodge the Kraken arms!';
      }
      updateHudBadges();
    });
  }

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') tryFireCannon();
    if (e.code === 'KeyF') slashSword();
    if (e.code === 'KeyE') {
      mode = mode === 'human' ? 'sail' : 'human';
      updateHudBadges();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    lastX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    camYawOffset -= (e.clientX - lastX) * 0.008;
    lastX = e.clientX;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  updateHudBadges();
  const clock = new THREE.Clock();
  const playerWorldPos = new THREE.Vector3();
  const camGoal = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    updateOcean(t);
    swordSwing = Math.max(0, swordSwing - dt * 4.2);

    const moveFwd = ((keys.KeyW || keys.ArrowUp) ? 1 : 0) - ((keys.KeyS || keys.ArrowDown) ? 1 : 0);
    const moveSide = ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0);

    if (mode === 'human') {
      if (Math.abs(moveFwd) > 0.01 || Math.abs(moveSide) > 0.01) {
        playerLocalPos.x = Math.max(-1.75, Math.min(1.75, playerLocalPos.x + moveSide * 4.5 * dt));
        playerLocalPos.z = Math.max(-3.6, Math.min(4.4, playerLocalPos.z - moveFwd * 4.5 * dt));
        playerLocalPos.y = playerLocalPos.z > 2.15 ? 3.08 : 1.72;
        playerYaw = Math.atan2(-moveSide, moveFwd);
        walkCycle += dt * 10;
      }
      playerObj.root.position.copy(playerLocalPos);
      playerObj.root.rotation.y = playerYaw;
    } else {
      shipSpeed += (moveFwd * 12 - shipSpeed) * Math.min(1, dt * 2.5);
      shipYaw -= moveSide * 1.3 * dt;
      const fwd = new THREE.Vector3(-Math.sin(shipYaw), 0, -Math.cos(shipYaw));
      ship.position.addScaledVector(fwd, shipSpeed * dt);
      playerObj.root.position.set(0, 3.08, 3.1);
      playerObj.root.rotation.y = 0;
    }

    ship.position.y = Math.sin(t * 1.4) * 0.2;
    ship.rotation.set(Math.cos(t * 1.1) * 0.02, shipYaw, Math.sin(t * 1.3) * 0.03);
    flag.rotation.y = Math.sin(t * 5.2) * 0.28;

    // Animate all realistic humans
    humans.forEach((h) => {
      if (h.isPlayer) {
        const swing = mode === 'human' && (Math.abs(moveFwd) > 0.01 || Math.abs(moveSide) > 0.01) ? Math.sin(walkCycle) * 0.5 : 0;
        h.leftLeg.rotation.x = swing;
        h.rightLeg.rotation.x = -swing;
        h.leftArm.rotation.x = -swing * 0.7;
        h.rightArm.rotation.x = swordSwing > 0 ? -1.7 * swordSwing : swing * 0.7;
      } else {
        h.leftArm.rotation.x = Math.sin(t * 1.8) * 0.12;
        h.rightArm.rotation.x = -Math.sin(t * 1.8) * 0.12;
      }
    });

    // Enemy Pirate Ship patrol
    if (enemyAlive) {
      enemyAngle += dt * 0.18;
      enemyShip.position.set(Math.cos(enemyAngle) * 30 - 10, Math.sin(t * 1.6) * 0.2, Math.sin(enemyAngle) * 26 - 16);
      enemyShip.rotation.y = -enemyAngle;
    } else {
      enemyShip.position.y += (-9 - enemyShip.position.y) * Math.min(1, dt * 0.8);
    }

    // Animate Huge Kraken Squid Tentacles reaching in to grab YOU!
    playerObj.root.getWorldPosition(playerWorldPos);
    let anyClose = false;
    krakenArms.forEach((arm) => {
      if (!krakenActive) {
        arm.root.position.y += (-12 - arm.root.position.y) * Math.min(1, dt * 1.5);
        return;
      }
      const ang = arm.angle + t * 0.22;
      const reachPulse = Math.max(0, Math.sin(t * 1.35 + arm.phase));
      const dist = 6.4 - reachPulse * 2.7;
      arm.root.position.set(
        ship.position.x + Math.cos(ang) * dist,
        -1.5 + reachPulse * 1.45,
        ship.position.z + Math.sin(ang) * dist
      );
      arm.root.lookAt(playerWorldPos.x, arm.root.position.y, playerWorldPos.z);
      arm.segs.forEach((seg, s) => {
        const bend = 0.22 + reachPulse * 0.24 + Math.sin(t * 3.0 + arm.phase + s * 0.55) * 0.14;
        seg.rotation.x = -bend;
        seg.rotation.z = Math.cos(t * 2.2 + arm.phase + s * 0.4) * 0.12;
      });
      if (reachPulse > 0.85 && arm.root.position.distanceTo(playerWorldPos) < 5.5) {
        anyClose = true;
      }
    });

    if (anyClose && !grabbedAlert && krakenActive) {
      grabbedAlert = true;
      if (statusMsg) statusMsg.textContent = '🦑 WHOA! A huge Kraken tentacle is reaching to GRAB YOU! Click ⚔️ Slash Tentacle or 💥 Blast Kraken!';
    }

    // Lantern flicker
    lanternLights.forEach((l, i) => { l.intensity = 1.25 + Math.sin(t * 7 + i * 1.5) * 0.18; });

    // Camera follow
    const totalYaw = shipYaw + camYawOffset;
    if (mode === 'human') {
      camGoal.set(
        playerWorldPos.x + Math.sin(totalYaw) * 8.2,
        playerWorldPos.y + 4.0,
        playerWorldPos.z + Math.cos(totalYaw) * 8.2
      );
      camera.position.lerp(camGoal, Math.min(1, dt * 5));
      camera.lookAt(playerWorldPos.x, playerWorldPos.y + 1.4, playerWorldPos.z);
    } else {
      camGoal.set(
        ship.position.x + Math.sin(totalYaw) * 19,
        ship.position.y + 9.5,
        ship.position.z + Math.cos(totalYaw) * 19
      );
      camera.position.lerp(camGoal, Math.min(1, dt * 4));
      camera.lookAt(ship.position.x, ship.position.y + 3.0, ship.position.z);
    }

    // Cannonball physics & hits
    for (let i = cannonballs.length - 1; i >= 0; i--) {
      const cb = cannonballs[i];
      cb.vel.y -= 14 * dt;
      cb.mesh.position.addScaledVector(cb.vel, dt);
      let hit = false;
      if (enemyAlive && cb.mesh.position.distanceTo(enemyShip.position.clone().add(new THREE.Vector3(0, 2, 0))) < 6.5) {
        enemyHp = Math.max(0, enemyHp - 1);
        hit = true;
        if (enemyHp <= 0) {
          enemyAlive = false;
          if (statusMsg) statusMsg.textContent = '🏆 KABOOM! You sank the Enemy Pirate Ship!';
        } else if (statusMsg) {
          statusMsg.textContent = `💥 DIRECT HIT on the Enemy Pirate Ship! (${enemyHp} HP left!)`;
        }
        updateHudBadges();
      } else if (krakenActive && cb.targetType === 'kraken' && cb.mesh.position.y < 3.5 && cb.mesh.position.distanceTo(ship.position) > 4.5) {
        krakenHp = Math.max(0, krakenHp - 1);
        hit = true;
        if (krakenHp <= 0) {
          krakenActive = false;
          if (statusMsg) statusMsg.textContent = '🏆 DIRECT HIT! The Giant Kraken Monster retreated into the deep!';
        } else if (statusMsg) {
          statusMsg.textContent = `💥 BOOM! You blasted the Giant Kraken! (${krakenHp} HP left!)`;
        }
        updateHudBadges();
      }
      if (hit || cb.mesh.position.y < -0.5) {
        scene.remove(cb.mesh);
        cannonballs.splice(i, 1);
      }
    }

    updateHudBadges();
    renderer.render(scene, camera);
  }

  animate();
})();
