(() => {
  const container = document.getElementById('game-container');
  const statusMsg = document.getElementById('status-msg');
  const treasureCounter = document.getElementById('treasure-counter');
  const cannonBtn = document.getElementById('btn-horn');
  const modeBtn = document.getElementById('btn-spin');

  if (!container || typeof THREE === 'undefined') {
    if (statusMsg) statusMsg.textContent = '⚓ Loading Pirate Cove 3D Set...';
    return;
  }

  // --- Renderer with realistic tone mapping & soft shadows ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd8a882, 0.0068);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.2, 320);
  camera.position.set(-16, 10, 18);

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
      const shade = (r % 2 === 0 ? 1 : -1) * 8;
      ctx.fillStyle = shade > 0 ? 'rgba(255,220,170,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y0, 256, rowH);

      // Wood grain lines
      ctx.strokeStyle = grainHex;
      ctx.lineWidth = 1.4;
      for (let g = 0; g < 9; g++) {
        ctx.beginPath();
        const gy = y0 + (g + 0.5) * (rowH / 9);
        for (let x = 0; x <= 256; x += 16) {
          const wy = gy + Math.sin(x * 0.04 + r * 2.1 + g) * 2.2;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      // Plank seam
      ctx.fillStyle = 'rgba(15,8,3,0.72)';
      ctx.fillRect(0, y0, 256, 2.2);
      // Nail heads
      const jointX = ((r * 73) % 190) + 30;
      ctx.fillRect(jointX, y0, 2, rowH);
      ctx.fillStyle = 'rgba(20,18,16,0.75)';
      ctx.fillRect(jointX + 5, y0 + 5, 3, 3);
      ctx.fillRect(jointX + 5, y0 + rowH - 8, 3, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeSailTexture(withSkull) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#e5dac1');
    grad.addColorStop(0.55, '#d9cab0');
    grad.addColorStop(1, '#c5b190');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Canvas cloth stitching & weathering
    ctx.strokeStyle = 'rgba(90,72,48,0.22)';
    ctx.lineWidth = 2;
    for (let x = 64; x < 512; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }
    for (let y = 96; y < 512; y += 96) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }

    if (withSkull) {
      // Dark weathered Jolly Roger emblem
      ctx.save();
      ctx.translate(256, 250);
      ctx.fillStyle = 'rgba(22, 20, 24, 0.88)';
      ctx.beginPath();
      ctx.arc(0, 0, 148, 0, Math.PI * 2);
      ctx.fill();

      // Crossbones
      ctx.strokeStyle = '#efe7d5';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-102, -32); ctx.lineTo(102, 88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(102, -32); ctx.lineTo(-102, 88); ctx.stroke();

      // Skull cranium
      ctx.fillStyle = '#f3ecdc';
      ctx.beginPath();
      ctx.ellipse(0, -24, 62, 56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-34, 16, 68, 42);

      // Eye sockets & nose
      ctx.fillStyle = '#18161a';
      ctx.beginPath(); ctx.arc(-24, -18, 17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(24, -18, 17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(-9, 16); ctx.lineTo(9, 16); ctx.closePath(); ctx.fill();
      // Teeth lines
      ctx.strokeStyle = '#18161a';
      ctx.lineWidth = 4;
      for (let tx = -20; tx <= 20; tx += 13) {
        ctx.beginPath(); ctx.moveTo(tx, 30); ctx.lineTo(tx, 58); ctx.stroke();
      }
      ctx.restore();
    }

    return new THREE.CanvasTexture(c);
  }

  function makeSandTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dec48a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const x = (i * 53) % 256;
      const y = (i * 97) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,215,0.22)' : 'rgba(145,112,62,0.18)';
      ctx.fillRect(x, y, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    return tex;
  }

  const oakTex = makeWoodTexture('#5c3419', 'rgba(28,14,5,0.45)', 8);
  oakTex.repeat.set(2, 2);
  const darkOakTex = makeWoodTexture('#331b0c', 'rgba(12,6,2,0.55)', 10);
  const deckTex = makeWoodTexture('#7c532e', 'rgba(42,24,10,0.42)', 12);
  deckTex.repeat.set(2, 4);

  const oakMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.78, metalness: 0.04 });
  const darkOakMat = new THREE.MeshStandardMaterial({ map: darkOakTex, roughness: 0.82, metalness: 0.05 });
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.74, metalness: 0.02 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.25, metalness: 0.86 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.82 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xa68757, roughness: 0.95 });
  const sailMat = new THREE.MeshStandardMaterial({ map: makeSailTexture(false), roughness: 0.9, side: THREE.DoubleSide });
  const skullSailMat = new THREE.MeshStandardMaterial({ map: makeSailTexture(true), roughness: 0.88, side: THREE.DoubleSide });
  const sandMat = new THREE.MeshStandardMaterial({ map: makeSandTexture(), roughness: 0.92 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x356b2c, roughness: 0.88 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c5955, roughness: 0.94, flatShading: true });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x29752b, roughness: 0.65, side: THREE.DoubleSide });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe28a, emissive: 0xff9d2e, emissiveIntensity: 2.2, roughness: 0.2 });

  // --- Golden-Hour Atmospheric Sky Dome ---
  const skyGeo = new THREE.SphereGeometry(240, 24, 16);
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const sgrad = sctx.createLinearGradient(0, 0, 0, 256);
  sgrad.addColorStop(0.0, '#1d467a');
  sgrad.addColorStop(0.32, '#4a7ba8');
  sgrad.addColorStop(0.49, '#f2aa6b');
  sgrad.addColorStop(0.55, '#ffd49b');
  sgrad.addColorStop(0.62, '#1c4f6b');
  sgrad.addColorStop(1.0, '#0a2235');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 64, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  const skyDome = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
  scene.add(skyDome);

  // Glowing golden sun disc
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(7.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff0c2, fog: false })
  );
  sunDisc.position.set(95, 36, -125);
  scene.add(sunDisc);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xffe7c2, 0x16425b, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffd79e, 1.85);
  sunLight.position.set(55, 34, -65);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 180;
  const d = 55;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // --- Realistic Animated Sunlit Ocean ---
  const oceanGeo = new THREE.PlaneGeometry(300, 300, 90, 90);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanPosAttr = oceanGeo.attributes.position;
  const oceanBaseY = new Float32Array(oceanPosAttr.count);
  const oceanColors = new Float32Array(oceanPosAttr.count * 3);
  oceanGeo.setAttribute('color', new THREE.BufferAttribute(oceanColors, 3));

  const oceanMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.14,
    metalness: 0.22,
    flatShading: false,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.receiveShadow = true;
  scene.add(ocean);

  function updateOcean(t) {
    const pos = oceanGeo.attributes.position;
    const col = oceanGeo.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h =
        Math.sin(x * 0.16 + t * 1.3) * Math.cos(z * 0.14 + t * 0.9) * 0.24 +
        Math.sin(x * 0.38 - z * 0.28 + t * 1.9) * 0.11;
      pos.setY(i, oceanBaseY[i] + h);

      const distCove = Math.hypot(x - 18, z + 20);
      const shallow = Math.max(0, 1 - Math.max(0, distCove - 10) / 22);
      const foam = h > 0.25 ? (h - 0.25) * 3.0 : 0;
      const r = Math.min(1, 0.02 + shallow * 0.05 + foam * 0.85);
      const g = Math.min(1, 0.19 + shallow * 0.28 + foam * 0.75);
      const b = Math.min(1, 0.31 + shallow * 0.26 + foam * 0.7);
      col.setXYZ(i, r, g, b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    oceanGeo.computeVertexNormals();
  }

  // --- Helpers ---
  function addBox(parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, x, y, z, mat, rx = 0, ry = 0, rz = 0, segs = 12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // --- Curved Lofted Pirate Galleon Hull ---
  function buildCurvedHull() {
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
        [-s.hw * 0.96, s.dy, s.z],
        [-s.hw, my, s.z],
        [-s.hw * 0.52, s.ky + 0.18, s.z],
        [0, s.ky, s.z],
        [s.hw * 0.52, s.ky + 0.18, s.z],
        [s.hw, my, s.z],
        [s.hw * 0.96, s.dy, s.z],
      ];
    });
    const verts = [];
    const uvs = [];
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      const v0 = i / (rings.length - 1);
      const v1 = (i + 1) / (rings.length - 1);
      for (let j = 0; j < r0.length - 1; j++) {
        const u0 = j / (r0.length - 1);
        const u1 = (j + 1) / (r0.length - 1);
        const p00 = r0[j], p01 = r0[j + 1], p10 = r1[j], p11 = r1[j + 1];
        verts.push(...p00, ...p01, ...p11, ...p00, ...p11, ...p10);
        uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, oakMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function buildBillowingSail(w, h, billow, mat) {
    const geo = new THREE.PlaneGeometry(w, h, 14, 10);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = (x / (w * 0.5));
      const ny = (y / (h * 0.5));
      const bulge = -Math.cos(ny * Math.PI * 0.5) * (0.65 + 0.35 * Math.cos(nx * Math.PI * 0.5)) * billow;
      pos.setZ(i, bulge);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  const lanternLights = [];
  function addLantern(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    addCyl(g, 0.17, 0.13, 0.32, 0, 0, 0, glowMat, 0, 0, 0, 6);
    addCyl(g, 0.04, 0.24, 0.16, 0, 0.22, 0, brassMat, 0, 0, 0, 6);
    addCyl(g, 0.19, 0.1, 0.1, 0, -0.18, 0, brassMat, 0, 0, 0, 6);
    const light = new THREE.PointLight(0xffb554, 1.4, 12);
    g.add(light);
    lanternLights.push(light);
  }

  function addCannon(parent, x, y, z, ry) {
    const c = new THREE.Group();
    c.position.set(x, y, z);
    c.rotation.y = ry;
    parent.add(c);
    addBox(c, 0.55, 0.32, 0.85, 0, 0.22, 0, darkOakMat);
    [-0.32, 0.32].forEach((wx) => {
      [-0.28, 0.28].forEach((wz) => {
        addCyl(c, 0.14, 0.14, 0.08, wx, 0.14, wz, ironMat, 0, 0, Math.PI / 2, 10);
      });
    });
    addCyl(c, 0.13, 0.2, 1.35, 0, 0.45, -0.25, ironMat, Math.PI * 0.48, 0, 0, 12);
    addCyl(c, 0.17, 0.17, 0.12, 0, 0.5, -0.9, brassMat, Math.PI * 0.48, 0, 0, 12);
  }

  // --- Assemble Realistic Pirate Galleon ---
  const ship = new THREE.Group();
  scene.add(ship);
  ship.add(buildCurvedHull());

  // Main deck, quarterdeck, captain's cabin & glowing stern windows
  addBox(ship, 4.3, 0.18, 8.8, 0, 1.62, -0.2, deckMat);
  addBox(ship, 3.6, 1.15, 3.0, 0, 2.35, 3.65, oakMat);
  addBox(ship, 3.75, 0.18, 3.15, 0, 2.98, 3.65, deckMat);
  addBox(ship, 3.72, 0.16, 0.16, 0, 2.82, 5.18, brassMat);
  [-1.05, -0.35, 0.35, 1.05].forEach((wx) => {
    addBox(ship, 0.45, 0.55, 0.08, wx, 2.35, 5.18, glowMat);
  });

  // Railings & posts
  [-1, 1].forEach((side) => {
    addBox(ship, 0.16, 0.14, 7.6, side * 2.18, 2.38, -0.4, darkOakMat);
    [-3.4, -2.2, -1.0, 0.2, 1.4, 2.6].forEach((pz) => {
      addBox(ship, 0.12, 0.72, 0.12, side * 2.18, 2.0, pz, darkOakMat);
    });
  });

  // Ship wheel (helm)
  const helm = new THREE.Group();
  helm.position.set(0, 3.65, 2.55);
  ship.add(helm);
  addBox(helm, 0.24, 0.9, 0.24, 0, -0.35, 0.15, darkOakMat);
  for (let i = 0; i < 8; i++) {
    addCyl(helm, 0.035, 0.035, 1.15, 0, 0, 0, brassMat, 0, 0, (i * Math.PI) / 8, 6);
  }

  // Bowsprit & golden figurehead
  addCyl(ship, 0.1, 0.22, 4.6, 0, 2.95, -7.8, darkOakMat, Math.PI * 0.38, 0, 0, 10);
  addBox(ship, 0.45, 0.85, 0.65, 0, 2.2, -6.55, brassMat, -0.38, 0, 0);

  // Masts, crow's nest, rigging & billowing sails
  addCyl(ship, 0.16, 0.28, 10.6, 0, 6.8, -0.2, darkOakMat, 0, 0, 0, 12);
  addCyl(ship, 0.13, 0.22, 8.2, 0, 5.7, -3.5, darkOakMat, 0, 0, 0, 10);
  addCyl(ship, 0.78, 0.62, 0.75, 0, 10.2, -0.2, darkOakMat, 0, 0, 0, 10);
  addCyl(ship, 0.82, 0.82, 0.1, 0, 10.58, -0.2, brassMat, 0, 0, 0, 10);

  [
    { x: 0, y: 6.0, z: -0.4, w: 5.8, h: 4.2, b: 0.95, mat: skullSailMat },
    { x: 0, y: 9.0, z: -0.38, w: 4.1, h: 2.4, b: 0.65, mat: sailMat },
    { x: 0, y: 5.4, z: -3.68, w: 4.2, h: 3.2, b: 0.78, mat: sailMat },
  ].forEach((sp) => {
    addCyl(ship, 0.08, 0.1, sp.w + 0.8, sp.x, sp.y + sp.h * 0.5, sp.z + 0.15, darkOakMat, 0, 0, Math.PI / 2, 8);
    const s = buildBillowingSail(sp.w, sp.h, sp.b, sp.mat);
    s.position.set(sp.x, sp.y, sp.z);
    ship.add(s);
  });

  // Rigging ropes (shrouds)
  [-1, 1].forEach((side) => {
    addCyl(ship, 0.025, 0.025, 8.2, side * 1.15, 5.9, -0.2, ropeMat, 0, 0, side * 0.24, 6);
    addCyl(ship, 0.025, 0.025, 6.5, side * 0.95, 5.0, -3.5, ropeMat, 0, 0, side * 0.24, 6);
  });

  // Pirate pennant flag
  const flag = addBox(ship, 2.1, 1.0, 0.06, 1.05, 11.7, -0.2, ironMat);

  // 6 Broadside Cannons + Barrels + Stern Lanterns
  [-2.2, -0.4, 1.3].forEach((cz) => {
    addCannon(ship, -1.65, 1.72, cz, Math.PI / 2);
    addCannon(ship, 1.65, 1.72, cz, -Math.PI / 2);
  });
  addCyl(ship, 0.34, 0.34, 0.78, -1.35, 2.08, 1.8, oakMat, 0, 0, 0, 10);
  addCyl(ship, 0.34, 0.34, 0.78, 1.35, 2.08, 1.8, oakMat, 0, 0, 0, 10);
  addLantern(ship, -1.65, 3.45, 5.15);
  addLantern(ship, 1.65, 3.45, 5.15);
  addLantern(ship, 0, 3.65, 5.25);

  // --- Pirate Cove Island Set, Dock, Palms, Campfire & Treasure ---
  const palmCrowns = [];
  const chests = [];

  function addPalmTree(parent, x, y, z, height, leanX, leanZ) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    parent.add(tree);
    let cx = 0, cy = 0, cz = 0;
    const segs = 6;
    for (let i = 0; i < segs; i++) {
      const sh = height / segs;
      const rb = 0.36 - (i / segs) * 0.2;
      const rt = 0.32 - ((i + 1) / segs) * 0.19;
      const rx = leanX * (0.25 + i * 0.16);
      const rz = leanZ * (0.25 + i * 0.16);
      addCyl(tree, rt, rb, sh + 0.08, cx, cy + sh * 0.5, cz, oakMat, rx, 0, rz, 8);
      cx -= Math.sin(rz) * sh * 0.65;
      cy += sh * 0.94;
      cz += Math.sin(rx) * sh * 0.65;
    }
    const crown = new THREE.Group();
    crown.position.set(cx, cy, cz);
    tree.add(crown);
    palmCrowns.push(crown);

    for (let c = 0; c < 3; c++) {
      const a = (c * Math.PI * 2) / 3;
      const nut = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), darkOakMat);
      nut.position.set(Math.cos(a) * 0.26, -0.15, Math.sin(a) * 0.26);
      crown.add(nut);
    }
    for (let f = 0; f < 8; f++) {
      const fr = new THREE.Group();
      fr.rotation.y = (f * Math.PI * 2) / 8;
      crown.add(fr);
      addBox(fr, 0.55, 0.06, 1.9, 0, 0.18, 0.95, leafMat, -0.24, 0, 0);
      addBox(fr, 0.42, 0.05, 1.7, 0, -0.15, 2.5, leafMat, -0.62, 0, 0);
    }
  }

  function addTreasureChest(parent, x, y, z, worldPos) {
    const chest = new THREE.Group();
    chest.position.set(x, y, z);
    parent.add(chest);
    addBox(chest, 1.5, 0.82, 0.95, 0, 0.41, 0, darkOakMat);
    addBox(chest, 1.56, 0.14, 1.0, 0, 0.65, 0, ironMat);
    addBox(chest, 0.22, 0.26, 0.12, 0, 0.62, 0.5, brassMat);
    addBox(chest, 1.5, 0.32, 0.92, 0, 1.08, -0.35, darkOakMat, -1.0, 0, 0);
    for (let g = 0; g < 9; g++) {
      const coin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), brassMat);
      coin.position.set(((g % 3) - 1) * 0.35, 0.82 + (g % 2) * 0.1, (Math.floor(g / 3) - 1) * 0.22);
      chest.add(coin);
    }
    chests.push({ node: chest, worldPos, collected: false });
  }

  const cove = new THREE.Group();
  cove.position.set(18, 0, -20);
  scene.add(cove);

  // Beach, hill & rocky cliffs
  addCyl(cove, 10.5, 14.8, 2.2, 0, 0.4, 0, sandMat, 0, 0, 0, 22);
  addCyl(cove, 6.2, 9.2, 2.6, 2.2, 2.1, -1.8, grassMat, 0, 0, 0, 18);
  [
    [5.8, 2.8, -4.5, 4.5, 4.2, 3.8],
    [7.6, 1.8, -1.4, 3.2, 2.6, 3.0],
    [-6.8, 1.1, -5.2, 3.4, 2.1, 2.8],
  ].forEach(([rx, ry, rz, sx, sy, sz]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockMat);
    rock.position.set(rx, ry, rz);
    rock.scale.set(sx, sy, sz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    cove.add(rock);
  });

  // Wooden Pirate Dock extending into cove
  const dock = new THREE.Group();
  dock.position.set(-9.5, 0, 5.0);
  dock.rotation.y = -0.48;
  cove.add(dock);
  for (let p = 0; p < 12; p++) {
    addBox(dock, 3.2, 0.16, 0.68, 0, 1.55, p * 0.78 - 3.5, deckMat);
  }
  [-1.4, 1.4].forEach((sx) => {
    [-3.0, -0.5, 2.0, 4.5].forEach((pz) => {
      addCyl(dock, 0.18, 0.22, 3.6, sx, 0.5, pz, darkOakMat, 0, 0, 0, 8);
    });
  });
  addCyl(dock, 0.1, 0.14, 3.2, -1.35, 3.0, 4.5, darkOakMat, 0, 0, 0, 8);
  addLantern(dock, -1.1, 4.25, 4.5);
  addCyl(dock, 0.38, 0.38, 0.9, 1.0, 2.08, 3.4, oakMat, 0, 0, 0, 10);
  addBox(dock, 0.9, 0.9, 0.9, 0.95, 2.08, 2.2, oakMat, 0, 0.3, 0);

  // Palm trees on Pirate Cove
  addPalmTree(cove, 1.5, 3.1, -3.0, 7.8, 0.12, 0.24);
  addPalmTree(cove, 4.5, 3.0, 0.8, 6.6, -0.14, -0.2);
  addPalmTree(cove, -3.5, 1.6, -4.2, 7.2, 0.18, -0.18);

  // Flickering Beach Campfire + Rowboat + Treasure Chest #1
  for (let l = 0; l < 4; l++) {
    addCyl(cove, 0.1, 0.1, 1.2, -1.8, 1.62, 3.2, darkOakMat, 1.25, (l * Math.PI) / 4, 0, 6);
  }
  const flame = addCyl(cove, 0.04, 0.36, 0.85, -1.8, 2.05, 3.2, glowMat, 0, 0, 0, 8);
  const campfireLight = new THREE.PointLight(0xff8c2b, 2.2, 14);
  campfireLight.position.set(-1.8, 2.5, 3.2);
  cove.add(campfireLight);

  // Weathered rowboat on beach
  addBox(cove, 1.35, 0.45, 2.8, -5.8, 1.55, 1.0, oakMat, 0.05, 0.45, 0.08);
  addBox(cove, 1.1, 0.1, 0.35, -5.8, 1.72, 1.0, deckMat, 0.05, 0.45, 0.08);

  addTreasureChest(cove, -3.6, 1.5, 1.4, new THREE.Vector3(14.4, 1.5, -18.6));

  // Two distant treasure islands
  [
    [-28, -32],
    [6, -58],
  ].forEach(([ix, iz]) => {
    const isl = new THREE.Group();
    isl.position.set(ix, 0, iz);
    scene.add(isl);
    addCyl(isl, 6.5, 9.2, 1.8, 0, 0.35, 0, sandMat, 0, 0, 0, 16);
    addCyl(isl, 3.6, 5.2, 1.8, 0.8, 1.6, -0.8, grassMat, 0, 0, 0, 12);
    addPalmTree(isl, -1.4, 1.4, -1.2, 6.8, 0.14, 0.2);
    addTreasureChest(isl, 1.8, 1.35, 1.6, new THREE.Vector3(ix + 1.8, 1.35, iz + 1.6));
  });

  // --- Gameplay State & Controls ---
  const keys = Object.create(null);
  let inspectMode = true;
  let orbitAngle = 0.6;
  let orbitPitch = 0.35;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let shipSpeed = 0;
  let shipYaw = 0.25;
  let goldCount = 0;
  const cannonballs = [];

  function fireCannons() {
    const forward = new THREE.Vector3(-Math.sin(shipYaw), 0, -Math.cos(shipYaw));
    const rightBase = new THREE.Vector3(Math.cos(shipYaw), 0, -Math.sin(shipYaw));
    [-1, 1].forEach((side) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), ironMat);
      const dir = rightBase.clone().multiplyScalar(side);
      ball.position.copy(ship.position).add(new THREE.Vector3(0, 2.1, 0)).addScaledVector(dir, 2.5);
      scene.add(ball);
      cannonballs.push({
        mesh: ball,
        vel: dir.multiplyScalar(22).addScaledVector(forward, 4).add(new THREE.Vector3(0, 6.5, 0)),
      });
    });
    if (statusMsg) statusMsg.textContent = '💥 BOOM! Broadside cannons fired!';
  }

  if (cannonBtn) cannonBtn.addEventListener('click', fireCannons);
  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      inspectMode = !inspectMode;
      modeBtn.textContent = inspectMode ? '⛵ Sail Ship' : '🎥 Tour Set';
      if (statusMsg) {
        statusMsg.textContent = inspectMode
          ? '🎥 Touring the realistic Pirate Cove Set — drag to look around!'
          : '⛵ Captain mode! Use WASD / Arrow keys to sail & collect chests!';
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      inspectMode = false;
      if (modeBtn) modeBtn.textContent = '🎥 Tour Set';
    }
    if (e.code === 'Space') fireCannons();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    orbitAngle -= (e.clientX - lastX) * 0.007;
    orbitPitch = Math.max(0.14, Math.min(0.82, orbitPitch + (e.clientY - lastY) * 0.004));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  const camTarget = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    updateOcean(t);

    // Ship steering
    let throttle = 0;
    if (keys.KeyW || keys.ArrowUp) throttle += 1;
    if (keys.KeyS || keys.ArrowDown) throttle -= 0.6;
    let turn = 0;
    if (keys.KeyA || keys.ArrowLeft) turn += 1;
    if (keys.KeyD || keys.ArrowRight) turn -= 1;

    shipSpeed += (throttle * 12.5 - shipSpeed) * Math.min(1, dt * 2.8);
    shipYaw += turn * 1.35 * dt;
    const forward = new THREE.Vector3(-Math.sin(shipYaw), 0, -Math.cos(shipYaw));
    ship.position.addScaledVector(forward, shipSpeed * dt);
    ship.position.y = Math.sin(t * 1.4) * 0.22;
    ship.rotation.set(Math.cos(t * 1.1) * 0.025, shipYaw, Math.sin(t * 1.3) * 0.035 + turn * 0.06);
    flag.rotation.y = Math.sin(t * 5.2) * 0.28;

    // Palm sway & flickering warm lights
    palmCrowns.forEach((crown, idx) => {
      crown.rotation.z = Math.sin(t * 1.6 + idx) * 0.06;
    });
    campfireLight.intensity = 2.0 + Math.sin(t * 14) * 0.35 + Math.cos(t * 9) * 0.2;
    flame.scale.set(1, 0.88 + Math.sin(t * 12) * 0.16, 1);
    lanternLights.forEach((l, idx) => {
      l.intensity = 1.35 + Math.sin(t * 7 + idx * 1.7) * 0.18;
    });

    // Camera
    if (inspectMode) {
      if (!dragging) orbitAngle += dt * 0.12;
      const center = new THREE.Vector3(5, 3.2, -6);
      const radius = 25;
      camTarget.set(
        center.x + Math.cos(orbitAngle) * Math.cos(orbitPitch) * radius,
        center.y + Math.sin(orbitPitch) * radius,
        center.z + Math.sin(orbitAngle) * Math.cos(orbitPitch) * radius
      );
      camera.position.lerp(camTarget, Math.min(1, dt * 4));
      camera.lookAt(center);
    } else {
      camTarget.copy(ship.position).addScaledVector(forward, -18).add(new THREE.Vector3(0, 9.5, 0));
      camera.position.lerp(camTarget, Math.min(1, dt * 4));
      camera.lookAt(ship.position.x, ship.position.y + 3.0, ship.position.z);
    }

    // Treasure collection
    chests.forEach((c) => {
      if (c.collected) return;
      if (ship.position.distanceTo(c.worldPos) < 11.5) {
        c.collected = true;
        c.node.visible = false;
        goldCount++;
        if (treasureCounter) treasureCounter.textContent = `🪙 ${goldCount} / ${chests.length} Chests`;
        if (statusMsg) {
          statusMsg.textContent =
            goldCount >= chests.length
              ? '🎉 AHOY! You found ALL the pirate treasure!'
              : '🪙 Yarr! You found a treasure chest!';
        }
      }
    });

    // Cannonballs
    for (let i = cannonballs.length - 1; i >= 0; i--) {
      const cb = cannonballs[i];
      cb.vel.y -= 18 * dt;
      cb.mesh.position.addScaledVector(cb.vel, dt);
      if (cb.mesh.position.y < -0.5) {
        scene.remove(cb.mesh);
        cannonballs.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }

  animate();
})();
