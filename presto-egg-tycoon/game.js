import * as THREE from "../vendor/three-0.160.module.js";

// --- DOM Elements ---
const canvasHost = document.getElementById("canvasHost");
const coinsEl = document.getElementById("coins");
const scoreEl = document.getElementById("score");
const comboEl = document.getElementById("combo");
const rankEl = document.getElementById("rank");
const livesEl = document.getElementById("lives");
const toastEl = document.getElementById("toast");

const startOverlay = document.getElementById("startOverlay");
const shopOverlay = document.getElementById("shopOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const shopBtn = document.getElementById("shopBtn");
const overShopBtn = document.getElementById("overShopBtn");
const closeShopBtn = document.getElementById("closeShopBtn");
const muteBtn = document.getElementById("muteBtn");

const shopCoinsEl = document.getElementById("shopCoins");
const shopItemsEl = document.getElementById("shopItems");
const finalScoreEl = document.getElementById("finalScore");
const finalEggsEl = document.getElementById("finalEggs");
const finalCoinsEl = document.getElementById("finalCoins");
const finalRankEl = document.getElementById("finalRank");

// --- Audio (Web Audio API Foley & Chimes) ---
let audioCtx = null;
let muted = false;

function ensureAudio() {
  if (muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playTone(freq, dur = 0.2, type = "triangle", vol = 0.1, slide = null) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + dur);
  g.gain.setValueAtTime(0.001, ac.currentTime);
  g.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function playSound(kind) {
  if (kind === "egg") {
    const notes = [440, 493.88, 554.37, 659.25, 739.99, 880];
    const f = notes[Math.min(state.combo - 1, notes.length - 1)];
    playTone(f, 0.22, "triangle", 0.09);
  } else if (kind === "jewel") {
    playTone(659.25, 0.22, "triangle", 0.1);
    setTimeout(() => playTone(987.77, 0.28, "sine", 0.1), 65);
  } else if (kind === "gold") {
    [587.33, 880, 1174.66, 1567.98].forEach((f, i) =>
      setTimeout(() => playTone(f, 0.35, "triangle", 0.11), i * 65)
    );
  } else if (kind === "magic") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      setTimeout(() => playTone(f, 0.3, "sine", 0.1), i * 55)
    );
  } else if (kind === "mud") {
    playTone(150, 0.25, "sawtooth", 0.11, 70);
  } else if (kind === "jump") {
    playTone(260, 0.15, "sine", 0.08, 480);
  } else if (kind === "buy") {
    playTone(784, 0.14, "triangle", 0.1);
    setTimeout(() => playTone(1046.5, 0.26, "triangle", 0.11), 85);
  }
}

// --- Persistent Economy & Upgrades ---
const saved = JSON.parse(localStorage.getItem("presto3dEasterSave") || "{}");

const UPGRADES = [
  { id: "speed", name: "⚡ Spring Boots", desc: "Run faster across the 3D meadow.", baseCost: 50, maxLvl: 6 },
  { id: "magnet", name: "🧲 Egg Magnet", desc: "Pulls nearby eggs & coins straight to your basket.", baseCost: 75, maxLvl: 6 },
  { id: "luck", name: "🍀 Golden Luck", desc: "Spawns more Jewel & Golden Crown Eggs.", baseCost: 100, maxLvl: 6 },
  { id: "basket", name: "🧺 Giant Basket", desc: "Wider catch reach & +15% coin bonus per level.", baseCost: 90, maxLvl: 6 },
  { id: "heart", name: "❤️ Extra Heart", desc: "Restores a heart right now (up to 5 max).", baseCost: 120, maxLvl: 99, consumable: true },
];

const state = {
  running: false,
  paused: false,
  coins: Number(saved.coins || 0),
  upgrades: {
    speed: Number(saved.upgrades?.speed || 0),
    magnet: Number(saved.upgrades?.magnet || 0),
    luck: Number(saved.upgrades?.luck || 0),
    basket: Number(saved.upgrades?.basket || 0),
  },
  score: 0,
  combo: 1,
  lives: 3,
  eggsCaught: 0,
  feverTimer: 0,
  spawnTimer: 0.4,
  groundSpawnTimer: 0.8,
  time: 0,
};

function saveProgress() {
  localStorage.setItem("presto3dEasterSave", JSON.stringify({ coins: state.coins, upgrades: state.upgrades }));
}

function getRank(coins) {
  if (coins >= 5000) return "👑 Easter Billionaire";
  if (coins >= 2000) return "💎 Golden Tycoon";
  if (coins >= 800) return "🎩 Grand Magician";
  if (coins >= 300) return "🌟 Egg Baron";
  if (coins >= 100) return "🐇 Meadow Hunter";
  return "🌱 Apprentice";
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
}

function updateHud() {
  coinsEl.textContent = `🪙 ${state.coins.toLocaleString()}`;
  scoreEl.textContent = state.score.toLocaleString();
  comboEl.textContent = `x${state.combo}`;
  rankEl.textContent = getRank(state.coins);
  livesEl.textContent = "❤️".repeat(Math.max(0, state.lives)) || "💔";
  shopCoinsEl.textContent = `🪙 ${state.coins.toLocaleString()}`;
}

function upgradeCost(u) {
  const lvl = u.consumable ? 0 : state.upgrades[u.id] || 0;
  return Math.round(u.baseCost * Math.pow(1.65, lvl));
}

function renderShop() {
  shopCoinsEl.textContent = `🪙 ${state.coins.toLocaleString()}`;
  shopItemsEl.innerHTML = "";
  for (const u of UPGRADES) {
    const lvl = u.consumable ? 0 : state.upgrades[u.id] || 0;
    const maxed = !u.consumable && lvl >= u.maxLvl;
    const cost = upgradeCost(u);
    const cantHeal = u.consumable && state.lives >= 5;

    const div = document.createElement("div");
    div.className = "shop-item";
    div.innerHTML = `
      <div>
        <div class="shop-item-top">
          <span>${u.name}</span>
          <span>${u.consumable ? `❤️ ${state.lives}/5` : `Lv ${lvl}/${u.maxLvl}`}</span>
        </div>
        <p>${u.desc}</p>
      </div>
      <button class="buy-btn" ${maxed || cantHeal || state.coins < cost ? "disabled" : ""}>
        ${maxed ? "MAXED ✨" : cantHeal ? "FULL HEARTS" : `Buy · 🪙 ${cost}`}
      </button>
    `;
    div.querySelector(".buy-btn").addEventListener("click", () => {
      if (state.coins < cost || maxed || cantHeal) return;
      state.coins -= cost;
      if (u.consumable) state.lives = Math.min(5, state.lives + 1);
      else state.upgrades[u.id] = lvl + 1;
      playSound("buy");
      saveProgress();
      updateHud();
      renderShop();
      showToast(`✨ Upgraded ${u.name}!`);
    });
    shopItemsEl.appendChild(div);
  }
}

// --- PROCEDURAL HIGH-RES PBR TEXTURE GENERATORS ---
function createGrassTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#4d8e39";
  g.fillRect(0, 0, 512, 512);
  // Subtle organic patches
  for (let i = 0; i < 420; i++) {
    g.fillStyle = i % 2 === 0 ? "rgba(95, 160, 62, 0.16)" : "rgba(42, 85, 30, 0.16)";
    g.beginPath();
    g.arc(Math.random() * 512, Math.random() * 512, 10 + Math.random() * 34, 0, Math.PI * 2);
    g.fill();
  }
  // Fine painted grass strokes
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    g.strokeStyle = `hsl(${94 + Math.random() * 24}, ${44 + Math.random() * 18}%, ${24 + Math.random() * 22}%)`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (Math.random() - 0.5) * 6, y - 5 - Math.random() * 8);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#7a5133";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    g.strokeStyle = i % 2 === 0 ? "rgba(48, 28, 14, 0.35)" : "rgba(158, 114, 76, 0.25)";
    g.lineWidth = 1 + Math.random() * 2.5;
    const x = Math.random() * 256;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 8, 85, x - 8, 170, x + (Math.random() - 0.5) * 6, 256);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWickerTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#8f5c2b";
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 32) {
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      const grad = g.createLinearGradient(x + offset, y, x + offset + 28, y + 14);
      grad.addColorStop(0, "#75471d");
      grad.addColorStop(0.5, "#dfa864");
      grad.addColorStop(1, "#6b3f18");
      g.fillStyle = grad;
      g.fillRect((x + offset) % 256, y + 2, 28, 12);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEggPatternTexture(baseHex, accentHex, style) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 256, 256);

  if (style === 0) {
    // Classic pastel bands & scalloped zigzag
    g.fillStyle = accentHex;
    g.fillRect(0, 96, 256, 20);
    g.fillRect(0, 148, 256, 14);
    g.strokeStyle = "#fffdf5";
    g.lineWidth = 6;
    g.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      g.lineTo(x, 128 + (x % 32 === 0 ? -12 : 12));
    }
    g.stroke();
  } else if (style === 1) {
    // Polka dots & botanical speckles
    g.fillStyle = accentHex;
    for (let y = 36; y < 220; y += 44) {
      for (let x = 16; x < 256; x += 42) {
        g.beginPath();
        g.arc(x + ((y / 44) % 2) * 20, y, 10, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else {
    // Watercolor ribbons + delicate speckles
    g.fillStyle = accentHex;
    g.globalAlpha = 0.65;
    g.fillRect(0, 70, 256, 36);
    g.fillRect(0, 160, 256, 26);
    g.globalAlpha = 0.45;
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 === 0 ? "#ffffff" : "#3a2520";
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowSpriteTexture(innerColor, outerColor) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, outerColor);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// --- THREE.JS GODOT-QUALITY 3D ENGINE ---
const scene = new THREE.Scene();
const normalFogColor = new THREE.Color(0xb8dff2);
const goldenFogColor = new THREE.Color(0xf5c07d);
scene.fog = new THREE.FogExp2(0xb8dff2, 0.0115);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 10, 16);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
canvasHost.appendChild(renderer.domElement);

// --- Godot-Style Physical Atmospheric Sky Dome Shader ---
const skyUniforms = {
  topColor: { value: new THREE.Color(0x2a6ec4) },
  horizonColor: { value: new THREE.Color(0xd2eefc) },
  groundColor: { value: new THREE.Color(0x528a45) },
  sunDir: { value: new THREE.Vector3(0.55, 0.52, -0.65).normalize() },
  sunColor: { value: new THREE.Color(0xfff4cf) },
};

const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(140, 32, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 groundColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(h, 0.58))
          : mix(horizonColor, groundColor, pow(-h, 0.4));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += sunColor * pow(sunAmt, 14.0) * 0.35;
        col += sunColor * smoothstep(0.996, 0.9992, sunAmt) * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
);
scene.add(skyDome);

// Bake Live PMREM Environment Map from Sky for Realistic PBR Reflections on Glossy Eggs!
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.add(skyDome.clone());
scene.environment = pmrem.fromScene(envScene, 0.04).texture;
pmrem.dispose();

// Lighting (Godot DirectionalLight3D + Hemisphere Sky Bounce + Warm Fill)
const hemiLight = new THREE.HemisphereLight(0xdff3ff, 0x3b6e2f, 0.88);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1cc, 2.5);
sunLight.position.set(22, 26, -24);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 95;
sunLight.shadow.camera.left = -24;
sunLight.shadow.camera.right = 24;
sunLight.shadow.camera.top = 24;
sunLight.shadow.camera.bottom = -24;
sunLight.shadow.bias = -0.0004;
scene.add(sunLight);

// Soft Warm Back-Rim Light (makes the 3D bunny fur and eggs pop!)
const rimLight = new THREE.DirectionalLight(0xffe0a8, 0.75);
rimLight.position.set(-16, 12, 18);
scene.add(rimLight);

// --- 3D Meadow Terrain & Stone Clearing ---
const ARENA_R = 13.5;
const grassTex = createGrassTexture();
const woodTex = createWoodTexture();
const wickerTex = createWickerTexture();

const groundGeo = new THREE.PlaneGeometry(160, 160, 80, 80);
groundGeo.rotateX(-Math.PI / 2);
const posAttr = groundGeo.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  const x = posAttr.getX(i);
  const z = posAttr.getZ(i);
  const dist = Math.hypot(x, z);
  if (dist > ARENA_R + 1.4) {
    const hill =
      Math.sin(x * 0.08) * Math.cos(z * 0.08) * 3.4 +
      Math.sin((x + z) * 0.045) * 1.6 +
      (dist - ARENA_R) * 0.1;
    posAttr.setY(i, Math.max(0, hill));
  }
}
groundGeo.computeVertexNormals();

const ground = new THREE.Mesh(
  groundGeo,
  new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9, metalness: 0.0 })
);
ground.receiveShadow = true;
scene.add(ground);

// Cobblestone Stepping Path Stones in the Meadow
const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: 0.85, metalness: 0.05 });
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2;
  const r = 6.2 + Math.sin(i * 1.7) * 0.6;
  const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.55 + (i % 3) * 0.12, 0.62, 0.1, 7), stoneMat);
  stone.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
  stone.rotation.y = i * 1.1;
  stone.receiveShadow = true;
  scene.add(stone);
}

// --- 2,400 INSTANCED 3D SWAYING GRASS BLADES ---
const GRASS_COUNT = 2400;
const bladeGeo = new THREE.ConeGeometry(0.055, 0.52, 3);
bladeGeo.translate(0, 0.26, 0);
const grassBladeMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.78,
  metalness: 0.0,
});
const grassInstanced = new THREE.InstancedMesh(bladeGeo, grassBladeMat, GRASS_COUNT);
grassInstanced.receiveShadow = true;

const grassData = [];
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();

for (let i = 0; i < GRASS_COUNT; i++) {
  const a = Math.random() * Math.PI * 2;
  // Denser near edges and wildflowers, scattered nicely across arena
  const r = Math.pow(Math.random(), 0.62) * (ARENA_R + 5.5);
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;
  const s = 0.65 + Math.random() * 1.05;
  const rotY = Math.random() * Math.PI * 2;
  grassData.push({ x, z, s, rotY, phase: Math.random() * Math.PI * 2 });

  dummy.position.set(x, 0, z);
  dummy.rotation.set(0, rotY, 0);
  dummy.scale.set(s, s, s);
  dummy.updateMatrix();
  grassInstanced.setMatrixAt(i, dummy.matrix);

  tmpColor.setHSL(0.26 + Math.random() * 0.06, 0.52 + Math.random() * 0.15, 0.34 + Math.random() * 0.16);
  grassInstanced.setColorAt(i, tmpColor);
}
grassInstanced.instanceMatrix.needsUpdate = true;
grassInstanced.instanceColor.needsUpdate = true;
scene.add(grassInstanced);

// --- 3D Textured Wooden Fence & Warm Meadow Lantern Posts ---
const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.88 });
const lanternGlowTex = createGlowSpriteTexture("rgba(255,245,195,0.95)", "rgba(255,196,82,0.35)");
const postCount = 28;
for (let i = 0; i < postCount; i++) {
  const a = (i / postCount) * Math.PI * 2;
  const x = Math.cos(a) * (ARENA_R + 0.8);
  const z = Math.sin(a) * (ARENA_R + 0.8);
  const isLantern = i % 7 === 0;
  const postH = isLantern ? 2.4 : 1.35;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, postH, 8), woodMat);
  post.position.set(x, postH / 2, z);
  post.castShadow = true;
  post.receiveShadow = true;
  scene.add(post);

  if (isLantern) {
    const lamp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 1),
      new THREE.MeshBasicMaterial({ color: 0xfff3b8 })
    );
    lamp.position.set(x, postH + 0.18, z);
    scene.add(lamp);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: lanternGlowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.position.set(x, postH + 0.18, z);
    glow.scale.set(2.4, 2.4, 1);
    scene.add(glow);

    const pt = new THREE.PointLight(0xffd27a, 3.2, 10, 1.8);
    pt.position.set(x, postH + 0.2, z);
    scene.add(pt);
  }

  const nextA = ((i + 1) / postCount) * Math.PI * 2;
  const nx = Math.cos(nextA) * (ARENA_R + 0.8);
  const nz = Math.sin(nextA) * (ARENA_R + 0.8);
  const mx = (x + nx) / 2;
  const mz = (z + nz) / 2;
  const len = Math.hypot(nx - x, nz - z);
  const angle = Math.atan2(nx - x, nz - z);
  for (const ry of [0.45, 0.96]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, len), woodMat);
    rail.position.set(mx, ry, mz);
    rail.rotation.y = angle;
    rail.castShadow = true;
    scene.add(rail);
  }
}

// --- Stylized 3D Spring Trees, Cherry Blossoms, Rocks & Wildflowers ---
const leafMats = [
  new THREE.MeshStandardMaterial({ color: 0x387a32, roughness: 0.78 }),
  new THREE.MeshStandardMaterial({ color: 0x4f9940, roughness: 0.76 }),
  new THREE.MeshStandardMaterial({ color: 0xf7b0cc, roughness: 0.68 }), // Cherry Blossom
  new THREE.MeshStandardMaterial({ color: 0xffd1e3, roughness: 0.65 }),
];

for (let i = 0; i < 42; i++) {
  const angle = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
  const dist = ARENA_R + 4.2 + Math.random() * 20;
  const tx = Math.cos(angle) * dist;
  const tz = Math.sin(angle) * dist;
  const tree = new THREE.Group();
  const h = 2.6 + Math.random() * 2.2;

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, h, 8), woodMat);
  trunk.position.y = h / 2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const isBlossom = i % 4 === 0;
  const lMat = leafMats[isBlossom ? 2 + (i % 2) : i % 2];
  for (let p = 0; p < 4; p++) {
    const canopy = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55 - p * 0.22, 1), lMat);
    canopy.position.set((Math.random() - 0.5) * 1.1, h + 0.4 + p * 0.65, (Math.random() - 0.5) * 1.1);
    canopy.scale.set(1.15, 0.85, 1.15);
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    tree.add(canopy);
  }
  tree.position.set(tx, 0, tz);
  scene.add(tree);
}

// Mossy Meadow Boulders
const rockMat = new THREE.MeshStandardMaterial({ color: 0x858a82, roughness: 0.92 });
for (let i = 0; i < 14; i++) {
  const a = Math.random() * Math.PI * 2;
  const r = ARENA_R + 2.2 + Math.random() * 7;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + Math.random() * 0.8, 1), rockMat);
  rock.position.set(Math.cos(a) * r, 0.25, Math.sin(a) * r);
  rock.scale.set(1.2, 0.65, 1.0);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  rock.castShadow = true;
  rock.receiveShadow = true;
  scene.add(rock);
}

// 3D Blooming Daisies & Tulips
const flowerColors = [0xfff9e6, 0xff85b3, 0xffe059, 0xc39eff, 0x7ad6ff];
for (let i = 0; i < 80; i++) {
  const a = Math.random() * Math.PI * 2;
  const r = 1.8 + Math.random() * (ARENA_R - 0.4);
  const fg = new THREE.Group();
  const petal = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.55 })
  );
  petal.position.y = 0.22;
  fg.add(petal);
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xffc824, roughness: 0.5 })
  );
  center.position.y = 0.28;
  fg.add(center);
  fg.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
  scene.add(fg);
}

// Drifting 3D Cherry Blossom Petals & Sunlit Pollen
const PETAL_COUNT = 90;
const petals = [];
const petalGeo = new THREE.PlaneGeometry(0.16, 0.12);
const petalMat = new THREE.MeshBasicMaterial({ color: 0xffd1e3, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
for (let i = 0; i < PETAL_COUNT; i++) {
  const m = new THREE.Mesh(petalGeo, petalMat);
  m.position.set((Math.random() - 0.5) * 34, 1 + Math.random() * 14, (Math.random() - 0.5) * 34);
  scene.add(m);
  petals.push({ mesh: m, speedY: 0.5 + Math.random() * 0.7, phase: Math.random() * Math.PI * 2 });
}

// 3D Fluttering Butterflies
const butterflies = [];
const wingGeo = new THREE.PlaneGeometry(0.24, 0.18);
for (let i = 0; i < 6; i++) {
  const bf = new THREE.Group();
  const wMat = new THREE.MeshBasicMaterial({
    color: i % 2 === 0 ? 0xffd452 : 0x82dcff,
    side: THREE.DoubleSide,
  });
  const lw = new THREE.Mesh(wingGeo, wMat);
  lw.position.x = -0.12;
  const rw = new THREE.Mesh(wingGeo, wMat);
  rw.position.x = 0.12;
  bf.add(lw, rw);
  scene.add(bf);
  butterflies.push({
    group: bf,
    lw,
    rw,
    orbitR: 3.5 + Math.random() * 7.5,
    angle: Math.random() * Math.PI * 2,
    speed: 0.35 + Math.random() * 0.35,
    height: 1.4 + Math.random() * 1.8,
  });
}

// Volumetric Fluffy 3D Clouds
const clouds = [];
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0.0 });
for (let i = 0; i < 12; i++) {
  const cg = new THREE.Group();
  for (let p = 0; p < 5; p++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1.7 + Math.random() * 1.3, 12, 10), cloudMat);
    puff.position.set((p - 2) * 1.6, Math.random() * 0.7, (Math.random() - 0.5) * 1.3);
    cg.add(puff);
  }
  cg.position.set((Math.random() - 0.5) * 85, 19 + Math.random() * 7, -38 + Math.random() * 52);
  scene.add(cg);
  clouds.push(cg);
}

// --- 3D Magician Easter Bunny (Player) ---
const bunnyGroup = new THREE.Group();
scene.add(bunnyGroup);

const furMat = new THREE.MeshStandardMaterial({ color: 0xb89678, roughness: 0.8 });
const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.82 });
const pinkMat = new THREE.MeshStandardMaterial({ color: 0xe69a9a, roughness: 0.55 });
const darkEyeMat = new THREE.MeshPhysicalMaterial({ color: 0x110e0c, roughness: 0.05, clearcoat: 1.0 });

const bodyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 20), furMat);
bodyMesh.scale.set(0.95, 1.12, 0.9);
bodyMesh.position.y = 0.78;
bodyMesh.castShadow = true;
bunnyGroup.add(bodyMesh);

const bellyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 16), creamMat);
bellyMesh.position.set(0, 0.72, 0.34);
bunnyGroup.add(bellyMesh);

const tailMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), creamMat);
tailMesh.position.set(0, 0.55, -0.62);
tailMesh.castShadow = true;
bunnyGroup.add(tailMesh);

const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 20), furMat);
headMesh.position.set(0, 1.62, 0.12);
headMesh.castShadow = true;
bunnyGroup.add(headMesh);

for (const side of [-1, 1]) {
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), darkEyeMat);
  eye.position.set(side * 0.2, 1.7, 0.54);
  bunnyGroup.add(eye);
  const catchlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  catchlight.position.set(side * 0.2 + 0.025, 1.73, 0.61);
  bunnyGroup.add(catchlight);
}
const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), pinkMat);
nose.scale.set(1.2, 0.85, 0.9);
nose.position.set(0, 1.56, 0.62);
bunnyGroup.add(nose);

const ears = [];
for (const side of [-1, 1]) {
  const earPivot = new THREE.Group();
  earPivot.position.set(side * 0.22, 1.98, 0.05);
  const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.58, 6, 12), furMat);
  ear.position.y = 0.34;
  ear.castShadow = true;
  earPivot.add(ear);
  const innerEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.42, 4, 8), pinkMat);
  innerEar.position.set(0, 0.34, 0.07);
  earPivot.add(innerEar);
  earPivot.rotation.z = -side * 0.18;
  bunnyGroup.add(earPivot);
  ears.push(earPivot);
}

// 3D Velvet Magician's Top Hat with Golden Buckle
const hatGroup = new THREE.Group();
hatGroup.position.set(0, 2.08, 0.1);
const hatMat = new THREE.MeshStandardMaterial({ color: 0x1a1524, roughness: 0.45, metalness: 0.18 });
const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.06, 24), hatMat);
brim.castShadow = true;
hatGroup.add(brim);
const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.28, 0.54, 24), hatMat);
crown.position.y = 0.28;
crown.castShadow = true;
hatGroup.add(crown);
const ribbon = new THREE.Mesh(
  new THREE.CylinderGeometry(0.296, 0.29, 0.11, 24),
  new THREE.MeshStandardMaterial({ color: 0xa82448, roughness: 0.35 })
);
ribbon.position.y = 0.1;
hatGroup.add(ribbon);
bunnyGroup.add(hatGroup);

// 3D Textured Wicker Easter Basket
const basketGroup = new THREE.Group();
basketGroup.position.set(0, 0.72, 0.92);
const basketMat = new THREE.MeshStandardMaterial({ map: wickerTex, roughness: 0.82 });
const basketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.44, 0.52, 22), basketMat);
basketBody.castShadow = true;
basketGroup.add(basketBody);
const basketRim = new THREE.Mesh(
  new THREE.TorusGeometry(0.62, 0.068, 10, 28),
  new THREE.MeshStandardMaterial({ color: 0x8c5927, roughness: 0.78 })
);
basketRim.rotation.x = Math.PI / 2;
basketRim.position.y = 0.26;
basketGroup.add(basketRim);
const straw = new THREE.Mesh(
  new THREE.CircleGeometry(0.56, 18),
  new THREE.MeshStandardMaterial({ color: 0xe8cb78, roughness: 0.92 })
);
straw.rotation.x = -Math.PI / 2;
straw.position.y = 0.2;
basketGroup.add(straw);
bunnyGroup.add(basketGroup);

const basketPreviewEggs = [];

// --- 3D Egg Geometry & Hand-Painted PBR Materials ---
const eggPoints = [];
for (let i = 0; i <= 20; i++) {
  const t = i / 20;
  const y = (t - 0.5) * 0.98;
  const r = Math.sin(t * Math.PI) * (0.37 - 0.075 * t);
  eggPoints.push(new THREE.Vector2(Math.max(0.001, r), y));
}
const sharedEggGeo = new THREE.LatheGeometry(eggPoints, 26);
const sharedRingGeo = new THREE.RingGeometry(0.45, 0.68, 28);
sharedRingGeo.rotateX(-Math.PI / 2);

// Pre-build gorgeous painted Easter egg textures
const paintedEggMaterials = [
  { hex: 0xe87a98, mat: new THREE.MeshPhysicalMaterial({ map: createEggPatternTexture("#e87a98", "#ffe680", 0), roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.08 }) },
  { hex: 0x6cb4e3, mat: new THREE.MeshPhysicalMaterial({ map: createEggPatternTexture("#6cb4e3", "#ffb3d1", 1), roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.08 }) },
  { hex: 0x82c970, mat: new THREE.MeshPhysicalMaterial({ map: createEggPatternTexture("#82c970", "#fff4a3", 2), roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.1 }) },
  { hex: 0xb48ae8, mat: new THREE.MeshPhysicalMaterial({ map: createEggPatternTexture("#b48ae8", "#ffe28a", 0), roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.08 }) },
  { hex: 0xf29a6b, mat: new THREE.MeshPhysicalMaterial({ map: createEggPatternTexture("#f29a6b", "#fff5d1", 1), roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.08 }) },
];

const goldEggMat = new THREE.MeshPhysicalMaterial({
  color: 0xffd754,
  metalness: 0.88,
  roughness: 0.12,
  clearcoat: 1.0,
  emissive: 0x6e4a00,
  emissiveIntensity: 0.35,
});

const magicEggMat = new THREE.MeshPhysicalMaterial({
  map: createEggPatternTexture("#6538c9", "#ffd966", 1),
  metalness: 0.38,
  roughness: 0.14,
  clearcoat: 1.0,
  emissive: 0x381580,
  emissiveIntensity: 0.35,
});

const mudEggMat = new THREE.MeshStandardMaterial({ color: 0x4a311c, roughness: 0.96, metalness: 0.0 });
const goldGlowTex = createGlowSpriteTexture("rgba(255,244,168,0.9)", "rgba(255,196,46,0.35)");
const magicGlowTex = createGlowSpriteTexture("rgba(216,184,255,0.85)", "rgba(130,72,255,0.3)");

function makeEggEntityMesh(kind) {
  let mat;
  let colorHex = 0xe87a98;
  if (kind === "gold") {
    mat = goldEggMat;
    colorHex = 0xffd754;
  } else if (kind === "jewel") {
    colorHex = Math.random() > 0.5 ? 0x2ec4f0 : 0x2ad17d;
    mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.35,
      roughness: 0.08,
      clearcoat: 1.0,
      emissive: colorHex,
      emissiveIntensity: 0.2,
    });
  } else if (kind === "magic") {
    mat = magicEggMat;
    colorHex = 0x8b5cf6;
  } else if (kind === "mud") {
    mat = mudEggMat;
    colorHex = 0x4a311c;
  } else {
    const pick = paintedEggMaterials[Math.floor(Math.random() * paintedEggMaterials.length)];
    mat = pick.mat;
    colorHex = pick.hex;
  }

  const group = new THREE.Group();
  const mesh = new THREE.Mesh(sharedEggGeo, mat);
  mesh.castShadow = true;
  if (kind === "gold") mesh.scale.setScalar(1.25);
  group.add(mesh);

  // Godot-style bloom halo sprite on special eggs
  if (kind === "gold" || kind === "magic") {
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: kind === "gold" ? goldGlowTex : magicGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(2.1, 2.1, 1);
    group.add(halo);
  }
  return { group, colorHex };
}

// --- Active 3D Entities ---
const activeEggs = [];
const particles = [];
const particleGeo = new THREE.DodecahedronGeometry(0.11, 0);

function spawnBurst(pos, colorHex, count = 14) {
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.2 });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(particleGeo, mat);
    m.position.copy(pos);
    scene.add(m);
    const ang = Math.random() * Math.PI * 2;
    const spd = 2.4 + Math.random() * 4.4;
    particles.push({
      mesh: m,
      vx: Math.cos(ang) * spd,
      vy: 3.4 + Math.random() * 4.4,
      vz: Math.sin(ang) * spd,
      life: 0.75 + Math.random() * 0.35,
    });
  }
}

function pickEggKind(allowMud = true) {
  const luckBonus = state.upgrades.luck * 0.035;
  const r = Math.random();
  if (state.feverTimer > 0) return r < 0.48 ? "gold" : r < 0.78 ? "jewel" : "normal";
  if (allowMud && r < 0.15) return "mud";
  if (r < 0.21 + luckBonus) return "gold";
  if (r < 0.34 + luckBonus * 1.4) return "jewel";
  if (r < 0.41) return "magic";
  return "normal";
}

function spawnFallingEgg(forcedKind = null, customPos = null) {
  const kind = forcedKind || pickEggKind(true);
  const { group, colorHex } = makeEggEntityMesh(kind);
  const a = Math.random() * Math.PI * 2;
  const rad = Math.sqrt(Math.random()) * (ARENA_R - 1.2);
  const x = customPos ? customPos.x : Math.cos(a) * rad;
  const z = customPos ? customPos.z : Math.sin(a) * rad;
  const y = customPos ? customPos.y : 14 + Math.random() * 4;
  group.position.set(x, y, z);
  scene.add(group);

  const ringColor = kind === "mud" ? 0x6e351c : kind === "gold" ? 0xffd24c : kind === "magic" ? 0xa378ff : 0xffffff;
  const ring = new THREE.Mesh(
    sharedRingGeo,
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.68 })
  );
  ring.position.set(x, 0.06, z);
  scene.add(ring);

  activeEggs.push({
    mesh: group,
    ring,
    kind,
    colorHex,
    falling: true,
    vy: -4.2 - Math.random() * 2.2,
    rotSpeed: 1.6 + Math.random() * 2.2,
    life: 12,
  });
}

function spawnMeadowEgg() {
  if (activeEggs.filter((e) => !e.falling).length >= 8) return;
  const kind = pickEggKind(false);
  const { group, colorHex } = makeEggEntityMesh(kind);
  const a = Math.random() * Math.PI * 2;
  const rad = 2.5 + Math.random() * (ARENA_R - 3.2);
  group.position.set(Math.cos(a) * rad, 0.55, Math.sin(a) * rad);
  scene.add(group);

  const ringColor = kind === "gold" ? 0xffd24c : kind === "jewel" ? 0x4de3c1 : 0xfff3b0;
  const ring = new THREE.Mesh(
    sharedRingGeo,
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.45 })
  );
  ring.position.set(group.position.x, 0.05, group.position.z);
  scene.add(ring);

  activeEggs.push({
    mesh: group,
    ring,
    kind,
    colorHex,
    falling: false,
    vy: 0,
    rotSpeed: 1.8,
    life: 14,
  });
}

function addEggToBasketVisual(colorHex) {
  if (basketPreviewEggs.length >= 5) {
    basketGroup.remove(basketPreviewEggs.shift());
  }
  const mini = new THREE.Mesh(
    sharedEggGeo,
    new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.2, clearcoat: 0.9 })
  );
  mini.scale.setScalar(0.36);
  mini.position.set((Math.random() - 0.5) * 0.55, 0.28, (Math.random() - 0.5) * 0.55);
  mini.rotation.set((Math.random() - 0.5) * 0.6, Math.random() * 3, (Math.random() - 0.5) * 0.6);
  basketGroup.add(mini);
  basketPreviewEggs.push(mini);
}

// --- Player Physics & Controls ---
const player = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, facing: 0, runPhase: 0 };
const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Space" && state.running && !state.paused && player.y <= 0.01) {
    e.preventDefault();
    player.vy = 10.5;
    playSound("jump");
  }
  if (e.code === "KeyB" && !startOverlay.classList.contains("visible")) {
    toggleShop();
  }
});
window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

function clearAllEggs() {
  for (const e of activeEggs) {
    scene.remove(e.mesh);
    scene.remove(e.ring);
  }
  activeEggs.length = 0;
}

function startGame() {
  clearAllEggs();
  state.running = true;
  state.paused = false;
  state.score = 0;
  state.combo = 1;
  state.lives = Math.max(3, state.lives);
  state.eggsCaught = 0;
  state.feverTimer = 0;
  state.spawnTimer = 0.5;
  state.groundSpawnTimer = 0.3;

  player.x = player.y = player.z = player.vx = player.vy = player.vz = 0;
  for (let i = 0; i < 6; i++) spawnMeadowEgg();

  startOverlay.classList.remove("visible");
  gameOverOverlay.classList.remove("visible");
  shopOverlay.classList.remove("visible");
  updateHud();
}

function endGame() {
  state.running = false;
  saveProgress();
  updateHud();
  finalScoreEl.textContent = state.score.toLocaleString();
  finalEggsEl.textContent = state.eggsCaught.toLocaleString();
  finalCoinsEl.textContent = `🪙 ${state.coins.toLocaleString()}`;
  finalRankEl.textContent = getRank(state.coins);
  gameOverOverlay.classList.add("visible");
}

function toggleShop(forceOpen = null) {
  const isOpen = shopOverlay.classList.contains("visible");
  const next = forceOpen !== null ? forceOpen : !isOpen;
  state.paused = next;
  if (next) {
    renderShop();
    shopOverlay.classList.add("visible");
  } else {
    shopOverlay.classList.remove("visible");
  }
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", () => {
  state.lives = 3;
  startGame();
});
shopBtn.addEventListener("click", () => toggleShop());
overShopBtn.addEventListener("click", () => {
  gameOverOverlay.classList.remove("visible");
  toggleShop(true);
});
closeShopBtn.addEventListener("click", () => {
  toggleShop(false);
  if (!state.running && !startOverlay.classList.contains("visible")) {
    gameOverOverlay.classList.add("visible");
  }
});
muteBtn.addEventListener("click", () => {
  muted = !muted;
  muteBtn.textContent = muted ? "🔇" : "🔊";
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main 3D Simulation Loop ---
const clock = new THREE.Clock();
const dayTop = new THREE.Color(0x2a6ec4);
const dayHorizon = new THREE.Color(0xd2eefc);
const goldenTop = new THREE.Color(0x4b3b75);
const goldenHorizon = new THREE.Color(0xffb86b);

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  state.time += dt;

  // Drift clouds
  for (const c of clouds) {
    c.position.x += dt * 0.7;
    if (c.position.x > 44) c.position.x = -44;
  }

  // Gently sway 3D grass blades in waves (update subset/smoothly for 60 FPS)
  const windT = state.time * 2.1;
  for (let i = 0; i < GRASS_COUNT; i += 2) {
    const gd = grassData[i];
    const sway = Math.sin(windT + gd.x * 0.25 + gd.phase) * 0.16;
    dummy.position.set(gd.x, 0, gd.z);
    dummy.rotation.set(sway, gd.rotY, sway * 0.5);
    dummy.scale.set(gd.s, gd.s, gd.s);
    dummy.updateMatrix();
    grassInstanced.setMatrixAt(i, dummy.matrix);
  }
  grassInstanced.instanceMatrix.needsUpdate = true;

  // Drifting cherry blossom petals
  for (const p of petals) {
    p.mesh.position.y -= p.speedY * dt;
    p.mesh.position.x += Math.sin(state.time + p.phase) * 0.6 * dt;
    p.mesh.rotation.x += 1.4 * dt;
    p.mesh.rotation.y += 1.1 * dt;
    if (p.mesh.position.y < 0.1) p.mesh.position.y = 14 + Math.random() * 4;
  }

  // Fluttering butterflies
  for (const bf of butterflies) {
    bf.angle += bf.speed * dt;
    bf.group.position.set(
      Math.cos(bf.angle) * bf.orbitR,
      bf.height + Math.sin(state.time * 3 + bf.angle) * 0.35,
      Math.sin(bf.angle) * bf.orbitR
    );
    bf.group.rotation.y = -bf.angle;
    const flap = Math.sin(state.time * 18 + bf.angle) * 0.85;
    bf.lw.rotation.y = flap;
    bf.rw.rotation.y = -flap;
  }

  // Smooth Godot-style Sky & Fog Shift during Golden Hour
  const isGolden = state.feverTimer > 0;
  skyUniforms.topColor.value.lerp(isGolden ? goldenTop : dayTop, dt * 2.2);
  skyUniforms.horizonColor.value.lerp(isGolden ? goldenHorizon : dayHorizon, dt * 2.2);
  scene.fog.color.lerp(isGolden ? goldenFogColor : normalFogColor, dt * 2.2);

  if (state.running && !state.paused) {
    if (state.feverTimer > 0) state.feverTimer = Math.max(0, state.feverTimer - dt);

    let ix = 0;
    let iz = 0;
    if (keys.KeyW || keys.ArrowUp) iz -= 1;
    if (keys.KeyS || keys.ArrowDown) iz += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;

    const dash = keys.ShiftLeft || keys.ShiftRight ? 1.42 : 1.0;
    const baseSpeed = (8.8 + state.upgrades.speed * 1.45) * dash;

    if (ix !== 0 || iz !== 0) {
      const len = Math.hypot(ix, iz);
      ix /= len;
      iz /= len;
      player.vx += (ix * baseSpeed - player.vx) * Math.min(1, dt * 12);
      player.vz += (iz * baseSpeed - player.vz) * Math.min(1, dt * 12);

      const targetYaw = Math.atan2(ix, iz);
      let diff = targetYaw - player.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.facing += diff * Math.min(1, dt * 14);
      player.runPhase += dt * 12 * dash;
    } else {
      player.vx *= Math.pow(0.005, dt);
      player.vz *= Math.pow(0.005, dt);
    }

    player.x += player.vx * dt;
    player.z += player.vz * dt;

    const dist = Math.hypot(player.x, player.z);
    if (dist > ARENA_R - 0.8) {
      player.x = (player.x / dist) * (ARENA_R - 0.8);
      player.z = (player.z / dist) * (ARENA_R - 0.8);
    }

    player.vy -= 26 * dt;
    player.y += player.vy * dt;
    if (player.y < 0) {
      player.y = 0;
      player.vy = 0;
    }

    const hopBounce =
      player.y === 0
        ? Math.abs(Math.sin(player.runPhase)) * 0.22 * Math.min(1, Math.hypot(player.vx, player.vz) / 5)
        : 0;
    bunnyGroup.position.set(player.x, player.y + hopBounce, player.z);
    bunnyGroup.rotation.y = player.facing;

    const earSway = Math.sin(player.runPhase) * 0.16;
    ears[0].rotation.x = earSway;
    ears[1].rotation.x = -earSway;

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnFallingEgg();
      state.spawnTimer = state.feverTimer > 0 ? 0.45 : 1.05;
    }
    state.groundSpawnTimer -= dt;
    if (state.groundSpawnTimer <= 0) {
      spawnMeadowEgg();
      state.groundSpawnTimer = 2.1;
    }

    const catchRadius = 1.65 + state.upgrades.basket * 0.25;
    const magnetRange = state.upgrades.magnet > 0 ? 2.6 + state.upgrades.magnet * 1.15 : 0;
    const coinMult = 1 + state.upgrades.basket * 0.15;

    for (let i = activeEggs.length - 1; i >= 0; i--) {
      const e = activeEggs[i];
      e.life -= dt;
      e.mesh.rotation.y += e.rotSpeed * dt;

      if (e.falling) {
        e.mesh.position.y += e.vy * dt;
        const pulse = 0.7 + Math.max(0, 1 - e.mesh.position.y / 16) * 0.6;
        e.ring.scale.setScalar(pulse);
      } else {
        e.mesh.position.y = 0.58 + Math.sin(state.time * 3 + i) * 0.14;
      }

      const dx = player.x - e.mesh.position.x;
      const dz = player.z - e.mesh.position.z;
      const horizDist = Math.hypot(dx, dz);

      if (magnetRange > 0 && e.kind !== "mud" && horizDist < magnetRange && e.mesh.position.y < 5.5) {
        const pull = (1 - horizDist / magnetRange) * 14 * dt;
        e.mesh.position.x += (dx / (horizDist || 1)) * pull;
        e.mesh.position.z += (dz / (horizDist || 1)) * pull;
        e.ring.position.x = e.mesh.position.x;
        e.ring.position.z = e.mesh.position.z;
      }

      const dy = Math.abs(e.mesh.position.y - (player.y + 1.0));
      if (horizDist < catchRadius && dy < 1.35) {
        const pos = e.mesh.position.clone();
        const col = e.colorHex;
        scene.remove(e.mesh);
        scene.remove(e.ring);
        activeEggs.splice(i, 1);

        if (e.kind === "mud") {
          state.lives -= 1;
          state.combo = 1;
          playSound("mud");
          spawnBurst(pos, 0x5c3a1e, 14);
          showToast("💩 Muddy Egg! -1 ❤️");
          if (state.lives <= 0) {
            updateHud();
            endGame();
            break;
          }
        } else {
          addEggToBasketVisual(col);
          state.eggsCaught += 1;

          let baseCoins = 10;
          if (e.kind === "jewel") {
            baseCoins = 35;
            playSound("jewel");
            showToast(`💎 Jewel Egg! +${Math.round(baseCoins * coinMult)} Coins`);
          } else if (e.kind === "gold") {
            baseCoins = 100;
            state.feverTimer = 6.5;
            playSound("gold");
            showToast(`👑 GOLDEN HOUR! +${Math.round(baseCoins * coinMult)} Coins!`);
          } else if (e.kind === "magic") {
            baseCoins = 50;
            playSound("magic");
            showToast("🎩 PRESTO! Egg Fountain!");
            for (let k = 0; k < 5; k++) {
              spawnFallingEgg("normal", {
                x: Math.max(-10, Math.min(10, pos.x + (Math.random() - 0.5) * 6)),
                y: 8 + k * 1.4,
                z: Math.max(-10, Math.min(10, pos.z + (Math.random() - 0.5) * 6)),
              });
            }
          } else {
            playSound("egg");
          }

          const earnedCoins = Math.round(baseCoins * coinMult);
          state.coins += earnedCoins;
          state.score += baseCoins * state.combo;
          state.combo = Math.min(15, state.combo + 1);
          spawnBurst(pos, col, e.kind === "gold" ? 22 : 12);
          saveProgress();
        }
        updateHud();
        continue;
      }

      if ((e.falling && e.mesh.position.y <= 0.35) || e.life <= 0) {
        const pos = e.mesh.position.clone();
        const col = e.colorHex;
        scene.remove(e.mesh);
        scene.remove(e.ring);
        activeEggs.splice(i, 1);
        if (e.falling && e.kind !== "mud") {
          state.combo = 1;
          spawnBurst(pos, col, 6);
          updateHud();
        }
      }
    }
  } else {
    bunnyGroup.rotation.y = Math.sin(state.time * 0.8) * 0.5;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vy -= 14 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.mesh.scale.setScalar(Math.max(0.01, p.life));
    if (p.life <= 0 || p.mesh.position.y < 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }

  const camTargetX = player.x * 0.65;
  const camTargetZ = player.z * 0.65 + 14.5;
  camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 5);
  camera.position.y += (9.6 - camera.position.y) * Math.min(1, dt * 5);
  camera.position.z += (camTargetZ - camera.position.z) * Math.min(1, dt * 5);
  camera.lookAt(player.x * 0.5, 1.25, player.z * 0.5 - 1.0);

  renderer.render(scene, camera);
}

updateHud();
animate();
