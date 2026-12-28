(() => {
  const container = document.getElementById('game-container');
  const statusMsg = document.getElementById('status-msg');
  const modeBadge = document.getElementById('mode-badge');
  const hullPill = document.getElementById('hull-pill');
  const catchPill = document.getElementById('catch-pill');
  const voyageLabel = document.getElementById('voyage-label');
  const voyageFill = document.getElementById('voyage-fill');
  const bossBarWrap = document.getElementById('boss-bar-wrap');
  const bossNameEl = document.getElementById('boss-name');
  const bossHpText = document.getElementById('boss-hp-text');
  const bossBarFill = document.getElementById('boss-bar-fill');
  const cannonBtn = document.getElementById('btn-horn');
  const slashBtn = document.getElementById('btn-slash');
  const fishBtn = document.getElementById('btn-fish');
  const useFishBtn = document.getElementById('btn-use-fish');
  const useOctopusBtn = document.getElementById('btn-use-octopus');
  const useSharkBtn = document.getElementById('btn-use-shark');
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
  scene.fog = new THREE.FogExp2(0xd8a882, 0.0055);
  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 340);

  // --- Procedural Realistic PBR Textures ---
  function makeWoodTexture(baseHex, grainHex, planks) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
    const rowH = 256 / planks;
    for (let r = 0; r < planks; r++) {
      const y0 = r * rowH;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,220,170,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y0, 256, rowH);
      ctx.strokeStyle = grainHex; ctx.lineWidth = 1.4;
      for (let g = 0; g < 8; g++) {
        ctx.beginPath();
        const gy = y0 + (g + 0.5) * (rowH / 8);
        for (let x = 0; x <= 256; x += 16) {
          const wy = gy + Math.sin(x * 0.04 + r * 2.1 + g) * 2.0;
          if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(15,8,3,0.72)'; ctx.fillRect(0, y0, 256, 2.2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeSailTexture(withSkull, topCol = '#e5dac1', botCol = '#c5b190') {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, topCol); grad.addColorStop(1, botCol);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(40,25,18,0.22)'; ctx.lineWidth = 2;
    for (let x = 64; x < 512; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    for (let y = 96; y < 512; y += 96) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    if (withSkull) {
      ctx.save(); ctx.translate(256, 250);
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

  function makeSpottedSeaSkin(cTop, cMid, cBot, spotCol) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, cTop); grad.addColorStop(0.5, cMid); grad.addColorStop(1, cBot);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = i % 3 === 0 ? spotCol : 'rgba(10,4,10,0.22)';
      ctx.beginPath(); ctx.arc((i * 67) % 256, (i * 113) % 256, 3 + (i % 7), 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const oakTex = makeWoodTexture('#5c3419', 'rgba(28,14,5,0.45)', 8); oakTex.repeat.set(2, 2);
  const darkOakTex = makeWoodTexture('#2e180a', 'rgba(10,5,2,0.55)', 10);
  const deckTex = makeWoodTexture('#7c532e', 'rgba(42,24,10,0.42)', 12); deckTex.repeat.set(2, 4);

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
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xdcc288, roughness: 0.92 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x356b2c, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x29752b, roughness: 0.65, side: THREE.DoubleSide });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe28a, emissive: 0xff9d2e, emissiveIntensity: 2.2, roughness: 0.2 });

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8a37f, roughness: 0.62 });
  const skinDarkMat = new THREE.MeshStandardMaterial({ color: 0x9b6b4c, roughness: 0.64 });
  const coatRedMat = new THREE.MeshStandardMaterial({ color: 0x8a1c1e, roughness: 0.78 });
  const coatNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e2d4d, roughness: 0.8 });
  const coatBlackMat = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.76 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd1, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3a2f26, roughness: 0.86 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x231710, roughness: 0.55 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x2a1b12, roughness: 0.9 });

  const krakenSkinMat = new THREE.MeshStandardMaterial({ map: makeSpottedSeaSkin('#5a1632', '#3b0e21', '#260816', 'rgba(180,68,108,0.25)'), roughness: 0.22, metalness: 0.16 });
  const krakenSuckerMat = new THREE.MeshStandardMaterial({ color: 0xc98c8a, roughness: 0.34 });
  const krakenEyeMat = new THREE.MeshStandardMaterial({ color: 0xffc83b, emissive: 0xff8c00, emissiveIntensity: 2.4, roughness: 0.15 });

  // Realistic Sea Creature Materials (Fish, Octopus, Great White Shark)
  const fishScaleMat = new THREE.MeshStandardMaterial({ map: makeSpottedSeaSkin('#1f5f8b', '#3885a8', '#8bbdd4', 'rgba(210,240,255,0.28)'), roughness: 0.16, metalness: 0.62 });
  const fishBellyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.4 });
  const octopusSkinMat = new THREE.MeshStandardMaterial({ map: makeSpottedSeaSkin('#b84426', '#8f2d19', '#611a0e', 'rgba(245,148,96,0.32)'), roughness: 0.22, metalness: 0.12 });
  const sharkTopMat = new THREE.MeshStandardMaterial({ color: 0x4b5866, roughness: 0.26, metalness: 0.18 });
  const sharkBellyMat = new THREE.MeshStandardMaterial({ color: 0xeaf0f5, roughness: 0.34, metalness: 0.05 });

  // --- Sky & Lighting ---
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64; skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const sgrad = sctx.createLinearGradient(0, 0, 0, 256);
  sgrad.addColorStop(0.0, '#1d467a'); sgrad.addColorStop(0.34, '#4a7ba8');
  sgrad.addColorStop(0.5, '#f2aa6b'); sgrad.addColorStop(0.56, '#ffd49b');
  sgrad.addColorStop(0.64, '#1c4f6b'); sgrad.addColorStop(1.0, '#0a2235');
  sctx.fillStyle = sgrad; sctx.fillRect(0, 0, 64, 256);
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(260, 24, 16),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCanvas), side: THREE.BackSide, fog: false })
  ));
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff0c2, fog: false }));
  sunDisc.position.set(105, 38, -135);
  scene.add(sunDisc);

  scene.add(new THREE.HemisphereLight(0xffe7c2, 0x16425b, 0.88));
  const sunLight = new THREE.DirectionalLight(0xffd79e, 1.85);
  sunLight.position.set(55, 34, -65);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  const sd = 65;
  sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // --- Animated Ocean ---
  const oceanGeo = new THREE.PlaneGeometry(360, 360, 86, 86);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanPosAttr = oceanGeo.attributes.position;
  const oceanColors = new Float32Array(oceanPosAttr.count * 3);
  oceanGeo.setAttribute('color', new THREE.BufferAttribute(oceanColors, 3));
  const ocean = new THREE.Mesh(oceanGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.22 }));
  ocean.receiveShadow = true;
  scene.add(ocean);

  function updateOcean(t, centerX, centerZ, sYaw) {
    ocean.position.set(centerX, 0, centerZ);
    const pos = oceanGeo.attributes.position;
    const col = oceanGeo.attributes.color;
    const cosY = Math.cos(-sYaw);
    const sinY = Math.sin(-sYaw);
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = lx + centerX;
      const wz = lz + centerZ;
      let h = Math.sin(wx * 0.15 + t * 1.3) * Math.cos(wz * 0.13 + t * 0.9) * 0.22 + Math.sin(wx * 0.36 - wz * 0.26 + t * 1.9) * 0.09;

      // Carve water cleanly DOWN inside the player boat's hull so water NEVER gets inside the boat!
      const rx = lx * cosY - lz * sinY;
      const rz = lx * sinY + lz * cosY;
      const hullDist = Math.hypot(rx / 2.75, rz / 6.6);
      let wakeFoam = 0;
      if (hullDist < 1.2) {
        const cut = Math.max(0, Math.min(1, (1.2 - hullDist) / 0.42));
        h -= cut * 2.2;
      } else if (hullDist < 1.5) {
        wakeFoam = (1.5 - hullDist) * 1.1;
      }

      pos.setY(i, h);
      const foam = Math.min(1, (h > 0.22 ? (h - 0.22) * 3.0 : 0) + wakeFoam * 0.45);
      col.setXYZ(i, Math.min(1, 0.02 + foam * 0.85), Math.min(1, 0.2 + foam * 0.75), Math.min(1, 0.34 + foam * 0.68));
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    oceanGeo.computeVertexNormals();
  }

  // --- Helpers ---
  function addBox(parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
  }
  function addCyl(parent, rt, rb, h, x, y, z, mat, rx = 0, ry = 0, rz = 0, segs = 12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
  }
  function addSphere(parent, r, x, y, z, mat, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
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
    m.castShadow = true; return m;
  }

  function buildGalleon(isEnemy) {
    const g = new THREE.Group();
    g.add(buildCurvedHull(isEnemy ? darkOakMat : oakMat));
    // Solid watertight lower hull core + main deck so water NEVER leaks through!
    addBox(g, 3.8, 1.35, 8.2, 0, 0.85, -0.3, isEnemy ? darkOakMat : oakMat);
    addBox(g, 4.3, 0.22, 8.8, 0, 1.62, -0.2, deckMat);
    addBox(g, 3.6, 1.15, 3.0, 0, 2.35, 3.65, isEnemy ? darkOakMat : oakMat);
    addBox(g, 3.75, 0.18, 3.15, 0, 2.98, 3.65, deckMat);
    addBox(g, 3.72, 0.16, 0.16, 0, 2.82, 5.18, brassMat);
    [-1.05, -0.35, 0.35, 1.05].forEach((wx) => addBox(g, 0.45, 0.55, 0.08, wx, 2.35, 5.18, glowMat));
    [-1, 1].forEach((side) => {
      addBox(g, 0.16, 0.14, 7.6, side * 2.18, 2.38, -0.4, darkOakMat);
      [-3.4, -2.2, -1.0, 0.2, 1.4, 2.6].forEach((pz) => addBox(g, 0.12, 0.72, 0.12, side * 2.18, 2.0, pz, darkOakMat));
    });
    const helm = new THREE.Group();
    helm.position.set(0, 3.65, 2.55);
    g.add(helm);
    addBox(helm, 0.24, 0.9, 0.24, 0, -0.35, 0.15, darkOakMat);
    const wheelSpokes = new THREE.Group();
    helm.add(wheelSpokes);
    for (let i = 0; i < 8; i++) addCyl(wheelSpokes, 0.035, 0.035, 1.15, 0, 0, 0, brassMat, 0, 0, (i * Math.PI) / 8, 6);
    g.userData.wheelSpokes = wheelSpokes;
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
    return g;
  }

  // --- Realistic Human Builder ---
  const humans = [];
  function buildRealisticHuman(parent, x, y, z, opts = {}) {
    const { isCaptain = false, isPlayer = false, coat = coatRedMat, skin = skinMat } = opts;
    const root = new THREE.Group();
    root.position.set(x, y, z);
    parent.add(root);
    const leftLeg = new THREE.Group(); leftLeg.position.set(-0.14, 0.88, 0); root.add(leftLeg);
    addCyl(leftLeg, 0.095, 0.08, 0.48, 0, -0.24, 0, pantsMat, 0, 0, 0, 10);
    addCyl(leftLeg, 0.09, 0.1, 0.42, 0, -0.66, 0.02, bootMat, 0, 0, 0, 10);
    const rightLeg = new THREE.Group(); rightLeg.position.set(0.14, 0.88, 0); root.add(rightLeg);
    addCyl(rightLeg, 0.095, 0.08, 0.48, 0, -0.24, 0, pantsMat, 0, 0, 0, 10);
    addCyl(rightLeg, 0.09, 0.1, 0.42, 0, -0.66, 0.02, bootMat, 0, 0, 0, 10);
    addCyl(root, 0.23, 0.19, 0.68, 0, 1.24, 0, coat, 0, 0, 0, 12);
    addBox(root, 0.22, 0.46, 0.22, 0, 1.26, -0.14, shirtMat);
    addCyl(root, 0.22, 0.22, 0.1, 0, 0.94, 0, bootMat, 0, 0, 0, 12);
    addBox(root, 0.14, 0.12, 0.08, 0, 0.94, -0.21, brassMat);
    addSphere(root, 0.12, -0.25, 1.5, 0, coat);
    addSphere(root, 0.12, 0.25, 1.5, 0, coat);
    addCyl(root, 0.07, 0.08, 0.16, 0, 1.63, 0, skin, 0, 0, 0, 10);
    addSphere(root, 0.165, 0, 1.8, 0, skin, 0.92, 1.08, 0.96);
    addSphere(root, 0.024, -0.055, 1.82, -0.145, ironMat);
    addSphere(root, 0.024, 0.055, 1.82, -0.145, ironMat);
    addBox(root, 0.15, 0.09, 0.09, 0, 1.69, -0.11, beardMat);
    if (isCaptain) {
      addCyl(root, 0.15, 0.18, 0.14, 0, 1.95, 0, bootMat, 0, 0, 0, 10);
      addCyl(root, 0.34, 0.34, 0.04, 0, 1.91, 0, bootMat, 0.14, 0, 0, 3);
      addCyl(root, 0.175, 0.175, 0.035, 0, 1.92, 0, brassMat, 0, 0, 0, 10);
    } else {
      addCyl(root, 0.168, 0.168, 0.09, 0, 1.89, 0, coatRedMat, 0, 0, 0, 10);
    }
    const leftArm = new THREE.Group(); leftArm.position.set(-0.29, 1.5, 0); root.add(leftArm);
    addCyl(leftArm, 0.075, 0.065, 0.52, 0, -0.25, 0, coat, 0, 0, 0, 10);
    addSphere(leftArm, 0.068, 0, -0.54, 0, skin);
    const rightArm = new THREE.Group(); rightArm.position.set(0.29, 1.5, 0); root.add(rightArm);
    addCyl(rightArm, 0.075, 0.065, 0.52, 0, -0.25, 0, coat, 0, 0, 0, 10);
    addSphere(rightArm, 0.068, 0, -0.54, 0, skin);
    if (isCaptain) {
      addBox(rightArm, 0.05, 0.05, 0.22, 0, -0.54, -0.14, brassMat);
      addBox(rightArm, 0.028, 0.075, 0.88, 0, -0.52, -0.64, steelMat);
    }
    const h = { root, leftLeg, rightLeg, leftArm, rightArm, isPlayer };
    humans.push(h); return h;
  }

  // --- Realistic 3D Fish, Octopus & Great White Shark Catch Models ---
  let catchGroup = null;
  let catchTimer = 0;

  function showRealisticCatch(kind) {
    if (catchGroup) ship.remove(catchGroup);
    catchGroup = new THREE.Group();
    catchGroup.position.set(0, 4.1, -1.6);
    ship.add(catchGroup);
    catchTimer = 4.2;

    if (kind === 'fish') {
      // Realistic metallic blue-silver Tropical Tuna / Snapper
      addSphere(catchGroup, 0.45, 0, 0, 0, fishScaleMat, 0.55, 0.72, 2.2);
      addSphere(catchGroup, 0.38, 0, -0.11, 0, fishBellyMat, 0.45, 0.5, 1.9);
      addBox(catchGroup, 0.05, 0.62, 0.45, 0, 0.04, 1.02, fishScaleMat, 0.35, 0, 0);
      addBox(catchGroup, 0.05, 0.38, 0.58, 0, 0.36, 0.05, fishScaleMat, -0.35, 0, 0);
      [-1, 1].forEach((side) => {
        addBox(catchGroup, 0.42, 0.05, 0.22, side * 0.32, -0.06, -0.15, fishScaleMat, 0, side * 0.35, side * -0.35);
        addSphere(catchGroup, 0.055, side * 0.19, 0.09, -0.62, ironMat);
      });
    } else if (kind === 'octopus') {
      // Realistic mottled reddish-orange Octopus with 8 curved suction-cup arms
      addSphere(catchGroup, 0.48, 0, 0.38, 0, octopusSkinMat, 0.95, 1.25, 1.05);
      [-1, 1].forEach((side) => {
        addSphere(catchGroup, 0.075, side * 0.25, 0.2, -0.36, krakenEyeMat);
        addSphere(catchGroup, 0.038, side * 0.27, 0.2, -0.42, ironMat);
      });
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI * 2) / 8;
        const arm = new THREE.Group();
        arm.rotation.y = ang;
        catchGroup.add(arm);
        addCyl(arm, 0.06, 0.105, 0.72, 0, -0.12, 0.32, octopusSkinMat, 0.75, 0, 0, 8);
        addCyl(arm, 0.025, 0.06, 0.68, 0, -0.42, 0.78, octopusSkinMat, 1.25, 0, 0, 8);
        addSphere(arm, 0.04, 0, -0.25, 0.48, krakenSuckerMat);
        addSphere(arm, 0.032, 0, -0.48, 0.82, krakenSuckerMat);
      }
    } else {
      // Realistic Great White Shark
      addSphere(catchGroup, 0.52, 0, 0, 0, sharkTopMat, 0.68, 0.72, 3.2);
      addSphere(catchGroup, 0.45, 0, -0.15, -0.05, sharkBellyMat, 0.58, 0.5, 2.85);
      addBox(catchGroup, 0.07, 0.78, 0.58, 0, 0.5, 0, sharkTopMat, -0.42, 0, 0);
      addBox(catchGroup, 0.07, 0.95, 0.48, 0, 0.16, 1.62, sharkTopMat, 0.38, 0, 0);
      [-1, 1].forEach((side) => {
        addBox(catchGroup, 0.95, 0.06, 0.42, side * 0.62, -0.09, -0.18, sharkTopMat, 0, side * 0.32, side * -0.32);
        addSphere(catchGroup, 0.055, side * 0.24, 0.08, -1.1, ironMat);
      });
    }
  }

  // --- Player Ship, Crew & Islands ---
  const ship = buildGalleon(false);
  scene.add(ship);
  const flag = addBox(ship, 2.1, 1.0, 0.06, 1.05, 11.7, -0.2, ironMat);

  const playerLocalPos = new THREE.Vector3(0, 3.08, 3.1);
  // 1. DRIVER (Captain driving at the Ship's Wheel!)
  const playerObj = buildRealisticHuman(ship, playerLocalPos.x, playerLocalPos.y, playerLocalPos.z, {
    isCaptain: true, isPlayer: true, coat: coatRedMat, skin: skinMat,
  });

  // 2. LOOKOUT (Standing up top in the Crow's Nest bucket watching for other ships with a brass spyglass!)
  const lookoutObj = buildRealisticHuman(ship, 0, 10.0, -0.2, { coat: coatNavyMat, skin: skinDarkMat });
  lookoutObj.role = 'lookout';
  // Brass spyglass telescope in the Lookout's hand
  addCyl(lookoutObj.rightArm, 0.055, 0.038, 0.58, 0, -0.5, -0.3, brassMat, Math.PI / 2, 0, 0, 10);

  // 3. CANNONEER (Standing right by the iron cannons with a glowing lit cannon torch!)
  const gunnerObj = buildRealisticHuman(ship, -1.15, 1.72, -0.4, { coat: coatBlackMat, skin: skinMat });
  gunnerObj.role = 'gunner';
  gunnerObj.root.rotation.y = Math.PI / 2;
  // Lit torch / linstock in the Cannoneer's hand
  addCyl(gunnerObj.rightArm, 0.028, 0.028, 0.62, 0, -0.52, -0.24, darkOakMat, 1.2, 0, 0, 6);
  addSphere(gunnerObj.rightArm, 0.095, 0, -0.44, -0.52, glowMat);

  let gunnerFireAnim = 0;
  let wakeTimer = 0;
  const fxParticles = [];
  const smokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 1.0, transparent: true, opacity: 0.72 });
  const darkSmokeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 1.0, transparent: true, opacity: 0.78 });
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffc300, transparent: true, opacity: 0.95 });
  const fireMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.95 });
  const splashMat = new THREE.MeshStandardMaterial({ color: 0xe0f7ff, roughness: 0.2, transparent: true, opacity: 0.85 });
  const slashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9, side: THREE.DoubleSide });

  function spawnFx(pos, vx, vy, vz, radius, mat, life, gravity = 0, grow = 0.6) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 7, 6), mat.clone());
    m.position.copy(pos);
    scene.add(m);
    fxParticles.push({ mesh: m, vx, vy, vz, life, maxLife: life, gravity, grow });
  }

  function spawnSplash(pos, count = 12, scale = 1.0) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = (1.5 + Math.random() * 3.5) * scale;
      spawnFx(
        new THREE.Vector3(pos.x, 0.35, pos.z),
        Math.cos(a) * spd,
        (4.5 + Math.random() * 4.5) * scale,
        Math.sin(a) * spd,
        (0.18 + Math.random() * 0.22) * scale,
        splashMat,
        0.75 + Math.random() * 0.35,
        14.0,
        0.35
      );
    }
  }

  function spawnExplosion(pos, count = 14) {
    spawnFx(pos, 0, 0.6, 0, 1.35, flashMat, 0.22, 0, 3.2);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 6.0;
      const isFire = i % 2 === 0;
      spawnFx(
        pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.0, (Math.random() - 0.5) * 1.2)),
        Math.cos(a) * spd,
        2.5 + Math.random() * 5.0,
        Math.sin(a) * spd,
        isFire ? 0.38 : 0.55,
        isFire ? fireMat : darkSmokeMat,
        isFire ? 0.55 : 1.15,
        isFire ? 8.0 : -1.2,
        isFire ? 0.4 : 1.3
      );
    }
  }

  [[28, -28], [-52, -45], [14, -90]].forEach(([ix, iz]) => {
    const isl = new THREE.Group();
    isl.position.set(ix, 0, iz);
    scene.add(isl);
    addCyl(isl, 9.5, 14, 2.2, 0, 0.4, 0, sandMat, 0, 0, 0, 18);
    addCyl(isl, 5.5, 8.2, 2.4, 1.5, 2.0, -1.2, grassMat, 0, 0, 0, 14);
    addCyl(isl, 0.16, 0.34, 6.8, -1.2, 4.5, -0.8, oakMat, 0.1, 0, 0.18, 8);
    for (let f = 0; f < 6; f++) {
      const a = (f * Math.PI * 2) / 6;
      addBox(isl, 0.5, 0.06, 2.6, -2.0 + Math.cos(a) * 1.1, 7.6, -0.8 + Math.sin(a) * 1.1, leafMat, -0.35, -a, 0);
    }
  });

  // --- Enemy Ship & Full Kraken Boss (both start hidden!) ---
  const enemyShip = buildGalleon(true);
  enemyShip.visible = false;
  enemyShip.position.set(0, -20, -100);
  scene.add(enemyShip);
  buildRealisticHuman(enemyShip, 0, 3.08, 3.0, { isCaptain: true, coat: coatBlackMat, skin: skinDarkMat });

  const krakenBoss = new THREE.Group();
  krakenBoss.visible = false;
  krakenBoss.position.set(0, -20, -20);
  scene.add(krakenBoss);

  const krakenHeadGroup = new THREE.Group();
  krakenBoss.add(krakenHeadGroup);
  addSphere(krakenHeadGroup, 3.2, 0, 4.2, 0, krakenSkinMat, 1.0, 1.65, 1.15);
  [-1, 1].forEach((side) => {
    addBox(krakenHeadGroup, 2.4, 1.8, 0.45, side * 2.8, 6.2, 0, krakenSkinMat, 0, 0, side * 0.45);
    addSphere(krakenHeadGroup, 0.58, side * 1.65, 2.35, 2.55, krakenEyeMat);
    addSphere(krakenHeadGroup, 0.28, side * 1.75, 2.35, 3.05, ironMat);
  });

  const krakenArms = [];
  for (let a = 0; a < 8; a++) {
    const armRoot = new THREE.Group();
    krakenBoss.add(armRoot);
    const segs = [];
    let parentNode = armRoot;
    for (let s = 0; s < 7; s++) {
      const pivot = new THREE.Group();
      pivot.position.set(0, s > 0 ? 1.55 : 0, 0);
      parentNode.add(pivot);
      const frac = s / 7;
      const rBot = 0.75 * (1 - frac) + 0.16 * frac;
      const rTop = 0.64 * (1 - frac) + 0.08 * frac;
      addCyl(pivot, rTop, rBot, 1.65, 0, 0.82, 0, krakenSkinMat, 0, 0, 0, 10);
      for (let k = 0; k < 2; k++) addSphere(pivot, rBot * 0.34, 0, 0.45 + k * 0.65, -rBot * 0.84, krakenSuckerMat);
      segs.push(pivot);
      parentNode = pivot;
    }
    krakenArms.push({ root: armRoot, segs, angle: (a * Math.PI * 2) / 8, phase: a * 0.9, recoil: 0 });
  }

  // --- Gameplay State ---
  const keys = Object.create(null);
  let mode = 'sail';
  let shipSpeed = 0;
  let shipYaw = 0.25;
  let playerYaw = 0;
  let walkCycle = 0;
  let swordSwing = 0;
  let playerHp = 100;

  // Progression: 0-49% = Enemy Ships only | 50-99% = Enemy Ships common, Kraken Tentacles rare | 100% = Whole Kraken Final Boss!
  let voyageProgress = 0;
  let encounterType = 'none'; // 'none', 'enemy_ship', 'kraken_tentacles', 'kraken_final_boss'
  let encounterCooldown = 10.0;
  let sailDistance = 0;
  let gameWon = false;

  const ENEMY_MAX_HP = 18;
  let enemyHp = ENEMY_MAX_HP;
  let enemyAngle = 0;
  let enemyFireTimer = 3.4;

  const TENTACLES_MAX_HP = 14;
  const KRAKEN_BOSS_MAX_HP = 25;
  let krakenHp = KRAKEN_BOSS_MAX_HP;
  let krakenEmerge = 0;
  let krakenSlamCooldown = 4.2;

  let fishCaught = 0;
  let octopusCaught = 0;
  let sharkCaught = 0;
  let fishingCooldown = 0;
  let speedBoostTimer = 0;
  let inkStunTimer = 0;
  let inkCloudGroup = null;
  let activeSharkGroup = null;
  let activeSharkTimer = 0;

  let cannonCooldown = 0;
  let camYawOffset = 0;
  let dragging = false;
  let lastX = 0;
  const cannonballs = [];

  function updateHud() {
    if (hullPill) hullPill.textContent = `❤️ Hull: ${playerHp}%`;
    if (catchPill) catchPill.textContent = `🐟 ${fishCaught} • 🐙 ${octopusCaught} • 🦈 ${sharkCaught}`;
    if (modeBadge) modeBadge.textContent = mode === 'sail' ? '⛵ SAILING THE SEA' : '🧑 CAPTAIN WALKING';
    if (modeBtn) modeBtn.textContent = mode === 'sail' ? '🧑 Walk Deck' : '⛵ Steer Ship';
    if (voyageFill) voyageFill.style.width = `${voyageProgress}%`;
    if (voyageLabel) {
      if (gameWon) voyageLabel.textContent = '🏆 VOYAGE COMPLETE! Champion of the Seven Seas!';
      else if (voyageProgress < 50) voyageLabel.textContent = `🗺️ Voyage: ${voyageProgress}% (Enemy Ships only — Kraken unlocks at 50%!)`;
      else if (voyageProgress < 100) voyageLabel.textContent = `🗺️ Voyage: ${voyageProgress}% (Halfway! Ships common, Kraken hands rare!)`;
      else voyageLabel.textContent = '🗺️ Voyage: 100% — FINAL KRAKEN BOSS!';
    }

    if (fishBtn) {
      fishBtn.textContent = fishingCooldown > 0 ? '🎣 Reeling...' : '🎣 Fish';
    }
    if (useFishBtn) {
      useFishBtn.textContent = speedBoostTimer > 0 ? `🐟 Boost! (${fishCaught})` : `🐟 Eat Fish (${fishCaught})`;
      useFishBtn.classList.toggle('empty', fishCaught <= 0);
    }
    if (useOctopusBtn) {
      useOctopusBtn.textContent = inkStunTimer > 0 ? `🐙 Inked! (${octopusCaught})` : `🐙 Ink Cloud (${octopusCaught})`;
      useOctopusBtn.classList.toggle('empty', octopusCaught <= 0);
    }
    if (useSharkBtn) {
      useSharkBtn.textContent = activeSharkTimer > 0 ? `🦈 Chomping! (${sharkCaught})` : `🦈 Send Shark (${sharkCaught})`;
      useSharkBtn.classList.toggle('empty', sharkCaught <= 0);
    }

    if (encounterType === 'none') {
      if (bossBarWrap) bossBarWrap.classList.add('hidden');
      if (cannonBtn) {
        cannonBtn.classList.add('locked');
        cannonBtn.textContent = '🔒 Calm Seas';
      }
    } else if (encounterType === 'enemy_ship') {
      if (bossBarWrap) bossBarWrap.classList.remove('hidden');
      if (bossNameEl) bossNameEl.textContent = '🏴‍☠️ ENEMY PIRATE GALLEON';
      if (bossHpText) bossHpText.textContent = `${enemyHp} / ${ENEMY_MAX_HP} HP`;
      if (bossBarFill) bossBarFill.style.width = `${(enemyHp / ENEMY_MAX_HP) * 100}%`;
      if (cannonBtn) {
        const inRange = ship.position.distanceTo(enemyShip.position) <= 46;
        cannonBtn.classList.toggle('locked', !inRange || cannonCooldown > 0);
        cannonBtn.textContent = cannonCooldown > 0 ? '⏳ Reloading...' : (inRange ? '💥 Fire Cannons!' : '🔭 Sail Closer!');
      }
    } else if (encounterType === 'kraken_tentacles') {
      if (bossBarWrap) bossBarWrap.classList.remove('hidden');
      if (bossNameEl) bossNameEl.textContent = '🦑 RARE KRAKEN TENTACLES (HARD TO FIND!)';
      if (bossHpText) bossHpText.textContent = `${krakenHp} / ${TENTACLES_MAX_HP} HP`;
      if (bossBarFill) bossBarFill.style.width = `${(krakenHp / TENTACLES_MAX_HP) * 100}%`;
      if (cannonBtn) {
        cannonBtn.classList.toggle('locked', cannonCooldown > 0);
        cannonBtn.textContent = cannonCooldown > 0 ? '⏳ Reloading...' : '💥 Blast Tentacles!';
      }
    } else if (encounterType === 'kraken_final_boss') {
      if (bossBarWrap) bossBarWrap.classList.remove('hidden');
      if (bossNameEl) bossNameEl.textContent = '🦑 FINAL BOSS: WHOLE GIANT KRAKEN!';
      if (bossHpText) bossHpText.textContent = `${krakenHp} / ${KRAKEN_BOSS_MAX_HP} HP`;
      if (bossBarFill) bossBarFill.style.width = `${(krakenHp / KRAKEN_BOSS_MAX_HP) * 100}%`;
      if (cannonBtn) {
        cannonBtn.classList.toggle('locked', cannonCooldown > 0);
        cannonBtn.textContent = cannonCooldown > 0 ? '⏳ Reloading...' : '💥 Blast Kraken Boss!';
      }
    }
  }

  function triggerProgressionEncounter() {
    if (voyageProgress >= 100) {
      // END OF GAME: WHOLE GIANT KRAKEN FINAL BOSS!
      encounterType = 'kraken_final_boss';
      krakenHp = KRAKEN_BOSS_MAX_HP;
      krakenEmerge = 0;
      krakenHeadGroup.visible = true;
      krakenBoss.visible = true;
      if (statusMsg) statusMsg.textContent = '🦑 FINAL BOSS! You reached the end of the game! Beat the WHOLE Giant Kraken Boss (25 HP) to WIN!';
      updateHud();
      return;
    }

    // 0-49%: ONLY Enemy Ships (NO Kraken until halfway!)
    // 50-99%: Enemy Ships are easier to find (75%), Kraken Hands are rare & hard to find (25%)!
    if (voyageProgress < 50 || Math.random() < 0.75) {
      encounterType = 'enemy_ship';
      enemyHp = ENEMY_MAX_HP;
      enemyAngle = Math.random() * Math.PI * 2;
      enemyShip.visible = true;
      enemyShip.position.set(ship.position.x + Math.cos(enemyAngle) * 34, 0, ship.position.z + Math.sin(enemyAngle) * 34);
      if (statusMsg) statusMsg.textContent = '🔭 LOOKOUT IN CROW\'S NEST: "SHIP AHOY!! Enemy Pirate Galleon spotted!" (18 HP!)';
    } else {
      encounterType = 'kraken_tentacles';
      krakenHp = TENTACLES_MAX_HP;
      krakenEmerge = 0;
      krakenHeadGroup.visible = false;
      krakenBoss.visible = true;
      if (statusMsg) statusMsg.textContent = '🔭 LOOKOUT IN CROW\'S NEST: "MONSTER AHOY!! Rare Kraken Tentacles rising!" (14 HP!)';
    }
    updateHud();
  }

  function finishEncounter(msg, progressGain, wonFinal = false) {
    encounterType = 'none';
    enemyShip.visible = false;
    krakenBoss.visible = false;
    voyageProgress = Math.min(100, voyageProgress + progressGain);
    encounterCooldown = 11.0 + Math.random() * 6.0;
    sailDistance = 0;
    playerHp = Math.min(100, playerHp + 25);
    if (wonFinal) gameWon = true;
    if (statusMsg) statusMsg.textContent = msg;
    updateHud();
  }

  function goFishing() {
    if (fishingCooldown > 0) return;
    fishingCooldown = 2.4;
    const roll = Math.random();
    spawnSplash(ship.position.clone().add(new THREE.Vector3(0, 0, -4.5)), 14, 0.9);
    if (roll < 0.52) {
      fishCaught++;
      showRealisticCatch('fish');
      if (statusMsg) statusMsg.textContent = '🐟 SPLASH! Caught a realistic Fish! Click 🐟 Eat Fish to heal +25% & get Speed Boost!';
    } else if (roll < 0.82) {
      octopusCaught++;
      showRealisticCatch('octopus');
      if (statusMsg) statusMsg.textContent = '🐙 WHOA! Caught a realistic Octopus! Click 🐙 Ink Cloud to blind & stun enemies!';
    } else {
      sharkCaught++;
      showRealisticCatch('shark');
      if (statusMsg) statusMsg.textContent = '🦈 CHOMP! Caught a Great White Shark! Click 🦈 Send Shark to bite a Boss for 5 DAMAGE!';
    }
    updateHud();
  }

  const inkMat = new THREE.MeshStandardMaterial({ color: 0x160a24, roughness: 0.9, transparent: true, opacity: 0.82 });

  function useFish() {
    if (fishCaught <= 0) {
      if (statusMsg) statusMsg.textContent = '🎣 You need a Fish first! Click 🎣 Fish to catch one!';
      return;
    }
    fishCaught--;
    playerHp = Math.min(100, playerHp + 25);
    speedBoostTimer = 6.5;
    if (statusMsg) statusMsg.textContent = '🐟 YUM! Grilled Fish healed +25% Hull AND gave your ship a 6s Speed Wind Boost!';
    updateHud();
  }

  function useOctopus() {
    if (octopusCaught <= 0) {
      if (statusMsg) statusMsg.textContent = '🎣 You need an Octopus first! Click 🎣 Fish to catch one!';
      return;
    }
    octopusCaught--;
    inkStunTimer = 6.5;
    if (inkCloudGroup) scene.remove(inkCloudGroup);
    inkCloudGroup = new THREE.Group();
    const inkCenter = encounterType === 'enemy_ship'
      ? enemyShip.position.clone()
      : (encounterType === 'kraken_tentacles' || encounterType === 'kraken_final_boss')
        ? krakenBoss.position.clone()
        : ship.position.clone();
    inkCloudGroup.position.set(inkCenter.x, 1.4, inkCenter.z);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      addSphere(inkCloudGroup, 1.6 + (i % 3) * 0.5, Math.cos(a) * 3.2, (i % 2) * 1.1, Math.sin(a) * 3.2, inkMat);
    }
    scene.add(inkCloudGroup);
    if (statusMsg) statusMsg.textContent = '🐙 SPLORT! Giant Octopus Ink Cloud blinds & stuns the Enemy Ship / Kraken for 6 seconds!';
    updateHud();
  }

  function useShark() {
    if (sharkCaught <= 0) {
      if (statusMsg) statusMsg.textContent = '🎣 You need a Shark first! Click 🎣 Fish to catch one!';
      return;
    }
    sharkCaught--;
    if (activeSharkGroup) scene.remove(activeSharkGroup);
    activeSharkGroup = new THREE.Group();
    activeSharkGroup.position.set(ship.position.x, 0.35, ship.position.z - 4);
    addSphere(activeSharkGroup, 0.55, 0, 0, 0, sharkTopMat, 0.68, 0.72, 3.4);
    addSphere(activeSharkGroup, 0.48, 0, -0.15, -0.05, sharkBellyMat, 0.58, 0.5, 3.0);
    addBox(activeSharkGroup, 0.08, 0.95, 0.62, 0, 0.58, 0, sharkTopMat, -0.42, 0, 0);
    addBox(activeSharkGroup, 0.08, 1.0, 0.5, 0, 0.16, 1.7, sharkTopMat, 0.38, 0, 0);
    scene.add(activeSharkGroup);
    activeSharkTimer = 4.5;

    if (encounterType === 'enemy_ship') {
      enemyHp = Math.max(0, enemyHp - 5);
      if (enemyHp <= 0) {
        const nextProg = Math.min(100, voyageProgress + 25);
        finishEncounter(`🦈 CHOMP VICTORY! Your Great White Shark sank the Enemy Ship! (+25% → ${nextProg}%)`, 25);
      } else if (statusMsg) {
        statusMsg.textContent = `🦈 CHOMP!! Your Great White Shark bit the Enemy Ship for 5 HUGE DAMAGE! (${enemyHp} HP left!)`;
      }
    } else if (encounterType === 'kraken_tentacles' || encounterType === 'kraken_final_boss') {
      krakenHp = Math.max(0, krakenHp - 5);
      krakenArms.forEach((a) => { a.recoil = 1.0; });
      if (krakenHp <= 0) {
        if (encounterType === 'kraken_final_boss') {
          finishEncounter('🦈🏆 CHOMP VICTORY! Your Great White Shark helped beat the WHOLE Kraken Final Boss! YOU WIN!', 0, true);
        } else {
          finishEncounter('🦈 Your Great White Shark chased off the rare Kraken Tentacles! (+25% Voyage!)', 25);
        }
      } else if (statusMsg) {
        statusMsg.textContent = `🦈 CHOMP!! Your Great White Shark bit the Kraken for 5 HUGE DAMAGE! (${krakenHp} HP left!)`;
      }
    } else if (statusMsg) {
      statusMsg.textContent = '🦈 Your Guard Great White Shark is patrolling the waves beside your ship!';
    }
    updateHud();
  }

  function tryFireCannon() {
    if (encounterType === 'none') {
      if (statusMsg) statusMsg.textContent = '🔭 Calm open sea! No enemy ship or Kraken here — sail around or click 🎣 Fish!';
      return;
    }
    if (cannonCooldown > 0) return;
    let targetPos;
    if (encounterType === 'enemy_ship') {
      if (ship.position.distanceTo(enemyShip.position) > 46) {
        if (statusMsg) statusMsg.textContent = '🔭 Enemy Ship is too far! Sail closer to fire!';
        return;
      }
      targetPos = enemyShip.position.clone().add(new THREE.Vector3(0, 2.4, 0));
    } else {
      targetPos = krakenBoss.position.clone().add(new THREE.Vector3(0, 3.6, 0));
    }
    cannonCooldown = 0.88;
    const startPos = ship.position.clone().add(new THREE.Vector3(0, 2.2, 0));
    const dir = targetPos.sub(startPos).normalize();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), ironMat);
    ball.position.copy(startPos).addScaledVector(dir, 2.6);
    scene.add(ball);
    cannonballs.push({ mesh: ball, vel: dir.multiplyScalar(32).add(new THREE.Vector3(0, 3.2, 0)), fromEnemy: false });
    // Cannoneer lights the cannon + realistic fiery muzzle blast & expanding smoke!
    gunnerFireAnim = 1.0;
    const muzzleWorld = new THREE.Vector3(-2.35, 2.35, -0.4).applyMatrix4(ship.matrixWorld);
    spawnFx(muzzleWorld, 0, 0.3, 0, 0.65, flashMat, 0.16, 0, 3.0);
    for (let p = 0; p < 6; p++) {
      spawnFx(
        muzzleWorld.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, Math.random() * 0.3, (Math.random() - 0.5) * 0.5)),
        (Math.random() - 0.5) * 1.8,
        1.2 + Math.random() * 1.4,
        (Math.random() - 0.5) * 1.8,
        0.32 + Math.random() * 0.25,
        p < 2 ? fireMat : smokeMat,
        p < 2 ? 0.28 : 1.05,
        p < 2 ? 0 : -0.4,
        1.2
      );
    }
    if (statusMsg) statusMsg.textContent = '💥 CANNONEER FIRED! BOOM! Cannonball away!';
    updateHud();
  }

  function slashSword() {
    swordSwing = 1.0;
    const pPos = new THREE.Vector3();
    playerObj.root.getWorldPosition(pPos);
    const arc = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.35, 14, 1, 0, Math.PI * 0.85), slashMat.clone());
    arc.position.set(pPos.x, pPos.y + 1.25, pPos.z);
    arc.rotation.set(Math.PI * 0.42, shipYaw + playerYaw, 0);
    scene.add(arc);
    fxParticles.push({ mesh: arc, vx: 0, vy: 0.5, vz: 0, life: 0.24, maxLife: 0.24, gravity: 0, grow: 1.8 });
    if (encounterType === 'kraken_tentacles' || encounterType === 'kraken_final_boss') {
      krakenHp = Math.max(0, krakenHp - 1);
      krakenArms.forEach((a) => { a.recoil = 1.0; });
      if (krakenHp <= 0) {
        if (encounterType === 'kraken_final_boss') {
          finishEncounter('🏆 YOU BEAT THE WHOLE GIANT KRAKEN FINAL BOSS! YOU WIN PIRATE\'S LIFE!', 0, true);
        } else {
          finishEncounter('⚔️ You drove off the rare Kraken Tentacles! (+25% Voyage Progress!)', 25);
        }
      } else if (statusMsg) {
        statusMsg.textContent = `⚔️ SLASH! Pushed tentacle back! (${krakenHp} HP left — beat the whole boss!)`;
      }
      updateHud();
    } else if (statusMsg) {
      statusMsg.textContent = '⚔️ Swish! Your captain cutlass is ready!';
    }
  }

  if (cannonBtn) cannonBtn.addEventListener('click', tryFireCannon);
  if (slashBtn) slashBtn.addEventListener('click', slashSword);
  if (fishBtn) fishBtn.addEventListener('click', goFishing);
  if (useFishBtn) useFishBtn.addEventListener('click', useFish);
  if (useOctopusBtn) useOctopusBtn.addEventListener('click', useOctopus);
  if (useSharkBtn) useSharkBtn.addEventListener('click', useShark);
  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      mode = mode === 'sail' ? 'human' : 'sail';
      updateHud();
    });
  }

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') tryFireCannon();
    if (e.code === 'KeyF') slashSword();
    if (e.code === 'KeyG') goFishing();
    if (e.code === 'Digit1') useFish();
    if (e.code === 'Digit2') useOctopus();
    if (e.code === 'Digit3') useShark();
    if (e.code === 'KeyE') { mode = mode === 'sail' ? 'human' : 'sail'; updateHud(); }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  window.addEventListener('pointerdown', (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('button')) return;
    dragging = true; lastX = e.clientX;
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

  updateHud();
  const clock = new THREE.Clock();
  const playerWorldPos = new THREE.Vector3();
  const camGoal = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    cannonCooldown = Math.max(0, cannonCooldown - dt);
    fishingCooldown = Math.max(0, fishingCooldown - dt);
    speedBoostTimer = Math.max(0, speedBoostTimer - dt);
    inkStunTimer = Math.max(0, inkStunTimer - dt);
    swordSwing = Math.max(0, swordSwing - dt * 4.2);
    gunnerFireAnim = Math.max(0, gunnerFireAnim - dt * 3.0);

    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const fx = fxParticles[i];
      fx.life -= dt;
      fx.vy -= fx.gravity * dt;
      fx.mesh.position.x += fx.vx * dt;
      fx.mesh.position.y += fx.vy * dt;
      fx.mesh.position.z += fx.vz * dt;
      fx.mesh.scale.addScalar(fx.grow * dt);
      if (fx.mesh.material && fx.mesh.material.transparent) {
        fx.mesh.material.opacity = Math.max(0, (fx.life / fx.maxLife) * 0.85);
      }
      if (fx.life <= 0) {
        scene.remove(fx.mesh);
        if (fx.mesh.geometry) fx.mesh.geometry.dispose();
        if (fx.mesh.material) fx.mesh.material.dispose();
        fxParticles.splice(i, 1);
      }
    }

    if (inkCloudGroup) {
      inkCloudGroup.rotation.y += dt * 0.6;
      if (inkStunTimer <= 0) {
        scene.remove(inkCloudGroup);
        inkCloudGroup = null;
      }
    }

    if (activeSharkGroup) {
      activeSharkTimer -= dt;
      const sharkGoal = encounterType === 'enemy_ship'
        ? enemyShip.position.clone()
        : (encounterType === 'kraken_tentacles' || encounterType === 'kraken_final_boss')
          ? krakenBoss.position.clone()
          : new THREE.Vector3(ship.position.x + Math.cos(t * 2.2) * 8.5, 0.35, ship.position.z + Math.sin(t * 2.2) * 8.5);
      sharkGoal.y = 0.35 + Math.sin(t * 6) * 0.12;
      activeSharkGroup.lookAt(sharkGoal.x, 0.35, sharkGoal.z);
      activeSharkGroup.position.lerp(sharkGoal, Math.min(1, dt * 3.0));
      if (activeSharkTimer <= 0) {
        scene.remove(activeSharkGroup);
        activeSharkGroup = null;
      }
    }

    if (catchGroup) {
      catchTimer -= dt;
      catchGroup.rotation.y += dt * 2.4;
      catchGroup.position.y = 4.1 + Math.sin(t * 6) * 0.25;
      if (catchTimer <= 0) {
        ship.remove(catchGroup);
        catchGroup = null;
      }
    }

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
      const maxSpd = speedBoostTimer > 0 ? 20.0 : 12.5;
      shipSpeed += (moveFwd * maxSpd - shipSpeed) * Math.min(1, dt * 2.5);
      shipYaw -= moveSide * 1.3 * dt;
      const fwd = new THREE.Vector3(-Math.sin(shipYaw), 0, -Math.cos(shipYaw));
      ship.position.addScaledVector(fwd, shipSpeed * dt);
      sailDistance += Math.abs(shipSpeed) * dt;
      playerObj.root.position.set(0, 3.08, 3.1);
      playerObj.root.rotation.y = 0;
    }

    updateOcean(t, ship.position.x, ship.position.z, shipYaw);
    ship.position.y = 0.52 + Math.sin(t * 1.4) * 0.14;
    ship.rotation.set(Math.cos(t * 1.1) * 0.018, shipYaw, Math.sin(t * 1.3) * 0.025);
    flag.rotation.y = Math.sin(t * 5.2) * 0.28;

    // Realistic foaming ocean wake behind the ship when sailing!
    wakeTimer -= dt;
    if (Math.abs(shipSpeed) > 1.8 && wakeTimer <= 0) {
      wakeTimer = 0.09;
      const sternWorld = new THREE.Vector3((Math.random() - 0.5) * 2.2, 0.2, 5.4).applyMatrix4(ship.matrixWorld);
      spawnFx(new THREE.Vector3(sternWorld.x, 0.18, sternWorld.z), (Math.random() - 0.5) * 0.8, 0.25, (Math.random() - 0.5) * 0.8, 0.36, splashMat, 1.0, 0, 1.1);
    }

    humans.forEach((h) => {
      if (h.isPlayer) {
        if (mode === 'sail') {
          // Driver holding the steering wheel with both hands!
          h.leftLeg.rotation.x = 0; h.rightLeg.rotation.x = 0;
          h.leftArm.rotation.x = -1.05 + moveSide * 0.25;
          h.rightArm.rotation.x = swordSwing > 0 ? -1.7 * swordSwing : (-1.05 - moveSide * 0.25);
        } else {
          const swing = (Math.abs(moveFwd) > 0.01 || Math.abs(moveSide) > 0.01) ? Math.sin(walkCycle) * 0.5 : 0;
          h.leftLeg.rotation.x = swing; h.rightLeg.rotation.x = -swing;
          h.leftArm.rotation.x = -swing * 0.7;
          h.rightArm.rotation.x = swordSwing > 0 ? -1.7 * swordSwing : swing * 0.7;
        }
      } else if (h.role === 'lookout') {
        // Lookout up in the Crow's Nest bucket scanning left & right with spyglass!
        h.root.rotation.y = Math.sin(t * 0.85) * 1.25;
        h.rightArm.rotation.x = -1.45;
        h.leftArm.rotation.x = -0.35;
      } else if (h.role === 'gunner') {
        // Cannoneer standing by the cannons swinging the lit torch when firing!
        h.rightArm.rotation.x = -0.45 - gunnerFireAnim * 1.25;
        h.leftArm.rotation.x = -0.3 + Math.sin(t * 2.0) * 0.1;
      } else {
        h.leftArm.rotation.x = Math.sin(t * 1.8) * 0.12;
        h.rightArm.rotation.x = -Math.sin(t * 1.8) * 0.12;
      }
    });

    if (ship.userData.wheelSpokes) {
      ship.userData.wheelSpokes.rotation.z += -moveSide * 2.5 * dt;
    }

    if (encounterType === 'none' && !gameWon) {
      encounterCooldown -= dt;
      if (encounterCooldown <= 0 && sailDistance > 14) {
        triggerProgressionEncounter();
      }
    }

    if (encounterType === 'enemy_ship') {
      enemyAngle += dt * 0.22;
      const targetPos = new THREE.Vector3(ship.position.x + Math.cos(enemyAngle) * 24, Math.sin(t * 1.6) * 0.2, ship.position.z + Math.sin(enemyAngle) * 24);
      enemyShip.position.lerp(targetPos, Math.min(1, dt * 1.2));
      enemyShip.lookAt(ship.position.x, enemyShip.position.y, ship.position.z);
      enemyFireTimer -= dt;
      if (enemyFireTimer <= 0 && inkStunTimer <= 0) {
        enemyFireTimer = 3.4;
        const start = enemyShip.position.clone().add(new THREE.Vector3(0, 2.2, 0));
        const dir = ship.position.clone().add(new THREE.Vector3(0, 2.0, 0)).sub(start).normalize();
        const eb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), ironMat);
        eb.position.copy(start).addScaledVector(dir, 2.5);
        scene.add(eb);
        cannonballs.push({ mesh: eb, vel: dir.multiplyScalar(24).add(new THREE.Vector3(0, 3.2, 0)), fromEnemy: true });
      }
    }

    if (encounterType === 'kraken_tentacles' || encounterType === 'kraken_final_boss') {
      krakenEmerge = Math.min(1, krakenEmerge + dt * 0.35);
      const fwd = new THREE.Vector3(-Math.sin(shipYaw), 0, -Math.cos(shipYaw));
      const goal = ship.position.clone().addScaledVector(fwd, 13.5);
      goal.y = (-10 + krakenEmerge * 9.6) + Math.sin(t * 1.2) * 0.35;
      krakenBoss.position.lerp(goal, Math.min(1, dt * 2.0));
      krakenBoss.lookAt(ship.position.x, krakenBoss.position.y, ship.position.z);
      krakenArms.forEach((arm) => {
        arm.recoil = Math.max(0, arm.recoil - dt * 1.2);
        const reach = Math.max(0, Math.sin(t * 1.4 + arm.phase)) * (1 - arm.recoil);
        arm.root.position.set(Math.cos(arm.angle) * 4.8, -0.5, Math.sin(arm.angle) * 4.8);
        arm.root.rotation.y = -arm.angle;
        arm.segs.forEach((seg, s) => {
          seg.rotation.x = -(0.18 + reach * 0.28 + Math.sin(t * 3.0 + arm.phase + s * 0.5) * 0.14);
        });
      });
      krakenSlamCooldown -= dt;
      if (krakenSlamCooldown <= 0 && krakenEmerge > 0.8 && inkStunTimer <= 0) {
        krakenSlamCooldown = 4.2;
        playerHp = Math.max(10, playerHp - 5);
        if (statusMsg) statusMsg.textContent = '🦑 Kraken tentacle slammed your hull! Click 🎣 Fish to heal, ⚔️ Slash, or 💥 Blast!';
      }
    }

    playerObj.root.getWorldPosition(playerWorldPos);
    const totalYaw = shipYaw + camYawOffset;
    if (mode === 'human') {
      camGoal.set(playerWorldPos.x + Math.sin(totalYaw) * 8.2, playerWorldPos.y + 4.0, playerWorldPos.z + Math.cos(totalYaw) * 8.2);
      camera.position.lerp(camGoal, Math.min(1, dt * 5));
      camera.lookAt(playerWorldPos.x, playerWorldPos.y + 1.4, playerWorldPos.z);
    } else {
      camGoal.set(ship.position.x + Math.sin(totalYaw) * 19.5, ship.position.y + 9.8, ship.position.z + Math.cos(totalYaw) * 19.5);
      camera.position.lerp(camGoal, Math.min(1, dt * 4));
      camera.lookAt(ship.position.x, ship.position.y + 3.0, ship.position.z);
    }

    for (let i = cannonballs.length - 1; i >= 0; i--) {
      const cb = cannonballs[i];
      cb.vel.y -= 13 * dt;
      cb.mesh.position.addScaledVector(cb.vel, dt);
      if (Math.random() < 0.55) {
        spawnFx(cb.mesh.position.clone(), 0, 0.3, 0, 0.16, smokeMat, 0.32, 0, 0.6);
      }
      let hit = false;
      if (cb.fromEnemy) {
        if (cb.mesh.position.distanceTo(ship.position.clone().add(new THREE.Vector3(0, 2, 0))) < 4.2) {
          playerHp = Math.max(10, playerHp - 6);
          spawnExplosion(cb.mesh.position.clone(), 12);
          hit = true;
          if (statusMsg) statusMsg.textContent = `💥 Enemy cannonball hit your hull! (${playerHp}% — click 🎣 Fish to heal!)`;
        }
      } else {
        if (encounterType === 'enemy_ship' && cb.mesh.position.distanceTo(enemyShip.position.clone().add(new THREE.Vector3(0, 2, 0))) < 6.5) {
          enemyHp = Math.max(0, enemyHp - 2);
          spawnExplosion(cb.mesh.position.clone(), 16);
          hit = true;
          if (enemyHp <= 0) {
            const nextProg = Math.min(100, voyageProgress + 25);
            const note = nextProg === 50
              ? '🎉 HALFWAY (50%)! Enemy Ship sunk! Rare Kraken Tentacles can now be found in deep water!'
              : nextProg >= 100
                ? '🔥 100% VOYAGE REACHED! Sail onward for the FINAL WHOLE KRAKEN BOSS!'
                : `🏆 KABOOM! Enemy Ship sunk! (+25% Voyage → ${nextProg}%)`;
            finishEncounter(note, 25);
          } else if (statusMsg) {
            statusMsg.textContent = `💥 DIRECT HIT! Enemy Galleon: ${enemyHp} / ${ENEMY_MAX_HP} HP!`;
          }
        } else if ((encounterType === 'kraken_tentacles' || encounterType === 'kraken_final_boss') && cb.mesh.position.distanceTo(krakenBoss.position.clone().add(new THREE.Vector3(0, 3.5, 0))) < 7.5) {
          krakenHp = Math.max(0, krakenHp - 2);
          spawnExplosion(cb.mesh.position.clone(), 16);
          hit = true;
          if (krakenHp <= 0) {
            if (encounterType === 'kraken_final_boss') {
              finishEncounter('🏆 YOU BEAT THE WHOLE GIANT KRAKEN FINAL BOSS! YOU WIN PIRATE\'S LIFE!', 0, true);
            } else {
              finishEncounter('🏆 You drove off the rare Kraken Tentacles! (+25% Voyage!)', 25);
            }
          } else if (statusMsg) {
            statusMsg.textContent = `💥 BOOM! Direct hit on the Kraken! (${krakenHp} HP left!)`;
          }
        }
      }
      if (hit || cb.mesh.position.y < 0.1) {
        if (!hit) spawnSplash(cb.mesh.position.clone(), 14, 1.15);
        scene.remove(cb.mesh);
        cannonballs.splice(i, 1);
      }
    }

    updateHud();
    renderer.render(scene, camera);
  }

  animate();
})();
