import * as THREE from 'three';

// ============================================================
// THE FORCE — Realistic 3D Blue Castle, Gold Mine, 10v10 Teams,
// Xbox Controller, 2-Player Split Screen & Online "Join with a Person"
// ============================================================

const container = document.getElementById('game-container');
const splitDivider = document.getElementById('split-divider');
const titleScreen = document.getElementById('title-screen');
const hud = document.getElementById('hud');
const playBtn = document.getElementById('play-btn');
const play2pBtn = document.getElementById('play-2p-btn');
const modeLabel = document.getElementById('mode-label');
const guardSpeech = document.getElementById('guard-speech');
const goldCountEl = document.getElementById('gold-count');
const p2GoldPill = document.getElementById('p2-gold-pill');
const p2GoldCountEl = document.getElementById('p2-gold-count');
const armyCountEl = document.getElementById('army-count');
const enemyCountEl = document.getElementById('enemy-count');
const xboxPill = document.getElementById('xbox-pill');
const minePrompt = document.getElementById('mine-prompt');
const btnMineHere = document.getElementById('btn-mine-here');
const btnOnline = document.getElementById('btn-online');
const btn2pToggle = document.getElementById('btn-2p-toggle');
const btnRaid = document.getElementById('btn-raid');
const btnGate = document.getElementById('btn-gate');
const btnTime = document.getElementById('btn-time');
const shopButtons = Array.from(document.querySelectorAll('.unit-btn'));

const onlineModal = document.getElementById('online-modal');
const myPeerCodeEl = document.getElementById('my-peer-code');
const friendCodeInput = document.getElementById('friend-code-input');
const btnFindFriend = document.getElementById('btn-find-friend');
const onlineStatusEl = document.getElementById('online-status');
const onlineConfirmBox = document.getElementById('online-confirm-box');
const confirmTextEl = document.getElementById('confirm-text');
const btnYesPlay = document.getElementById('btn-yes-play');
const btnNoPlay = document.getElementById('btn-no-play');
const btnCloseOnline = document.getElementById('btn-close-online');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.setScissorTest(false);
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x9fb8d4, 0.0062);

const camera1 = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 460);
const camera2 = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 460);

function createStoneTexture(baseColor = '#3b6294', mortarColor = '#1d304a', repeatX = 4, repeatY = 2) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = mortarColor;
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rowH = 512 / rows;
  const base = new THREE.Color(baseColor);
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 512 / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shade = (Math.random() - 0.5) * 32;
      const R = Math.min(255, Math.max(0, Math.round(base.r * 255 + shade * 0.85)));
      const G = Math.min(255, Math.max(0, Math.round(base.g * 255 + shade * 0.9)));
      const B = Math.min(255, Math.max(0, Math.round(base.b * 255 + shade)));
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      for (let i = 0; i < 34; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(220,240,255,0.08)' : 'rgba(8,16,32,0.12)';
        ctx.fillRect(x + 4 + Math.random() * (colW - 10), y + 4 + Math.random() * (rowH - 10), 5, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCobbleTexture(repeat = 14) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#253245';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      const ox = ((y / 32) % 2) * 16;
      const v = 72 + Math.floor(Math.random() * 38);
      ctx.fillStyle = `rgb(${v - 6}, ${v + 4}, ${v + 20})`;
      ctx.beginPath();
      ctx.roundRect((x + ox) % 512 + 2, y + 2, 27, 27, 6);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrassTexture(repeat = 48) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#385934';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const g = 70 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgb(${Math.floor(g * 0.6)}, ${g}, ${Math.floor(g * 0.45)})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 7);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const shade = Math.sin(y * 0.15) * 12 + (Math.random() - 0.5) * 10;
    ctx.fillStyle = `rgb(${92 + shade}, ${60 + shade * 0.6}, ${36 + shade * 0.4})`;
    ctx.fillRect(0, y, 256, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBannerTexture(bgColor = '#12418a') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = '#f2c96b';
  ctx.lineWidth = 18;
  ctx.strokeRect(18, 18, 220, 476);
  ctx.fillStyle = '#ffdf85';
  ctx.beginPath();
  ctx.moveTo(78, 190);
  ctx.lineTo(88, 130);
  ctx.lineTo(112, 165);
  ctx.lineTo(128, 118);
  ctx.lineTo(144, 165);
  ctx.lineTo(168, 130);
  ctx.lineTo(178, 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 135px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('F', 128, 305);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGalaxyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, '#6a2fd6');
  grad.addColorStop(0.45, '#2b1969');
  grad.addColorStop(0.8, '#101c4a');
  grad.addColorStop(1, '#080b1f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    const colors = ['#ffffff', '#a6e8ff', '#e4a6ff', '#ffe88f'];
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const stoneTexBlue = createStoneTexture('#3b6294', '#1d304a', 6, 3);
const wallStoneMat = new THREE.MeshStandardMaterial({ map: stoneTexBlue, bumpMap: stoneTexBlue, bumpScale: 0.16, roughness: 0.85, metalness: 0.08 });
const stoneTexRed = createStoneTexture('#853636', '#421919', 6, 3);
const redWallStoneMat = new THREE.MeshStandardMaterial({ map: stoneTexRed, bumpMap: stoneTexRed, bumpScale: 0.16, roughness: 0.85, metalness: 0.08 });

const cobbleTex = createCobbleTexture(14);
const cobbleMat = new THREE.MeshStandardMaterial({ map: cobbleTex, bumpMap: cobbleTex, bumpScale: 0.12, roughness: 0.88, metalness: 0.06 });
const grassMat = new THREE.MeshStandardMaterial({ map: createGrassTexture(52), roughness: 0.95 });
const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.8, metalness: 0.05 });
const ironMat = new THREE.MeshStandardMaterial({ color: 0x28303d, roughness: 0.42, metalness: 0.86 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c552, roughness: 0.24, metalness: 0.9 });
const blueRoofMat = new THREE.MeshStandardMaterial({ color: 0x133770, roughness: 0.62, metalness: 0.22 });
const redRoofMat = new THREE.MeshStandardMaterial({ color: 0x6b1616, roughness: 0.62, metalness: 0.22 });
const blueBannerMat = new THREE.MeshStandardMaterial({ map: createBannerTexture('#12418a'), roughness: 0.65, side: THREE.DoubleSide });
const redBannerMat = new THREE.MeshStandardMaterial({ map: createBannerTexture('#8a1616'), roughness: 0.65, side: THREE.DoubleSide });
const galaxyMat = new THREE.MeshStandardMaterial({ map: createGalaxyTexture(), emissive: new THREE.Color(0x2d1766), emissiveIntensity: 0.75, roughness: 0.3, metalness: 0.4 });
const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x4d5661, roughness: 0.92 });

const hemiLight = new THREE.HemisphereLight(0xcfe8ff, 0x3b4d3f, 0.8);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4de, 2.25);
sunLight.position.set(70, 95, 65);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 280;
const sd = 95;
sunLight.shadow.camera.left = -sd;
sunLight.shadow.camera.right = sd;
sunLight.shadow.camera.top = sd;
sunLight.shadow.camera.bottom = -sd;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: {
    topColor: { value: new THREE.Color(0x2e6cc4) },
    bottomColor: { value: new THREE.Color(0xc5dcf2) }
  },
  vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 topColor; uniform vec3 bottomColor; varying vec3 vW; void main(){ float h=normalize(vW).y; gl_FragColor=vec4(mix(bottomColor,topColor,pow(max(h,0.0),0.55)),1.0); }`
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), skyMat));

const colliders = [];
const banners = [];

function addBox(w, h, d, x, y, z, mat, collide = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  if (collide) {
    colliders.push({ minX: x - w / 2 - 0.5, maxX: x + w / 2 + 0.5, minZ: z - d / 2 - 0.5, maxZ: z + d / 2 + 0.5 });
  }
  return mesh;
}

const ground = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), grassMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const road = new THREE.Mesh(new THREE.BoxGeometry(14, 0.16, 130), cobbleMat);
road.position.set(0, 0.04, 58);
road.receiveShadow = true;
scene.add(road);

function buildCastle(centerZ, facingDir, stoneMat, roofMat, bannerMaterial) {
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(56, 0.2, 56), cobbleMat);
  courtyard.position.set(0, 0.05, centerZ);
  courtyard.receiveShadow = true;
  scene.add(courtyard);

  const wallH = 11;
  const wallT = 3.2;
  const backZ = centerZ - facingDir * 28;
  const frontZ = centerZ + facingDir * 28;

  addBox(58, wallH, wallT, 0, wallH / 2, backZ, stoneMat);
  addBox(wallT, wallH, 58, -28, wallH / 2, centerZ, stoneMat);
  addBox(wallT, wallH, 58, 28, wallH / 2, centerZ, stoneMat);
  addBox(22, wallH, wallT, -18, wallH / 2, frontZ, stoneMat);
  addBox(22, wallH, wallT, 18, wallH / 2, frontZ, stoneMat);
  addBox(14, 4.2, wallT + 0.8, 0, 9.5, frontZ, stoneMat, false);

  function addTower(x, z, r = 4.6, h = 20) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, h, 16), stoneMat);
    t.position.set(x, h / 2, z);
    t.castShadow = true;
    t.receiveShadow = true;
    scene.add(t);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(r * 1.2, 7.5, 16), roofMat);
    rf.position.set(x, h + 3.6, z);
    rf.castShadow = true;
    scene.add(rf);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), goldMat);
    fin.position.set(x, h + 7.5, z);
    scene.add(fin);
    colliders.push({ minX: x - r - 0.3, maxX: x + r + 0.3, minZ: z - r - 0.3, maxZ: z + r + 0.3 });
  }

  addTower(-28, backZ, 4.8, 21);
  addTower(28, backZ, 4.8, 21);
  addTower(-28, frontZ, 4.8, 21);
  addTower(28, frontZ, 4.8, 21);
  addTower(-8, frontZ, 3.2, 16);
  addTower(8, frontZ, 3.2, 16);

  const keepZ = centerZ - facingDir * 17;
  addBox(24, 22, 13, 0, 11, keepZ, stoneMat);
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(15.5, 9, 4), roofMat);
  keepRoof.rotation.y = Math.PI / 4;
  keepRoof.position.set(0, 26.5, keepZ);
  keepRoof.castShadow = true;
  scene.add(keepRoof);

  [-8, 8].forEach((bx) => {
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.4), bannerMaterial);
    cloth.position.set(bx, 9.2, frontZ + facingDir * 3.4);
    cloth.castShadow = true;
    scene.add(cloth);
    banners.push({ mesh: cloth, phase: Math.random() * 6 });
  });
}

buildCastle(0, 1, wallStoneMat, blueRoofMat, blueBannerMat);
buildCastle(118, -1, redWallStoneMat, redRoofMat, redBannerMat);

const gateGroup = new THREE.Group();
gateGroup.position.set(0, 7.2, 28);
for (let x = -5.2; x <= 5.2; x += 1.3) {
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.4, 8), ironMat);
  bar.position.set(x, 0, 0);
  gateGroup.add(bar);
}
for (let y = -3.0; y <= 3.0; y += 1.5) {
  const cross = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.24, 0.24), ironMat);
  cross.position.set(0, y, 0);
  gateGroup.add(cross);
}
scene.add(gateGroup);
let gateOpen = true;
let gateTargetY = 7.2;

const goldMines = [];
function buildGoldMineQuarry(x, z, labelColor) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4 + (i % 2) * 0.7, 0), darkStoneMat);
    rock.position.set(Math.cos(a) * 3.2, 1.5, Math.sin(a) * 3.2);
    rock.castShadow = true;
    rock.receiveShadow = true;
    g.add(rock);
  }
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 0.45), woodMat);
  postL.position.set(-2.2, 2.1, 2.6);
  g.add(postL);
  const postR = postL.clone();
  postR.position.x = 2.2;
  g.add(postR);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 0.5), woodMat);
  beam.position.set(0, 4.2, 2.6);
  g.add(beam);

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), goldMat);
  crystal.position.set(0, 2.1, 0);
  crystal.castShadow = true;
  g.add(crystal);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.55, 22, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: labelColor, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  beacon.position.y = 11;
  g.add(beacon);

  const glow = new THREE.PointLight(0xffd54f, 20, 22);
  glow.position.set(0, 3.2, 0);
  g.add(glow);

  scene.add(g);
  goldMines.push({ pos: new THREE.Vector3(x, 0, z), crystal });
}

buildGoldMineQuarry(-24, 46, 0xffe066);
buildGoldMineQuarry(24, 72, 0xffaa44);

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3622, roughness: 0.9 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x244d2a, roughness: 0.88 });
for (let i = 0; i < 45; i++) {
  const tx = (Math.random() > 0.5 ? 1 : -1) * (36 + Math.random() * 55);
  const tz = -35 + Math.random() * 185;
  const g = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 3, 7), trunkMat);
  tr.position.y = 1.5;
  tr.castShadow = true;
  g.add(tr);
  const lf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6, 8), leafMat);
  lf.position.y = 5;
  lf.castShadow = true;
  g.add(lf);
  g.position.set(tx, 0, tz);
  scene.add(g);
}

let audioCtx = null;
function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playSound(type) {
  try {
    const ctx = getAudio();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (type === 'buy' || type === 'mine') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(type === 'mine' ? 660 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'mine' ? 1020 : 880, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    } else if (type === 'boom') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    } else if (type === 'pig') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(420, now + 0.08);
      osc.frequency.linearRampToValueAtTime(220, now + 0.18);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.4);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    }
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  } catch (_) {}
}

const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b58e, roughness: 0.78 });
const steelMat = new THREE.MeshStandardMaterial({ color: 0xaab6c4, roughness: 0.35, metalness: 0.82 });
const blueTunicMat = new THREE.MeshStandardMaterial({ color: 0x1b5dd1, roughness: 0.7 });
const redTunicMat = new THREE.MeshStandardMaterial({ color: 0xb82222, roughness: 0.7 });
const yellowClothesMat = new THREE.MeshStandardMaterial({ color: 0xffd626, emissive: 0x5c4400, emissiveIntensity: 0.18, roughness: 0.5 });
const creatureHideMat = new THREE.MeshStandardMaterial({ color: 0x5c6f78, roughness: 0.78, metalness: 0.08 });
const redCreatureHideMat = new THREE.MeshStandardMaterial({ color: 0x735252, roughness: 0.78, metalness: 0.08 });
const creatureHornMat = new THREE.MeshStandardMaterial({ color: 0xd9cdb2, roughness: 0.6 });
const pigPinkMat = new THREE.MeshStandardMaterial({ color: 0xe896b2, roughness: 0.78 });
const pigSpotMat = new THREE.MeshStandardMaterial({ color: 0xa8587d, roughness: 0.82 });
const pigSnoutMat = new THREE.MeshStandardMaterial({ color: 0xffb8cf, roughness: 0.65 });

function getTeamMat(team) {
  return team === 'red' ? redTunicMat : blueTunicMat;
}

function buildFighterMesh(team, scale = 1.0) {
  const clothes = getTeamMat(team);
  const g = new THREE.Group();
  [-0.16, 0.16].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.75, 10), ironMat);
    leg.position.set(lx, 0.38, 0);
    leg.castShadow = true;
    g.add(leg);
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.88, 12), clothes);
  body.position.y = 1.15;
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMat);
  head.position.y = 1.82;
  g.add(head);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), steelMat);
  helm.position.y = 1.86;
  g.add(helm);
  const armR = new THREE.Group();
  armR.position.set(0.4, 1.4, 0);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.14), steelMat);
  blade.position.set(0, -0.25, 0.45);
  blade.rotation.x = Math.PI / 2.4;
  armR.add(blade);
  g.add(armR);
  g.userData.weaponArm = armR;
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.1, 10), clothes);
  shield.rotation.z = Math.PI / 2;
  shield.position.set(-0.42, 1.15, 0.16);
  g.add(shield);
  g.scale.setScalar(scale);
  return g;
}

function buildArcherMesh(team) {
  const clothes = getTeamMat(team);
  const g = new THREE.Group();
  [-0.15, 0.15].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.75, 10), woodMat);
    leg.position.set(lx, 0.38, 0);
    g.add(leg);
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.86, 12), clothes);
  body.position.y = 1.15;
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
  head.position.y = 1.8;
  g.add(head);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 10), clothes);
  hood.position.y = 2.08;
  g.add(hood);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 8, 14, Math.PI), woodMat);
  bow.position.set(0.36, 1.25, 0.35);
  bow.rotation.y = Math.PI / 2;
  bow.rotation.z = -Math.PI / 2;
  g.add(bow);
  return g;
}

function buildTitanGuyMesh({ scale, clothesMat, hideMat, accentMat, eyeColor, isBig, variant }) {
  const g = new THREE.Group();
  [-0.68, 0.68].forEach((lx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 1.05), hideMat);
    foot.position.set(lx, 0.21, 0.14);
    foot.castShadow = true;
    g.add(foot);
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 1.05, 12), hideMat);
    calf.position.set(lx, 0.88, 0);
    calf.castShadow = true;
    g.add(calf);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.44, 1.05, 12), clothesMat);
    thigh.position.set(lx, 1.85, 0);
    thigh.castShadow = true;
    g.add(thigh);
  });
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.46, 14), ironMat);
  belt.position.y = 2.42;
  g.add(belt);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.08, 1.95, 14), clothesMat);
  torso.scale.set(1.12, 1.0, 0.78);
  torso.position.y = 3.55;
  torso.castShadow = true;
  g.add(torso);
  [-0.65, 0.65].forEach((px) => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), clothesMat);
    pec.scale.set(1.05, 0.85, 0.75);
    pec.position.set(px, 3.85, 0.55);
    g.add(pec);
  });
  [-1.68, 1.68].forEach((sx) => {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), hideMat);
    shoulder.position.set(sx, 4.25, 0);
    shoulder.castShadow = true;
    g.add(shoulder);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(1.08, 16, 14), hideMat);
  head.scale.set(1.05, 1.02, 1.02);
  head.position.set(0, 5.55, 0.12);
  head.castShadow = true;
  g.add(head);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.65), hideMat);
  brow.position.set(0, 5.9, 0.88);
  g.add(brow);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.58, 0.82), hideMat);
  jaw.position.set(0, 4.98, 0.78);
  g.add(jaw);
  [-0.38, 0.38].forEach((tx) => {
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 7), creatureHornMat);
    tusk.position.set(tx, 5.32, 1.15);
    tusk.rotation.x = 0.25;
    g.add(tusk);
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
  [-0.36, 0.36].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), eyeMat);
    eye.position.set(ex, 5.65, 1.06);
    g.add(eye);
  });
  if (isBig) {
    [-0.82, 0.82].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.35, 10), variant === 'galaxy' ? accentMat : creatureHornMat);
      horn.position.set(hx, 6.55, 0.08);
      horn.rotation.z = hx > 0 ? -0.52 : 0.52;
      horn.rotation.x = 0.18;
      horn.castShadow = true;
      g.add(horn);
    });
  }
  if (variant === 'galaxy') {
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 3.6, 0);
    ringGroup.rotation.x = 0.34;
    ringGroup.rotation.z = 0.2;
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.9, 4.9, 44), new THREE.MeshBasicMaterial({ color: 0x9e5cff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }));
    outerRing.rotation.x = Math.PI / 2;
    ringGroup.add(outerRing);
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.95, 40), new THREE.MeshBasicMaterial({ color: 0x6be8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }));
    innerRing.rotation.x = Math.PI / 2;
    ringGroup.add(innerRing);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfff3b0 : 0x8ef2ff }));
      star.position.set(Math.cos(a) * (2.8 + (i % 3) * 0.65), 0, Math.sin(a) * (2.8 + (i % 3) * 0.65));
      ringGroup.add(star);
    }
    g.add(ringGroup);
    g.userData.galaxyRing = ringGroup;
  }

  const handSize = isBig ? 0.84 : 0.42;
  [-1.82, 1.82].forEach((ax, idx) => {
    const arm = new THREE.Group();
    arm.position.set(ax, 4.0, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.38, 1.25, 10), hideMat);
    upper.position.y = -0.58;
    upper.castShadow = true;
    arm.add(upper);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.42, 1.15, 10), hideMat);
    forearm.position.y = -1.62;
    forearm.castShadow = true;
    arm.add(forearm);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(handSize, handSize * 0.95, handSize * 1.08), hideMat);
    hand.position.set(0, -2.38, 0.08);
    hand.castShadow = true;
    arm.add(hand);
    g.add(arm);
    if (idx === 1) g.userData.weaponArm = arm;
  });

  g.scale.setScalar(scale);
  return g;
}

function buildCannonGuyMesh(team) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.5), woodMat);
  base.position.set(0, 0.55, 0.4);
  g.add(base);
  [-0.65, 0.65].forEach((wx) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 12), woodMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.45, 0.45);
    g.add(w);
  });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.9, 12), ironMat);
  barrel.rotation.x = Math.PI / 2 - 0.14;
  barrel.position.set(0, 1.05, 0.65);
  barrel.castShadow = true;
  g.add(barrel);
  const op = buildFighterMesh(team, 0.9);
  op.position.set(0, 0, -0.75);
  g.add(op);
  return g;
}

function buildWeirdPigMesh(scale = 1.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 12), pigPinkMat);
  body.scale.set(0.95, 0.85, 1.35);
  body.position.y = 0.72;
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), pigPinkMat);
  head.position.set(0, 0.95, 0.76);
  g.add(head);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.3, 10), pigSnoutMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.88, 1.2);
  g.add(snout);
  [-0.32, 0.32].forEach((lx) => {
    [-0.4, 0.4].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.45, 8), pigSpotMat);
      leg.position.set(lx, 0.22, lz);
      g.add(leg);
    });
  });
  g.scale.setScalar(scale);
  return g;
}

function buildCatapultMesh() {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.35, 2.8), woodMat);
  frame.position.y = 0.45;
  frame.castShadow = true;
  g.add(frame);
  [-1.05, 1.05].forEach((wx) => {
    [-0.9, 0.9].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 10), woodMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.4, wz);
      g.add(w);
    });
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 2.6), woodMat);
  beam.position.set(0, 1.3, -0.6);
  beam.rotation.x = 0.35;
  g.add(beam);
  return g;
}

function buildUnitMesh(type, team) {
  const clothes = getTeamMat(team);
  const hide = team === 'red' ? redCreatureHideMat : creatureHideMat;
  if (type === 'fighter') return buildFighterMesh(team, 1.0);
  if (type === 'archer') return buildArcherMesh(team);
  if (type === 'weirdBig') return buildTitanGuyMesh({ scale: 0.56, clothesMat: clothes, hideMat: hide, accentMat: goldMat, eyeColor: 0xffe95c, isBig: false, variant: 'weird' });
  if (type === 'cannon') return buildCannonGuyMesh(team);
  if (type === 'hugeGuy') return buildTitanGuyMesh({ scale: 1.0, clothesMat: clothes, hideMat: hide, accentMat: goldMat, eyeColor: 0x99f0ff, isBig: true, variant: 'huge' });
  if (type === 'weirdPig') return buildWeirdPigMesh(1.0);
  if (type === 'catapultPigs') return buildCatapultMesh();
  if (type === 'yellowFlyer') return buildTitanGuyMesh({ scale: 0.52, clothesMat: yellowClothesMat, hideMat: hide, accentMat: goldMat, eyeColor: 0xfff5a8, isBig: false, variant: 'yellowSmall' });
  if (type === 'bigYellowFlyer') return buildTitanGuyMesh({ scale: 0.94, clothesMat: yellowClothesMat, hideMat: hide, accentMat: goldMat, eyeColor: 0xffffff, isBig: true, variant: 'yellowBig' });
  return buildTitanGuyMesh({ scale: 1.08, clothesMat: galaxyMat, hideMat: galaxyMat, accentMat: goldMat, eyeColor: 0xffffff, isBig: true, variant: 'galaxy' });
}

const UNIT_KEYS = ['fighter', 'archer', 'weirdBig', 'cannon', 'hugeGuy', 'weirdPig', 'catapultPigs', 'yellowFlyer', 'bigYellowFlyer', 'galaxyHuge'];
const UNIT_DEFS = {
  fighter:        { name: 'Fighter',          cost: 25,  hp: 65,  dmg: 14, range: 2.5,  speed: 6.4, flyY: 0,    cd: 0.85 },
  archer:         { name: 'Archer',           cost: 40,  hp: 50,  dmg: 16, range: 22.0, speed: 5.5, flyY: 0,    cd: 1.25, proj: 'arrow' },
  weirdBig:       { name: 'Weird Big Guy',    cost: 75,  hp: 155, dmg: 28, range: 3.2,  speed: 4.8, flyY: 0,    cd: 1.05 },
  cannon:         { name: 'Cannon Guy',       cost: 110, hp: 95,  dmg: 45, range: 28.0, speed: 3.0, flyY: 0,    cd: 2.2,  proj: 'cannonball' },
  hugeGuy:        { name: 'Huge Guy',         cost: 160, hp: 330, dmg: 55, range: 4.4,  speed: 3.6, flyY: 0,    cd: 1.35 },
  weirdPig:       { name: 'Weird Pig',        cost: 60,  hp: 85,  dmg: 22, range: 2.5,  speed: 8.2, flyY: 0,    cd: 0.75 },
  catapultPigs:   { name: 'Catapult Pigs',    cost: 140, hp: 115, dmg: 26, range: 34.0, speed: 2.2, flyY: 0,    cd: 3.0,  proj: 'catapultPig' },
  yellowFlyer:    { name: 'Yellow Flyer',     cost: 130, hp: 100, dmg: 24, range: 15.0, speed: 8.4, flyY: 6.5,  cd: 0.9,  proj: 'yellowBolt' },
  bigYellowFlyer: { name: 'Big Yellow Flyer', cost: 220, hp: 230, dmg: 44, range: 18.0, speed: 7.4, flyY: 9.2,  cd: 1.05, proj: 'yellowBolt' },
  galaxyHuge:     { name: 'Galaxy Huge Guy',  cost: 400, hp: 620, dmg: 85, range: 28.0, speed: 6.0, flyY: 11.5, cd: 1.15, proj: 'galaxyBolt' }
};

let p1Gold = 50;
let p2Gold = 50;
let selectedUnitIdx = 0;
let p2SelectedUnitIdx = 0;
const units = [];
const projectiles = [];

function updateHUD() {
  goldCountEl.textContent = Math.floor(p1Gold);
  p2GoldCountEl.textContent = Math.floor(p2Gold);
  armyCountEl.textContent = units.filter((u) => u.team === 'blue').length;
  enemyCountEl.textContent = units.filter((u) => u.team === 'red').length;
  shopButtons.forEach((btn, idx) => {
    const def = UNIT_DEFS[btn.dataset.unit];
    btn.classList.toggle('too-expensive', p1Gold < def.cost);
    btn.classList.toggle('selected', idx === selectedUnitIdx);
  });
}

let speechTimer = null;
function showSpeech(text) {
  guardSpeech.textContent = text;
  guardSpeech.classList.remove('hidden');
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => guardSpeech.classList.add('hidden'), 3200);
}

function spawnTeamUnit(type, team, fromNetwork = false) {
  const def = UNIT_DEFS[type];
  if (!def) return;
  if (!fromNetwork) {
    if (team === 'blue') {
      if (p1Gold < def.cost) {
        showSpeech(`Need ${Math.ceil(def.cost - p1Gold)} more Money for ${def.name}! Walk to the glowing Gold Mine to mine Gold!`);
        return;
      }
      p1Gold -= def.cost;
    } else if (team === 'red' && isTwoPlayer) {
      if (p2Gold < def.cost) return;
      p2Gold -= def.cost;
    }
  }
  const mesh = buildUnitMesh(type, team);
  const sx = (Math.random() - 0.5) * 16;
  const sz = team === 'blue' ? 18 + Math.random() * 8 : 96 - Math.random() * 8;
  mesh.position.set(sx, 0.15 + def.flyY, sz);
  scene.add(mesh);
  units.push({ team, type, def, mesh, hp: def.hp, cooldown: 0.25, phase: Math.random() * 6 });
  if (type === 'catapultPigs') launchCatapultPigs(mesh.position, findNearestOpponent(mesh.position, team), team);
  playSound(type === 'weirdPig' || type === 'catapultPigs' ? 'pig' : type === 'cannon' ? 'boom' : 'buy');
  if (!fromNetwork && team === 'blue' && onlineBattleActive && activeConn) {
    activeConn.send({ kind: 'spawn', unit: type });
  }
  updateHUD();
}

function spawnEnemyWave() {
  const wavePool = ['fighter', 'archer', 'weirdBig', 'weirdPig', 'cannon', 'hugeGuy', 'yellowFlyer', 'catapultPigs', 'bigYellowFlyer'];
  for (let i = 0; i < 4; i++) {
    spawnTeamUnit(wavePool[Math.floor(Math.random() * wavePool.length)], 'red', true);
  }
  showSpeech('Enemy Team marched out of the Red Castle with their own defenders!');
}

function findNearestOpponent(pos, myTeam) {
  let best = null;
  let bestDist = Infinity;
  for (const u of units) {
    if (u.team === myTeam) continue;
    const d = pos.distanceTo(u.mesh.position);
    if (d < bestDist) { bestDist = d; best = u; }
  }
  return best;
}

function spawnProjectile(kind, startPos, targetPos, damage, ownerTeam) {
  let mesh;
  let arcHeight = 2.0;
  let speed = 22;
  if (kind === 'arrow') {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), goldMat);
    mesh.rotation.x = Math.PI / 2;
    arcHeight = 3.5;
    speed = 26;
  } else if (kind === 'cannonball') {
    mesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), ironMat);
    arcHeight = 5.5;
    speed = 20;
    playSound('boom');
  } else if (kind === 'catapultPig') {
    mesh = buildWeirdPigMesh(0.75);
    arcHeight = 11 + Math.random() * 4;
    speed = 16;
    playSound('pig');
  } else if (kind === 'yellowBolt') {
    mesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe44d }));
    speed = 28;
  } else {
    mesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshBasicMaterial({ color: 0xb784ff }));
    speed = 30;
  }
  mesh.position.copy(startPos);
  scene.add(mesh);
  projectiles.push({
    kind, mesh, start: startPos.clone(), end: targetPos.clone(),
    t: 0, duration: Math.max(0.15, startPos.distanceTo(targetPos) / speed),
    arcHeight, damage, ownerTeam
  });
}

function launchCatapultPigs(origin, targetUnit, ownerTeam) {
  for (let i = 0; i < 4; i++) {
    const dest = targetUnit
      ? targetUnit.mesh.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5, 0.5, (Math.random() - 0.5) * 5))
      : new THREE.Vector3((Math.random() - 0.5) * 20, 0.5, ownerTeam === 'blue' ? 75 : 35);
    spawnProjectile('catapultPig', origin.clone().add(new THREE.Vector3((i - 1.5) * 0.4, 2.2, 0)), dest, 28, ownerTeam);
  }
}

function damageTeamNear(pos, radius, dmg, attackerTeam) {
  for (let i = units.length - 1; i >= 0; i--) {
    const u = units[i];
    if (u.team === attackerTeam) continue;
    if (u.mesh.position.distanceTo(pos) <= radius) {
      u.hp -= dmg;
      if (u.hp <= 0) {
        scene.remove(u.mesh);
        units.splice(i, 1);
        if (attackerTeam === 'blue') p1Gold += 35;
        else p2Gold += 35;
        updateHUD();
      }
    }
  }
}

const p1 = { pos: new THREE.Vector3(-4, 2.3, 22), velY: 0, yaw: Math.PI, pitch: -0.05, onGround: true, mineCd: 0 };
const p2 = { pos: new THREE.Vector3(4, 2.3, 94), velY: 0, yaw: 0, pitch: -0.05, onGround: true, mineCd: 0 };

let isPlaying = false;
let isTwoPlayer = false;
const keys = {};
let isDragging = false;
let lastMX = 0, lastMY = 0;

function isNearAnyMine(pos) {
  for (const m of goldMines) {
    if (Math.hypot(pos.x - m.pos.x, pos.z - m.pos.z) < 8.5) return m;
  }
  return null;
}

function tryMineGold(playerObj, team) {
  if (playerObj.mineCd > 0) return;
  const mine = isNearAnyMine(playerObj.pos);
  if (!mine) {
    if (team === 'blue') showSpeech('Walk over to the glowing Gold Mine outside to mine Gold!');
    return;
  }
  playerObj.mineCd = 0.4;
  mine.crystal.scale.setScalar(1.3);
  playSound('mine');
  if (team === 'blue') {
    p1Gold += 20;
    showSpeech('⛏️ Mined +20 Money at the Gold Mine!');
  } else {
    p2Gold += 20;
  }
  updateHUD();
}

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!isPlaying) return;
  if (e.code === 'Space' && p1.onGround) { p1.velY = 8.2; p1.onGround = false; }
  if (e.code === 'KeyE') tryMineGold(p1, 'blue');
  if (isTwoPlayer && (e.code === 'Enter' || e.code === 'Slash')) tryMineGold(p2, 'red');
  if (isTwoPlayer && e.code === 'ShiftRight') {
    spawnTeamUnit(UNIT_KEYS[p2SelectedUnitIdx], 'red');
    p2SelectedUnitIdx = (p2SelectedUnitIdx + 1) % UNIT_KEYS.length;
  }
  if (e.code.startsWith('Digit')) {
    const n = e.code === 'Digit0' ? 9 : parseInt(e.code.replace('Digit', ''), 10) - 1;
    if (n >= 0 && n < UNIT_KEYS.length) {
      selectedUnitIdx = n;
      spawnTeamUnit(UNIT_KEYS[n], 'blue');
    }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!isPlaying) return;
  isDragging = true;
  lastMX = e.clientX;
  lastMY = e.clientY;
});
window.addEventListener('pointerup', () => { isDragging = false; });
window.addEventListener('pointermove', (e) => {
  if (!isPlaying || !isDragging) return;
  p1.yaw -= (e.clientX - lastMX) * 0.0045;
  p1.pitch = Math.max(-0.85, Math.min(0.85, p1.pitch - (e.clientY - lastMY) * 0.004));
  lastMX = e.clientX;
  lastMY = e.clientY;
});

const prevPadBtns = [{}, {}];
window.addEventListener('gamepadconnected', () => {
  xboxPill.classList.remove('hidden');
  showSpeech('🎮 Xbox Controller connected! Left Stick=Walk, Right Stick=Look, A=Jump/Mine, LB/RB=Pick, X=Buy!');
});

function pollXboxController(padIdx, playerObj, team, dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads[padIdx];
  if (!gp) return;
  xboxPill.classList.remove('hidden');

  const dead = (v) => (Math.abs(v) > 0.16 ? v : 0);
  const lx = dead(gp.axes[0] || 0);
  const ly = dead(gp.axes[1] || 0);
  const rx = dead(gp.axes[2] || 0);
  const ry = dead(gp.axes[3] || 0);

  playerObj.yaw -= rx * 2.4 * dt;
  playerObj.pitch = Math.max(-0.85, Math.min(0.85, playerObj.pitch - ry * 1.8 * dt));

  const forward = new THREE.Vector3(-Math.sin(playerObj.yaw), 0, -Math.cos(playerObj.yaw));
  const right = new THREE.Vector3(Math.cos(playerObj.yaw), 0, -Math.sin(playerObj.yaw));
  const move = new THREE.Vector3().addScaledVector(forward, -ly).addScaledVector(right, lx);
  if (move.lengthSq() > 0.01) {
    move.multiplyScalar(12.0 * dt);
    if (!collidesAt(playerObj.pos.x + move.x, playerObj.pos.z)) playerObj.pos.x += move.x;
    if (!collidesAt(playerObj.pos.x, playerObj.pos.z + move.z)) playerObj.pos.z += move.z;
  }

  const pressed = (idx) => {
    const down = !!(gp.buttons[idx] && gp.buttons[idx].pressed);
    const was = !!prevPadBtns[padIdx][idx];
    prevPadBtns[padIdx][idx] = down;
    return down && !was;
  };

  if (pressed(0)) {
    if (isNearAnyMine(playerObj.pos)) tryMineGold(playerObj, team);
    else if (playerObj.onGround) { playerObj.velY = 8.2; playerObj.onGround = false; }
  }
  if (pressed(4)) {
    if (team === 'blue') selectedUnitIdx = (selectedUnitIdx + UNIT_KEYS.length - 1) % UNIT_KEYS.length;
    else p2SelectedUnitIdx = (p2SelectedUnitIdx + UNIT_KEYS.length - 1) % UNIT_KEYS.length;
    updateHUD();
  }
  if (pressed(5)) {
    if (team === 'blue') selectedUnitIdx = (selectedUnitIdx + 1) % UNIT_KEYS.length;
    else p2SelectedUnitIdx = (p2SelectedUnitIdx + 1) % UNIT_KEYS.length;
    updateHUD();
  }
  if (pressed(2)) {
    const idx = team === 'blue' ? selectedUnitIdx : p2SelectedUnitIdx;
    spawnTeamUnit(UNIT_KEYS[idx], team);
  }
  if (pressed(3) && team === 'blue') btnGate.click();
}

let peer = null;
let activeConn = null;
let myYes = false;
let friendYes = false;
let onlineBattleActive = false;

function initOnlinePeer() {
  if (peer || typeof window.Peer === 'undefined') {
    if (typeof window.Peer === 'undefined') {
      myPeerCodeEl.textContent = 'Offline Mode';
      onlineStatusEl.textContent = 'Connect to the internet to join a friend at another house!';
    }
    return;
  }
  const code = 'FORCE-' + Math.floor(1000 + Math.random() * 9000);
  peer = new window.Peer(code);
  peer.on('open', (id) => {
    myPeerCodeEl.textContent = id;
    onlineStatusEl.textContent = "Ready! Share your code or type your friend's code.";
  });
  peer.on('connection', (conn) => setupConnection(conn, true));
  peer.on('error', (err) => { onlineStatusEl.textContent = 'Could not connect: ' + err.type; });
}

function setupConnection(conn, isIncoming) {
  activeConn = conn;
  myYes = false;
  friendYes = false;
  onlineBattleActive = false;
  conn.on('open', () => {
    onlineModal.classList.remove('hidden');
    onlineConfirmBox.classList.remove('hidden');
    confirmTextEl.textContent = isIncoming
      ? 'A friend is playing The Force and wants to play with you! Do you want to play?'
      : 'Your friend is playing The Force! Do you want to play?';
    onlineStatusEl.textContent = 'Connected! Waiting for both of you to say Yes!';
  });
  conn.on('data', (msg) => {
    if (!msg) return;
    if (msg.kind === 'yes') { friendYes = true; checkBothSaidYes(); }
    else if (msg.kind === 'no') { onlineStatusEl.textContent = 'Your friend said not right now.'; onlineConfirmBox.classList.add('hidden'); }
    else if (msg.kind === 'spawn' && onlineBattleActive) {
      spawnTeamUnit(msg.unit, 'red', true);
      showSpeech(`Your friend sent a ${UNIT_DEFS[msg.unit]?.name || 'defender'} against your team!`);
    }
  });
}

function checkBothSaidYes() {
  if (myYes && friendYes) {
    onlineBattleActive = true;
    onlineModal.classList.add('hidden');
    modeLabel.textContent = 'Online Battle: Your Team vs Friend!';
    showSpeech('🎉 You BOTH said YES! Battle their team and your team!');
  } else if (myYes) {
    onlineStatusEl.textContent = 'You said YES! Waiting for your friend to click Yes...';
  } else if (friendYes) {
    onlineStatusEl.textContent = 'Your friend said YES! Click "Yes, I want to play!" to start!';
  }
}

btnOnline.addEventListener('click', () => { onlineModal.classList.remove('hidden'); initOnlinePeer(); });
btnCloseOnline.addEventListener('click', () => onlineModal.classList.add('hidden'));
btnFindFriend.addEventListener('click', () => {
  const code = friendCodeInput.value.trim().toUpperCase();
  if (!code || !peer) return;
  onlineStatusEl.textContent = `Looking for ${code}...`;
  setupConnection(peer.connect(code), false);
});
btnYesPlay.addEventListener('click', () => { myYes = true; if (activeConn) activeConn.send({ kind: 'yes' }); checkBothSaidYes(); });
btnNoPlay.addEventListener('click', () => { if (activeConn) activeConn.send({ kind: 'no' }); onlineConfirmBox.classList.add('hidden'); onlineModal.classList.add('hidden'); });

function startGame(twoP) {
  isPlaying = true;
  setTwoPlayer(twoP);
  titleScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  if (!twoP && units.filter((u) => u.team === 'red').length === 0) spawnEnemyWave();
  showSpeech('Walk out to the glowing Gold Mine to earn money, then buy defenders!');
}

function setTwoPlayer(enabled) {
  isTwoPlayer = enabled;
  splitDivider.classList.toggle('hidden', !enabled);
  p2GoldPill.classList.toggle('hidden', !enabled);
  modeLabel.textContent = enabled ? '2-Player Split Screen (P1 Blue vs P2 Red)' : 'Blue Castle Leader';
}

playBtn.addEventListener('click', () => startGame(false));
play2pBtn.addEventListener('click', () => startGame(true));
btn2pToggle.addEventListener('click', () => setTwoPlayer(!isTwoPlayer));
btnMineHere.addEventListener('click', () => tryMineGold(p1, 'blue'));
btnRaid.addEventListener('click', () => spawnEnemyWave());
btnGate.addEventListener('click', () => {
  gateOpen = !gateOpen;
  gateTargetY = gateOpen ? 7.2 : 3.5;
  btnGate.textContent = gateOpen ? 'Gate: Open' : 'Gate: Closed';
});

let isNight = false;
btnTime.addEventListener('click', () => {
  isNight = !isNight;
  sunLight.intensity = isNight ? 0.38 : 2.25;
  skyMat.uniforms.topColor.value.setHex(isNight ? 0x070d1f : 0x2e6cc4);
  skyMat.uniforms.bottomColor.value.setHex(isNight ? 0x182b4d : 0xc5dcf2);
  scene.fog.color.setHex(isNight ? 0x111e38 : 0x9fb8d4);
  btnTime.textContent = isNight ? '🌙' : '☀️';
});

shopButtons.forEach((btn, idx) => {
  btn.addEventListener('click', () => { selectedUnitIdx = idx; spawnTeamUnit(btn.dataset.unit, 'blue'); });
});

const clock = new THREE.Clock();

function collidesAt(x, z) {
  for (const c of colliders) {
    if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) return true;
  }
  if (!gateOpen && Math.abs(x) < 6 && Math.abs(z - 28) < 1.8) return true;
  return false;
}

function updatePlayerPhysics(p, dt) {
  p.mineCd = Math.max(0, p.mineCd - dt);
  p.velY -= 22 * dt;
  p.pos.y += p.velY * dt;
  if (p.pos.y <= 2.3) { p.pos.y = 2.3; p.velY = 0; p.onGround = true; }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  for (const m of goldMines) {
    m.crystal.rotation.y += dt * 1.4;
    m.crystal.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 8));
  }
  gateGroup.position.y += (gateTargetY - gateGroup.position.y) * Math.min(1, dt * 4);
  for (const b of banners) b.mesh.rotation.z = Math.sin(t * 2.2 + b.phase) * 0.03;

  if (!isPlaying) {
    camera1.aspect = window.innerWidth / window.innerHeight;
    camera1.updateProjectionMatrix();
    camera1.position.set(Math.sin(t * 0.16) * 52, 22, Math.cos(t * 0.16) * 52 + 20);
    camera1.lookAt(0, 8, 25);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    renderer.render(scene, camera1);
    return;
  }

  const f1 = new THREE.Vector3(-Math.sin(p1.yaw), 0, -Math.cos(p1.yaw));
  const r1 = new THREE.Vector3(Math.cos(p1.yaw), 0, -Math.sin(p1.yaw));
  const m1 = new THREE.Vector3();
  if (keys['KeyW'] || (!isTwoPlayer && keys['ArrowUp'])) m1.add(f1);
  if (keys['KeyS'] || (!isTwoPlayer && keys['ArrowDown'])) m1.sub(f1);
  if (keys['KeyA'] || (!isTwoPlayer && keys['ArrowLeft'])) m1.sub(r1);
  if (keys['KeyD'] || (!isTwoPlayer && keys['ArrowRight'])) m1.add(r1);
  if (m1.lengthSq() > 0) {
    m1.normalize().multiplyScalar(12.0 * dt);
    if (!collidesAt(p1.pos.x + m1.x, p1.pos.z)) p1.pos.x += m1.x;
    if (!collidesAt(p1.pos.x, p1.pos.z + m1.z)) p1.pos.z += m1.z;
  }

  if (isTwoPlayer) {
    if (keys['ArrowLeft']) p2.yaw += 2.1 * dt;
    if (keys['ArrowRight']) p2.yaw -= 2.1 * dt;
    const f2 = new THREE.Vector3(-Math.sin(p2.yaw), 0, -Math.cos(p2.yaw));
    const m2 = new THREE.Vector3();
    if (keys['ArrowUp']) m2.add(f2);
    if (keys['ArrowDown']) m2.sub(f2);
    if (m2.lengthSq() > 0) {
      m2.normalize().multiplyScalar(12.0 * dt);
      if (!collidesAt(p2.pos.x + m2.x, p2.pos.z)) p2.pos.x += m2.x;
      if (!collidesAt(p2.pos.x, p2.pos.z + m2.z)) p2.pos.z += m2.z;
    }
  }

  pollXboxController(0, p1, 'blue', dt);
  if (isTwoPlayer) pollXboxController(1, p2, 'red', dt);

  updatePlayerPhysics(p1, dt);
  if (isTwoPlayer) updatePlayerPhysics(p2, dt);

  minePrompt.classList.toggle('hidden', !isNearAnyMine(p1.pos));

  for (const u of units) {
    u.cooldown = Math.max(0, u.cooldown - dt);
    if (u.mesh.userData.galaxyRing) u.mesh.userData.galaxyRing.rotation.y += dt * 1.6;
    const opp = findNearestOpponent(u.mesh.position, u.team);
    const goalPos = opp ? opp.mesh.position : new THREE.Vector3(0, 0.15 + u.def.flyY, u.team === 'blue' ? 92 : 24);
    const dx = goalPos.x - u.mesh.position.x;
    const dz = goalPos.z - u.mesh.position.z;
    const dist = Math.hypot(dx, dz);

    u.mesh.position.y = u.def.flyY > 0
      ? u.def.flyY + Math.sin(t * 3 + u.phase) * 0.65
      : 0.15 + (dist > u.def.range ? Math.abs(Math.sin(t * 9 + u.phase)) * 0.15 : 0);

    if (dist > u.def.range) {
      u.mesh.position.x += (dx / dist) * u.def.speed * dt;
      u.mesh.position.z += (dz / dist) * u.def.speed * dt;
      u.mesh.lookAt(goalPos.x, u.mesh.position.y, goalPos.z);
    } else if (opp) {
      u.mesh.lookAt(opp.mesh.position.x, u.mesh.position.y, opp.mesh.position.z);
      if (u.cooldown <= 0) {
        u.cooldown = u.def.cd;
        if (u.type === 'catapultPigs') launchCatapultPigs(u.mesh.position, opp, u.team);
        else if (u.def.proj) spawnProjectile(u.def.proj, u.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), opp.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), u.def.dmg, u.team);
        else {
          if (u.mesh.userData.weaponArm) u.mesh.userData.weaponArm.rotation.x = -1.1;
          damageTeamNear(opp.mesh.position, u.type === 'hugeGuy' ? 4.5 : 2.6, u.def.dmg, u.team);
        }
      }
    }
    if (u.mesh.userData.weaponArm) u.mesh.userData.weaponArm.rotation.x *= 0.86;
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.t += dt / p.duration;
    if (p.t >= 1) {
      damageTeamNear(p.end, p.kind === 'cannonball' || p.kind === 'galaxyBolt' ? 5.5 : 3.5, p.damage, p.ownerTeam);
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
    } else {
      p.mesh.position.lerpVectors(p.start, p.end, p.t);
      p.mesh.position.y += Math.sin(p.t * Math.PI) * p.arcHeight;
      if (p.kind === 'catapultPig') p.mesh.rotation.x += dt * 7;
    }
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  camera1.position.copy(p1.pos);
  camera1.quaternion.setFromEuler(new THREE.Euler(p1.pitch, p1.yaw, 0, 'YXZ'));

  if (!isTwoPlayer) {
    camera1.aspect = w / h;
    camera1.updateProjectionMatrix();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.render(scene, camera1);
  } else {
    const half = Math.floor(w / 2);
    renderer.setScissorTest(true);
    camera1.aspect = half / h;
    camera1.updateProjectionMatrix();
    renderer.setViewport(0, 0, half, h);
    renderer.setScissor(0, 0, half, h);
    renderer.render(scene, camera1);

    camera2.position.copy(p2.pos);
    camera2.quaternion.setFromEuler(new THREE.Euler(p2.pitch, p2.yaw, 0, 'YXZ'));
    camera2.aspect = (w - half) / h;
    camera2.updateProjectionMatrix();
    renderer.setViewport(half, 0, w - half, h);
    renderer.setScissor(half, 0, w - half, h);
    renderer.render(scene, camera2);
  }
}

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHUD();
animate();
