import * as THREE from "three";

// ============================================================
// WE GHOST! — 3D Ghostbuster Adventure (5 Levels + Kitchen Boss)
// ============================================================

const container = document.getElementById("game-container");
const startScreen = document.getElementById("start-screen");
const levelupScreen = document.getElementById("levelup-screen");
const winScreen = document.getElementById("win-screen");
const hud = document.getElementById("hud");
const bottomBar = document.getElementById("bottom-bar");
const bossBarWrap = document.getElementById("boss-bar-wrap");
const bossTitleEl = document.getElementById("boss-title");
const bossBarFill = document.getElementById("boss-bar-fill");

const levelLabelEl = document.getElementById("level-label");
const catchCountEl = document.getElementById("catch-count");
const kitchenStatusEl = document.getElementById("kitchen-status");
const finalTotalEl = document.getElementById("final-total");
const toastEl = document.getElementById("toast");

const levelupEmojiEl = document.getElementById("levelup-emoji");
const levelupTitleEl = document.getElementById("levelup-title");
const levelupDescEl = document.getElementById("levelup-desc");

const playBtn = document.getElementById("play-btn");
const startLevelsBtn = document.getElementById("start-levels-btn");
const levelPicker = document.getElementById("level-picker");
const levelGrid = document.getElementById("level-grid");
const closePickerBtn = document.getElementById("close-picker-btn");
const skipBtn = document.getElementById("skip-btn");
const levelsBtn = document.getElementById("levels-btn");
const nextLevelBtn = document.getElementById("next-level-btn");
const rematchBtn = document.getElementById("rematch-btn");
const restartBtn = document.getElementById("restart-btn");
const spawnBtn = document.getElementById("spawn-btn");
const ghostCollection = document.getElementById("ghost-collection");
const collectionGrid = document.getElementById("collection-grid");
const closeCollectionBtn = document.getElementById("close-collection-btn");
const vacBtn = document.getElementById("vac-btn");
const muteBtn = document.getElementById("mute-btn");

// --- Sound Effects (Web Audio API) ---
let audioCtx = null;
let isMuted = false;
let vacOsc = null;
let vacGain = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playTone(freq, duration, type = "sine", volume = 0.16, slideTo = null) {
  if (isMuted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playSuckUpSound() {
  playTone(280, 0.25, "triangle", 0.22, 920);
  setTimeout(() => playTone(920, 0.14, "sine", 0.2, 1380), 120);
}

function playSpawnSound() {
  playTone(500, 0.15, "sine", 0.16, 760);
}

function playSplatSound() {
  playTone(180, 0.22, "sawtooth", 0.15, 75);
}

function playLevelUpSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => setTimeout(() => playTone(n, 0.22, "triangle", 0.2), i * 95));
}

function playWinSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
  notes.forEach((n, i) => setTimeout(() => playTone(n, 0.26, "triangle", 0.22), i * 110));
}

function setVacuumHum(on) {
  if (isMuted || !audioCtx) {
    if (vacGain) vacGain.gain.value = 0;
    return;
  }
  if (on) {
    if (!vacOsc) {
      vacOsc = audioCtx.createOscillator();
      vacGain = audioCtx.createGain();
      vacOsc.type = "sawtooth";
      vacOsc.frequency.value = 115;
      vacGain.gain.value = 0.05;
      vacOsc.connect(vacGain);
      vacGain.connect(audioCtx.destination);
      vacOsc.start();
    } else {
      vacGain.gain.setTargetAtTime(0.05, audioCtx.currentTime, 0.04);
    }
  } else if (vacGain) {
    vacGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.04);
  }
}

muteBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  muteBtn.textContent = isMuted ? "🔇" : "🔊";
  if (isMuted) setVacuumHum(false);
});

let toastTimer = null;
function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2400);
}

// --- Three.js Scene (Always Inside the Haunted Hotel & Huge Kitchen!) ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16122b);
scene.fog = new THREE.FogExp2(0x16122b, 0.0085);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  260
);
camera.position.set(0, 7, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Lights
const hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x2b2555, 1.05);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xe6f0ff, 1.35);
dirLight.position.set(22, 40, -18);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 5;
dirLight.shadow.camera.far = 120;
const shadowBox = 45;
dirLight.shadow.camera.left = -shadowBox;
dirLight.shadow.camera.right = shadowBox;
dirLight.shadow.camera.top = shadowBox;
dirLight.shadow.camera.bottom = -shadowBox;
scene.add(dirLight);

// ============================================================
// ALWAYS INSIDE: 5 UNLOCKABLE 3D HAUNTED MANSION ROOMS!
// 1. Hotel Halls (Lv 1): x[-24..24], z[0..26]
// 2. Huge Kitchen (Lv 4): North x[-24..24], z[-2..-38]
// 3. Spooky Science Lab (Lv 11): West x[-54..-24], z[0..26]
// 4. Haunted Arcade (Lv 21): East x[24..54], z[0..26]
// 5. Royal Ballroom (Lv 35): South x[-24..24], z[26..58]
// ============================================================
const buildingGroup = new THREE.Group();
scene.add(buildingGroup);

let kitchenBarrier = null;
let labBarrier = null;
let arcadeBarrier = null;
let ballroomBarrier = null;

const HALL_MIN_X = -22.2;
const HALL_MAX_X = 22.2;
const HALL_MIN_Z = 0.5;
const HALL_MAX_Z = 24.0;
const KITCHEN_MIN_X = -22.2;
const KITCHEN_MAX_X = 22.2;
const KITCHEN_MIN_Z = -35.5;
const KITCHEN_MAX_Z = -3.5;
const LAB_MIN_X = -52.0;
const LAB_MAX_X = -25.8;
const ARCADE_MIN_X = 25.8;
const ARCADE_MAX_X = 52.0;
const BALLROOM_MIN_Z = 27.8;
const BALLROOM_MAX_Z = 55.5;

function makeDoorSign(text, bgHex, borderHex, textHex) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = textHex;
  ctx.font = "bold 50px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 2.1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })
  );
}

function makeLockBarrier(x, z, rotY = 0) {
  const grp = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 8.5, 0.5),
    new THREE.MeshBasicMaterial({ color: 0xff5252, transparent: true, opacity: 0.34 })
  );
  glass.position.y = 4.25;
  grp.add(glass);
  for (let by = 1.5; by <= 7.5; by += 1.5) {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 9.8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd95e })
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.y = by;
    grp.add(bar);
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  buildingGroup.add(grp);
  return grp;
}

function buildIndoorMansionAndKitchen() {
  const hallWallMat = new THREE.MeshStandardMaterial({ color: 0x2c244f, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c4230, roughness: 0.7 });
  const wallH = 13;

  // --- 1. HAUNTED HOTEL HALLWAYS ---
  const carpetCanvas = document.createElement("canvas");
  carpetCanvas.width = 256;
  carpetCanvas.height = 256;
  const cctx = carpetCanvas.getContext("2d");
  cctx.fillStyle = "#3a1e4d";
  cctx.fillRect(0, 0, 256, 256);
  cctx.strokeStyle = "#5b3275";
  cctx.lineWidth = 6;
  cctx.strokeRect(12, 12, 232, 232);
  cctx.fillStyle = "#4d2766";
  cctx.beginPath();
  cctx.arc(128, 128, 42, 0, Math.PI * 2);
  cctx.fill();
  const carpetTex = new THREE.CanvasTexture(carpetCanvas);
  carpetTex.wrapS = THREE.RepeatWrapping;
  carpetTex.wrapT = THREE.RepeatWrapping;
  carpetTex.repeat.set(8, 5);

  const hallFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 28),
    new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.85 })
  );
  hallFloor.rotation.x = -Math.PI / 2;
  hallFloor.position.set(0, 0, 12);
  hallFloor.receiveShadow = true;
  buildingGroup.add(hallFloor);

  const runnerMat = new THREE.MeshStandardMaterial({ color: 0x8f2447, roughness: 0.8 });
  const centerRunner = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 28), runnerMat);
  centerRunner.rotation.x = -Math.PI / 2;
  centerRunner.position.set(0, 0.03, 12);
  buildingGroup.add(centerRunner);

  const crossRunner = new THREE.Mesh(new THREE.PlaneGeometry(49, 5.2), runnerMat);
  crossRunner.rotation.x = -Math.PI / 2;
  crossRunner.position.set(0, 0.02, 12);
  buildingGroup.add(crossRunner);

  // Dividing walls with 4 BIG DOORWAYS (North Kitchen, West Lab, East Arcade, South Ballroom!)
  // North wall (z = -2)
  const nL = new THREE.Mesh(new THREE.BoxGeometry(19.5, wallH, 1.6), hallWallMat);
  nL.position.set(-14.75, wallH / 2, -2);
  buildingGroup.add(nL);
  const nR = new THREE.Mesh(new THREE.BoxGeometry(19.5, wallH, 1.6), hallWallMat);
  nR.position.set(14.75, wallH / 2, -2);
  buildingGroup.add(nR);
  const nH = new THREE.Mesh(new THREE.BoxGeometry(11, 4.5, 1.8), trimMat);
  nH.position.set(0, wallH - 2.25, -2);
  buildingGroup.add(nH);

  // South wall (z = 26) -> Ballroom Doorway!
  const sL = new THREE.Mesh(new THREE.BoxGeometry(19.5, wallH, 1.6), hallWallMat);
  sL.position.set(-14.75, wallH / 2, 26);
  buildingGroup.add(sL);
  const sR = new THREE.Mesh(new THREE.BoxGeometry(19.5, wallH, 1.6), hallWallMat);
  sR.position.set(14.75, wallH / 2, 26);
  buildingGroup.add(sR);
  const sH = new THREE.Mesh(new THREE.BoxGeometry(11, 4.5, 1.8), trimMat);
  sH.position.set(0, wallH - 2.25, 26);
  buildingGroup.add(sH);

  // West wall (x = -24.4) -> Spooky Lab Doorway at z = 12!
  const wN = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH, 9.5), hallWallMat);
  wN.position.set(-24.4, wallH / 2, 2.25);
  buildingGroup.add(wN);
  const wS = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH, 9.5), hallWallMat);
  wS.position.set(-24.4, wallH / 2, 21.75);
  buildingGroup.add(wS);
  const wH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.5, 11), trimMat);
  wH.position.set(-24.4, wallH - 2.25, 12);
  buildingGroup.add(wH);

  // East wall (x = 24.4) -> Haunted Arcade Doorway at z = 12!
  const eN = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH, 9.5), hallWallMat);
  eN.position.set(24.4, wallH / 2, 2.25);
  buildingGroup.add(eN);
  const eS = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH, 9.5), hallWallMat);
  eS.position.set(24.4, wallH / 2, 21.75);
  buildingGroup.add(eS);
  const eH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.5, 11), trimMat);
  eH.position.set(24.4, wallH - 2.25, 12);
  buildingGroup.add(eH);

  // Hall Pillars & Lamps
  const pillarGeo = new THREE.BoxGeometry(2.0, wallH, 2.0);
  [[-11, 5], [-11, 19], [11, 5], [11, 19]].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(pillarGeo, trimMat);
    pillar.position.set(px, wallH / 2, pz);
    buildingGroup.add(pillar);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
    lamp.position.set(px, 6.2, pz + (pz < 12 ? 1.2 : -1.2));
    buildingGroup.add(lamp);
    const pLight = new THREE.PointLight(0xffcf6e, 1.1, 18);
    pLight.position.copy(lamp.position);
    buildingGroup.add(pLight);
  });

  // Glowing Room Signs & Lock Barriers
  const kitchenSign = makeDoorSign("🍳 HUGE KITCHEN (Lv4)", "#1d1438", "#ffd95e", "#ffe875");
  kitchenSign.position.set(0, 10.2, -1.05);
  buildingGroup.add(kitchenSign);
  kitchenBarrier = makeLockBarrier(0, -2, 0);

  const labSign = makeDoorSign("🧪 SPOOKY LAB (Lv11)", "#0b2430", "#38f9d7", "#7df9ff");
  labSign.position.set(-23.4, 10.2, 12);
  labSign.rotation.y = Math.PI / 2;
  buildingGroup.add(labSign);
  labBarrier = makeLockBarrier(-24.4, 12, Math.PI / 2);

  const arcadeSign = makeDoorSign("🎮 ARCADE (Lv21)", "#2b0d38", "#ff66ee", "#ff99ff");
  arcadeSign.position.set(23.4, 10.2, 12);
  arcadeSign.rotation.y = -Math.PI / 2;
  buildingGroup.add(arcadeSign);
  arcadeBarrier = makeLockBarrier(24.4, 12, Math.PI / 2);

  const ballSign = makeDoorSign("👑 BALLROOM (Lv35)", "#331a05", "#ffd700", "#fff099");
  ballSign.position.set(0, 10.2, 25.05);
  ballSign.rotation.y = Math.PI;
  buildingGroup.add(ballSign);
  ballroomBarrier = makeLockBarrier(0, 26, 0);

  // --- 2. HUGE KITCHEN ROOM (North: z -2 to -38) ---
  const tileCanvas = document.createElement("canvas");
  tileCanvas.width = 512;
  tileCanvas.height = 512;
  const ctx = tileCanvas.getContext("2d");
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#f5f7ff" : "#2d3559";
      ctx.fillRect(x * 64, y * 64, 64, 64);
    }
  }
  const tileTex = new THREE.CanvasTexture(tileCanvas);
  tileTex.wrapS = THREE.RepeatWrapping;
  tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(6, 5);

  const kitchenFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 38),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.5 })
  );
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(0, 0, -20);
  buildingGroup.add(kitchenFloor);

  const kWallMat = new THREE.MeshStandardMaterial({ color: 0xffe8c2, roughness: 0.85 });
  const kBackWall = new THREE.Mesh(new THREE.BoxGeometry(50, 15, 1.2), kWallMat);
  kBackWall.position.set(0, 7.5, -38.4);
  buildingGroup.add(kBackWall);
  const kLeftWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15, 38), kWallMat);
  kLeftWall.position.set(-24.4, 7.5, -20);
  buildingGroup.add(kLeftWall);
  const kRightWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15, 38), kWallMat);
  kRightWall.position.set(24.4, 7.5, -20);
  buildingGroup.add(kRightWall);

  const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x4b7bec, roughness: 0.6 });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xdfe6e9, roughness: 0.35 });
  const backCab = new THREE.Mesh(new THREE.BoxGeometry(28, 3.2, 3.5), cabinetMat);
  backCab.position.set(-5, 1.6, -36.2);
  buildingGroup.add(backCab);
  const backTop = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.35, 3.8), counterTopMat);
  backTop.position.set(-5, 3.35, -36.2);
  buildingGroup.add(backTop);

  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 11.5, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xc8d6e5, metalness: 0.45, roughness: 0.25 })
  );
  fridge.position.set(16, 5.75, -35.8);
  buildingGroup.add(fridge);

  const stove = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.4 }));
  stove.position.set(-21.8, 1.7, -20);
  buildingGroup.add(stove);
  const burnerMat = new THREE.MeshBasicMaterial({ color: 0xff5252 });
  [[-22.5, -22], [-20.9, -22], [-22.5, -18], [-20.9, -18]].forEach(([bx, bz]) => {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.15, 16), burnerMat);
    burner.position.set(bx, 3.48, bz);
    buildingGroup.add(burner);
  });

  const island = new THREE.Mesh(new THREE.BoxGeometry(8, 2.6, 4.5), cabinetMat);
  island.position.set(0, 1.3, -19);
  buildingGroup.add(island);
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.35, 4.9), counterTopMat);
  islandTop.position.set(0, 2.75, -19);
  buildingGroup.add(islandTop);
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0xff9ff3 }));
  cake.position.set(-1.5, 3.35, -19);
  buildingGroup.add(cake);

  [[-11, 13, -11], [11, 13, -11], [-11, 13, -29], [11, 13, -29]].forEach(([lx, ly, lz]) => {
    const pt = new THREE.PointLight(0xfff4d6, 1.1, 32);
    pt.position.set(lx, ly - 1, lz);
    buildingGroup.add(pt);
  });

  // --- 3. SPOOKY SCIENCE LAB (West: x -24 to -54, z 0 to 26) ---
  const labFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(31, 28),
    new THREE.MeshStandardMaterial({ color: 0x163844, roughness: 0.45 })
  );
  labFloor.rotation.x = -Math.PI / 2;
  labFloor.position.set(-39.5, 0, 12);
  buildingGroup.add(labFloor);

  const labWallMat = new THREE.MeshStandardMaterial({ color: 0x1c2b3a, roughness: 0.7 });
  const lBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 13, 28), labWallMat);
  lBack.position.set(-54.5, 6.5, 12);
  buildingGroup.add(lBack);
  const lNorth = new THREE.Mesh(new THREE.BoxGeometry(31, 13, 1.2), labWallMat);
  lNorth.position.set(-39.5, 6.5, -2);
  buildingGroup.add(lNorth);
  const lSouth = new THREE.Mesh(new THREE.BoxGeometry(31, 13, 1.2), labWallMat);
  lSouth.position.set(-39.5, 6.5, 26);
  buildingGroup.add(lSouth);

  // Giant Glowing Ectoplasm Specimen Tubes & Tesla Coils!
  const tubeGlass = new THREE.MeshBasicMaterial({ color: 0x38f9d7, transparent: true, opacity: 0.45 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x3d4856, metalness: 0.6 });
  [[-50, 4], [-50, 12], [-50, 20]].forEach(([tx, tz]) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 8.5, 18), tubeGlass);
    tube.position.set(tx, 4.5, tz);
    buildingGroup.add(tube);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.9, 18), capMat);
    base.position.set(tx, 0.45, tz);
    buildingGroup.add(base);
  });
  const labLight = new THREE.PointLight(0x38f9d7, 2.0, 38);
  labLight.position.set(-40, 10, 12);
  buildingGroup.add(labLight);

  // --- 4. HAUNTED ARCADE ROOM (East: x 24 to 54, z 0 to 26) ---
  const arcadeFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(31, 28),
    new THREE.MeshStandardMaterial({ color: 0x220c3b, roughness: 0.5 })
  );
  arcadeFloor.rotation.x = -Math.PI / 2;
  arcadeFloor.position.set(39.5, 0, 12);
  buildingGroup.add(arcadeFloor);

  const arcWallMat = new THREE.MeshStandardMaterial({ color: 0x2e134f, roughness: 0.7 });
  const aBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 13, 28), arcWallMat);
  aBack.position.set(54.5, 6.5, 12);
  buildingGroup.add(aBack);
  const aNorth = new THREE.Mesh(new THREE.BoxGeometry(31, 13, 1.2), arcWallMat);
  aNorth.position.set(39.5, 6.5, -2);
  buildingGroup.add(aNorth);
  const aSouth = new THREE.Mesh(new THREE.BoxGeometry(31, 13, 1.2), arcWallMat);
  aSouth.position.set(39.5, 6.5, 26);
  buildingGroup.add(aSouth);

  // Colorful 3D Glowing Arcade Cabinets!
  const cabColors = [0xff4757, 0x1e90ff, 0x2ed573, 0xffa502];
  [4, 9.5, 15, 20.5].forEach((az, idx) => {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.2, 2.6), new THREE.MeshStandardMaterial({ color: cabColors[idx] }));
    cab.position.set(51.5, 2.6, az);
    buildingGroup.add(cab);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 1.9), new THREE.MeshBasicMaterial({ color: 0x7df9ff }));
    screen.position.set(50.15, 3.6, az);
    buildingGroup.add(screen);
  });
  const arcadeLight = new THREE.PointLight(0xff55ee, 2.0, 38);
  arcadeLight.position.set(40, 10, 12);
  buildingGroup.add(arcadeLight);

  // --- 5. GRAND ROYAL BALLROOM (South: z 26 to 58, x -24 to 24) ---
  const ballFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 33),
    new THREE.MeshStandardMaterial({ color: 0x4a203b, roughness: 0.4 })
  );
  ballFloor.rotation.x = -Math.PI / 2;
  ballFloor.position.set(0, 0, 42);
  buildingGroup.add(ballFloor);

  const goldCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 28),
    new THREE.MeshStandardMaterial({ color: 0xd4a438, roughness: 0.5 })
  );
  goldCarpet.rotation.x = -Math.PI / 2;
  goldCarpet.position.set(0, 0.03, 41);
  buildingGroup.add(goldCarpet);

  const bWallMat = new THREE.MeshStandardMaterial({ color: 0x3d1936, roughness: 0.7 });
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(50, 15, 1.2), bWallMat);
  bBack.position.set(0, 7.5, 58.2);
  buildingGroup.add(bBack);
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15, 33), bWallMat);
  bLeft.position.set(-24.4, 7.5, 42);
  buildingGroup.add(bLeft);
  const bRight = new THREE.Mesh(new THREE.BoxGeometry(1.2, 15, 33), bWallMat);
  bRight.position.set(24.4, 7.5, 42);
  buildingGroup.add(bRight);

  // Giant Royal Golden Throne at the far end!
  const throneMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.65, roughness: 0.25 });
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(6, 2.5, 4), throneMat);
  throneSeat.position.set(0, 1.25, 54.5);
  buildingGroup.add(throneSeat);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(6, 9, 1.2), throneMat);
  throneBack.position.set(0, 4.5, 56.2);
  buildingGroup.add(throneBack);

  const ballLight = new THREE.PointLight(0xffdf66, 2.2, 46);
  ballLight.position.set(0, 12, 42);
  buildingGroup.add(ballLight);
}

buildIndoorMansionAndKitchen();

// ============================================================
// 3D GHOSTBUSTER PLAYER + VACUUM BEAM
// ============================================================
function createGhostbusterPlayer() {
  const group = new THREE.Group();

  const suitMat = new THREE.MeshStandardMaterial({ color: 0xd8c39e, roughness: 0.75 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x222638, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1a9, roughness: 0.65 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.4, metalness: 0.4 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xff4757, roughness: 0.5 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.9, 10), suitMat);
  leftLeg.position.set(-0.26, 0.45, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.9, 10), suitMat);
  rightLeg.position.set(0.26, 0.45, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  [-0.26, 0.26].forEach((bx) => {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.52), bootMat);
    boot.position.set(bx, 0.13, 0.08);
    group.add(boot);
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.6), suitMat);
  torso.position.y = 1.45;
  torso.castShadow = true;
  group.add(torso);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 0.64), bootMat);
  belt.position.y = 0.98;
  group.add(belt);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 18), skinMat);
  head.position.y = 2.42;
  head.castShadow = true;
  group.add(head);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), redMat);
  cap.position.y = 2.48;
  group.add(cap);

  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 0.48), redMat);
  brim.position.set(0, 2.52, 0.36);
  group.add(brim);

  const goggleMat = new THREE.MeshBasicMaterial({ color: 0x5ef2ff });
  [-0.17, 0.17].forEach((gx) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12), goggleMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(gx, 2.45, 0.45);
    group.add(lens);
  });

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.05, 0.42), packMat);
  pack.position.set(0, 1.5, -0.5);
  pack.castShadow = true;
  group.add(pack);

  const packCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16),
    new THREE.MeshBasicMaterial({ color: 0x38f9d7 })
  );
  packCore.rotation.x = Math.PI / 2;
  packCore.position.set(0, 1.5, -0.74);
  group.add(packCore);

  const wandGroup = new THREE.Group();
  wandGroup.position.set(0.62, 1.45, 0.25);

  const wandBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.25, 10), packMat);
  wandBody.rotation.x = Math.PI / 2;
  wandBody.position.z = 0.55;
  wandGroup.add(wandBody);

  const nozzle = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.42, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x5ef2ff, emissive: 0x1e90ff, emissiveIntensity: 0.5, side: THREE.DoubleSide })
  );
  nozzle.rotation.x = -Math.PI / 2;
  nozzle.position.z = 1.25;
  wandGroup.add(nozzle);

  const beamGeo = new THREE.ConeGeometry(2.3, 10.5, 18, 1, true);
  beamGeo.translate(0, -5.25, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x5ef2ff,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.z = 1.3;
  beamMesh.visible = false;
  wandGroup.add(beamMesh);

  const innerBeamGeo = new THREE.ConeGeometry(0.9, 10.2, 14, 1, true);
  innerBeamGeo.translate(0, -5.1, 0);
  innerBeamGeo.rotateX(-Math.PI / 2);
  const innerBeam = new THREE.Mesh(
    innerBeamGeo,
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  innerBeam.position.z = 1.3;
  innerBeam.visible = false;
  wandGroup.add(innerBeam);

  group.add(wandGroup);

  const vacLight = new THREE.PointLight(0x5ef2ff, 0, 14);
  vacLight.position.set(0.6, 1.5, 3.2);
  group.add(vacLight);

  group.userData = { leftLeg, rightLeg, beamMesh, innerBeam, vacLight, nozzle };
  return group;
}

const player = createGhostbusterPlayer();
player.position.set(0, 0, 10);
scene.add(player);

// ============================================================
// REALISTIC 3D GHOST SHADER & SCULPTED FLOWING MIST GEOMETRY
// ============================================================
const realisticGhostUniformsList = [];

function createRealisticGhostGeometry() {
  const geo = new THREE.SphereGeometry(1.0, 56, 48);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;
    const angle = Math.atan2(nz, nx);
    const horiz = Math.hypot(nx, nz);

    let x = nx;
    let y = ny;
    let z = nz;

    if (ny >= 0.25) {
      const headScale = 0.72;
      x *= headScale;
      z *= headScale;
      y = 1.65 + (ny - 0.25) * 0.95;
    } else {
      const t = (0.25 - ny) / 1.25;
      const flare = 0.72 + Math.sin(t * Math.PI * 0.85) * 0.55 - t * t * 0.42;
      const armBand = Math.exp(-Math.pow((t - 0.36) / 0.19, 2));
      const sideFactor = Math.pow(Math.abs(Math.cos(angle)), 3.0);
      const armReach = armBand * sideFactor * 0.75;
      const ripple =
        (Math.sin(angle * 5.0 + t * 4.5) * 0.1 +
          Math.cos(angle * 3.0 - t * 3.2) * 0.08) *
        t;

      const radius = Math.max(0.08, flare + armReach + ripple);
      if (horiz > 0.0001) {
        x = (nx / horiz) * radius;
        z = (nz / horiz) * radius;
      }
      z -= t * t * 0.28;
      y = 1.65 - t * 2.15 + Math.sin(angle * 4.0) * 0.12 * t;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

const realisticGhostGeo = createRealisticGhostGeometry();

function createRealisticLongGhostGeometry() {
  // Super tall, slender, stretchy movie-VFX ghost with long wispy arms and a long swirling tail!
  const geo = new THREE.SphereGeometry(1.0, 56, 64);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;
    const angle = Math.atan2(nz, nx);
    const horiz = Math.hypot(nx, nz);

    let x = nx;
    let y = ny;
    let z = nz;

    if (ny >= 0.45) {
      // Smooth elongated ghost head way up high!
      const h = (ny - 0.45) / 0.55;
      const headW = 0.62;
      x *= headW;
      z *= headW;
      y = 3.15 + h * 0.92;
    } else {
      // Super tall stretchy slender neck + wavy torso + long trailing smoky tail!
      const t = (0.45 - ny) / 1.45; // 0 at neck -> 1 at bottom tip
      const baseRadius = 0.48 + Math.sin(t * Math.PI * 0.9) * 0.28 - t * t * 0.34;

      // Long flowing noodle-like smoky arms stretching out left & right!
      const armBand = Math.exp(-Math.pow((t - 0.28) / 0.12, 2));
      const sideFactor = Math.pow(Math.abs(Math.cos(angle)), 3.2);
      const armReach = armBand * sideFactor * 1.45;

      // Silly S-curve stretchy wiggle down the tall body + smoky folds
      const sCurveX = Math.sin(t * Math.PI * 2.2) * 0.22 * t;
      const folds = (Math.sin(angle * 5.0 + t * 6.0) * 0.08 + Math.cos(angle * 3.0 - t * 4.0) * 0.06) * t;

      const radius = Math.max(0.06, baseRadius + armReach + folds);
      if (horiz > 0.0001) {
        x = (nx / horiz) * radius + sCurveX;
        z = (nz / horiz) * radius;
      }
      z -= t * t * 0.38;
      y = 3.15 - t * 3.85 + Math.sin(angle * 4.0) * 0.1 * t;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

const realisticLongGhostGeo = createRealisticLongGhostGeometry();

function createRealisticGreenGhostGeometry() {
  // Chubby, playful, gooey glowing green ectoplasm ghost (like a real movie Slimer spirit!)
  const geo = new THREE.SphereGeometry(1.0, 56, 48);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;
    const angle = Math.atan2(nz, nx);
    const horiz = Math.hypot(nx, nz);

    let x = nx;
    let y = ny;
    let z = nz;

    if (ny >= 0.2) {
      // Round chubby glowing green head
      x *= 0.88;
      z *= 0.85;
      y = 1.6 + (ny - 0.2) * 0.92;
    } else {
      // Plump round slimy tummy + stubby playful waving arms + drippy wispy bottom!
      const t = (0.2 - ny) / 1.2;
      const belly = 0.92 + Math.sin(t * Math.PI * 0.88) * 0.42 - t * t * 0.45;
      const armBand = Math.exp(-Math.pow((t - 0.32) / 0.17, 2));
      const sideFactor = Math.pow(Math.abs(Math.cos(angle)), 3.0);
      const armReach = armBand * sideFactor * 0.65;

      const gooRipples =
        (Math.sin(angle * 6.0 + t * 5.0) * 0.11 +
          Math.cos(angle * 4.0 - t * 3.5) * 0.09) *
        t;

      const radius = Math.max(0.1, belly + armReach + gooRipples);
      if (horiz > 0.0001) {
        x = (nx / horiz) * radius;
        z = (nz / horiz) * radius;
      }
      z -= t * t * 0.2;
      y = 1.6 - t * 1.9 + Math.sin(angle * 5.0) * 0.13 * t;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

const realisticGreenGhostGeo = createRealisticGreenGhostGeometry();

function createRealisticSpikyGhostGeometry() {
  // Dramatic blazing/crystalline sculpted 3D ghost with rising flame/ice crown spikes!
  const geo = new THREE.SphereGeometry(1.0, 56, 48);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;
    const angle = Math.atan2(nz, nx);
    const horiz = Math.hypot(nx, nz);

    let x = nx;
    let y = ny;
    let z = nz;

    if (ny >= 0.25) {
      const h = (ny - 0.25) / 0.75;
      const crown = Math.max(0, Math.sin(angle * 7.0)) * 0.42 * h;
      const w = 0.78 * (1.0 - h * 0.22);
      x = nx * w;
      z = nz * w;
      y = 1.65 + h * 1.15 + crown;
    } else {
      const t = (0.25 - ny) / 1.25;
      const flare = 0.76 + Math.sin(t * Math.PI * 0.85) * 0.62 - t * t * 0.35;
      const armBand = Math.exp(-Math.pow((t - 0.32) / 0.16, 2));
      const sideFactor = Math.pow(Math.abs(Math.cos(angle)), 2.6);
      const armReach = armBand * sideFactor * 0.9;
      const spikes = Math.sin(angle * 8.0 + t * 5.0) * 0.14 * t;
      const radius = Math.max(0.08, flare + armReach + spikes);
      if (horiz > 0.0001) {
        x = (nx / horiz) * radius;
        z = (nz / horiz) * radius;
      }
      z -= t * t * 0.25;
      y = 1.65 - t * 2.15 + Math.sin(angle * 6.0) * 0.16 * t;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

const realisticSpikyGhostGeo = createRealisticSpikyGhostGeometry();

function createRealisticEelGeometry() {
  // Sleek, sinuous, wiggly 3D electric eel spirit with a glowing dorsal fin ridge!
  const curvePts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    curvePts.push(
      new THREE.Vector3(
        Math.sin(t * Math.PI * 2.5) * 0.34,
        1.85 - t * 2.2,
        -t * 1.15 + Math.cos(t * Math.PI * 2.0) * 0.18
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const geo = new THREE.TubeGeometry(curve, 44, 0.28, 16, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const taper = Math.max(0.18, Math.min(1.15, (y + 0.5) / 2.2));
    pos.setX(i, pos.getX(i) * (0.65 + 0.45 * taper));
  }
  geo.computeVertexNormals();
  return geo;
}

const realisticEelGeo = createRealisticEelGeometry();

function createRealisticJellyGeometry() {
  // Realistic translucent 3D jellyfish dome bell!
  const geo = new THREE.SphereGeometry(0.95, 42, 32, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const rim = y < 0.1 ? Math.sin(a * 10) * 0.08 : 0;
    pos.setXYZ(i, x * (1.05 + rim), y * 0.9 + 2.0, z * (1.05 + rim));
  }
  geo.computeVertexNormals();
  return geo;
}

const realisticJellyGeo = createRealisticJellyGeometry();

function createRealisticTornadoGeometry() {
  // Swirling realistic 3D funnel vortex ghost!
  const geo = new THREE.CylinderGeometry(1.15, 0.12, 3.0, 40, 28, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (y + 1.5) / 3.0;
    const twist = t * 5.0;
    const cx = x * Math.cos(twist) - z * Math.sin(twist) + Math.sin(t * Math.PI * 2) * 0.22;
    const cz = x * Math.sin(twist) + z * Math.cos(twist);
    pos.setXYZ(i, cx, y + 1.55, cz);
  }
  geo.computeVertexNormals();
  return geo;
}

const realisticTornadoGeo = createRealisticTornadoGeometry();

function createRealisticGhostShaderMaterial(tintHex = 0xdff5ff, rimHex = 0x7ce4ff, baseOpacity = 1.0) {
  const uniforms = {
    uTime: { value: 0 },
    uTint: { value: new THREE.Color(tintHex) },
    uRim: { value: new THREE.Color(rimHex) },
    uOpacity: { value: baseOpacity },
  };
  realisticGhostUniformsList.push(uniforms);

  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      void main() {
        vec3 p = position;
        float lower = clamp((1.6 - p.y) / 2.2, 0.0, 1.0);
        float wave1 = sin(p.y * 3.5 - uTime * 3.2 + p.x * 2.5) * 0.11 * lower;
        float wave2 = cos(p.z * 3.2 - uTime * 2.6 + p.y * 2.2) * 0.09 * lower;
        p.x += wave1;
        p.z += wave2;
        p.y += sin(uTime * 2.5 + p.x * 2.0) * 0.04 * lower;

        vLocalPos = p;
        vec4 worldPos = modelMatrix * vec4(p, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTint;
      uniform vec3 uRim;
      uniform float uOpacity;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.05 + vec3(0.0, -uTime * 0.55, 0.0);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        float ndotv = abs(dot(N, V));
        float fresnel = pow(1.0 - ndotv, 2.2);
        float mist = fbm(vLocalPos * 2.2 + vec3(0.0, -uTime * 0.7, 0.0));
        float wisps = smoothstep(0.25, 0.82, mist);
        float topGlow = smoothstep(0.6, 2.3, vLocalPos.y) * 0.35;
        float tailFade = smoothstep(-0.55, 0.65, vLocalPos.y);

        vec3 col = mix(uTint, uRim, fresnel * 0.75 + 0.15);
        col += vec3(0.32, 0.45, 0.55) * fresnel + vec3(0.22) * wisps + vec3(topGlow);

        float alpha = (0.26 + fresnel * 0.66 + wisps * 0.22) * tailFade * uOpacity;
        alpha = clamp(alpha, 0.0, 0.92);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

// ============================================================
// 3D GHOST BUILDER (Real 3D Realistic Ghost + Special Ghosts!)
// ============================================================
function createGhostEntity(type, x, z) {
  const group = new THREE.Group();

  let color = 0xffffff;
  let glow = 0x7df9ff;
  let scale = 1.0;
  let maxHp = 1.1;
  let speed = 4.2;
  let isBoss = false;
  let isInvisible = false;

  if (type === "white") {
    color = 0xffffff;
    glow = 0x99ecff;
    scale = 1.0;
    maxHp = 1.0;
    speed = 3.8;
  } else if (type === "long") {
    color = 0x8be9ff;
    glow = 0x38c6ff;
    scale = 1.0;
    maxHp = 1.3;
    speed = 5.0;
  } else if (type === "invisible") {
    color = 0xe4d1ff;
    glow = 0xb388ff;
    scale = 1.05;
    maxHp = 1.35;
    speed = 5.4;
    isInvisible = true;
  } else if (type === "green") {
    color = 0x66ff44;
    glow = 0x22cc11;
    scale = 1.15;
    maxHp = 1.5;
    speed = 6.2;
  } else if (type === "boss") {
    color = 0x55ff33;
    glow = 0x7dff00;
    scale = 2.5;
    maxHp = 12.0;
    speed = 7.2;
    isBoss = true;
  } else if (type === "fire") {
    color = 0xff6600;
    glow = 0xffdd33;
    scale = 1.15;
    maxHp = 1.5;
    speed = 6.3;
  } else if (type === "ice") {
    color = 0x8ceeff;
    glow = 0xffffff;
    scale = 1.15;
    maxHp = 1.6;
    speed = 5.8;
  } else if (type === "lightning") {
    color = 0xffe629;
    glow = 0x7c5cff;
    scale = 1.15;
    maxHp = 1.6;
    speed = 7.2;
  } else if (type === "galaxy") {
    color = 0x6b2cff;
    glow = 0xff5ce6;
    scale = 1.25;
    maxHp = 1.8;
    speed = 6.5;
  } else if (type === "kingboss") {
    color = 0xff1e56;
    glow = 0xffd700;
    scale = 2.8;
    maxHp = 16.0;
    speed = 7.8;
    isBoss = true;
  } else if (type === "eel") {
    color = 0x00aaff;
    glow = 0x66ffff;
    scale = 0.92;
    maxHp = 1.4;
    speed = 7.4;
  } else if (type === "jelly") {
    color = 0xff55cc;
    glow = 0x66ffee;
    scale = 1.1;
    maxHp = 1.6;
    speed = 5.4;
  } else if (type === "eyeball") {
    color = 0xdff5ff;
    glow = 0x44ffcc;
    scale = 1.1;
    maxHp = 1.7;
    speed = 6.4;
  } else if (type === "tornado") {
    color = 0x99d6ff;
    glow = 0xffffff;
    scale = 1.15;
    maxHp = 1.7;
    speed = 7.5;
  } else if (type === "mushroom") {
    color = 0xb34dff;
    glow = 0x66ffaa;
    scale = 1.1;
    maxHp = 1.6;
    speed = 5.6;
  } else if (type === "spider") {
    color = 0x6c3bff;
    glow = 0xff3b9a;
    scale = 1.1;
    maxHp = 1.7;
    speed = 7.2;
  } else if (type === "robot") {
    color = 0x00e5ff;
    glow = 0x39ff14;
    scale = 1.15;
    maxHp = 1.8;
    speed = 6.6;
  } else if (type === "lava") {
    color = 0xff3300;
    glow = 0xffcc00;
    scale = 1.2;
    maxHp = 1.9;
    speed = 6.2;
  } else if (type === "rainbow") {
    color = 0xff66ff;
    glow = 0x55ffff;
    scale = 1.2;
    maxHp = 1.9;
    speed = 7.0;
  } else if (type.startsWith("boss_")) {
    color = 0xffaa00;
    glow = 0x55ffff;
    scale = type === "boss_50" ? 3.2 : 2.7;
    maxHp = type === "boss_50" ? 22.0 : 15.0;
    speed = 7.8;
    isBoss = true;
  }

  // NORMAL WHITE GHOST: Real 3D sculpted movie-style Fresnel smoky ghost with glowing eyes & smile!
  if (type === "white") {
    const mistMat = createRealisticGhostShaderMaterial(0xeaf7ff, 0x78e2ff);
    const ghostBody = new THREE.Mesh(realisticGhostGeo, mistMat);
    group.add(ghostBody);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xdff6ff,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 20), coreMat);
    innerCore.scale.set(0.95, 1.3, 0.9);
    innerCore.position.y = 1.65;
    group.add(innerCore);

    const glowEyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeHaloMat = new THREE.MeshBasicMaterial({
      color: 0x8ae8ff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    [-0.24, 0.24].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), glowEyeMat);
      eye.scale.set(0.82, 1.35, 0.45);
      eye.position.set(ex, 1.98, 0.65);
      group.add(eye);

      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 14), eyeHaloMat);
      halo.scale.set(0.9, 1.4, 0.5);
      halo.position.set(ex, 1.98, 0.63);
      group.add(halo);
    });

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.055, 10, 28, Math.PI * 0.84),
      glowEyeMat
    );
    smile.rotation.z = Math.PI + Math.PI * 0.08;
    smile.position.set(0, 1.74, 0.67);
    group.add(smile);

    const smileHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.27, 0.1, 10, 28, Math.PI * 0.84),
      eyeHaloMat
    );
    smileHalo.rotation.z = Math.PI + Math.PI * 0.08;
    smileHalo.position.set(0, 1.74, 0.65);
    group.add(smileHalo);

    const ghostGlow = new THREE.PointLight(0x8ee6ff, 2.2, 12);
    ghostGlow.position.y = 1.8;
    group.add(ghostGlow);

    group.scale.setScalar(scale * 1.25);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: mistMat,
      ghostSprite: null,
      skirtNubs: [],
      baseScale: scale * 1.25,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
    };
  }

  // LONG STRETCHY GHOST (Level 2): Real 3D tall electric-aqua smoky ghost matching our picture!
  if (type === "long") {
    const aquaMistMat = createRealisticGhostShaderMaterial(0x6bf7ff, 0x1ac8ff);
    const longBody = new THREE.Mesh(realisticLongGhostGeo, aquaMistMat);
    group.add(longBody);

    // Glowing inner aqua spirit core running down the tall stretchy body
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xa6fbff,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 18), coreMat);
    innerCore.scale.set(0.85, 2.8, 0.85);
    innerCore.position.y = 2.4;
    group.add(innerCore);

    // Bright glowing icy-cyan eyes + halo high up on the tall head!
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe6ffff });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x35e8ff,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    [-0.2, 0.2].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), eyeMat);
      eye.scale.set(0.85, 1.3, 0.45);
      eye.position.set(ex, 3.55, 0.55);
      group.add(eye);

      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), haloMat);
      halo.scale.set(0.95, 1.38, 0.5);
      halo.position.set(ex, 3.55, 0.53);
      group.add(halo);
    });

    // Goofy big glowing smile!
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.05, 10, 26, Math.PI * 0.86),
      eyeMat
    );
    smile.rotation.z = Math.PI + Math.PI * 0.07;
    smile.position.set(0, 3.32, 0.57);
    group.add(smile);

    const smileHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.09, 10, 26, Math.PI * 0.86),
      haloMat
    );
    smileHalo.rotation.z = Math.PI + Math.PI * 0.07;
    smileHalo.position.set(0, 3.32, 0.55);
    group.add(smileHalo);

    const longGlow = new THREE.PointLight(0x45f0ff, 2.2, 13);
    longGlow.position.y = 3.0;
    group.add(longGlow);

    group.scale.setScalar(scale * 1.15);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: aquaMistMat,
      ghostSprite: null,
      skirtNubs: [],
      baseScale: scale * 1.15,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
    };
  }

  // INVISIBLE GHOST (Level 3): Real 3D crystal-clear shimmering lavender-silver ghost + stardust!
  if (type === "invisible") {
    const invisMistMat = createRealisticGhostShaderMaterial(0xe6d9ff, 0xc299ff, 0.28);
    const invisBody = new THREE.Mesh(realisticGhostGeo, invisMistMat);
    group.add(invisBody);

    // Sneaky faint glowing pale-violet eyes & mischievous smile!
    const invisFaceMat = new THREE.MeshBasicMaterial({
      color: 0xf3e5ff,
      transparent: true,
      opacity: 0.72,
    });
    const invisHaloMat = new THREE.MeshBasicMaterial({
      color: 0xc59eff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    [-0.24, 0.24].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), invisFaceMat);
      eye.scale.set(0.85, 1.3, 0.45);
      eye.position.set(ex, 1.98, 0.65);
      group.add(eye);

      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), invisHaloMat);
      halo.scale.set(0.95, 1.38, 0.5);
      halo.position.set(ex, 1.98, 0.63);
      group.add(halo);
    });

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.048, 10, 26, Math.PI * 0.84),
      invisFaceMat
    );
    smile.rotation.z = Math.PI + Math.PI * 0.08;
    smile.position.set(0, 1.74, 0.67);
    group.add(smile);

    // Tiny stardust shimmer motes floating around its transparent 3D silhouette!
    const skirtNubs = [];
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xf0dbff, transparent: true, opacity: 0.7 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const mote = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), dustMat);
      mote.position.set(Math.cos(a) * (0.75 + (i % 3) * 0.2), 0.7 + (i % 4) * 0.45, Math.sin(a) * (0.75 + (i % 3) * 0.2));
      group.add(mote);
      skirtNubs.push({ mesh: mote, phase: i * 0.9, baseY: mote.position.y });
    }

    const invisGlow = new THREE.PointLight(0xd2adff, 1.1, 9);
    invisGlow.position.y = 1.8;
    group.add(invisGlow);

    group.scale.setScalar(scale * 1.25);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: invisMistMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale * 1.25,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: true,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
    };
  }

  // GREEN GHOST (Level 4): Real 3D chubby slimy neon-green glowing ectoplasm ghost + slime bubbles!
  if (type === "green") {
    const greenMistMat = createRealisticGhostShaderMaterial(0x38ff2a, 0xc4ff36, 1.0);
    const greenBody = new THREE.Mesh(realisticGreenGhostGeo, greenMistMat);
    group.add(greenBody);

    // Glowing inner lime ectoplasm core
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x8dff5c,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), coreMat);
    innerCore.scale.set(1.05, 1.15, 0.95);
    innerCore.position.y = 1.45;
    group.add(innerCore);

    // Bright glowing yellow-green eyes + halo!
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf7ff7a });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xaaff22,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    [-0.29, 0.29].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), eyeMat);
      eye.scale.set(0.95, 1.25, 0.48);
      eye.position.set(ex, 1.92, 0.78);
      group.add(eye);

      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), haloMat);
      halo.scale.set(1.0, 1.32, 0.52);
      halo.position.set(ex, 1.92, 0.76);
      group.add(halo);
    });

    // Big wide goofy glowing grin!
    const grin = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.065, 10, 28, Math.PI * 0.88),
      eyeMat
    );
    grin.rotation.z = Math.PI + Math.PI * 0.06;
    grin.position.set(0, 1.62, 0.82);
    group.add(grin);

    const grinHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.11, 10, 28, Math.PI * 0.88),
      haloMat
    );
    grinHalo.rotation.z = Math.PI + Math.PI * 0.06;
    grinHalo.position.set(0, 1.62, 0.8);
    group.add(grinHalo);

    // Glossy floating 3D glowing green slime bubbles/droplets around the ghost!
    const skirtNubs = [];
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0x7dff33,
      emissive: 0x39ff14,
      emissiveIntensity: 0.7,
      roughness: 0.15,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const bubble = new THREE.Mesh(
        new THREE.SphereGeometry(0.08 + (i % 3) * 0.04, 10, 10),
        bubbleMat
      );
      bubble.position.set(
        Math.cos(a) * (0.95 + (i % 3) * 0.25),
        0.55 + (i % 4) * 0.42,
        Math.sin(a) * (0.95 + (i % 3) * 0.25)
      );
      group.add(bubble);
      skirtNubs.push({ mesh: bubble, phase: i * 0.85, baseY: bubble.position.y });
    }

    const greenGlow = new THREE.PointLight(0x5cff2e, 2.4, 13);
    greenGlow.position.y = 1.7;
    group.add(greenGlow);

    group.scale.setScalar(scale * 1.15);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: greenMistMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale * 1.15,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
    };
  }

  // ============================================================
  // WEIRD REALISTIC 3D GHOSTS (Levels 11-49) + BOSSES (15-50)!
  // ============================================================
  if (type === "eel") {
    // BLUE ELECTRIC LITTLE STINGY EEL GUY WHO POPS OUT!!
    const eelMat = createRealisticGhostShaderMaterial(0x0077ff, 0x66ffff, 1.0);
    const eelMesh = new THREE.Mesh(realisticEelGeo, eelMat);
    group.add(eelMesh);

    // Cute fierce eel head + bright zapping blue-white eyes + electric whiskers!
    const eelHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 18), eelMat);
    eelHead.scale.set(0.9, 0.85, 1.25);
    eelHead.position.set(0, 1.88, 0.12);
    group.add(eelHead);

    const zapMat = new THREE.MeshBasicMaterial({ color: 0xe6ffff });
    const zapHaloMat = new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.6, depthWrite: false });
    [-0.18, 0.18].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), zapMat);
      eye.position.set(ex, 1.98, 0.5);
      group.add(eye);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), zapHaloMat);
      halo.position.set(ex, 1.98, 0.48);
      group.add(halo);
    });

    // Little electric stingy whiskers/antennae!
    [-0.25, 0.25].forEach((wx) => {
      const whisker = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.55, 5), zapMat);
      whisker.position.set(wx, 2.22, 0.35);
      whisker.rotation.z = wx < 0 ? 0.65 : -0.65;
      group.add(whisker);
    });

    // Glowing electric floor portal ring (shows where the eel pops out!)
    const portal = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0x33eeff, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    portal.rotation.x = -Math.PI / 2;
    portal.position.y = -0.65;
    group.add(portal);

    const skirtNubs = [];
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0x88ffff });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), sparkMat);
      sp.position.set(Math.cos(a) * 0.75, 0.8 + (i % 3) * 0.45, Math.sin(a) * 0.75);
      group.add(sp);
      skirtNubs.push({ mesh: sp, phase: i * 1.1, baseY: sp.position.y });
    }

    const eelLight = new THREE.PointLight(0x00ccff, 2.6, 12);
    eelLight.position.y = 1.6;
    group.add(eelLight);

    group.scale.setScalar(scale * 1.15);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: eelMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale * 1.15,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
      isPopEel: true,
      popState: "up", // "up" or "under"
      popTimer: 3.0 + Math.random() * 2.0,
    };
  }

  if (["jelly", "eyeball", "tornado", "mushroom", "spider", "robot", "lava", "rainbow"].includes(type)) {
    const weirdStyles = {
      jelly: { tint: 0xff44cc, rim: 0x55ffee, eye: 0xffffff, light: 0xff55cc, geo: realisticJellyGeo },
      eyeball: { tint: 0xdff5ff, rim: 0x44ffcc, eye: 0x00ffaa, light: 0x44ffcc, geo: null },
      tornado: { tint: 0x88ccff, rim: 0xffffff, eye: 0xe6ffff, light: 0x99e0ff, geo: realisticTornadoGeo },
      mushroom: { tint: 0x9933ff, rim: 0x55ff99, eye: 0xd8ff99, light: 0x66ff99, geo: realisticJellyGeo },
      spider: { tint: 0x4d1eff, rim: 0xff3399, eye: 0xff55aa, light: 0xff3399, geo: realisticGhostGeo },
      robot: { tint: 0x00d9ff, rim: 0x39ff14, eye: 0x39ff14, light: 0x00e5ff, geo: realisticGhostGeo },
      lava: { tint: 0xcc2200, rim: 0xffdd22, eye: 0xffee55, light: 0xff5500, geo: realisticSpikyGhostGeo },
      rainbow: { tint: 0xff55ee, rim: 0x44ffff, eye: 0xffffff, light: 0xff88ff, geo: realisticGhostGeo },
    };
    const w = weirdStyles[type];
    const wMat = createRealisticGhostShaderMaterial(w.tint, w.rim, 1.0);

    const skirtNubs = [];
    if (type === "eyeball") {
      // Giant realistic glowing 3D floating eyeball with smoky tail!
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 32), wMat);
      orb.position.y = 1.8;
      group.add(orb);
      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.48, 24), new THREE.MeshBasicMaterial({ color: 0x00ffcc }));
      iris.position.set(0, 1.8, 0.96);
      group.add(iris);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: 0x081020 }));
      pupil.position.set(0, 1.8, 0.98);
      group.add(pupil);
      const tail = new THREE.Mesh(realisticEelGeo, wMat);
      tail.position.set(0, 0.2, -0.6);
      group.add(tail);
    } else {
      const body = new THREE.Mesh(w.geo, wMat);
      group.add(body);
      const eyeMat = new THREE.MeshBasicMaterial({ color: w.eye });
      if (type === "spider") {
        // 6 glowing spider eyes + 8 glowing crystal spider legs!
        [-0.32, -0.14, 0.14, 0.32].forEach((ex, idx) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 || idx === 2 ? 0.12 : 0.08, 10, 10), eyeMat);
          eye.position.set(ex, 1.95 + (idx === 1 || idx === 2 ? 0.08 : -0.05), 0.72);
          group.add(eye);
        });
        const legMat = new THREE.MeshBasicMaterial({ color: 0xff55bb });
        for (let l = 0; l < 8; l++) {
          const side = l < 4 ? -1 : 1;
          const idx = l % 4;
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 1.45, 6), legMat);
          leg.position.set(side * 0.95, 1.2 + idx * 0.15, (idx - 1.5) * 0.35);
          leg.rotation.z = side * 1.1;
          group.add(leg);
        }
      } else if (type === "robot") {
        // Glowing Holo-Visor + Antenna!
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.2), eyeMat);
        visor.position.set(0, 1.96, 0.7);
        group.add(visor);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), eyeMat);
        ant.position.set(0, 2.75, 0);
        group.add(ant);
      } else {
        [-0.25, 0.25].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), eyeMat);
          eye.position.set(ex, 2.02, 0.75);
          group.add(eye);
        });
        const smile = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 10, 24, Math.PI * 0.85), eyeMat);
        smile.rotation.z = Math.PI + Math.PI * 0.075;
        smile.position.set(0, 1.76, 0.76);
        group.add(smile);
      }
      if (type === "jelly") {
        // Long dangling glowing tentacles!
        const tentMat = new THREE.MeshBasicMaterial({ color: 0x66ffee, transparent: true, opacity: 0.75 });
        for (let t = 0; t < 7; t++) {
          const a = (t / 7) * Math.PI * 2;
          const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.015, 1.8, 6), tentMat);
          tent.position.set(Math.cos(a) * 0.55, 1.0, Math.sin(a) * 0.55);
          group.add(tent);
          skirtNubs.push({ mesh: tent, phase: t * 0.9, baseY: 1.0 });
        }
      }
    }

    const orbMat = new THREE.MeshBasicMaterial({ color: w.rim });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const mote = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), orbMat);
      mote.position.set(Math.cos(a) * 1.05, 0.7 + (i % 4) * 0.45, Math.sin(a) * 1.05);
      group.add(mote);
      skirtNubs.push({ mesh: mote, phase: i * 0.85, baseY: mote.position.y });
    }

    const light = new THREE.PointLight(w.light, 2.3, 13);
    light.position.y = 1.8;
    group.add(light);

    group.scale.setScalar(scale * 1.15);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: wMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale * 1.15,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
      isRainbow: type === "rainbow",
      isTornado: type === "tornado",
    };
  }

  if (type.startsWith("boss_")) {
    // EPIC REALISTIC 3D BOSSES FOR LEVELS 15, 20, 25, 30, 35, 40, 45, AND LEVEL 50 FINAL BOSS!
    const bossPalettes = {
      boss_15: { tint: 0x0088ff, rim: 0x66ffff, geo: realisticEelGeo, crown: 0x55ffff },
      boss_20: { tint: 0xff33bb, rim: 0x55ffee, geo: realisticJellyGeo, crown: 0xff99ff },
      boss_25: { tint: 0x22cc55, rim: 0xffee33, geo: realisticSpikyGhostGeo, crown: 0xffdd33 },
      boss_30: { tint: 0x00d9ff, rim: 0x39ff14, geo: realisticSpikyGhostGeo, crown: 0x39ff14 },
      boss_35: { tint: 0xff2200, rim: 0xffdd22, geo: realisticSpikyGhostGeo, crown: 0xffaa00 },
      boss_40: { tint: 0xff44ee, rim: 0x44ffff, geo: realisticTornadoGeo, crown: 0xffffff },
      boss_45: { tint: 0x3a0099, rim: 0xff44dd, geo: realisticGhostGeo, crown: 0xff55ff },
      boss_50: { tint: 0xffaa00, rim: 0x55ffff, geo: realisticSpikyGhostGeo, crown: 0xffd700 },
    };
    const bp = bossPalettes[type] || bossPalettes.boss_50;
    const bMat = createRealisticGhostShaderMaterial(bp.tint, bp.rim, 1.0);
    const bBody = new THREE.Mesh(bp.geo, bMat);
    group.add(bBody);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfff799 });
    [-0.3, 0.3].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), eyeMat);
      eye.position.set(ex, 2.02, 0.78);
      group.add(eye);
    });
    const grin = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.075, 10, 28, Math.PI * 0.88), eyeMat);
    grin.rotation.z = Math.PI + Math.PI * 0.06;
    grin.position.set(0, 1.7, 0.8);
    group.add(grin);

    // Boss Crown & Orbiting Energy Rings!
    const crownMat = new THREE.MeshStandardMaterial({ color: bp.crown, metalness: 0.7, roughness: 0.2, emissive: bp.rim, emissiveIntensity: 0.45 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.56, 0.42, 16), crownMat);
    crown.position.y = 2.75;
    group.add(crown);

    if (type === "boss_50" || type === "boss_45" || type === "boss_40") {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.08, 10, 36),
        new THREE.MeshBasicMaterial({ color: bp.rim })
      );
      ring.rotation.x = Math.PI * 0.42;
      ring.position.y = 1.6;
      group.add(ring);
    }

    const skirtNubs = [];
    const orbMat = new THREE.MeshBasicMaterial({ color: bp.rim });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), orbMat);
      orb.position.set(Math.cos(a) * 1.3, 0.6 + (i % 4) * 0.5, Math.sin(a) * 1.3);
      group.add(orb);
      skirtNubs.push({ mesh: orb, phase: i * 0.85, baseY: orb.position.y });
    }

    const bLight = new THREE.PointLight(bp.rim, 3.6, 22);
    bLight.position.y = 2.2;
    group.add(bLight);

    group.scale.setScalar(scale);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: bMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: true,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 1.7,
      isRainbow: type === "boss_40" || type === "boss_50",
    };
  }

  // ============================================================
  // CHAPTER 2 NEW REALISTIC 3D GHOSTS (Levels 6-9) & LEVEL 10 BOSS!
  // ============================================================
  if (type === "fire" || type === "ice" || type === "lightning" || type === "galaxy") {
    const configs = {
      fire: {
        tint: 0xff4500,
        rim: 0xffe033,
        eye: 0xfff599,
        halo: 0xff8800,
        orb: 0xffaa22,
        light: 0xff6611,
        geo: realisticSpikyGhostGeo,
      },
      ice: {
        tint: 0x6be0ff,
        rim: 0xffffff,
        eye: 0xe6ffff,
        halo: 0x55d8ff,
        orb: 0xb8f4ff,
        light: 0x77e8ff,
        geo: realisticSpikyGhostGeo,
      },
      lightning: {
        tint: 0x6d4aff,
        rim: 0xffee33,
        eye: 0xffff88,
        halo: 0xffdd00,
        orb: 0xfff044,
        light: 0xffe033,
        geo: realisticGhostGeo,
      },
      galaxy: {
        tint: 0x4b18b8,
        rim: 0xff5ce6,
        eye: 0xffe6ff,
        halo: 0xff44cc,
        orb: 0x99eeff,
        light: 0xc84dff,
        geo: realisticGhostGeo,
      },
    };
    const c = configs[type];
    const mistMat = createRealisticGhostShaderMaterial(c.tint, c.rim, 1.0);
    const bodyMesh = new THREE.Mesh(c.geo, mistMat);
    group.add(bodyMesh);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 18, 18),
      new THREE.MeshBasicMaterial({ color: c.rim, transparent: true, opacity: 0.28, depthWrite: false })
    );
    core.scale.set(0.95, 1.25, 0.9);
    core.position.y = 1.65;
    group.add(core);

    // Glowing realistic eyes & smile
    const eyeMat = new THREE.MeshBasicMaterial({ color: c.eye });
    const haloMat = new THREE.MeshBasicMaterial({ color: c.halo, transparent: true, opacity: 0.52, depthWrite: false });
    [-0.25, 0.25].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), eyeMat);
      eye.scale.set(0.88, 1.32, 0.48);
      eye.position.set(ex, 1.98, 0.68);
      group.add(eye);

      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), haloMat);
      halo.scale.set(0.95, 1.38, 0.5);
      halo.position.set(ex, 1.98, 0.65);
      group.add(halo);
    });

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 10, 26, Math.PI * 0.85), eyeMat);
    smile.rotation.z = Math.PI + Math.PI * 0.075;
    smile.position.set(0, 1.72, 0.7);
    group.add(smile);

    // Unique 3D elemental extras for each new ghost!
    const skirtNubs = [];
    if (type === "ice") {
      // Translucent 3D ice crystal crown spikes!
      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0xcff8ff,
        emissive: 0x44ccff,
        emissiveIntensity: 0.6,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.85,
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 5), crystalMat);
        spike.position.set(Math.cos(a) * 0.55, 2.55, Math.sin(a) * 0.55);
        spike.rotation.z = -Math.cos(a) * 0.35;
        spike.rotation.x = Math.sin(a) * 0.35;
        group.add(spike);
      }
    } else if (type === "lightning") {
      // Glowing 3D golden lightning bolt horns!
      const boltMat = new THREE.MeshBasicMaterial({ color: 0xffee33 });
      [-0.55, 0.55].forEach((bx) => {
        const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 4), boltMat);
        bolt.position.set(bx, 2.55, 0);
        bolt.rotation.z = bx < 0 ? 0.55 : -0.55;
        group.add(bolt);
      });
    } else if (type === "galaxy") {
      // Glowing Saturn-like cosmic ring around the Galaxy Ghost!
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.06, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xff77ee, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = Math.PI * 0.42;
      ring.rotation.y = 0.25;
      ring.position.y = 1.5;
      group.add(ring);
    }

    // Orbiting elemental motes (embers / ice shards / electric sparks / cosmic stars)
    const orbGeo = type === "ice" ? new THREE.OctahedronGeometry(0.11, 0) : new THREE.SphereGeometry(0.085, 8, 8);
    const orbMat = new THREE.MeshBasicMaterial({ color: c.orb });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const mote = new THREE.Mesh(orbGeo, orbMat);
      mote.position.set(Math.cos(a) * (0.95 + (i % 3) * 0.22), 0.65 + (i % 4) * 0.45, Math.sin(a) * (0.95 + (i % 3) * 0.22));
      group.add(mote);
      skirtNubs.push({ mesh: mote, phase: i * 0.9, baseY: mote.position.y });
    }

    const pt = new THREE.PointLight(c.light, 2.4, 13);
    pt.position.y = 1.8;
    group.add(pt);

    group.scale.setScalar(scale * 1.15);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: mistMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale * 1.15,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: false,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.5,
    };
  }

  // LEVEL 10 BOSS: HUGE REALISTIC 3D MEGA KING PHANTOM BOSS!
  if (type === "kingboss") {
    const kingMistMat = createRealisticGhostShaderMaterial(0xff184c, 0xffd700, 1.0);
    const kingBody = new THREE.Mesh(realisticSpikyGhostGeo, kingMistMat);
    group.add(kingBody);

    const kingCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: 0.35, depthWrite: false })
    );
    kingCore.scale.set(1.0, 1.3, 0.95);
    kingCore.position.y = 1.6;
    group.add(kingCore);

    // Blazing royal golden eyes + fierce-funny eyebrows + giant glowing grin!
    const goldEyeMat = new THREE.MeshBasicMaterial({ color: 0xfff599 });
    const goldHaloMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.55, depthWrite: false });
    [-0.28, 0.28].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), goldEyeMat);
      eye.scale.set(0.92, 1.3, 0.5);
      eye.position.set(ex, 2.02, 0.72);
      group.add(eye);

      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 14), goldHaloMat);
      halo.scale.set(1.0, 1.36, 0.55);
      halo.position.set(ex, 2.02, 0.69);
      group.add(halo);
    });

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.075, 12, 30, Math.PI * 0.88), goldEyeMat);
    smile.rotation.z = Math.PI + Math.PI * 0.06;
    smile.position.set(0, 1.7, 0.75);
    group.add(smile);

    // HUGE Gleaming 3D Golden King's Crown with Glowing Rubies!
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.75,
      roughness: 0.2,
      emissive: 0xaa6600,
      emissiveIntensity: 0.4,
    });
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.58, 0.42, 16), crownMat);
    crownBand.position.y = 2.68;
    group.add(crownBand);

    const rubyMat = new THREE.MeshBasicMaterial({ color: 0xff2266 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.46, 5), crownMat);
      point.position.set(Math.cos(a) * 0.58, 3.06, Math.sin(a) * 0.58);
      group.add(point);

      const ruby = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), rubyMat);
      ruby.position.set(Math.cos(a) * 0.66, 2.68, Math.sin(a) * 0.66);
      group.add(ruby);
    }

    // Orbiting golden-fire orbs
    const skirtNubs = [];
    const fireOrbMat = new THREE.MeshBasicMaterial({ color: 0xffdd33 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), fireOrbMat);
      orb.position.set(Math.cos(a) * 1.25, 0.6 + (i % 4) * 0.5, Math.sin(a) * 1.25);
      group.add(orb);
      skirtNubs.push({ mesh: orb, phase: i * 0.85, baseY: orb.position.y });
    }

    const kingLight = new THREE.PointLight(0xff4422, 3.5, 20);
    kingLight.position.y = 2.2;
    group.add(kingLight);

    group.scale.setScalar(scale);
    group.position.set(x, 0.7, z);
    scene.add(group);

    return {
      type,
      mesh: group,
      bodyMat: kingMistMat,
      ghostSprite: null,
      skirtNubs,
      baseScale: scale,
      hp: maxHp,
      maxHp,
      speed,
      isBoss: true,
      isInvisible: false,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      beingSucked: false,
      slimeCooldown: 2.0,
    };
  }

  // BOSS GHOST (Level 5): HUGE realistic 3D glowing green ectoplasm Crazy Manager Ghost!
  const bossMistMat = createRealisticGhostShaderMaterial(0x32ff1a, 0xd8ff38, 1.0);
  const bossBody = new THREE.Mesh(realisticGreenGhostGeo, bossMistMat);
  group.add(bossBody);

  // Intense glowing lime-green inner spirit core
  const bossCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.74, 20, 20),
    new THREE.MeshBasicMaterial({
      color: 0xaaff44,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  bossCore.scale.set(1.08, 1.2, 0.96);
  bossCore.position.y = 1.48;
  group.add(bossCore);

  // Crazy glowing yellow eyes with wild red pupils + halo!
  const bossEyeMat = new THREE.MeshBasicMaterial({ color: 0xfff75e });
  const bossHaloMat = new THREE.MeshBasicMaterial({
    color: 0xccff22,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  [-0.3, 0.3].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), bossEyeMat);
    eye.scale.set(0.95, 1.25, 0.52);
    eye.position.set(ex, 1.96, 0.78);
    group.add(eye);

    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 14), bossHaloMat);
    halo.scale.set(1.0, 1.32, 0.55);
    halo.position.set(ex, 1.96, 0.75);
    group.add(halo);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff1133 })
    );
    pupil.position.set(ex + (ex > 0 ? 0.035 : -0.035), 1.97, 0.88);
    group.add(pupil);
  });

  // Wild goofy boss eyebrows
  const browMat = new THREE.MeshStandardMaterial({ color: 0x103010, roughness: 0.5 });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.14), browMat);
  browL.position.set(-0.3, 2.22, 0.84);
  browL.rotation.z = -0.35;
  group.add(browL);

  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.14), browMat);
  browR.position.set(0.3, 2.22, 0.84);
  browR.rotation.z = 0.35;
  group.add(browR);

  // Giant glowing manic boss grin!
  const bossGrin = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.08, 12, 30, Math.PI * 0.9),
    bossEyeMat
  );
  bossGrin.rotation.z = Math.PI + Math.PI * 0.05;
  bossGrin.position.set(0, 1.62, 0.84);
  group.add(bossGrin);

  const bossGrinHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.13, 12, 30, Math.PI * 0.9),
    bossHaloMat
  );
  bossGrinHalo.rotation.z = Math.PI + Math.PI * 0.05;
  bossGrinHalo.position.set(0, 1.62, 0.81);
  group.add(bossGrinHalo);

  // Manager Red Necktie!
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xff2244, roughness: 0.35 });
  const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.18), tieMat);
  tieKnot.position.set(0, 1.18, 0.95);
  group.add(tieKnot);

  const tieBlade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.78, 4), tieMat);
  tieBlade.rotation.x = Math.PI;
  tieBlade.position.set(0, 0.74, 0.98);
  group.add(tieBlade);

  // Shiny Gold Manager Name Badge!
  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.22, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xffdf33, metalness: 0.6, roughness: 0.25, emissive: 0xaa8800, emissiveIntensity: 0.4 })
  );
  tag.position.set(0.52, 1.2, 0.95);
  group.add(tag);

  // Tall Puffy White Chef / Manager Hat!
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.42, 18), hatMat);
  hatBand.position.y = 2.48;
  group.add(hatBand);

  const hatPuff = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 16), hatMat);
  hatPuff.position.y = 2.95;
  group.add(hatPuff);

  // Orbiting glowing green boss slime bubbles!
  const skirtNubs = [];
  const bossBubbleMat = new THREE.MeshStandardMaterial({
    color: 0x8cff2e,
    emissive: 0x39ff14,
    emissiveIntensity: 0.8,
    roughness: 0.12,
    transparent: true,
    opacity: 0.88,
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const bubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.09 + (i % 3) * 0.05, 10, 10),
      bossBubbleMat
    );
    bubble.position.set(
      Math.cos(a) * (1.05 + (i % 3) * 0.25),
      0.5 + (i % 4) * 0.45,
      Math.sin(a) * (1.05 + (i % 3) * 0.25)
    );
    group.add(bubble);
    skirtNubs.push({ mesh: bubble, phase: i * 0.8, baseY: bubble.position.y });
  }

  const bossLight = new THREE.PointLight(0x5cff1a, 3.2, 18);
  bossLight.position.y = 2.0;
  group.add(bossLight);

  group.scale.setScalar(scale);
  group.position.set(x, 0.7, z);
  scene.add(group);

  return {
    type,
    mesh: group,
    bodyMat: bossMistMat,
    ghostSprite: null,
    skirtNubs,
    baseScale: scale,
    hp: maxHp,
    maxHp,
    speed,
    isBoss,
    isInvisible,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 1 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2,
    beingSucked: false,
    slimeCooldown: 2.5,
  };
}

// ============================================================
// LEVEL DEFINITIONS (1 to 5!)
// ============================================================
const LEVELS = {
  1: {
    name: "Level 1: Hotel Halls",
    goal: 3,
    types: ["white"],
    kitchenTag: "🔒 0 / 3 Points",
    emoji: "👻",
    title: "LEVEL 1: HOTEL HALLWAYS!",
    desc: "Explore the 3D Halls and suck up 3 Realistic White Ghosts to earn your first Kitchen Unlock Point!",
  },
  2: {
    name: "Level 2: Long Ghosts",
    goal: 4,
    types: ["long", "white"],
    kitchenTag: "🔒 1 / 3 Points",
    emoji: "📏👻",
    title: "LEVEL 2: LONG GHOSTS IN THE HALLS!",
    desc: "1 Kitchen Point earned!! Now find and suck up 4 Long Stretchy Ghosts in the Halls (and unlock ➕ Spawn Ghost)!",
  },
  3: {
    name: "Level 3: Invisible Ghosts",
    goal: 5,
    types: ["invisible", "long"],
    kitchenTag: "🔒 2 / 3 Points",
    emoji: "✨👻",
    title: "LEVEL 3: INVISIBLE GHOSTS!",
    desc: "2 Kitchen Points earned — ONE MORE TO UNLOCK THE KITCHEN!! Find 5 sneaky Invisible Ghosts in the Halls!",
  },
  4: {
    name: "Level 4: Kitchen Unlocked!",
    goal: 6,
    types: ["green", "invisible"],
    kitchenTag: "🔓 OPEN!",
    emoji: "🍳💚👻",
    title: "LEVEL 4: HUGE KITCHEN UNLOCKED!!",
    desc: "BOOM!! 3 / 3 Kitchen Points — the HUGE KITCHEN DOOR IS OPEN!! Hunt Green Ghosts in the Halls AND inside the Kitchen!",
  },
  5: {
    name: "Level 5: KITCHEN BOSS!",
    goal: 1,
    types: ["boss"],
    kitchenTag: "⚔️ BOSS 1!",
    bossTitle: "🤢 CRAZY GREEN MANAGER GHOST 👔",
    emoji: "🤢👔🍳",
    title: "LEVEL 5: CRAZY GREEN MANAGER BOSS!",
    desc: "IT'S BOSS TIME!! Just YOU vs. the CRAZY GREEN MANAGER GHOST inside the Huge Kitchen! Beat him to unlock 4 BRAND-NEW GHOSTS!",
  },
  6: {
    name: "Level 6: Fire Ghosts!",
    goal: 4,
    types: ["fire"],
    kitchenTag: "🔥 NEW GHOSTS!",
    emoji: "🔥👻",
    title: "LEVEL 6: BLAZING FIRE GHOSTS!",
    desc: "WHOA!! You beat the Kitchen Manager Boss!! Now BRAND-NEW Realistic 3D FIRE GHOSTS are zooming through the Halls & Kitchen!",
  },
  7: {
    name: "Level 7: Ice Frost Ghosts!",
    goal: 5,
    types: ["ice", "fire"],
    kitchenTag: "❄️ FROST ZONE!",
    emoji: "❄️👻",
    title: "LEVEL 7: ICE FROST GHOSTS!",
    desc: "BRRR!! Brand-new Realistic 3D ICE FROST GHOSTS with spiky glowing crystal crowns just appeared! Suck up 5 ghosts!",
  },
  8: {
    name: "Level 8: Lightning Ghosts!",
    goal: 5,
    types: ["lightning", "ice"],
    kitchenTag: "⚡ STORM TIME!",
    emoji: "⚡👻",
    title: "LEVEL 8: LIGHTNING STORM GHOSTS!",
    desc: "ZAP!! Super fast Realistic 3D LIGHTNING GHOSTS with glowing golden horns are zipping around! Catch 5 ghosts!",
  },
  9: {
    name: "Level 9: Galaxy Ghosts!",
    goal: 6,
    types: ["galaxy", "lightning"],
    kitchenTag: "🌌 COSMIC!",
    emoji: "🌌👻",
    title: "LEVEL 9: GALAXY COSMIC GHOSTS!",
    desc: "OUT OF THIS WORLD!! Realistic 3D GALAXY GHOSTS with glowing space rings are floating everywhere! Catch 6 to face the MEGA KING BOSS!",
  },
  10: {
    name: "Level 10: KING BOSS!",
    goal: 1,
    types: ["kingboss"],
    kitchenTag: "👑 FINAL BOSS!",
    bossTitle: "👑🔥 MEGA KING PHANTOM BOSS 🔥👑",
    emoji: "👑🔥👻",
    title: "LEVEL 10: MEGA KING PHANTOM BOSS!",
    desc: "THE ULTIMATE 1v1 BOSS BATTLE!! Face the GIANT glowing MEGA KING PHANTOM wearing his Golden Crown inside the Huge Kitchen!",
  },
};

const MAX_LEVEL = 50;

// Dynamically generate Levels 11 through 50 with weird realistic 3D ghosts & Bosses every 5 levels!
const WEIRD_ROSTER = [
  { type: "eel", label: "Electric Pop-Out Eel", emoji: "⚡🐍", desc: "WATCH OUT!! Blue Electric Little Stingy Eels dive under the floor and POP OUT with electric sparks!" },
  { type: "jelly", label: "Neon Jellyfish Ghost", emoji: "🪼", desc: "Glowing 3D Neon Jellyfish Ghosts with dangling tentacles are floating through the Halls & Kitchen!" },
  { type: "eyeball", label: "Giant Eyeball Ghost", emoji: "👁️", desc: "SO WEIRD!! Giant Realistic 3D Floating Eyeball Ghosts are zooming around!" },
  { type: "tornado", label: "Mini-Tornado Ghost", emoji: "🌪️", desc: "WHOOSH!! Spinning 3D Tornado Ghosts are whirling through the building!" },
  { type: "mushroom", label: "Glowing Mushroom Ghost", emoji: "🍄", desc: "Spooky glowing 3D Mushroom Ghosts with floating neon spores just popped up!" },
  { type: "spider", label: "Crystal Spider Ghost", emoji: "🕷️", desc: "8-legged 3D Crystal Spider Ghosts with 6 glowing eyes are scurrying in the air!" },
  { type: "robot", label: "Holo-Bot Ghost", emoji: "🤖", desc: "BEEP BOOP! Glitchy 3D Hologram Robot Ghosts with glowing visors are here!" },
  { type: "lava", label: "Molten Lava Ghost", emoji: "🌋", desc: "HOT STUFF! Blazing 3D Molten Lava Ghosts are floating around!" },
  { type: "rainbow", label: "Rainbow Prism Ghost", emoji: "🌈", desc: "SO COOL!! Color-shifting 3D Rainbow Prism Ghosts are glowing everywhere!" },
];

const EXTRA_BOSSES = {
  15: { type: "boss_15", name: "Level 15: EEL EMPEROR BOSS!", bossTitle: "⚡🐍 GIANT ELECTRIC EEL EMPEROR 🐍⚡", emoji: "⚡🐍👑" },
  20: { type: "boss_20", name: "Level 20: KRAKEN JELLY BOSS!", bossTitle: "🪼👑 PHANTOM KRAKEN JELLY BOSS 👑🪼", emoji: "🪼👑" },
  25: { type: "boss_25", name: "Level 25: PHANTOM DINO BOSS!", bossTitle: "🦖👑 PHANTOM T-REX BOSS 👑🦖", emoji: "🦖👑" },
  30: { type: "boss_30", name: "Level 30: CYBER BOT BOSS!", bossTitle: "🤖⚡ CYBER LASER PHANTOM BOSS ⚡🤖", emoji: "🤖👑" },
  35: { type: "boss_35", name: "Level 35: VOLCANO TITAN BOSS!", bossTitle: "🌋🔥 LAVA VOLCANO TITAN BOSS 🔥🌋", emoji: "🌋👑" },
  40: { type: "boss_40", name: "Level 40: RAINBOW LORD BOSS!", bossTitle: "🌈👑 RAINBOW PRISM LORD BOSS 👑🌈", emoji: "🌈👑" },
  45: { type: "boss_45", name: "Level 45: BLACK HOLE BOSS!", bossTitle: "🕳️🌌 BLACK HOLE VOID BOSS 🌌🕳️", emoji: "🕳️👑" },
  50: { type: "boss_50", name: "Level 50: FINAL OMEGA BOSS!", bossTitle: "🌟👑 LEVEL 50 OMEGA GHOST EMPEROR 👑🌟", emoji: "🌟👑" },
};

let weirdIdx = 0;
for (let lvl = 11; lvl <= MAX_LEVEL; lvl++) {
  if (lvl % 5 === 0) {
    const b = EXTRA_BOSSES[lvl];
    LEVELS[lvl] = {
      name: b.name,
      goal: 1,
      types: [b.type],
      kitchenTag: `👑 BOSS Lv${lvl}!`,
      bossTitle: b.bossTitle,
      emoji: b.emoji,
      title: b.name,
      desc: `1v1 EPIC BOSS BATTLE in the Huge Kitchen!! Suck up ${b.bossTitle} to keep climbing toward Level 50!`,
    };
  } else {
    const main = WEIRD_ROSTER[weirdIdx % WEIRD_ROSTER.length];
    const buddy = WEIRD_ROSTER[(weirdIdx + 1) % WEIRD_ROSTER.length];
    weirdIdx += 1;
    LEVELS[lvl] = {
      name: `Level ${lvl}: ${main.label}`,
      goal: Math.min(8, 4 + Math.floor(lvl / 12)),
      types: [main.type, buddy.type],
      kitchenTag: `${main.emoji} Lv ${lvl}/50`,
      emoji: main.emoji,
      title: `LEVEL ${lvl}: ${main.label.toUpperCase()}!`,
      desc: main.desc,
    };
  }
}

let currentLevel = 1;
let levelCaught = 0;
let totalCaught = 0;
let isPlaying = false;
let ghosts = [];
let slimeBalls = [];
let sparkles = [];
let bossEntity = null;
let playerKnockback = new THREE.Vector3();

function clearEntities() {
  ghosts.forEach((g) => scene.remove(g.mesh));
  ghosts = [];
  slimeBalls.forEach((s) => scene.remove(s.mesh));
  slimeBalls = [];
  bossEntity = null;
}

// ============================================================
// GHOST COLLECTION (Defeated non-boss ghosts you can spawn!)
// ============================================================
const GHOST_LABELS = {
  white: "👻 White Ghost",
  long: "📏 Long Ghost",
  invisible: "✨ Invisible Ghost",
  green: "💚 Green Ghost",
  fire: "🔥 Fire Ghost",
  ice: "❄️ Ice Ghost",
  lightning: "⚡ Lightning Ghost",
  galaxy: "🌌 Galaxy Ghost",
  eel: "⚡🐍 Electric Eel",
  jelly: "🪼 Jellyfish Ghost",
  eyeball: "👁️ Giant Eyeball",
  tornado: "🌪️ Tornado Ghost",
  mushroom: "🍄 Mushroom Ghost",
  spider: "🕷️ Spider Ghost",
  robot: "🤖 Holo-Bot Ghost",
  lava: "🌋 Lava Ghost",
  rainbow: "🌈 Rainbow Ghost",
};
const collectedGhosts = new Set();

function refreshCollectionUI() {
  spawnBtn.textContent = `👻 My Ghosts (${collectedGhosts.size})`;
  if (collectedGhosts.size > 0 && currentLevel % 5 !== 0) {
    spawnBtn.classList.remove("hidden");
  } else {
    spawnBtn.classList.add("hidden");
  }
  collectionGrid.innerHTML = "";
  collectedGhosts.forEach((type) => {
    const btn = document.createElement("button");
    btn.className = "level-pick-btn";
    btn.textContent = `➕ ${GHOST_LABELS[type] || type}`;
    btn.addEventListener("click", () => {
      initAudio();
      ghostCollection.classList.add("hidden");
      isPlaying = true;
      playSpawnSound();
      spawnGhostOfType(type, true);
      showToast(`Spawned ${GHOST_LABELS[type] || type}! Suck it up! 🌀`);
    });
    collectionGrid.appendChild(btn);
  });
}

function getBossRoomForLevel(lvl) {
  if (lvl === 15 || lvl === 30 || lvl === 45) return "lab";
  if (lvl === 20 || lvl === 25 || lvl === 40) return "arcade";
  if (lvl === 35 || lvl === 50) return "ballroom";
  return "kitchen";
}

function getUnlockedRoomCount(lvl) {
  if (lvl >= 35) return 5;
  if (lvl >= 21) return 4;
  if (lvl >= 11) return 3;
  if (lvl >= 4) return 2;
  return 1;
}

function getRandomSpawnPos(minDistFromPlayer = 7, lvl = currentLevel) {
  const rooms = ["halls"];
  if (lvl >= 4) rooms.push("kitchen");
  if (lvl >= 11) rooms.push("lab");
  if (lvl >= 21) rooms.push("arcade");
  if (lvl >= 35) rooms.push("ballroom");

  for (let tries = 0; tries < 25; tries++) {
    const pick = rooms[Math.floor(Math.random() * rooms.length)];
    let x = 0, z = 12;
    if (pick === "halls") {
      x = HALL_MIN_X + 3 + Math.random() * (HALL_MAX_X - HALL_MIN_X - 6);
      z = HALL_MIN_Z + 3 + Math.random() * (HALL_MAX_Z - HALL_MIN_Z - 6);
    } else if (pick === "kitchen") {
      x = KITCHEN_MIN_X + 3 + Math.random() * (KITCHEN_MAX_X - KITCHEN_MIN_X - 6);
      z = KITCHEN_MIN_Z + 4 + Math.random() * (KITCHEN_MAX_Z - KITCHEN_MIN_Z - 7);
    } else if (pick === "lab") {
      x = LAB_MIN_X + 3 + Math.random() * (LAB_MAX_X - LAB_MIN_X - 6);
      z = HALL_MIN_Z + 3 + Math.random() * (HALL_MAX_Z - HALL_MIN_Z - 6);
    } else if (pick === "arcade") {
      x = ARCADE_MIN_X + 3 + Math.random() * (ARCADE_MAX_X - ARCADE_MIN_X - 6);
      z = HALL_MIN_Z + 3 + Math.random() * (HALL_MAX_Z - HALL_MIN_Z - 6);
    } else if (pick === "ballroom") {
      x = HALL_MIN_X + 3 + Math.random() * (HALL_MAX_X - HALL_MIN_X - 6);
      z = BALLROOM_MIN_Z + 3 + Math.random() * (BALLROOM_MAX_Z - BALLROOM_MIN_Z - 6);
    }
    if (Math.hypot(x - player.position.x, z - player.position.z) >= minDistFromPlayer) {
      return { x, z };
    }
  }
  return { x: 0, z: 8 };
}

function spawnGhostOfType(type, nearFront = false) {
  let x, z;
  if (nearFront) {
    const fwdX = Math.sin(player.rotation.y);
    const fwdZ = Math.cos(player.rotation.y);
    x = player.position.x + fwdX * 7;
    z = player.position.z + fwdZ * 7;
  } else {
    const p = getRandomSpawnPos(8, currentLevel);
    x = p.x;
    z = p.z;
  }
  const g = createGhostEntity(type, x, z);
  ghosts.push(g);
  burstSparkles(new THREE.Vector3(x, 1.5, z), type === "green" || type === "boss" ? 0x55ff44 : 0x7df9ff, 12);
  return g;
}

function startLevel(lvl) {
  currentLevel = lvl;
  levelCaught = 0;
  clearEntities();

  const cfg = LEVELS[lvl];
  const isBossLevel = lvl % 5 === 0;
  const unlockedRooms = getUnlockedRoomCount(lvl);

  levelLabelEl.textContent = cfg.name;
  catchCountEl.textContent = isBossLevel ? "BOSS!" : `0 / ${cfg.goal}`;
  kitchenStatusEl.textContent = `${unlockedRooms} / 5`;

  refreshCollectionUI();

  // Room Lock Barriers: unlock more rooms the farther you go!
  kitchenBarrier.visible = lvl < 4 || isBossLevel;
  labBarrier.visible = lvl < 11 || isBossLevel;
  arcadeBarrier.visible = lvl < 21 || isBossLevel;
  ballroomBarrier.visible = lvl < 35 || isBossLevel;

  if (isBossLevel) {
    // BOSS LEVELS: 1v1 inside the Boss's special room (Kitchen, Lab, Arcade, or Royal Ballroom)!
    const room = getBossRoomForLevel(lvl);
    if (room === "kitchen") {
      player.position.set(0, 0, -7);
      bossEntity = createGhostEntity(cfg.types[0], 0, -27);
    } else if (room === "lab") {
      player.position.set(-29, 0, 12);
      bossEntity = createGhostEntity(cfg.types[0], -46, 12);
    } else if (room === "arcade") {
      player.position.set(29, 0, 12);
      bossEntity = createGhostEntity(cfg.types[0], 46, 12);
    } else {
      player.position.set(0, 0, 31);
      bossEntity = createGhostEntity(cfg.types[0], 0, 49);
    }
    player.rotation.y = Math.PI;
    bossBarWrap.classList.remove("hidden");
    bossTitleEl.textContent = cfg.bossTitle;
    bossBarFill.style.width = "100%";
    ghosts.push(bossEntity);
    showToast(`⚔️ ${room.toUpperCase()} BOSS BATTLE! ${cfg.bossTitle}`);
  } else {
    bossBarWrap.classList.add("hidden");
    player.position.set(0, 0, 18);
    player.rotation.y = Math.PI;

    const initialCount = Math.min(cfg.goal, 4);
    for (let i = 0; i < initialCount; i++) {
      const t = cfg.types[i % cfg.types.length];
      if (i === 0) {
        ghosts.push(createGhostEntity(cfg.types[0], 0, 9));
      } else if (i === 1 && lvl >= 11) {
        ghosts.push(createGhostEntity(cfg.types[0], -36, 12));
      } else if (i === 2 && lvl >= 21) {
        ghosts.push(createGhostEntity(t, 36, 12));
      } else if (i === 3 && lvl >= 35) {
        ghosts.push(createGhostEntity(t, 0, 40));
      } else if (i === 2 && lvl >= 4) {
        ghosts.push(createGhostEntity(t, 0, -14));
      } else {
        spawnGhostOfType(t);
      }
    }
    if (lvl === 4) showToast("🍳 HUGE KITCHEN UNLOCKED! (Room 2/5)");
    else if (lvl === 11) showToast("🧪 SPOOKY SCIENCE LAB UNLOCKED! (Room 3/5)");
    else if (lvl === 21) showToast("🎮 HAUNTED ARCADE UNLOCKED! (Room 4/5)");
    else if (lvl === 35) showToast("👑 ROYAL BALLROOM UNLOCKED! (Room 5/5)");
    else showToast(`${cfg.name} — Explore Unlocked Rooms!`);
  }
}

function advanceLevel() {
  if (currentLevel < MAX_LEVEL) {
    const nextLvl = currentLevel + 1;
    const cfg = LEVELS[nextLvl];
    isPlaying = false;
    setVacuumHum(false);
    playLevelUpSound();
    levelupEmojiEl.textContent = cfg.emoji;
    levelupTitleEl.textContent = cfg.title;
    levelupDescEl.textContent = cfg.desc;
    levelupScreen.classList.remove("hidden");
  } else {
    isPlaying = false;
    setVacuumHum(false);
    playWinSound();
    finalTotalEl.textContent = String(totalCaught);
    winScreen.classList.remove("hidden");
  }
}

function burstSparkles(pos, colorHex = 0x7df9ff, count = 16) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  const geo = new THREE.SphereGeometry(0.18, 6, 6);
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    const a = Math.random() * Math.PI * 2;
    const sp = 2.5 + Math.random() * 5.5;
    sparkles.push({
      mesh,
      vel: new THREE.Vector3(Math.cos(a) * sp, 2.5 + Math.random() * 4.5, Math.sin(a) * sp),
      life: 0.65 + Math.random() * 0.35,
    });
    scene.add(mesh);
  }
}

function throwBossSlime(fromPos, isKing = false) {
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 12, 12),
    new THREE.MeshStandardMaterial({
      color: isKing ? 0xffaa00 : 0x7dff00,
      emissive: isKing ? 0xff2244 : 0x39ff14,
      emissiveIntensity: 0.75,
    })
  );
  ball.position.copy(fromPos).add(new THREE.Vector3(0, 2.2, 0));
  const dir = new THREE.Vector3().subVectors(player.position, fromPos);
  dir.y = 0;
  dir.normalize();
  scene.add(ball);
  slimeBalls.push({ mesh: ball, vel: dir.multiplyScalar(isKing ? 15.5 : 13), life: 3.5, isKing });
}

// ============================================================
// CONTROLS
// ============================================================
const keys = {};
let isVacuuming = false;
let mouseVac = false;
let btnVac = false;
let cameraAngle = 0;

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Space") e.preventDefault();
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

window.addEventListener("pointerdown", (e) => {
  if (e.target.tagName === "BUTTON") return;
  if (isPlaying) mouseVac = true;
});

window.addEventListener("pointerup", () => {
  mouseVac = false;
});

vacBtn.addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  btnVac = true;
});
vacBtn.addEventListener("pointerup", () => (btnVac = false));
vacBtn.addEventListener("pointerleave", () => (btnVac = false));

spawnBtn.addEventListener("click", () => {
  if (!isPlaying || currentLevel % 5 === 0 || collectedGhosts.size === 0) return;
  initAudio();
  isPlaying = false;
  setVacuumHum(false);
  refreshCollectionUI();
  ghostCollection.classList.remove("hidden");
});

closeCollectionBtn.addEventListener("click", () => {
  ghostCollection.classList.add("hidden");
  isPlaying = true;
});

// Build the 1-50 Level Picker Grid so you can skip to ANY level!
for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
  const cfg = LEVELS[lvl];
  const btn = document.createElement("button");
  btn.className = "level-pick-btn" + (lvl % 5 === 0 ? " boss-pick" : "");
  btn.textContent = `${cfg.emoji} ${cfg.name}`;
  btn.addEventListener("click", () => {
    initAudio();
    levelPicker.classList.add("hidden");
    startScreen.classList.add("hidden");
    levelupScreen.classList.add("hidden");
    winScreen.classList.add("hidden");
    hud.classList.remove("hidden");
    bottomBar.classList.remove("hidden");
    startLevel(lvl);
    isPlaying = true;
    playLevelUpSound();
  });
  levelGrid.appendChild(btn);
}

startLevelsBtn.addEventListener("click", () => {
  initAudio();
  levelPicker.classList.remove("hidden");
});

levelsBtn.addEventListener("click", () => {
  initAudio();
  isPlaying = false;
  setVacuumHum(false);
  levelPicker.classList.remove("hidden");
});

closePickerBtn.addEventListener("click", () => {
  levelPicker.classList.add("hidden");
  if (startScreen.classList.contains("hidden") && levelupScreen.classList.contains("hidden") && winScreen.classList.contains("hidden")) {
    isPlaying = true;
  }
});

skipBtn.addEventListener("click", () => {
  if (!isPlaying) return;
  initAudio();
  const nextLvl = currentLevel < MAX_LEVEL ? currentLevel + 1 : 1;
  playLevelUpSound();
  startLevel(nextLvl);
});

playBtn.addEventListener("click", () => {
  initAudio();
  startScreen.classList.add("hidden");
  hud.classList.remove("hidden");
  bottomBar.classList.remove("hidden");
  totalCaught = 0;
  startLevel(1);
  isPlaying = true;
});

nextLevelBtn.addEventListener("click", () => {
  levelupScreen.classList.add("hidden");
  startLevel(currentLevel + 1);
  isPlaying = true;
});

rematchBtn.addEventListener("click", () => {
  winScreen.classList.add("hidden");
  startLevel(50);
  isPlaying = true;
});

restartBtn.addEventListener("click", () => {
  winScreen.classList.add("hidden");
  totalCaught = 0;
  startLevel(1);
  isPlaying = true;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================
// MAIN GAME LOOP
// ============================================================
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  for (let i = 0; i < realisticGhostUniformsList.length; i++) {
    realisticGhostUniformsList[i].uTime.value = elapsed;
  }

  if (!isPlaying) {
    cameraAngle += dt * 0.2;
  } else {
    if (keys["KeyQ"]) cameraAngle += dt * 2.2;
    if (keys["KeyE"]) cameraAngle -= dt * 2.2;
  }

  isVacuuming = isPlaying && (keys["Space"] || mouseVac || btnVac);
  const { leftLeg, rightLeg, beamMesh, innerBeam, vacLight } = player.userData;
  beamMesh.visible = isVacuuming;
  innerBeam.visible = isVacuuming;
  vacLight.intensity = isVacuuming ? 2.5 : 0;
  setVacuumHum(isVacuuming);

  if (isVacuuming) {
    vacBtn.classList.add("active");
    beamMesh.rotation.z += dt * 10;
    innerBeam.rotation.z -= dt * 14;
  } else {
    vacBtn.classList.remove("active");
  }

  let moving = false;
  if (isPlaying) {
    let f = 0;
    let r = 0;
    if (keys["ArrowUp"] || keys["KeyW"]) f += 1;
    if (keys["ArrowDown"] || keys["KeyS"]) f -= 1;
    if (keys["ArrowLeft"] || keys["KeyA"]) r -= 1;
    if (keys["ArrowRight"] || keys["KeyD"]) r += 1;

    if (f !== 0 || r !== 0) {
      moving = true;
      const forward = new THREE.Vector3(-Math.sin(cameraAngle), 0, -Math.cos(cameraAngle));
      const right = new THREE.Vector3(Math.cos(cameraAngle), 0, -Math.sin(cameraAngle));
      const moveDir = new THREE.Vector3()
        .addScaledVector(forward, f)
        .addScaledVector(right, r)
        .normalize();

      const moveSpeed = isVacuuming ? 8.5 : 12.0;
      player.position.addScaledVector(moveDir, moveSpeed * dt);

      const targetRot = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetRot - player.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.rotation.y += diff * Math.min(1, dt * 14);
    }

    if (playerKnockback.lengthSq() > 0.01) {
      player.position.addScaledVector(playerKnockback, dt);
      playerKnockback.multiplyScalar(Math.max(0, 1 - dt * 6));
    }

    // Keep player cleanly inside whichever 3D rooms are unlocked!
    if (currentLevel % 5 === 0) {
      const room = getBossRoomForLevel(currentLevel);
      if (room === "kitchen") {
        player.position.x = Math.max(KITCHEN_MIN_X, Math.min(KITCHEN_MAX_X, player.position.x));
        player.position.z = Math.max(KITCHEN_MIN_Z, Math.min(KITCHEN_MAX_Z, player.position.z));
      } else if (room === "lab") {
        player.position.x = Math.max(LAB_MIN_X, Math.min(LAB_MAX_X, player.position.x));
        player.position.z = Math.max(HALL_MIN_Z, Math.min(HALL_MAX_Z, player.position.z));
      } else if (room === "arcade") {
        player.position.x = Math.max(ARCADE_MIN_X, Math.min(ARCADE_MAX_X, player.position.x));
        player.position.z = Math.max(HALL_MIN_Z, Math.min(HALL_MAX_Z, player.position.z));
      } else {
        player.position.x = Math.max(HALL_MIN_X, Math.min(HALL_MAX_X, player.position.x));
        player.position.z = Math.max(BALLROOM_MIN_Z, Math.min(BALLROOM_MAX_Z, player.position.z));
      }
    } else {
      const minX = currentLevel >= 11 ? LAB_MIN_X : HALL_MIN_X;
      const maxX = currentLevel >= 21 ? ARCADE_MAX_X : HALL_MAX_X;
      const minZ = currentLevel >= 4 ? KITCHEN_MIN_Z : HALL_MIN_Z;
      const maxZ = currentLevel >= 35 ? BALLROOM_MAX_Z : HALL_MAX_Z;

      player.position.x = Math.max(minX, Math.min(maxX, player.position.x));
      player.position.z = Math.max(minZ, Math.min(maxZ, player.position.z));

      // Keep inside wing Z bounds when in Lab or Arcade
      if (player.position.x < -23.5 || player.position.x > 23.5) {
        player.position.z = Math.max(HALL_MIN_Z, Math.min(HALL_MAX_Z, player.position.z));
      }
      // Keep inside Kitchen/Ballroom X bounds
      if (player.position.z < -0.5 || player.position.z > 25.0) {
        player.position.x = Math.max(HALL_MIN_X, Math.min(HALL_MAX_X, player.position.x));
      }
      // Dividing wall collisions around the 4 open doorways
      if (Math.abs(player.position.x) > 4.2 && player.position.z < 0.2 && player.position.z > -3.8) {
        player.position.z = player.position.z > -1.8 ? 0.2 : -3.8;
      }
      if (Math.abs(player.position.x) > 4.2 && player.position.z > 24.2 && player.position.z < 27.8) {
        player.position.z = player.position.z < 26.0 ? 24.2 : 27.8;
      }
      if (Math.abs(player.position.z - 12) > 4.2 && player.position.x < -22.5 && player.position.x > -26.0) {
        player.position.x = player.position.x > -24.3 ? -22.5 : -26.0;
      }
      if (Math.abs(player.position.z - 12) > 4.2 && player.position.x > 22.5 && player.position.x < 26.0) {
        player.position.x = player.position.x < 24.3 ? 22.5 : 26.0;
      }
    }
  }

  if (moving) {
    leftLeg.rotation.x = Math.sin(elapsed * 14) * 0.55;
    rightLeg.rotation.x = -Math.sin(elapsed * 14) * 0.55;
  } else {
    leftLeg.rotation.x *= 0.85;
    rightLeg.rotation.x *= 0.85;
  }

  const playerFwd = new THREE.Vector3(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));

  for (let i = ghosts.length - 1; i >= 0; i--) {
    const g = ghosts[i];
    g.beingSucked = false;

    if (isVacuuming) {
      const toGhost = new THREE.Vector3().subVectors(g.mesh.position, player.position);
      toGhost.y = 0;
      const dist = toGhost.length();
      if (dist < (g.isBoss ? 13.5 : 11.5) && dist > 0.1) {
        const dirToGhost = toGhost.clone().divideScalar(dist);
        const dot = playerFwd.dot(dirToGhost);
        if (dot > 0.62) {
          g.beingSucked = true;
          g.hp -= dt;

          const pullStrength = g.isBoss ? 4.2 : 9.5;
          g.mesh.position.addScaledVector(dirToGhost, -pullStrength * dt);

          g.mesh.rotation.z = Math.sin(elapsed * 40) * 0.25;
          g.mesh.rotation.y += dt * 12;

          const hpFrac = Math.max(0.18, g.hp / g.maxHp);
          if (g.isBoss) {
            bossBarFill.style.width = `${Math.max(0, (g.hp / g.maxHp) * 100)}%`;
            g.mesh.scale.setScalar(g.baseScale * (0.55 + 0.45 * hpFrac));
          } else if (g.type === "long") {
            const stretch = 1.35 + (1 - hpFrac) * 1.1;
            g.mesh.scale.set(g.baseScale * hpFrac * 0.85, g.baseScale * stretch, g.baseScale * hpFrac * 0.85);
          } else {
            g.mesh.scale.setScalar(g.baseScale * hpFrac);
          }

          if (g.isInvisible) {
            if (g.bodyMat.uniforms && g.bodyMat.uniforms.uOpacity) {
              g.bodyMat.uniforms.uOpacity.value = 0.95;
            } else {
              g.bodyMat.opacity = 0.85;
            }
          }

          if (g.hp <= 0) {
            playSuckUpSound();
            burstSparkles(
              g.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
              g.type === "green" || g.isBoss ? 0x55ff44 : 0x5ef2ff,
              g.isBoss ? 50 : 20
            );
            scene.remove(g.mesh);
            ghosts.splice(i, 1);

            totalCaught += 1;

            if (g.isBoss) {
              bossBarFill.style.width = "0%";
              bossEntity = null;
              showToast(`🏆 YOU BEAT THE BOSS!! (Bosses can't be collected!)`);
              setTimeout(advanceLevel, 900);
            } else {
              // Collect every defeated non-boss ghost (including Giant Eyeball!) into My Ghosts!
              const isNew = !collectedGhosts.has(g.type);
              collectedGhosts.add(g.type);
              refreshCollectionUI();

              levelCaught += 1;
              const goal = LEVELS[currentLevel].goal;
              catchCountEl.textContent = `${Math.min(levelCaught, goal)} / ${goal}`;
              const label = GHOST_LABELS[g.type] || g.type.toUpperCase();
              showToast(isNew ? `✨ NEW GHOST GOT! ${label} added to My Ghosts!` : `SCHLOOOP! Caught ${label}! 🌀`);

              if (levelCaught >= goal) {
                setTimeout(advanceLevel, 650);
              } else if (ghosts.length < 2) {
                const types = LEVELS[currentLevel].types;
                spawnGhostOfType(types[Math.floor(Math.random() * types.length)]);
              }
            }
            continue;
          }
        }
      }
    }

    if (!g.beingSucked) {
      g.mesh.rotation.z *= 0.85;
      if (g.isInvisible) {
        const shimmer = 0.14 + Math.max(0, Math.sin(elapsed * 2.5 + g.phase)) * 0.32;
        if (g.bodyMat.uniforms && g.bodyMat.uniforms.uOpacity) {
          g.bodyMat.uniforms.uOpacity.value = shimmer;
        } else {
          g.bodyMat.opacity = shimmer;
        }
      }

      g.wanderTimer -= dt;
      if (g.wanderTimer <= 0) {
        g.wanderTimer = g.isBoss ? 1.4 : 1.8 + Math.random() * 2;
        g.wanderAngle = Math.random() * Math.PI * 2;
      }

      const distToPlayer = g.mesh.position.distanceTo(player.position);
      let moveX = Math.cos(g.wanderAngle);
      let moveZ = Math.sin(g.wanderAngle);
      if (distToPlayer < 8 && !g.isBoss) {
        moveX = (g.mesh.position.x - player.position.x) / distToPlayer;
        moveZ = (g.mesh.position.z - player.position.z) / distToPlayer;
      }

      g.mesh.position.x += moveX * g.speed * dt;
      g.mesh.position.z += moveZ * g.speed * dt;
      g.mesh.rotation.y = Math.atan2(moveX, moveZ);

      // Keep ghosts cleanly inside the active Boss Room or unlocked rooms!
      if (currentLevel % 5 === 0) {
        const room = getBossRoomForLevel(currentLevel);
        const rMinX = room === "lab" ? LAB_MIN_X + 1.5 : room === "arcade" ? ARCADE_MIN_X + 1.5 : HALL_MIN_X + 1.5;
        const rMaxX = room === "lab" ? LAB_MAX_X - 1.5 : room === "arcade" ? ARCADE_MAX_X - 1.5 : HALL_MAX_X - 1.5;
        const rMinZ = room === "kitchen" ? KITCHEN_MIN_Z + 2 : room === "ballroom" ? BALLROOM_MIN_Z + 2 : HALL_MIN_Z + 1.5;
        const rMaxZ = room === "kitchen" ? KITCHEN_MAX_Z - 1.5 : room === "ballroom" ? BALLROOM_MAX_Z - 2 : HALL_MAX_Z - 1.5;
        if (g.mesh.position.x < rMinX || g.mesh.position.x > rMaxX) {
          g.mesh.position.x = Math.max(rMinX, Math.min(rMaxX, g.mesh.position.x));
          g.wanderAngle = Math.PI - g.wanderAngle;
        }
        if (g.mesh.position.z < rMinZ || g.mesh.position.z > rMaxZ) {
          g.mesh.position.z = Math.max(rMinZ, Math.min(rMaxZ, g.mesh.position.z));
          g.wanderAngle = -g.wanderAngle;
        }
      } else {
        const minX = (currentLevel >= 11 ? LAB_MIN_X : HALL_MIN_X) + 1;
        const maxX = (currentLevel >= 21 ? ARCADE_MAX_X : HALL_MAX_X) - 1;
        const minZ = (currentLevel >= 4 ? KITCHEN_MIN_Z : HALL_MIN_Z) + 1.5;
        const maxZ = (currentLevel >= 35 ? BALLROOM_MAX_Z : HALL_MAX_Z) - 1.5;
        if (g.mesh.position.x < minX || g.mesh.position.x > maxX) {
          g.mesh.position.x = Math.max(minX, Math.min(maxX, g.mesh.position.x));
          g.wanderAngle = Math.PI - g.wanderAngle;
        }
        if (g.mesh.position.z < minZ || g.mesh.position.z > maxZ) {
          g.mesh.position.z = Math.max(minZ, Math.min(maxZ, g.mesh.position.z));
          g.wanderAngle = -g.wanderAngle;
        }
      }

      // Boss throws bouncy slime/energy orbs (1v1 — NO helper ghosts spawned!)
      if (g.isBoss && isPlaying) {
        g.slimeCooldown -= dt;
        if (g.slimeCooldown <= 0) {
          g.slimeCooldown = g.type === "boss" ? 2.2 : 1.65;
          throwBossSlime(g.mesh.position, g.type !== "boss");
        }
      }

      // BLUE ELECTRIC EEL POP-OUT BEHAVIOR! Dives under floor & POPS OUT near you with sparks!
      if (g.isPopEel && isPlaying) {
        g.popTimer -= dt;
        if (g.popState === "up" && g.popTimer <= 0) {
          g.popState = "under";
          g.popTimer = 1.1;
          burstSparkles(g.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x33eeff, 10);
          g.mesh.visible = false;
        } else if (g.popState === "under" && g.popTimer <= 0) {
          g.popState = "up";
          g.popTimer = 3.2 + Math.random() * 1.8;
          // Pop out right near the player with electric sparks!
          const a = Math.random() * Math.PI * 2;
          const popDist = 5.5 + Math.random() * 3.5;
          g.mesh.position.x = Math.max(HALL_MIN_X + 2, Math.min(HALL_MAX_X - 2, player.position.x + Math.cos(a) * popDist));
          g.mesh.position.z = Math.max(KITCHEN_MIN_Z + 3, Math.min(HALL_MAX_Z - 2, player.position.z + Math.sin(a) * popDist));
          g.mesh.visible = true;
          burstSparkles(g.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x33eeff, 16);
          playSpawnSound();
          showToast("⚡🐍 ZAP! Electric Eel popped out!");
        }
      }
    }

    // Special animations for Rainbow & Tornado ghosts!
    if (g.isRainbow && g.bodyMat && g.bodyMat.uniforms && g.bodyMat.uniforms.uTint) {
      g.bodyMat.uniforms.uTint.value.setHSL((elapsed * 0.35 + g.phase) % 1, 0.9, 0.55);
      g.bodyMat.uniforms.uRim.value.setHSL((elapsed * 0.35 + g.phase + 0.35) % 1, 0.95, 0.65);
    }
    if (g.isTornado) {
      g.mesh.rotation.y += dt * 7.5;
    }

    g.mesh.position.y = (g.isBoss ? 1.1 : 0.6) + Math.sin(elapsed * 3.8 + g.phase) * 0.3;
    if (g.type === "long" && !g.beingSucked) {
      const stretchY = 1.0 + Math.sin(elapsed * 4.5 + g.phase) * 0.32;
      const squishXZ = 1.0 / Math.sqrt(stretchY);
      g.mesh.scale.set(g.baseScale * squishXZ, g.baseScale * stretchY, g.baseScale * squishXZ);
    }
    g.skirtNubs.forEach((n) => {
      const base = n.baseY !== undefined ? n.baseY : 0.32;
      n.mesh.position.y = base + Math.sin(elapsed * 6 + n.phase) * 0.1;
    });
  }

  for (let i = slimeBalls.length - 1; i >= 0; i--) {
    const sb = slimeBalls[i];
    sb.life -= dt;
    sb.mesh.position.addScaledVector(sb.vel, dt);
    sb.mesh.rotation.x += dt * 6;

    if (isPlaying && sb.mesh.position.distanceTo(player.position.clone().add(new THREE.Vector3(0, 1.4, 0))) < 1.5) {
      playSplatSound();
      burstSparkles(sb.mesh.position, 0x7dff00, 14);
      const push = sb.vel.clone().normalize().multiplyScalar(14);
      playerKnockback.copy(push);
      showToast("💚 SPLAT! Slimed by the Manager Ghost!");
      scene.remove(sb.mesh);
      slimeBalls.splice(i, 1);
      continue;
    }

    if (sb.life <= 0) {
      scene.remove(sb.mesh);
      slimeBalls.splice(i, 1);
    }
  }

  for (let i = sparkles.length - 1; i >= 0; i--) {
    const sp = sparkles[i];
    sp.life -= dt;
    sp.mesh.position.addScaledVector(sp.vel, dt);
    sp.vel.y -= 10 * dt;
    sp.mesh.scale.setScalar(Math.max(0.01, sp.life));
    if (sp.life <= 0) {
      scene.remove(sp.mesh);
      sparkles.splice(i, 1);
    }
  }

  const camDist = currentLevel % 5 === 0 ? 13.5 : 11.5;
  const camHeight = currentLevel % 5 === 0 ? 8.0 : 6.4;
  const desiredCam = new THREE.Vector3(
    player.position.x + Math.sin(cameraAngle) * camDist,
    player.position.y + camHeight,
    player.position.z + Math.cos(cameraAngle) * camDist
  );
  camera.position.lerp(desiredCam, Math.min(1, dt * 6));
  camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z);

  renderer.render(scene, camera);
}

animate();
