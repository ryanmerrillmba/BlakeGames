import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// --- DOM Elements ---
const container = document.getElementById('canvas-container');
const levelBadge = document.getElementById('level-badge');
const goalText = document.getElementById('goal-text');
const crowdCountEl = document.getElementById('crowd-count');
const songBanner = document.getElementById('song-banner');
const actionBanner = document.getElementById('action-banner');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const startBtn = document.getElementById('start-btn');
const pickStingrayCard = document.getElementById('pick-stingray');
const pickDiverCard = document.getElementById('pick-diver');
const pickFireWolfCard = document.getElementById('pick-firewolf');
const pickAmazonCard = document.getElementById('pick-amazon');
const pickGorillaCard = document.getElementById('pick-gorilla');
const pickShapeshifterCard = document.getElementById('pick-shapeshifter');
const statusStingray = document.getElementById('status-stingray');
const statusDiver = document.getElementById('status-diver');
const statusFireWolf = document.getElementById('status-firewolf');
const statusAmazon = document.getElementById('status-amazon');
const statusGorilla = document.getElementById('status-gorilla');
const statusShapeshifter = document.getElementById('status-shapeshifter');
const btnLvl1 = document.getElementById('btn-lvl1');
const btnLvl2 = document.getElementById('btn-lvl2');
const btnLvl3 = document.getElementById('btn-lvl3');
const btnLvl4 = document.getElementById('btn-lvl4');
const btnLvl5 = document.getElementById('btn-lvl5');
const btnLvl6 = document.getElementById('btn-lvl6');
const charNote = document.getElementById('char-note');
const switchBtn = document.getElementById('switch-btn');
const transformBtn = document.getElementById('transform-btn');

let selectedLevel = 1; // 1..6
let selectedCharacter = 'stingray';
const MORPH_BY_LEVEL = {
  1: ['shapeshifter', 'stingray', 'diver'],
  2: ['shapeshifter', 'firewolf', 'lavaeel'],
  3: ['shapeshifter', 'gorilla', 'jaguar', 'parrot', 'toucan', 'monkey', 'frog', 'anaconda', 'amazon'],
  4: ['shapeshifter', 'walrus', 'icebird', 'penguin', 'seal', 'orca', 'iceeel'],
  5: ['shapeshifter', 'mummy', 'ancientstatue'],
  6: ['shapeshifter', 'electricdino', 'greenelectric', 'blueelectric']
};
let currentMorphIndex = 0;

function setCardStatus(card, badge, available) {
  card.classList.toggle('locked', !available);
  badge.textContent = available ? 'Available' : 'Not Available';
  badge.className = available ? 'char-status status-ok' : 'char-status status-locked';
}

function refreshCharacterAvailability() {
  charNote.textContent = '';
  btnLvl1.classList.toggle('active', selectedLevel === 1);
  btnLvl2.classList.toggle('active', selectedLevel === 2);
  btnLvl3.classList.toggle('active', selectedLevel === 3);
  btnLvl4.classList.toggle('active', selectedLevel === 4);
  btnLvl5.classList.toggle('active', selectedLevel === 5);
  btnLvl6.classList.toggle('active', selectedLevel === 6);

  const avail = {
    stingray: selectedLevel === 1,
    diver: selectedLevel === 1,
    firewolf: selectedLevel === 2,
    amazon: selectedLevel === 3,
    gorilla: selectedLevel === 3,
    shapeshifter: true // Weird Shapeshifter can go to EVERY level!!
  };

  setCardStatus(pickStingrayCard, statusStingray, avail.stingray);
  setCardStatus(pickDiverCard, statusDiver, avail.diver);
  setCardStatus(pickFireWolfCard, statusFireWolf, avail.firewolf);
  setCardStatus(pickAmazonCard, statusAmazon, avail.amazon);
  setCardStatus(pickGorillaCard, statusGorilla, avail.gorilla);
  setCardStatus(pickShapeshifterCard, statusShapeshifter, avail.shapeshifter);

  if (selectedLevel === 1) {
    overlayDesc.innerHTML = 'Choose your character for <b>Level 1 (Underwater Sea)</b>!';
    startBtn.textContent = 'PLAY LEVEL 1';
  } else if (selectedLevel === 2) {
    overlayDesc.innerHTML = 'Choose your character for <b>Level 2 (The Fire Land)</b>!';
    startBtn.textContent = 'PLAY LEVEL 2';
  } else if (selectedLevel === 3) {
    overlayDesc.innerHTML = 'Choose your character for <b>Level 3 (The Amazon Jungle)</b>!';
    startBtn.textContent = 'PLAY LEVEL 3';
  } else if (selectedLevel === 4) {
    overlayDesc.innerHTML = 'Choose your character for <b>Level 4 (Southern Antarctica — Ice Level)</b>!';
    startBtn.textContent = 'PLAY LEVEL 4';
  } else if (selectedLevel === 5) {
    overlayDesc.innerHTML = 'Choose your character for <b>Level 5 (The Ancient Temple)</b>!';
    startBtn.textContent = 'PLAY LEVEL 5';
  } else {
    overlayDesc.innerHTML = 'Choose your character for <b>Level 6 (The Electric World)</b>!';
    startBtn.textContent = 'PLAY LEVEL 6';
  }

  if (!avail[selectedCharacter]) {
    const defaults = { 1: 'stingray', 2: 'firewolf', 3: 'amazon', 4: 'shapeshifter', 5: 'shapeshifter', 6: 'shapeshifter' };
    selectedCharacter = defaults[selectedLevel];
  }

  pickStingrayCard.classList.toggle('selected', selectedCharacter === 'stingray');
  pickDiverCard.classList.toggle('selected', selectedCharacter === 'diver');
  pickFireWolfCard.classList.toggle('selected', selectedCharacter === 'firewolf');
  pickAmazonCard.classList.toggle('selected', selectedCharacter === 'amazon');
  pickGorillaCard.classList.toggle('selected', selectedCharacter === 'gorilla');
  pickShapeshifterCard.classList.toggle('selected', selectedCharacter === 'shapeshifter');
}

btnLvl1.onclick = () => { selectedLevel = 1; refreshCharacterAvailability(); };
btnLvl2.onclick = () => { selectedLevel = 2; refreshCharacterAvailability(); };
btnLvl3.onclick = () => { selectedLevel = 3; refreshCharacterAvailability(); };
btnLvl4.onclick = () => { selectedLevel = 4; refreshCharacterAvailability(); };
btnLvl5.onclick = () => { selectedLevel = 5; refreshCharacterAvailability(); };
btnLvl6.onclick = () => { selectedLevel = 6; refreshCharacterAvailability(); };

pickStingrayCard.onclick = () => {
  if (selectedLevel !== 1) { charNote.textContent = '🔒 Not Available here! The Stingray only swims in Level 1!'; return; }
  selectedCharacter = 'stingray'; refreshCharacterAvailability();
};
pickDiverCard.onclick = () => {
  if (selectedLevel !== 1) { charNote.textContent = '🔒 Not Available here! The Swimming Diver only swims in Level 1!'; return; }
  selectedCharacter = 'diver'; refreshCharacterAvailability();
};
pickFireWolfCard.onclick = () => {
  if (selectedLevel !== 2) { charNote.textContent = '🔒 Not Available here! The Fire Wolf only skates in Level 2!'; return; }
  selectedCharacter = 'firewolf'; refreshCharacterAvailability();
};
pickAmazonCard.onclick = () => {
  if (selectedLevel !== 3) { charNote.textContent = '🔒 Not Available here! The Amazon Guy only goes to Level 3 (Amazon Jungle)!'; return; }
  selectedCharacter = 'amazon'; refreshCharacterAvailability();
};
pickGorillaCard.onclick = () => {
  if (selectedLevel !== 3) { charNote.textContent = '🔒 Not Available here! The Gorilla Guy only goes to Level 3 (Amazon Jungle)!'; return; }
  selectedCharacter = 'gorilla'; refreshCharacterAvailability();
};
pickShapeshifterCard.onclick = () => {
  selectedCharacter = 'shapeshifter'; refreshCharacterAvailability();
};

switchBtn.onclick = () => {
  stopHumanSong();
  songBanner.classList.remove('show');
  actionBanner.style.display = 'none';
  transformBtn.style.display = 'none';
  gameState = 'menu';
  refreshCharacterAvailability();
  overlay.classList.remove('hidden');
};

// --- Real Multi-Voice Human Singing Audio & "Oh!" Sound ---
const eatSongAudio = new Audio('./eat_song.wav');
eatSongAudio.loop = true;
eatSongAudio.volume = 0.85;

const ohAudio = new Audio('./oh.wav');
ohAudio.volume = 0.9;

const goAwayAudio = new Audio('./go_away.wav');
goAwayAudio.volume = 0.92;

const EAT_LYRICS = [
  "🎵 We're gonna eat you up! Yum yum yum! 🎵",
  "🎵 Dinner time! Come closer, little snack! 🎵",
  "🎵 Chomp chomp chomp! You look so tasty! 🎵",
  "🎵 I want a big bite too! Gobble you right up! 🎵",
  "🎵 Lunch time in the sea! Don't swim away! 🎵"
];
let lyricTimer = 0;
let lyricIdx = 0;

let audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  eatSongAudio.load();
  ohAudio.load();
  goAwayAudio.load();
}

function playWaterTone(freq, duration = 0.18, volume = 0.09) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playOhSound() {
  ohAudio.currentTime = 0;
  ohAudio.play().catch(() => {});
}

function playGoAwaySound() {
  goAwayAudio.currentTime = 0;
  goAwayAudio.play().catch(() => {});
}

// Upbeat non-underwater Fiery Rock/Skate Music for Level 2!
const FIRE_RIFF = [146.8, 174.6, 196.0, 220.0, 196.0, 174.6, 164.8, 146.8];
let fireMusicTimer = 0;
let fireMusicStep = 0;
function tickFireLandMusic(dt) {
  if (!audioCtx) return;
  fireMusicTimer += dt;
  if (fireMusicTimer >= 0.22) {
    fireMusicTimer = 0;
    const freq = FIRE_RIFF[fireMusicStep % FIRE_RIFF.length];
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
    if (fireMusicStep % 2 === 0) playWaterTone(75, 0.12, 0.14);
    fireMusicStep++;
  }
}

// Cheerful Jungle Marimba Rhythm for Level 3 (Amazon Jungle)!
const JUNGLE_NOTES = [261.6, 329.6, 392.0, 523.2, 392.0, 329.6, 440.0, 392.0];
let jungleMusicTimer = 0;
let jungleMusicStep = 0;
function tickJungleMusic(dt) {
  if (!audioCtx) return;
  jungleMusicTimer += dt;
  if (jungleMusicTimer >= 0.28) {
    jungleMusicTimer = 0;
    const freq = JUNGLE_NOTES[jungleMusicStep % JUNGLE_NOTES.length];
    playWaterTone(freq, 0.16, 0.06);
    if (jungleMusicStep % 2 === 0) playWaterTone(110, 0.09, 0.08);
    jungleMusicStep++;
  }
}

function startHumanSong() {
  if (!eatSongAudio.paused) return;
  eatSongAudio.currentTime = 0;
  eatSongAudio.play().catch(() => {});
  lyricTimer = 0;
  lyricIdx = 0;
  songBanner.textContent = EAT_LYRICS[0];
}

function stopHumanSong() {
  eatSongAudio.pause();
  eatSongAudio.currentTime = 0;
}

function showActionBanner(text) {
  if (!text) {
    actionBanner.style.display = 'none';
  } else {
    actionBanner.textContent = text;
    actionBanner.style.display = 'block';
  }
}

// --- Procedural Textures ---
function createSeabedTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#243c2c';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(56, 86, 62, 0.25)' : 'rgba(20, 34, 24, 0.25)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(134, 210, 175, 0.14)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 45; i++) {
    ctx.beginPath();
    ctx.ellipse(Math.random() * 512, Math.random() * 512, 18 + Math.random() * 42, 10 + Math.random() * 28, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  return tex;
}

function createIrisTexture(irisColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 128, 128);
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 42);
  grad.addColorStop(0, irisColor);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(64, 64, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(52, 50, 7, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

function createStingrayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 130);
  grad.addColorStop(0, '#6b6355');
  grad.addColorStop(0.65, '#595347');
  grad.addColorStop(1, '#857d6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(54, 48, 39, 0.38)' : 'rgba(182, 174, 156, 0.25)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

function createFireFurTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.3, '#f97316');
  grad.addColorStop(0.7, '#b91c1c');
  grad.addColorStop(1, '#450a0a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.strokeStyle = Math.random() > 0.4 ? 'rgba(254, 240, 138, 0.55)' : 'rgba(234, 88, 12, 0.6)';
    ctx.lineWidth = 1.5 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 10, y - 12 - Math.random() * 18);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

function createCrackedLavaArmorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff5500';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1c1917';
  for (let y = 0; y < 256; y += 36) {
    for (let x = 0; x < 256; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 5);
      ctx.lineTo(x + 31, y + 3 + Math.random() * 4);
      ctx.lineTo(x + 33, y + 30);
      ctx.lineTo(x + 5, y + 32 - Math.random() * 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * 256, Math.random() * 256);
    ctx.lineTo(Math.random() * 256, Math.random() * 256);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

function createOctopusSkinTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 140);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(0.55, '#1d4ed8');
  grad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(125, 211, 252, 0.32)' : 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

function createXEyeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f3e8ff';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#9333ea'; // Bright PURPLE X's on their eyes!
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 24);
  ctx.lineTo(104, 104);
  ctx.moveTo(104, 24);
  ctx.lineTo(24, 104);
  ctx.stroke();
  return new THREE.CanvasTexture(canvas);
}

// --- Three.js Setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b3b36);
scene.fog = new THREE.FogExp2(0x0b3b36, 0.0085);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 420);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x7fd8c8, 0x0d261c, 0.9));
const sunLight = new THREE.DirectionalLight(0xbef7e8, 1.25);
sunLight.position.set(25, 55, 25);
scene.add(sunLight);

// --- Characters ---
function createPlayerStingray() {
  const group = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ map: createStingrayTexture(), roughness: 0.32, metalness: 0.08 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd6d3c9, roughness: 0.55 });

  const centerBody = new THREE.Mesh(new THREE.SphereGeometry(0.65, 18, 14), topMat);
  centerBody.scale.set(1.15, 0.28, 1.85);
  centerBody.position.y = 1.0;
  group.add(centerBody);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), bellyMat);
  belly.scale.set(1.05, 0.16, 1.65);
  belly.position.y = 0.92;
  group.add(belly);

  function makeWing(side) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.42, 1.0, 0.05);
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.05);
    shape.quadraticCurveTo(side * 0.95, 0.55, side * 1.65, -0.05);
    shape.quadraticCurveTo(side * 1.15, -0.78, 0, -1.0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 3 });
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, topMat);
    mesh.position.y = -0.04;
    wingPivot.add(mesh);
    return wingPivot;
  }

  const leftWing = makeWing(-1);
  const rightWing = makeWing(1);
  group.add(leftWing, rightWing);

  const eyeBumpMat = new THREE.MeshStandardMaterial({ color: 0x4b453b, roughness: 0.35 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });
  [-0.24, 0.24].forEach((xOff) => {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), eyeBumpMat);
    bump.position.set(xOff, 1.17, 0.58);
    group.add(bump);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), pupilMat);
    eye.position.set(xOff + (xOff > 0 ? 0.04 : -0.04), 1.19, 0.63);
    group.add(eye);
  });

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.98, -1.05);
  const tailGeo = new THREE.ConeGeometry(0.085, 2.75, 10);
  tailGeo.rotateX(-Math.PI / 2);
  const tailMesh = new THREE.Mesh(tailGeo, topMat);
  tailMesh.position.z = -1.35;
  tailPivot.add(tailMesh);
  group.add(tailPivot);

  group.userData = { type: 'stingray', leftWing, rightWing, tailPivot };
  return group;
}

function createPlayerSwimmingDiver() {
  const group = new THREE.Group();
  const wetsuitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.1 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.1 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.2 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a882, roughness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, roughness: 0.08 });

  const swimmer = new THREE.Group();
  swimmer.position.y = 1.25;
  group.add(swimmer);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 8, 12), wetsuitMat);
  torso.rotation.x = Math.PI / 2;
  swimmer.add(torso);

  [-0.22, 0.22].forEach((xOff) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.72), yellowMat);
    stripe.position.set(xOff, 0.04, 0);
    swimmer.add(stripe);
  });

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.68, 14), yellowMat);
  tank.rotation.x = Math.PI / 2;
  tank.position.set(0, 0.28, -0.04);
  swimmer.add(tank);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), skinMat);
  head.position.set(0, 0.06, 0.62);
  swimmer.add(head);

  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.198, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), wetsuitMat);
  hood.rotation.x = -Math.PI * 0.35;
  hood.position.set(0, 0.07, 0.61);
  swimmer.add(hood);

  const maskFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.08), yellowMat);
  maskFrame.position.set(0, 0.06, 0.79);
  swimmer.add(maskFrame);

  const maskGlass = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.095, 0.09), glassMat);
  maskGlass.position.set(0, 0.06, 0.8);
  swimmer.add(maskGlass);

  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.29, 0, 0.34);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.56, 6, 8), navyMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(side * 0.06, -0.06, 0.28);
    pivot.add(arm);
    return pivot;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  swimmer.add(leftArm, rightArm);

  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, -0.02, -0.42);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.66, 6, 8), wetsuitMat);
    leg.rotation.x = Math.PI / 2;
    leg.position.z = -0.36;
    pivot.add(leg);
    const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.52), navyMat);
    flipper.position.set(0, -0.02, -0.92);
    pivot.add(flipper);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.04, 0.16), yellowMat);
    tip.position.set(0, -0.02, -1.14);
    pivot.add(tip);
    return pivot;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  swimmer.add(leftLeg, rightLeg);

  group.userData = { type: 'diver', swimmer, leftArm, rightArm, leftLeg, rightLeg };
  return group;
}

function createPlayerFireWolf() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ map: createFireFurTexture(), color: 0xff6a1a, emissive: 0xd93800, emissiveIntensity: 0.72, roughness: 0.4 });
  const brightFlameMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const orangeFlameMat = new THREE.MeshStandardMaterial({ color: 0xff7b00, emissive: 0xff4500, emissiveIntensity: 0.95, roughness: 0.2 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.35, metalness: 0.55 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.5, metalness: 0.5 });
  const wheelMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const wheelRimMat = new THREE.MeshStandardMaterial({ color: 0xff5500, emissive: 0xff4500, emissiveIntensity: 1.0 });

  const auraLight = new THREE.PointLight(0xff6b00, 3.2, 18);
  auraLight.position.set(0, 2.2, 0.5);
  group.add(auraLight);

  const bodyRoot = new THREE.Group();
  bodyRoot.position.y = 0.05;
  group.add(bodyRoot);

  const upperTorso = new THREE.Group();
  upperTorso.position.set(0, 1.45, 0.08);
  upperTorso.rotation.x = 0.28;
  bodyRoot.add(upperTorso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), bodyMat);
  chest.scale.set(1.15, 1.15, 0.9);
  chest.position.y = 0.22;
  upperTorso.add(chest);

  const waist = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.42, 8, 12), bodyMat);
  waist.position.y = -0.18;
  upperTorso.add(waist);

  const flameTufts = [];
  function addFlameTuft(parent, x, y, z, scaleY, rotX = -0.5, rotZ = 0) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scaleY, 0.48 * scaleY, 5), Math.random() > 0.4 ? orangeFlameMat : brightFlameMat);
    tuft.position.set(x, y, z);
    tuft.rotation.set(rotX, 0, rotZ);
    parent.add(tuft);
    flameTufts.push({ mesh: tuft, phase: Math.random() * Math.PI * 2 });
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    addFlameTuft(upperTorso, Math.cos(a) * 0.36, 0.52 + (i % 2) * 0.08, Math.sin(a) * 0.28 - 0.08, 0.95 + Math.random() * 0.45, -0.65, -Math.cos(a) * 0.45);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0.22);
  headGroup.rotation.x = -0.2;
  upperTorso.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), bodyMat);
  cranium.scale.set(1.0, 0.95, 1.15);
  headGroup.add(cranium);

  const upperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.36), bodyMat);
  upperSnout.position.set(0, 0.02, 0.3);
  headGroup.add(upperSnout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bootMat);
  nose.position.set(0, 0.05, 0.48);
  headGroup.add(nose);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.3), bodyMat);
  lowerJaw.position.set(0, -0.14, 0.25);
  lowerJaw.rotation.x = 0.28;
  headGroup.add(lowerJaw);

  const fangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.07, 0.07].forEach((fx) => {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 5), fangMat);
    fang.position.set(fx, -0.06, 0.4);
    fang.rotation.x = Math.PI;
    headGroup.add(fang);
  });

  [-0.17, 0.17].forEach((xOff) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.34, 5), orangeFlameMat);
    ear.position.set(xOff, 0.28, -0.04);
    ear.rotation.set(-0.35, 0, xOff > 0 ? -0.22 : 0.22);
    headGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), brightFlameMat);
    eye.position.set(xOff * 0.72, 0.09, 0.22);
    headGroup.add(eye);
  });

  function makeFireArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.48, 0.38, 0.05);
    armPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), orangeFlameMat));
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.38, 6, 10), bodyMat);
    upperArm.position.set(side * 0.08, -0.22, 0.04);
    upperArm.rotation.z = side * 0.25;
    armPivot.add(upperArm);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.42, 6, 10), orangeFlameMat);
    forearm.position.set(side * 0.14, -0.48, 0.22);
    forearm.rotation.x = -0.65;
    armPivot.add(forearm);
    addFlameTuft(armPivot, side * 0.14, -0.15, -0.08, 0.85, -0.8, side * 0.4);
    addFlameTuft(armPivot, side * 0.18, -0.45, 0.12, 0.9, -0.9, side * 0.35);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), brightFlameMat);
    palm.position.set(side * 0.16, -0.64, 0.42);
    armPivot.add(palm);
    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.16, 5), brightFlameMat);
      claw.position.set(side * 0.16 + c * 0.06, -0.7, 0.52);
      claw.rotation.x = Math.PI * 0.58;
      armPivot.add(claw);
    }
    return armPivot;
  }
  const leftArm = makeFireArm(-1);
  const rightArm = makeFireArm(1);
  upperTorso.add(leftArm, rightArm);

  function makeSkateLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.22, 1.05, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 10), bodyMat);
    thigh.position.set(0, -0.22, 0.06);
    thigh.rotation.x = -0.22;
    legPivot.add(thigh);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.4, 6, 10), orangeFlameMat);
    shin.position.set(0, -0.58, -0.02);
    shin.rotation.x = 0.15;
    legPivot.add(shin);
    const bootUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.28, 10), bootMat);
    bootUpper.position.set(0, -0.78, -0.02);
    legPivot.add(bootUpper);
    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.56), bootMat);
    bootFoot.position.set(0, -0.88, 0.1);
    legPivot.add(bootFoot);
    [0, 0.12].forEach((by) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.2), buckleMat);
      strap.position.set(0, -0.84 + by, 0.04);
      legPivot.add(strap);
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.68), bootMat);
    frame.position.set(0, -0.97, 0.1);
    legPivot.add(frame);
    [-0.18, 0.0, 0.18, 0.36].forEach((zOff) => {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 14), wheelRimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(0, -1.02, zOff);
      legPivot.add(rim);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.068, 10), wheelMat);
      core.rotation.z = Math.PI / 2;
      core.position.set(0, -1.02, zOff);
      legPivot.add(core);
    });
    return legPivot;
  }
  const leftLeg = makeSkateLeg(-1);
  const rightLeg = makeSkateLeg(1);
  bodyRoot.add(leftLeg, rightLeg);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.15, -0.26);
  const tailMain = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.35, 8), orangeFlameMat);
  tailMain.rotation.x = -Math.PI * 0.62;
  tailMain.position.set(0, 0.12, -0.55);
  tailPivot.add(tailMain);
  addFlameTuft(tailPivot, 0, 0.22, -0.85, 1.15, -1.2, 0);
  bodyRoot.add(tailPivot);

  group.userData = { type: 'firewolf', leftArm, rightArm, leftLeg, rightLeg, tailPivot, flameTufts };
  return group;
}

// --- New Character 4: Amazon Explorer / Hunter Guy (Matching His Picture!) ---
function createPlayerAmazonGuy() {
  const group = new THREE.Group();
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x6b7042, roughness: 0.78 });
  const darkOliveMat = new THREE.MeshStandardMaterial({ color: 0x555a34, roughness: 0.82 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.72 });
  const darkLeatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.78 });
  const hatTanMat = new THREE.MeshStandardMaterial({ color: 0xa68d5f, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd49b72, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.85 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6c398, roughness: 0.9 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb59438, roughness: 0.35, metalness: 0.65 });

  // Olive-khaki multi-pocket explorer jacket torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.64, 8, 12), oliveMat);
  torso.scale.set(1.12, 1.0, 0.88);
  torso.position.y = 1.28;
  group.add(torso);

  // Chest pockets & jacket collar
  [-0.14, 0.14].forEach((px) => {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.05), darkOliveMat);
    pocket.position.set(px, 1.4, 0.25);
    group.add(pocket);
    const botPocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.17, 0.05), darkOliveMat);
    botPocket.position.set(px, 1.08, 0.24);
    group.add(botPocket);
    // Brown leather backpack shoulder straps on front
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.56, 0.04), leatherMat);
    strap.position.set(px * 1.45, 1.32, 0.23);
    group.add(strap);
  });

  // Brown leather belt + right-hip leather sheath
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.09, 14), darkLeatherMat);
  belt.position.y = 0.95;
  group.add(belt);
  const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.12), leatherMat);
  sheath.position.set(-0.31, 0.78, 0.06);
  sheath.rotation.z = -0.18;
  group.add(sheath);

  // Large brown canvas backpack + coiled tan rope hanging on the right side!
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.3), leatherMat);
  pack.position.set(0, 1.38, -0.32);
  group.add(pack);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 16), ropeMat);
  rope.rotation.y = Math.PI / 2;
  rope.position.set(-0.28, 1.12, -0.32);
  group.add(rope);

  // Brass-and-leather binoculars hanging on chest!
  [-0.075, 0.075].forEach((bx) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.22, 10), leatherMat);
    tube.position.set(bx, 1.24, 0.31);
    group.add(tube);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 10), brassMat);
    rim.position.set(bx, 1.13, 0.31);
    group.add(rim);
  });

  // Rugged head, dark brown hair, eyes & tan wide-brimmed safari fedora hat with dark brown band!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), skinMat);
  head.position.y = 1.84;
  group.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.set(0, 1.86, -0.02);
  group.add(hair);
  [-0.075, 0.075].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), darkLeatherMat);
    eye.position.set(ex, 1.85, 0.19);
    group.add(eye);
  });

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.46, 0.045, 18), hatTanMat);
  hatBrim.position.y = 1.99;
  group.add(hatBrim);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.255, 0.07, 14), darkLeatherMat);
  hatBand.position.y = 2.04;
  group.add(hatBand);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.23, 14), hatTanMat);
  hatCrown.position.y = 2.15;
  group.add(hatCrown);

  // Arms: rolled-up olive sleeves + muscular tanned forearms + brown fingerless gloves!
  function makeExplorerArm(side) {
    const p = new THREE.Group();
    p.position.set(side * 0.39, 1.54, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.26, 6, 8), oliveMat);
    sleeve.position.y = -0.14;
    p.add(sleeve);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.26, 6, 8), skinMat);
    forearm.position.y = -0.38;
    p.add(forearm);
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), darkLeatherMat);
    glove.position.y = -0.56;
    p.add(glove);
    return p;
  }
  const leftArm = makeExplorerArm(-1);
  const rightArm = makeExplorerArm(1);

  // Legs: olive cargo pants with side pockets + rugged brown lace-up hiking boots!
  function makeExplorerLeg(side) {
    const p = new THREE.Group();
    p.position.set(side * 0.16, 0.9, 0);
    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.56, 6, 10), darkOliveMat);
    pant.position.y = -0.32;
    p.add(pant);
    const cargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.16), oliveMat);
    cargoPocket.position.set(side * 0.11, -0.26, 0);
    p.add(cargoPocket);
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.24, 10), leatherMat);
    bootShaft.position.y = -0.68;
    p.add(bootShaft);
    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.13, 0.34), darkLeatherMat);
    bootFoot.position.set(0, -0.82, 0.06);
    p.add(bootFoot);
    return p;
  }
  const leftLeg = makeExplorerLeg(-1);
  const rightLeg = makeExplorerLeg(1);
  group.add(leftArm, rightArm, leftLeg, rightLeg);

  group.userData = { type: 'amazon', leftArm, rightArm, leftLeg, rightLeg };
  return group;
}

// --- New Character 5: Detailed Realistic Silverback Gorilla Guy ---
function createGorillaModel(scale = 1) {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.92 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xa3adb8, roughness: 0.85 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x2d333b, roughness: 0.65 });

  // Broad hunched muscular silverback torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.58 * scale, 16, 14), furMat);
  torso.scale.set(1.22, 1.25, 0.98);
  torso.position.set(0, 1.28 * scale, 0.04 * scale);
  group.add(torso);

  // Iconic bright silverback fur saddle across upper back & shoulders
  const silverBack = new THREE.Mesh(new THREE.SphereGeometry(0.5 * scale, 14, 12), silverMat);
  silverBack.scale.set(1.15, 1.12, 0.72);
  silverBack.position.set(0, 1.38 * scale, -0.24 * scale);
  group.add(silverBack);

  // Sculpted gorilla head with sagittal crest, heavy brow ridge, ears & wide muzzle
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35 * scale, 14, 14), furMat);
  head.scale.set(0.96, 1.14, 1.05);
  head.position.set(0, 2.0 * scale, 0.24 * scale);
  group.add(head);

  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 10, 10), furMat);
  crest.scale.set(0.85, 1.0, 1.1);
  crest.position.set(0, 2.28 * scale, 0.16 * scale);
  group.add(crest);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.46 * scale, 0.11 * scale, 0.22 * scale), furMat);
  brow.position.set(0, 2.1 * scale, 0.48 * scale);
  group.add(brow);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 12, 12), faceMat);
  muzzle.scale.set(1.12, 0.88, 1.05);
  muzzle.position.set(0, 1.86 * scale, 0.48 * scale);
  group.add(muzzle);

  [-0.33, 0.33].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09 * scale, 8, 8), faceMat);
    ear.position.set(ex * scale, 1.98 * scale, 0.2 * scale);
    group.add(ear);
  });

  [-0.12, 0.12].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055 * scale, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    eye.position.set(ex * scale, 2.02 * scale, 0.55 * scale);
    group.add(eye);
  });

  // Huge muscular gorilla arms with big hands/knuckles
  function makeArm(side) {
    const p = new THREE.Group();
    p.position.set(side * 0.68 * scale, 1.56 * scale, 0.08 * scale);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 10, 10), furMat);
    p.add(shoulder);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17 * scale, 0.96 * scale, 6, 10), furMat);
    arm.position.y = -0.52 * scale;
    p.add(arm);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.19 * scale, 10, 10), faceMat);
    fist.position.y = -1.06 * scale;
    p.add(fist);
    return p;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  group.add(leftArm, rightArm);

  function makeLeg(side) {
    const p = new THREE.Group();
    p.position.set(side * 0.28 * scale, 0.72 * scale, -0.06 * scale);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.17 * scale, 0.55 * scale, 6, 8), furMat);
    leg.position.y = -0.32 * scale;
    p.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.26 * scale, 0.14 * scale, 0.38 * scale), faceMat);
    foot.position.set(0, -0.66 * scale, 0.08 * scale);
    p.add(foot);
    return p;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  group.add(leftLeg, rightLeg);

  group.userData = { type: 'gorilla', leftArm, rightArm, leftLeg, rightLeg, phase: Math.random() * Math.PI * 2, beatTimer: 0 };
  return group;
}

// --- Procedural Liquid Iridescent Gradient Texture for Weird Shapeshifter ---
function createShapeshifterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#2dd4bf');
  grad.addColorStop(0.5, '#a855f7');
  grad.addColorStop(1, '#facc15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

// --- New Character 6: Weird Shapeshifter Guy (Matches His Picture Exactly!) ---
function createPlayerShapeshifter() {
  const group = new THREE.Group();
  const morphMat = new THREE.MeshStandardMaterial({
    map: createShapeshifterTexture(),
    emissive: 0x6d28d9,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.25
  });
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const eyeGoldMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const eyeCyanMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const purpleTentMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.6 });

  // Main floating body container
  const body = new THREE.Group();
  body.position.y = 1.45;
  group.add(body);

  // Shimmering turquoise-violet-gold liquid blob body
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 18), morphMat);
  core.scale.set(0.95, 1.38, 0.9);
  body.add(core);

  // Big golden-yellow left eye + smaller bright cyan right eye (with dark pupils!)
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), eyeGoldMat);
  eyeL.position.set(-0.22, 0.28, 0.48);
  body.add(eyeL);
  const pupL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), pupilMat);
  pupL.position.set(-0.22, 0.28, 0.64);
  body.add(pupL);

  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), eyeCyanMat);
  eyeR.position.set(0.24, 0.25, 0.5);
  body.add(eyeR);
  const pupR = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), pupilMat);
  pupR.position.set(0.24, 0.25, 0.61);
  body.add(pupR);

  // Big bright white goofy-cool smile!
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.04, 8, 18, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.02, 0.54);
  body.add(smile);

  // Wide turquoise-blue morphing bird wing on the LEFT!
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, side: THREE.DoubleSide });
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.25);
  wingShape.lineTo(-1.15, 0.65);
  wingShape.lineTo(-1.3, 0.15);
  wingShape.lineTo(-0.95, -0.15);
  wingShape.lineTo(-1.1, -0.4);
  wingShape.lineTo(0, -0.3);
  wingShape.closePath();
  const leftWing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.09, bevelEnabled: false }), wingMat);
  leftWing.position.set(-0.48, 0.05, -0.04);
  body.add(leftWing);

  // Blazing orange-gold morphing wolf claw arm on the RIGHT!
  const clawMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.7, side: THREE.DoubleSide });
  const clawShape = new THREE.Shape();
  clawShape.moveTo(0, 0.25);
  clawShape.lineTo(1.1, 0.55);
  clawShape.lineTo(1.3, 0.1);
  clawShape.lineTo(0.98, -0.15);
  clawShape.lineTo(1.18, -0.4);
  clawShape.lineTo(0, -0.3);
  clawShape.closePath();
  const rightClaw = new THREE.Mesh(new THREE.ExtrudeGeometry(clawShape, { depth: 0.09, bevelEnabled: false }), clawMat);
  rightClaw.position.set(0.48, 0.05, -0.04);
  body.add(rightClaw);

  // 5 glowing purple morphing tentacles hanging off his bottom!
  for (let k = -2; k <= 2; k++) {
    const tent = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.65, 6), purpleTentMat);
    tent.rotation.x = Math.PI;
    tent.position.set(k * 0.19, -0.95, 0);
    body.add(tent);
  }

  // Orbiting golden morphing halo ring around his middle!
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 8, 28), goldMat);
  orbitRing.rotation.x = Math.PI / 2.25;
  orbitRing.position.y = 1.4;
  group.add(orbitRing);

  group.userData = { type: 'shapeshifter', body, leftWing, rightClaw, orbitRing };
  return group;
}

// --- Realistic Procedural Textures for ALL 7 Amazon Jungle Animals ---
function createFurTexture(baseHex, streakHex) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    ctx.strokeStyle = streakHex; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 4, y + 8 + Math.random() * 10); ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

function createFeatherTexture(topHex, midHex, botHex) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, topHex); g.addColorStop(0.55, midHex); g.addColorStop(1, botHex);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 14) {
    for (let x = 0; x < 256; x += 18) {
      ctx.beginPath(); ctx.arc(x + (y % 28 ? 9 : 0), y, 9, 0, Math.PI); ctx.stroke();
    }
  }
  return new THREE.CanvasTexture(c);
}

function createJaguarCoatTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d49b38'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = 8 + Math.random() * 7;
    ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#925e1e'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

function createAnacondaScaleTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d4f22'; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      ctx.strokeStyle = '#1a3314'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x + (y % 32 ? 8 : 0), y, 8, 0, Math.PI); ctx.stroke();
    }
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = '#142610';
    ctx.beginPath(); ctx.ellipse(Math.random() * 256, Math.random() * 256, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

function createFrogSkinTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#22c55e'; ctx.fillRect(0, 0, 256, 256);
  // Blue & yellow tropical tree frog side stripes
  ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 170, 256, 86);
  ctx.fillStyle = '#fde047';
  for (let x = 16; x < 256; x += 36) ctx.fillRect(x, 175, 10, 70);
  return new THREE.CanvasTexture(c);
}

// --- Detailed Amazon Jungle Animal Builders (Used both for Wild Animals AND Shapeshifter Forms!) ---
function createJaguarModel() {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ map: createJaguarCoatTexture(), roughness: 0.72 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.05, 8, 12), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.85;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), coatMat);
  head.position.set(0, 1.02, 0.75);
  group.add(head);
  [-0.14, 0.14].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 5), coatMat);
    ear.position.set(ex, 1.26, 0.7);
    group.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    eye.position.set(ex * 0.65, 1.06, 0.96);
    group.add(eye);
  });
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.9, 5, 8), coatMat);
  tail.rotation.x = -0.9;
  tail.position.set(0, 0.95, -0.92);
  group.add(tail);
  const legs = [];
  [[-0.2, 0.45], [0.2, 0.45], [-0.2, -0.45], [0.2, -0.45]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.55, 5, 8), coatMat);
    leg.position.set(lx, 0.38, lz);
    group.add(leg);
    legs.push(leg);
  });
  group.userData = { type: 'jaguar', leftLeg: legs[0], rightLeg: legs[1], phase: Math.random() * Math.PI * 2 };
  return group;
}

function createParrotModel() {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ map: createFeatherTexture('#dc2626', '#b91c1c', '#991b1b'), roughness: 0.45 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  // Streamlined bird body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), redMat);
  body.scale.set(0.82, 0.88, 1.65);
  body.position.set(0, 1.6, 0);
  group.add(body);

  // Distinct parrot head, white macaw cheek patches, eyes & curved hooked beak!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), redMat);
  head.position.set(0, 1.78, 0.52);
  group.add(head);

  [-0.18, 0.18].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), whiteMat);
    cheek.scale.set(0.5, 0.85, 1.0);
    cheek.position.set(cx, 1.78, 0.56);
    group.add(cheek);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), darkMat);
    eye.position.set(cx * 1.12, 1.8, 0.6);
    group.add(eye);
  });

  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), beakMat);
  upperBeak.rotation.x = Math.PI / 1.55;
  upperBeak.position.set(0, 1.72, 0.8);
  group.add(upperBeak);
  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 6), darkMat);
  lowerBeak.rotation.x = Math.PI / 2.2;
  lowerBeak.position.set(0, 1.64, 0.72);
  group.add(lowerBeak);

  // Swept-back realistic layered macaw wings (red shoulder, yellow mid, blue flight feathers!)
  function makeBirdWing(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 1.66, 0.08);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.07, 0.48), redMat);
    inner.position.set(side * 0.32, 0, -0.04);
    pivot.add(inner);
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.4), yellowMat);
    mid.position.set(side * 0.82, 0, -0.1);
    pivot.add(mid);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 4), blueMat);
    tip.rotation.z = side * -Math.PI / 2;
    tip.scale.set(0.25, 1.0, 1.0);
    tip.position.set(side * 1.25, 0, -0.16);
    pivot.add(tip);
    return pivot;
  }
  const lWing = makeBirdWing(-1);
  const rWing = makeBirdWing(1);
  group.add(lWing, rWing);

  // Long streaming macaw tail feathers!
  const tail1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.55, 6), redMat);
  tail1.rotation.x = -Math.PI / 2;
  tail1.position.set(0, 1.55, -1.18);
  group.add(tail1);
  const tail2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.4, 5), blueMat);
  tail2.rotation.x = -Math.PI / 2;
  tail2.position.set(0, 1.52, -1.22);
  group.add(tail2);

  group.userData = { type: 'parrot', lWing, rWing, phase: Math.random() * Math.PI * 2 };
  return group;
}

function createToucanModel() {
  const group = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ map: createFeatherTexture('#18181b', '#09090b', '#27272a'), roughness: 0.4 });
  const throatMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.45 });
  const orangeBeakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.25 });
  const blueRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), blackMat);
  body.scale.set(0.85, 0.9, 1.55);
  body.position.set(0, 1.6, 0);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), blackMat);
  head.position.set(0, 1.78, 0.48);
  group.add(head);

  // Bright yellow chest/throat bib
  const throat = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), throatMat);
  throat.scale.set(0.95, 1.15, 0.85);
  throat.position.set(0, 1.64, 0.46);
  group.add(throat);

  // Blue eye rings & black eyes
  [-0.17, 0.17].forEach((ex) => {
    const ring = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), blueRingMat);
    ring.position.set(ex, 1.81, 0.56);
    group.add(ring);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), darkMat);
    pup.position.set(ex * 1.12, 1.81, 0.6);
    group.add(pup);
  });

  // Giant iconic orange toucan beak with black tip!
  const beak = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.72, 8, 10), orangeBeakMat);
  beak.rotation.x = Math.PI / 2;
  beak.scale.set(0.75, 1.0, 1.15);
  beak.position.set(0, 1.76, 0.96);
  group.add(beak);
  const beakTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), darkMat);
  beakTip.position.set(0, 1.75, 1.38);
  group.add(beakTip);

  function makeToucanWing(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 1.64, 0.05);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.46), blackMat);
    inner.position.set(side * 0.36, 0, -0.04);
    pivot.add(inner);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 4), blackMat);
    tip.rotation.z = side * -Math.PI / 2;
    tip.scale.set(0.25, 1.0, 1.0);
    tip.position.set(side * 0.92, 0, -0.1);
    pivot.add(tip);
    return pivot;
  }
  const lWing = makeToucanWing(-1);
  const rWing = makeToucanWing(1);
  group.add(lWing, rWing);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.85), blackMat);
  tail.position.set(0, 1.56, -0.88);
  group.add(tail);

  group.userData = { type: 'toucan', lWing, rWing, phase: Math.random() * Math.PI * 2 };
  return group;
}

function createMonkeyModel() {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ map: createFurTexture('#6b3814', '#3b1e0a'), roughness: 0.85 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0xe2b086, roughness: 0.68 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  // Agile monkey torso
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.56, 8, 10), furMat);
  body.position.y = 0.85;
  group.add(body);

  // Distinct monkey head, big round ears, tan muzzle & expressive eyes!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), furMat);
  head.position.set(0, 1.38, 0.05);
  group.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), faceMat);
  muzzle.scale.set(1.05, 0.85, 0.95);
  muzzle.position.set(0, 1.33, 0.22);
  group.add(muzzle);

  [-0.24, 0.24].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), faceMat);
    ear.scale.set(0.55, 1.0, 0.85);
    ear.position.set(ex, 1.4, 0.04);
    group.add(ear);
  });
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), darkMat);
    eye.position.set(ex, 1.41, 0.27);
    group.add(eye);
  });

  // Long lanky swinging monkey arms!
  function makeMonkeyArm(side) {
    const p = new THREE.Group();
    p.position.set(side * 0.28, 1.15, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.72, 6, 8), furMat);
    arm.position.y = -0.38;
    p.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), faceMat);
    hand.position.y = -0.78;
    p.add(hand);
    return p;
  }
  const leftArm = makeMonkeyArm(-1);
  const rightArm = makeMonkeyArm(1);
  group.add(leftArm, rightArm);

  // Bent monkey legs
  function makeMonkeyLeg(side) {
    const p = new THREE.Group();
    p.position.set(side * 0.14, 0.55, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.48, 6, 8), furMat);
    leg.position.y = -0.26;
    p.add(leg);
    return p;
  }
  const leftLeg = makeMonkeyLeg(-1);
  const rightLeg = makeMonkeyLeg(1);
  group.add(leftLeg, rightLeg);

  // Long curled prehensile monkey tail!
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.65, -0.2),
    new THREE.Vector3(0, 0.85, -0.7),
    new THREE.Vector3(0, 1.35, -0.95),
    new THREE.Vector3(0, 1.55, -0.7)
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.042, 6, false), furMat);
  group.add(tail);

  group.userData = { type: 'monkey', leftArm, rightArm, leftLeg, rightLeg, phase: Math.random() * Math.PI * 2 };
  return group;
}

function createFrogModel() {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ map: createFrogSkinTexture(), roughness: 0.18, metalness: 0.08 });
  const redEyeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35, roughness: 0.1 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const footMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });

  // Crouched angled real frog body!
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), skinMat);
  body.scale.set(1.05, 0.68, 1.45);
  body.rotation.x = -0.28;
  body.position.set(0, 0.36, -0.05);
  group.add(body);

  // Wide frog head & snout
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), skinMat);
  head.scale.set(1.18, 0.65, 1.2);
  head.position.set(0, 0.48, 0.34);
  group.add(head);

  // Bulging glossy red tree-frog eyes with vertical black pupils!
  [-0.2, 0.2].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 10), redEyeMat);
    eye.position.set(ex, 0.65, 0.38);
    group.add(eye);
    const pup = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.05), pupilMat);
    pup.position.set(ex * 1.15, 0.65, 0.48);
    group.add(pup);
  });

  // Bent powerful frog hind jumping legs + webbed orange feet!
  [-1, 1].forEach((side) => {
    // Hind thigh & calf folded like a real frog!
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.38, 6, 8), skinMat);
    thigh.position.set(side * 0.38, 0.26, -0.25);
    thigh.rotation.set(0.65, side * -0.4, side * -0.5);
    group.add(thigh);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 6, 8), skinMat);
    calf.position.set(side * 0.44, 0.16, -0.18);
    calf.rotation.set(-0.75, 0, 0);
    group.add(calf);
    const hindFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.04, 5), footMat);
    hindFoot.position.set(side * 0.46, 0.04, -0.02);
    group.add(hindFoot);

    // Front frog arms + webbed orange hands
    const frontArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 5, 8), skinMat);
    frontArm.position.set(side * 0.28, 0.22, 0.34);
    frontArm.rotation.z = side * 0.2;
    group.add(frontArm);
    const frontHand = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 5), footMat);
    frontHand.position.set(side * 0.32, 0.04, 0.42);
    group.add(frontHand);
  });

  group.userData = { type: 'frog', phase: Math.random() * Math.PI * 2 };
  return group;
}

// --- Level 3 Entities: Iguana, Jungle Rope Bridge, Tiki Cat, and Flying Ancient Forest Statue Boss! ---
function createIguanaModel(x, z) {
  const ig = new THREE.Group();
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 });
  const spineMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.75, 6, 8), greenMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.32;
  ig.add(body);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), greenMat);
  head.rotation.x = Math.PI / 2;
  head.position.set(0, 0.36, 0.65);
  ig.add(head);
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 4), spineMat);
    sp.position.set(0, 0.52, -0.3 + i * 0.18);
    ig.add(sp);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.15, 6), greenMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.set(0, 0.25, -0.95);
  ig.add(tail);
  ig.position.set(x, 0, z);
  ig.userData = { home: new THREE.Vector3(x, 0, z), phase: Math.random() * Math.PI * 2 };
  return ig;
}

function createJungleBridge(zStart, zEnd) {
  const bridge = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6c398, roughness: 0.85 });
  const len = Math.abs(zEnd - zStart);
  const midZ = (zStart + zEnd) / 2;
  for (let z = zStart; z >= zEnd; z -= 1.6) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 1.25), woodMat);
    plank.position.set(0, 0.14, z);
    bridge.add(plank);
  }
  [-3.6, 3.6].forEach((sideX) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, len, 8), ropeMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(sideX, 1.6, midZ);
    bridge.add(rail);
    for (let z = zStart; z >= zEnd; z -= 6) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 2.2, 6), woodMat);
      post.position.set(sideX, 1.0, z);
      bridge.add(post);
    }
  });
  return bridge;
}

function createTikiCat(x, z) {
  const cat = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3a19, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const vortexMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.3, 9.5, 10), woodMat);
  body.position.y = 4.75;
  cat.add(body);
  [-1.9, 1.9].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 4), woodMat);
    ear.position.set(ex, 10.6, 0);
    cat.add(ear);
  });
  [-1.1, 1.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), glowMat);
    eye.position.set(ex, 7.2, 2.7);
    cat.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 0.35), goldMat);
    brow.position.set(ex, 8.0, 2.8);
    brow.rotation.z = ex > 0 ? 0.2 : -0.2;
    cat.add(brow);
  });
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.85, 20), vortexMat);
  mouth.position.set(0, 3.6, 3.05);
  cat.add(mouth);
  cat.position.set(x, 0, z);
  cat.userData = { mouth };
  return cat;
}

function createAncientForestStatueBoss(x, y, z) {
  const boss = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x575e54, roughness: 0.9 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x383e36, roughness: 0.95 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x228b40, roughness: 0.8 });
  const runeMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const spellMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.78, side: THREE.DoubleSide });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 1.4, 8.8, 8), stoneMat);
  torso.position.y = 4.4;
  boss.add(torso);
  const mossCrown = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.0, 0.9, 10), mossMat);
  mossCrown.position.y = 8.8;
  boss.add(mossCrown);
  [-2.0, -1.0, 0, 1.0, 2.0].forEach((sx, idx) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.55, idx === 2 ? 2.6 : 1.7, 5), darkStoneMat);
    spike.position.set(sx, 9.8, 0);
    boss.add(spike);
  });
  [-1.1, 1.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.4), runeMat);
    eye.position.set(ex, 6.8, 2.55);
    eye.rotation.z = ex > 0 ? 0.18 : -0.18;
    boss.add(eye);
  });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.4), darkStoneMat);
  mouth.position.set(0, 5.1, 2.55);
  boss.add(mouth);
  const chestRune = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 4), runeMat);
  chestRune.position.set(0, 3.1, 2.35);
  boss.add(chestRune);

  function makeFloatingHand(side) {
    const hGroup = new THREE.Group();
    hGroup.position.set(side * 5.6, 5.2, 1.5);
    hGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.0), stoneMat));
    for (let f = -1.5; f <= 1.5; f += 1) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.2, 5, 6), darkStoneMat);
      finger.position.set(f * 0.52, -1.25, 0.2);
      hGroup.add(finger);
    }
    const spellRing = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.1, 24), spellMat);
    spellRing.rotation.x = -Math.PI / 2;
    spellRing.position.y = -2.3;
    hGroup.add(spellRing);
    hGroup.userData = { spellRing };
    return hGroup;
  }
  const leftHand = makeFloatingHand(-1);
  const rightHand = makeFloatingHand(1);
  boss.add(leftHand, rightHand);

  boss.position.set(x, y, z);
  boss.userData = { leftHand, rightHand, hits: 0, spellTimer: 0, forceDown: 0 };
  return boss;
}

function createAnacondaModel() {
  const group = new THREE.Group();
  const snakeMat = new THREE.MeshStandardMaterial({ map: createAnacondaScaleTexture(), roughness: 0.42 });
  const segs = [];
  for (let i = 0; i < 9; i++) {
    const r = 0.34 - i * 0.028;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), snakeMat);
    seg.scale.set(1.0, 0.85, 1.35);
    seg.position.set(0, r, -i * 0.58);
    group.add(seg);
    segs.push(seg);
  }
  [-0.14, 0.14].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    eye.position.set(ex, 0.16, 0.26);
    segs[0].add(eye);
  });
  group.userData = { type: 'anaconda', segs, phase: Math.random() * Math.PI * 2 };
  return group;
}

// --- Realistic Frosted Glacier-Ice Scale Texture for Ice Eels ---
function createIceEelScaleTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#bae6fd');
  g.addColorStop(0.45, '#0284c7');
  g.addColorStop(1, '#082f49');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);

  // Overlapping glossy ice scales
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
  ctx.lineWidth = 1.6;
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 18) {
      ctx.beginPath();
      ctx.arc(x + (y % 32 ? 9 : 0), y, 9, 0, Math.PI);
      ctx.stroke();
    }
  }
  // Crystalline frost veins
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 38, y + (Math.random() - 0.5) * 38); ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

// --- LEVEL 4: REALISTIC 3D ICE EEL (Frosted Crystal Scales, Translucent Icicle Fins, Sculpted Eel Head & Icy Fangs!) ---
function createIceEelModel(x, z) {
  const eel = new THREE.Group();
  const iceScaleMat = new THREE.MeshStandardMaterial({
    map: createIceEelScaleTexture(),
    emissive: 0x0369a1,
    emissiveIntensity: 0.35,
    roughness: 0.14,
    metalness: 0.3
  });
  const icicleMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.85,
    roughness: 0.08,
    metalness: 0.2
  });
  const mouthInsideMat = new THREE.MeshBasicMaterial({ color: 0x0c4a6e });
  const eyeTex = createIrisTexture('#38bdf8');

  // Smoothly tapered 11-segment realistic eel body!
  const segs = [];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const r = 0.22 + Math.sin(t * Math.PI * 0.85) * 0.24;
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(r, 0.45, 8, 12), iceScaleMat);
    seg.position.set(0, i * 0.48, 0);
    eel.add(seg);
    segs.push(seg);

    // Translucent jagged icicle dorsal spines along the back!
    if (i > 1 && i < 10) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.58 - (1 - t) * 0.15, 5), icicleMat);
      fin.rotation.x = -Math.PI / 2.2;
      fin.position.set(0, 0, -r - 0.18);
      seg.add(fin);
    }
  }

  // Sculpted Realistic Eel Head at the top segment!
  const head = new THREE.Group();
  head.position.set(0, 0.38, 0.08);
  segs[segs.length - 1].add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 14), iceScaleMat);
  cranium.scale.set(0.95, 0.88, 1.38);
  head.add(cranium);

  // Upper & lower open eel jaws with translucent icy fangs!
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.46), iceScaleMat);
  lowerJaw.position.set(0, -0.22, 0.28);
  lowerJaw.rotation.x = 0.28;
  head.add(lowerJaw);

  const cavity = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), mouthInsideMat);
  cavity.position.set(0, -0.08, 0.32);
  head.add(cavity);

  for (let f = -1; f <= 1; f++) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 5), icicleMat);
    fang.position.set(f * 0.12, -0.02, 0.46);
    fang.rotation.x = Math.PI;
    head.add(fang);
  }

  // Glossy realistic ice-blue eyes!
  [-0.24, 0.24].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.08 }));
    eye.rotation.y = -Math.PI / 2;
    eye.position.set(ex, 0.12, 0.32);
    head.add(eye);
  });

  eel.position.set(x, -4, z);
  eel.userData = { type: 'iceeel', segs, basePos: new THREE.Vector3(x, 0, z), phase: Math.random() * Math.PI * 2 };
  return eel;
}

function createPenguinModel() {
  const p = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.68, 8, 12), blackMat);
  body.position.y = 0.72;
  p.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), whiteMat);
  belly.scale.set(0.9, 1.45, 0.6);
  belly.position.set(0, 0.68, 0.16);
  p.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), blackMat);
  head.position.y = 1.32;
  p.add(head);
  // Emperor penguin golden cheek patches & beak
  [-0.18, 0.18].forEach((gx) => {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), goldMat);
    patch.position.set(gx, 1.24, 0.1);
    p.add(patch);
  });
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), orangeMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 1.3, 0.32);
  p.add(beak);
  const lFlip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.22), blackMat);
  lFlip.position.set(-0.36, 0.85, 0); lFlip.rotation.z = 0.25; p.add(lFlip);
  const rFlip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.22), blackMat);
  rFlip.position.set(0.36, 0.85, 0); rFlip.rotation.z = -0.25; p.add(rFlip);
  [-0.14, 0.14].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.26), orangeMat);
    foot.position.set(fx, 0.04, 0.08);
    p.add(foot);
  });
  p.userData = { type: 'penguin', lFlip, rFlip, phase: Math.random() * Math.PI * 2 };
  return p;
}

function createSealModel() {
  const s = new THREE.Group();
  const grayMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.15, 8, 12), grayMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.38;
  s.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), grayMat);
  head.position.set(0, 0.62, 0.78);
  s.add(head);
  [-0.12, 0.12].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), darkMat);
    eye.position.set(ex, 0.68, 1.0);
    s.add(eye);
  });
  [-0.45, 0.45].forEach((fx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.28), grayMat);
    fin.position.set(fx, 0.18, 0.3);
    s.add(fin);
  });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 6), grayMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.set(0, 0.25, -0.95);
  s.add(tail);
  s.userData = { type: 'seal', phase: Math.random() * Math.PI * 2 };
  return s;
}

function createOrcaModel() {
  const o = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.2, metalness: 0.15 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 14), blackMat);
  body.scale.set(0.95, 0.9, 2.6);
  body.position.y = 1.0;
  o.add(body);
  // Iconic white belly & white eye patches!
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), whiteMat);
  belly.scale.set(0.85, 0.55, 2.2);
  belly.position.set(0, 0.55, 0.2);
  o.add(belly);
  [-0.78, 0.78].forEach((ex) => {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), whiteMat);
    patch.scale.set(0.3, 0.65, 1.4);
    patch.position.set(ex, 1.25, 1.45);
    o.add(patch);
  });
  // Tall iconic Orca dorsal fin!
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.9, 5), blackMat);
  dorsal.position.set(0, 2.55, -0.1);
  dorsal.rotation.x = -0.25;
  o.add(dorsal);
  // Wide fluke tail
  const fluke = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.85), blackMat);
  fluke.position.set(0, 0.95, -2.85);
  o.add(fluke);
  o.userData = { type: 'orca', phase: Math.random() * Math.PI * 2 };
  return o;
}

function createIceBirdModel() {
  const group = new THREE.Group();
  const snowFeatherMat = new THREE.MeshStandardMaterial({
    map: createFeatherTexture('#f8fafc', '#e0f2fe', '#7dd3fc'),
    roughness: 0.35,
    metalness: 0.1
  });
  const iceTipMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.15
  });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

  // Sleek realistic Antarctic Snow Petrel / Ice Bird body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), snowFeatherMat);
  body.scale.set(0.82, 0.85, 1.65);
  body.position.set(0, 1.5, 0);
  group.add(body);

  // Rounded snowy bird head, dark glossy eyes & sharp beak
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), snowFeatherMat);
  head.position.set(0, 1.68, 0.48);
  group.add(head);

  [-0.15, 0.15].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), eyeMat);
    eye.position.set(ex, 1.71, 0.57);
    group.add(eye);
  });

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 1.65, 0.76);
  group.add(beak);

  // Swept-back realistic layered snowy wings with frosted glacier-blue flight tips!
  function makeIceWing(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 1.56, 0.06);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.065, 0.44), snowFeatherMat);
    inner.position.set(side * 0.36, 0, -0.04);
    pivot.add(inner);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 4), iceTipMat);
    tip.rotation.z = side * -Math.PI / 2;
    tip.scale.set(0.22, 1.0, 1.0);
    tip.position.set(side * 0.95, 0, -0.12);
    pivot.add(tip);
    return pivot;
  }
  const lWing = makeIceWing(-1);
  const rWing = makeIceWing(1);
  group.add(lWing, rWing);

  // Fanned icy tail feathers
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.95, 5), iceTipMat);
  tail.rotation.x = -Math.PI / 2;
  tail.scale.set(1.2, 1.0, 0.22);
  tail.position.set(0, 1.48, -0.92);
  group.add(tail);

  group.userData = { type: 'icebird', lWing, rWing, phase: Math.random() * Math.PI * 2 };
  return group;
}

// --- Level 4 Bosses: Magical Ice Star, Glowing Arrow, and HUGE JUMPING ORCA-EEL! ---
function createMagicalIceStar(x, y, z) {
  const star = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.1, metalness: 0.3 });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), mat);
  star.add(core);
  // 6 crystalline star spikes
  [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(([dx, dy, dz]) => {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 5), mat);
    sp.position.set(dx * 1.4, dy * 1.4, dz * 1.4);
    if (dx !== 0) sp.rotation.z = dx > 0 ? -Math.PI / 2 : Math.PI / 2;
    else if (dz !== 0) sp.rotation.x = dz > 0 ? Math.PI / 2 : -Math.PI / 2;
    else if (dy < 0) sp.rotation.x = Math.PI;
    star.add(sp);
  });
  star.position.set(x, y, z);
  star.userData = { hits: 0, attackTimer: 0 };
  return star;
}

function createGlowingArrow(x, y, z) {
  const arrow = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 3.2), mat);
  shaft.position.z = 1.4;
  arrow.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 4), mat);
  head.rotation.x = -Math.PI / 2;
  head.position.z = -1.2;
  arrow.add(head);
  arrow.position.set(x, y, z);
  arrow.visible = false;
  return arrow;
}

function createHugeOrcaEelBoss(x, y, z) {
  const boss = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.18, metalness: 0.2 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 });
  const iceGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // HUGE 12-segment black-and-white Orca-Eel body!
  const segs = [];
  for (let i = 0; i < 12; i++) {
    const r = 1.65 - i * 0.095;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), blackMat);
    seg.scale.set(1.0, 0.95, 1.35);
    seg.position.set(0, r, -i * 1.9);
    boss.add(seg);
    segs.push(seg);

    // Iconic white Orca belly patch on each segment
    const belly = new THREE.Mesh(new THREE.SphereGeometry(r * 0.85, 10, 8), whiteMat);
    belly.scale.set(0.85, 0.45, 1.2);
    belly.position.y = -r * 0.48;
    seg.add(belly);

    // Tall Orca dorsal fin on segment 2!
    if (i === 2) {
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3.8, 5), blackMat);
      dorsal.position.set(0, r + 1.7, 0);
      dorsal.rotation.x = -0.25;
      seg.add(dorsal);
    }
  }

  // Iconic white Orca eye patches + glowing ice-blue eyes on the huge front head!
  const headSeg = segs[0];
  [-1.2, 1.2].forEach((ex) => {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 10), whiteMat);
    patch.scale.set(0.35, 0.65, 1.45);
    patch.position.set(ex, 0.45, 0.75);
    headSeg.add(patch);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), iceGlowMat);
    eye.position.set(ex * 1.05, 0.45, 1.15);
    headSeg.add(eye);
  });

  boss.position.set(x, y, z);
  boss.visible = false;
  boss.userData = { segs, vy: 0, jumpTimer: 0, hits: 0 };
  return boss;
}

function createIceGeyser(x, z) {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.8, 18), new THREE.MeshBasicMaterial({ color: 0x0369a1 }));
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = 0.08;
  g.add(hole);
  const rim = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.3, 18), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.2, side: THREE.DoubleSide }));
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.1;
  g.add(rim);
  const plume = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 1.5, 16, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  plume.position.y = 8;
  plume.scale.set(1, 0.05, 1);
  g.add(plume);
  g.position.set(x, 0, z);
  g.userData = { plume, phase: Math.random() * Math.PI * 2, erupting: false };
  return g;
}

// --- NEW ANTARCTICA CHARACTER: 3D WALRUS (Huge Ivory Tusks, Whiskered Snout & Flippers!) ---
function createPlayerWalrus() {
  const w = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x7c5d4a, roughness: 0.72 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x9c7b65, roughness: 0.78 });
  const tuskMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.25, metalness: 0.1 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.68, 1.35, 10, 14), skinMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.72;
  w.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 14), skinMat);
  head.position.set(0, 1.05, 0.95);
  w.add(head);

  // Big whiskered snout pads + TWO HUGE IVORY TUSKS!
  [-0.22, 0.22].forEach((sx) => {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), padMat);
    pad.position.set(sx, 0.9, 1.32);
    w.add(pad);

    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.92, 8), tuskMat);
    tusk.rotation.x = Math.PI;
    tusk.position.set(sx * 0.9, 0.42, 1.36);
    w.add(tusk);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), darkMat);
    eye.position.set(sx * 1.1, 1.18, 1.32);
    w.add(eye);
  });

  // Front & back flippers
  const lFlip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.44), skinMat);
  lFlip.position.set(-0.78, 0.22, 0.45);
  w.add(lFlip);
  const rFlip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.44), skinMat);
  rFlip.position.set(0.78, 0.22, 0.45);
  w.add(rFlip);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.55), skinMat);
  tail.position.set(0, 0.25, -1.25);
  w.add(tail);

  w.userData = { type: 'walrus', lFlip, rFlip };
  return w;
}

// --- LEVEL 5 ENTITIES: Ancient Statues & Wrapped Mummies! ---
function createAncientStatueProp(x, z, scale = 1) {
  const st = new THREE.Group();
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xc2a370, roughness: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.6 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2 * scale, 1.6 * scale, 3.2 * scale), sandMat);
  base.position.y = 0.8 * scale;
  st.add(base);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * scale, 1.35 * scale, 5.4 * scale, 8), sandMat);
  body.position.y = 4.3 * scale;
  st.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.7 * scale, 1.9 * scale, 1.7 * scale), sandMat);
  head.position.y = 7.9 * scale;
  st.add(head);
  // Golden Pharaoh headdress & glowing eyes
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4 * scale, 2.2 * scale, 4), goldMat);
  crown.position.y = 9.7 * scale;
  st.add(crown);
  [-0.38, 0.38].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18 * scale, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    eye.position.set(ex * scale, 8.0 * scale, 0.86 * scale);
    st.add(eye);
  });
  st.position.set(x, 0, z);
  st.userData = { type: 'ancientstatue' };
  return st;
}

function createMummyModel(x, z) {
  const m = new THREE.Group();
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0xe7e0c9, roughness: 0.88 });
  const stripMat = new THREE.MeshStandardMaterial({ color: 0xcbc0a1, roughness: 0.92 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.68, 8, 10), wrapMat);
  torso.position.y = 1.25;
  m.add(torso);
  // Bandage wrap rings!
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 6, 12), stripMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.0 + i * 0.18;
    m.add(ring);
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), wrapMat);
  head.position.y = 1.85;
  m.add(head);
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat);
    eye.position.set(ex, 1.88, 0.21);
    m.add(eye);
  });
  // Outstretched zombie-mummy arms!
  const leftArm = new THREE.Group(); leftArm.position.set(-0.34, 1.52, 0);
  const la = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.56, 6, 8), wrapMat);
  la.rotation.x = Math.PI / 2; la.position.z = 0.3; leftArm.add(la);
  const rightArm = new THREE.Group(); rightArm.position.set(0.34, 1.52, 0);
  const ra = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.56, 6, 8), wrapMat);
  ra.rotation.x = Math.PI / 2; ra.position.z = 0.3; rightArm.add(ra);
  m.add(leftArm, rightArm);

  const leftLeg = new THREE.Group(); leftLeg.position.set(-0.14, 0.85, 0);
  const ll = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.62, 6, 8), wrapMat);
  ll.position.y = -0.34; leftLeg.add(ll);
  const rightLeg = new THREE.Group(); rightLeg.position.set(0.14, 0.85, 0);
  const rl = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.62, 6, 8), wrapMat);
  rl.position.y = -0.34; rightLeg.add(rl);
  m.add(leftLeg, rightLeg);

  m.position.set(x, 0, z);
  m.userData = { type: 'mummy', leftArm, rightArm, leftLeg, rightLeg, home: new THREE.Vector3(x, 0, z), phase: Math.random() * Math.PI * 2 };
  return m;
}

// --- LEVEL 6 ENTITIES: Realistic Electric Things, Blue-Purple Electric Creature, Green Electric Things & Realistic Dinosaurs! ---
function createElectricThing(colorHex, backColorHex = null, scale = 1) {
  const g = new THREE.Group();
  const coreMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.75,
    roughness: 0.18,
    metalness: 0.4
  });
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85 * scale, 1), coreMat);
  body.position.y = 1.15 * scale;
  g.add(body);

  // If blue-purple creature, add glowing PURPLE & BLUE electric ridges on its back!
  if (backColorHex) {
    const pMat = new THREE.MeshBasicMaterial({ color: backColorHex });
    const bMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.24 * scale, 0.95 * scale, 5), i % 2 === 0 ? pMat : bMat);
      sp.position.set(((i % 3) - 1) * 0.42 * scale, (1.55 + (i % 2) * 0.25) * scale, -0.55 * scale);
      sp.rotation.x = -0.7;
      g.add(sp);
    }
  }

  // Crackling plasma lightning rings around the electric thing!
  const arc1 = new THREE.Mesh(new THREE.TorusGeometry(1.15 * scale, 0.055 * scale, 6, 20), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  arc1.position.y = 1.15 * scale;
  g.add(arc1);
  const arc2 = new THREE.Mesh(new THREE.TorusGeometry(1.15 * scale, 0.055 * scale, 6, 20), new THREE.MeshBasicMaterial({ color: colorHex }));
  arc2.rotation.x = Math.PI / 2;
  arc2.position.y = 1.15 * scale;
  g.add(arc2);

  g.userData = { arc1, arc2, phase: Math.random() * Math.PI * 2 };
  return g;
}

function createRealisticDinosaur(scale = 1, isElectric = false) {
  const d = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: isElectric ? 0x16a34a : 0x4d5c32,
    emissive: isElectric ? 0x0ea5e9 : 0x000000,
    emissiveIntensity: isElectric ? 0.55 : 0,
    roughness: 0.72
  });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0x9ca36f, roughness: 0.8 });

  // Muscular dinosaur torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55 * scale, 1.35 * scale, 10, 14), skinMat);
  torso.rotation.x = Math.PI / 2.25;
  torso.position.set(0, 1.45 * scale, 0);
  d.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.48 * scale, 10, 10), bellyMat);
  belly.scale.set(0.85, 0.7, 1.6);
  belly.position.set(0, 1.18 * scale, 0.05 * scale);
  d.add(belly);

  // Realistic T-Rex / Raptor neck & fierce jawed head!
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.32 * scale, 0.75 * scale, 8, 10), skinMat);
  neck.rotation.x = 0.45;
  neck.position.set(0, 2.05 * scale, 0.88 * scale);
  d.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.68 * scale, 0.62 * scale, 1.18 * scale), skinMat);
  head.position.set(0, 2.48 * scale, 1.38 * scale);
  d.add(head);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.24 * scale, 0.98 * scale), skinMat);
  jaw.position.set(0, 2.08 * scale, 1.35 * scale);
  jaw.rotation.x = 0.22;
  d.add(jaw);

  // Glowing dino eyes
  [-0.35, 0.35].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 8, 8), new THREE.MeshBasicMaterial({ color: isElectric ? 0x38bdf8 : 0xfacc15 }));
    eye.position.set(ex * scale, 2.6 * scale, 1.48 * scale);
    d.add(eye);
  });

  // Powerful hind dino legs + tiny T-Rex arms + long counter-balance tail!
  const leftLeg = new THREE.Group(); leftLeg.position.set(-0.48 * scale, 1.25 * scale, -0.15 * scale);
  const ll = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * scale, 1.05 * scale, 6, 10), skinMat); ll.position.y = -0.58 * scale; leftLeg.add(ll);
  const rightLeg = new THREE.Group(); rightLeg.position.set(0.48 * scale, 1.25 * scale, -0.15 * scale);
  const rl = new THREE.Mesh(new THREE.CapsuleGeometry(0.24 * scale, 1.05 * scale, 6, 10), skinMat); rl.position.y = -0.58 * scale; rightLeg.add(rl);
  d.add(leftLeg, rightLeg);

  [-0.42, 0.42].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09 * scale, 0.42 * scale, 5, 6), skinMat);
    arm.position.set(ax * scale, 1.55 * scale, 0.65 * scale);
    arm.rotation.x = 0.8;
    d.add(arm);
  });

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38 * scale, 2.5 * scale, 8), skinMat);
  tail.rotation.x = -Math.PI / 2.1;
  tail.position.set(0, 1.35 * scale, -1.9 * scale);
  d.add(tail);

  // Crackling electric lightning halo if electrified!
  let sparkRing = null;
  if (isElectric) {
    sparkRing = new THREE.Mesh(new THREE.TorusGeometry(1.35 * scale, 0.06 * scale, 6, 20), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    sparkRing.position.set(0, 1.5 * scale, 0.2 * scale);
    d.add(sparkRing);
  }

  d.userData = { type: 'electricdino', leftLeg, rightLeg, sparkRing };
  return d;
}

function buildCharacterMesh(charId) {
  if (charId === 'diver') return createPlayerSwimmingDiver();
  if (charId === 'firewolf') return createPlayerFireWolf();
  if (charId === 'lavaeel') return createCrazyLavaEel(0, 0, 0);
  if (charId === 'amazon') return createPlayerAmazonGuy();
  if (charId === 'gorilla') return createGorillaModel(1.0);
  if (charId === 'jaguar') return createJaguarModel();
  if (charId === 'parrot') return createParrotModel();
  if (charId === 'toucan') return createToucanModel();
  if (charId === 'monkey') return createMonkeyModel();
  if (charId === 'frog') return createFrogModel();
  if (charId === 'anaconda') return createAnacondaModel();
  if (charId === 'penguin') return createPenguinModel();
  if (charId === 'seal') return createSealModel();
  if (charId === 'orca') return createOrcaModel();
  if (charId === 'icebird') return createIceBirdModel();
  if (charId === 'walrus') return createPlayerWalrus();
  if (charId === 'iceeel') { const e = createIceEelModel(0, 0); e.position.y = 0; return e; }
  if (charId === 'mummy') return createMummyModel(0, 0);
  if (charId === 'ancientstatue') return createAncientStatueProp(0, 0, 0.35);
  if (charId === 'electricdino') return createRealisticDinosaur(0.75, true);
  if (charId === 'greenelectric') return createElectricThing(0x22c55e, null, 1.0);
  if (charId === 'blueelectric') return createElectricThing(0x2563eb, 0xa855f7, 1.1);
  if (charId === 'shapeshifter') return createPlayerShapeshifter();
  return createPlayerStingray();
}

function triggerShapeshift() {
  if (selectedCharacter !== 'shapeshifter' || gameState !== 'playing' || !player || inSubmarine) return;
  const forms = MORPH_BY_LEVEL[currentLevel] || MORPH_BY_LEVEL[3];
  currentMorphIndex = (currentMorphIndex + 1) % forms.length;
  const form = forms[currentMorphIndex];
  const oldPos = player.position.clone();
  const oldRotY = player.rotation.y;
  levelGroup.remove(player);
  player = buildCharacterMesh(form);
  player.position.copy(oldPos);
  player.rotation.y = oldRotY;
  levelGroup.add(player);
  playWaterTone(480 + currentMorphIndex * 65, 0.22, 0.14);
  const niceNames = {
    shapeshifter: 'Weird Shapeshifter', stingray: 'Stingray', diver: 'Swimming Diver',
    firewolf: 'Fire Wolf', lavaeel: 'Crazy Lava Eel', amazon: 'Amazon Guy',
    gorilla: 'Silverback Gorilla', jaguar: 'Spotted Jaguar', parrot: 'Scarlet Macaw Parrot',
    toucan: 'Toco Toucan', monkey: 'Spider Monkey', frog: 'Emerald Tree Frog', anaconda: 'Giant Anaconda',
    penguin: 'Emperor Penguin', seal: 'Antarctic Seal', orca: 'Killer Whale Orca', iceeel: 'Weird Ice Eel', icebird: 'Realistic Ice Bird',
    walrus: 'Antarctic Walrus', mummy: 'Ancient Mummy', ancientstatue: 'Living Ancient Statue',
    electricdino: 'Electric Baby Dinosaur', greenelectric: 'Green Electric Thing', blueelectric: 'Blue-Purple Electric Thing'
  };
  showActionBanner(`✨ TRANSFORMED INTO: ${niceNames[form]}!! (Press T to morph again!)`);
}

transformBtn.onclick = () => {
  transformBtn.blur();
  triggerShapeshift();
};

// --- Submarine, Seaweeds, Rocks, Beacons ---
function createSubmarine() {
  const sub = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.32, metalness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72, roughness: 0.1 });

  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 2.8, 12, 18), hullMat);
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 1.6;
  sub.add(hull);

  const windowDome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 16), glassMat);
  windowDome.position.set(0, 1.65, 2.15);
  sub.add(windowDome);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 1.1, 14), trimMat);
  tower.position.set(0, 3.0, 0.2);
  sub.add(tower);

  const periscope = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8), trimMat);
  periscope.position.set(0, 3.85, 0.25);
  sub.add(periscope);

  [-1.55, 1.55].forEach((xOff) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.8), trimMat);
    fin.position.set(xOff, 1.5, 0.1);
    sub.add(fin);
  });

  const prop = new THREE.Group();
  prop.position.set(0, 1.6, -2.9);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.35, 0.08), trimMat);
    blade.rotation.z = (i * Math.PI) / 3;
    prop.add(blade);
  }
  sub.add(prop);
  sub.userData = { prop };
  return sub;
}

function createOneEyedSeaweed(x, z, colorPalette, irisColorHex, scale = 1) {
  const group = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 * scale, 1), new THREE.MeshStandardMaterial({ color: 0x333c36, roughness: 0.95 }));
  rock.scale.set(1.2, 0.5, 1.1);
  rock.position.y = 0.12 * scale;
  group.add(rock);

  for (let s = 0; s < 3; s++) {
    const mat = new THREE.MeshStandardMaterial({ color: colorPalette[s % colorPalette.length], roughness: 0.62, side: THREE.DoubleSide });
    const height = (2.7 + (s === 0 ? 0.9 : Math.random() * 0.8)) * scale;
    const segments = 6;
    const offsetX = s === 0 ? 0 : (s === 1 ? -0.35 : 0.35) * scale;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      pts.push(new THREE.Vector3(offsetX + Math.sin(t * 4 + s * 2) * 0.22 * scale, t * height, Math.cos(t * 3.5 + s) * 0.18 * scale));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.075 * scale, 6, false), mat));
    for (let b = 1; b < segments; b++) {
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.24 * scale, 0.82 * scale), mat);
      blade.position.copy(curve.getPoint(b / segments));
      blade.rotation.y = (b * 1.6 + s) % (Math.PI * 2);
      blade.rotation.z = (b % 2 === 0 ? 1 : -1) * 0.6;
      group.add(blade);
    }
  }

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 16, 16), new THREE.MeshStandardMaterial({ map: createIrisTexture(irisColorHex), roughness: 0.12 }));
  eye.rotation.y = -Math.PI / 2;
  const eyeHolder = new THREE.Group();
  eyeHolder.position.set(0, 1.55 * scale, 0.18 * scale);
  eyeHolder.add(eye);
  group.add(eyeHolder);

  group.position.set(x, 0, z);
  group.userData = { eyeHolder, fallen: false, fallTimer: 0 };
  return group;
}

function createRock(x, z, scale = 1) {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4 * scale, 1), new THREE.MeshStandardMaterial({ color: 0x3b4240, roughness: 0.92 }));
  rock.scale.set(1.1 + Math.random() * 0.5, 0.9 + Math.random() * 0.7, 1.0 + Math.random() * 0.5);
  rock.position.set(x, 1.2 * scale, z);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  return rock;
}

function createBeacon(colorHex, x, z, tall = 42) {
  const group = new THREE.Group();
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, tall, 16, 1, true), new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
  beam.position.y = tall / 2;
  group.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.8, 28), new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  group.add(ring);
  group.position.set(x, 0, z);
  return group;
}

// --- LEVEL 1 WATER BOSS ---
function createBlueTentacle(baseX, baseZ, angle) {
  const root = new THREE.Group();
  root.position.set(baseX, 0, baseZ);
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.1 });
  const suckerMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.4 });
  const joints = [];
  let parent = root;
  for (let i = 0; i < 6; i++) {
    const joint = new THREE.Group();
    joint.position.y = i === 0 ? 0 : 1.75;
    const rBot = 0.62 - i * 0.075;
    const rTop = 0.54 - i * 0.075;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 1.85, 10), blueMat);
    seg.position.y = 0.9;
    joint.add(seg);
    const sucker = new THREE.Mesh(new THREE.SphereGeometry(rBot * 0.35, 8, 8), suckerMat);
    sucker.position.set(0, 0.9, rBot * 0.85);
    joint.add(sucker);
    parent.add(joint);
    joints.push(joint);
    parent = joint;
  }
  root.userData = { joints, angle, phase: Math.random() * Math.PI * 2, stuck: false };
  return root;
}

function createCrazyBlueOctopusHead(x, z) {
  const head = new THREE.Group();
  const blueMat = new THREE.MeshStandardMaterial({ map: createOctopusSkinTexture(), roughness: 0.28, metalness: 0.1 });
  const darkBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4 });
  const barnacleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const mouthInsideMat = new THREE.MeshBasicMaterial({ color: 0x3b0714 });
  const toothMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.5, 24, 20), blueMat);
  dome.scale.set(1.08, 1.32, 1.05);
  dome.position.y = 4.6;
  head.add(dome);

  for (let i = 0; i < 10; i++) {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.55 + (i % 3) * 0.22, 10, 10), i % 3 === 0 ? barnacleMat : darkBlueMat);
    const a = (i / 10) * Math.PI * 2;
    bump.position.set(Math.cos(a) * 2.8, 5.4 + (i % 3) * 0.7, Math.sin(a) * 2.4);
    head.add(bump);
  }

  const siphon = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.1, 10), darkBlueMat);
  siphon.rotation.z = Math.PI / 2.4;
  siphon.position.set(-2.9, 2.7, 1.2);
  head.add(siphon);

  const leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.5, 6, 8), blueMat);
  leftBrow.rotation.z = -0.35;
  leftBrow.position.set(-1.55, 4.75, 2.85);
  head.add(leftBrow);

  const rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.3, 6, 8), blueMat);
  rightBrow.rotation.z = 0.42;
  rightBrow.position.set(1.45, 4.65, 2.85);
  head.add(rightBrow);

  const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 16), new THREE.MeshStandardMaterial({ map: createIrisTexture('#fde047'), roughness: 0.08 }));
  eyeLeft.rotation.y = -Math.PI / 2;
  eyeLeft.position.set(-1.55, 3.65, 2.95);
  head.add(eyeLeft);

  const eyeRight = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 16), new THREE.MeshStandardMaterial({ map: createIrisTexture('#facc15'), roughness: 0.08 }));
  eyeRight.rotation.y = -Math.PI / 2;
  eyeRight.position.set(1.45, 3.75, 3.0);
  head.add(eyeRight);

  const mouth = new THREE.Group();
  mouth.position.set(0, 1.85, 2.95);
  const mouthCavity = new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 14), mouthInsideMat);
  mouthCavity.scale.set(0.95, 1.25, 0.55);
  mouth.add(mouthCavity);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 10), tongueMat);
  tongue.scale.set(1.0, 0.5, 0.8);
  tongue.position.set(0, -0.75, 0.35);
  mouth.add(tongue);
  for (let t = -2; t <= 2; t++) {
    const topTooth = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 5), toothMat);
    topTooth.position.set(t * 0.42, 1.1, 0.52);
    topTooth.rotation.x = Math.PI;
    mouth.add(topTooth);
    const botTooth = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 5), toothMat);
    botTooth.position.set(t * 0.42, -1.15, 0.52);
    mouth.add(botTooth);
  }
  mouth.scale.set(1.0, 0.12, 0.8);
  head.add(mouth);

  const sandBase = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 5.2, 2.2, 16), new THREE.MeshStandardMaterial({ color: 0x8b7d5b, roughness: 0.95 }));
  sandBase.position.y = 0.6;
  head.add(sandBase);

  head.position.set(x, -9.5, z);
  head.userData = { mouth, sandBase, state: 'hidden', timer: 0 };
  return head;
}

function createBlueRocket(x, z) {
  const rocket = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.5 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x38bdf8, emissiveIntensity: 0.65, roughness: 0.2, metalness: 0.5 });
  const bandMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const finMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35, metalness: 0.5 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.9, 14), hullMat);
  body.position.y = 1.0;
  rocket.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14), bandMat);
  band.position.y = 1.55;
  rocket.add(band);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 14), noseMat);
  nose.position.y = 2.38;
  rocket.add(nose);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.55), finMat);
    fin.position.set(Math.cos(a) * 0.44, 0.38, Math.sin(a) * 0.44);
    fin.rotation.y = -a + Math.PI / 2;
    rocket.add(fin);
  }
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.28, 10), finMat);
  nozzle.position.y = -0.05;
  rocket.add(nozzle);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.45, 10), flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = -0.85;
  rocket.add(flame);

  rocket.position.set(x, 0.5, z);
  rocket.userData = { targetY: 4.5 + Math.random() * 1.1 };
  return rocket;
}

// --- LEVEL 2 ENTITIES: Lava Eels, Giant Hand, Fire Boss, Meteors ---
function createCrazyLavaEel(x, z, y = 0) {
  const eel = new THREE.Group();
  const magmaMat = new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0xea580c, emissiveIntensity: 0.8, roughness: 0.3 });
  const glowFinMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.95, roughness: 0.2 });

  const segs = [];
  const fins = [];
  for (let i = 0; i < 8; i++) {
    const r = 0.48 - i * 0.045;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), magmaMat.clone());
    seg.scale.set(1.0, 0.95, 1.35);
    seg.position.set(0, 0.7, -i * 0.72);
    eel.add(seg);
    segs.push(seg);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55 - i * 0.04, 5), glowFinMat.clone());
    fin.position.set(0, r + 0.25, 0);
    seg.add(fin);
    fins.push(fin);
  }

  const eyes = [];
  [-0.24, 0.24].forEach((xOff, idx) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(idx === 0 ? 0.18 : 0.23, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    eye.position.set(xOff, 0.22, 0.38);
    segs[0].add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    pupil.position.set(0, 0, 0.14);
    eye.add(pupil);
    eyes.push({ eye, pupil });
  });

  eel.position.set(x, y, z);
  eel.userData = { segs, fins, eyes, center: new THREE.Vector3(x, y, z), phase: Math.random() * Math.PI * 2, state: 'alive', timer: 0, vy: 0 };
  return eel;
}

function turnEelPurpleDead(eel) {
  const xTex = createXEyeTexture();
  eel.userData.segs.forEach((seg) => {
    seg.material.color.setHex(0x9333ea);
    seg.material.emissive.setHex(0x6b21a8);
    seg.material.emissiveIntensity = 0.65;
  });
  eel.userData.fins.forEach((fin) => {
    fin.material.color.setHex(0xc084fc);
    fin.material.emissive.setHex(0x9333ea);
  });
  eel.userData.eyes.forEach(({ eye, pupil }) => {
    pupil.visible = false;
    eye.material = new THREE.MeshBasicMaterial({ map: xTex });
    eye.rotation.y = -Math.PI / 2;
  });
}

function createGiantHand() {
  const hand = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x292524, emissive: 0x7c2d12, emissiveIntensity: 0.35, roughness: 0.85 });
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 28, 12), rockMat);
  arm.position.y = 18;
  hand.add(arm);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.5, 8.5), rockMat);
  palm.position.y = 3.5;
  hand.add(palm);
  [[-3.4, -2.5], [-1.7, -3.5], [0.2, -3.6], [2.2, -3.2], [3.8, 1.5]].forEach(([fx, fz]) => {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 4.8, 6, 8), rockMat);
    finger.position.set(fx, -1.2, fz);
    finger.rotation.x = fz < 0 ? -0.25 : 0.35;
    hand.add(finger);
  });
  return hand;
}

function createLavaGiantBoss(x, y, z) {
  const boss = new THREE.Group();
  const lavaMat = new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0xff3b00, emissiveIntensity: 0.95, roughness: 0.25 });
  const crackedRockMat = new THREE.MeshStandardMaterial({ map: createCrackedLavaArmorTexture(), emissive: 0xd93800, emissiveIntensity: 0.55, roughness: 0.78 });
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  const glowYellowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const dripMat = new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.88 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(3.4, 5.2, 10, 14), lavaMat);
  torso.position.y = 7.2;
  boss.add(torso);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(2.35, 1), crackedRockMat);
  head.position.set(0, 12.2, 0.4);
  boss.add(head);
  [-1.6, 1.6].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.2, 7), obsidianMat);
    horn.position.set(hx, 14.3, 0.2);
    horn.rotation.z = hx > 0 ? -0.45 : 0.45;
    boss.add(horn);
  });
  const crownFlame = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.0, 7), dripMat);
  crownFlame.position.set(0, 14.8, 0.1);
  boss.add(crownFlame);
  [-0.85, 0.85].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), glowYellowMat);
    eye.position.set(ex, 12.6, 2.35);
    boss.add(eye);
  });
  const grin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 0.6), glowYellowMat);
  grin.position.set(0, 11.2, 2.25);
  boss.add(grin);
  [-5.2, 5.2].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 5.8, 8, 10), lavaMat);
    arm.position.set(ax, 7.6, 0.6);
    arm.rotation.z = ax > 0 ? -0.25 : 0.25;
    boss.add(arm);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.4, 6), obsidianMat);
    spike.position.set(ax * 0.92, 11.2, 0.2);
    spike.rotation.z = ax > 0 ? -0.45 : 0.45;
    boss.add(spike);
    const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 4.6, 8), dripMat);
    drip.position.set(ax * 1.12, 2.3, 1.0);
    boss.add(drip);
  });
  [-2.0, 2.0].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 4.2, 8, 10), lavaMat);
    leg.position.set(lx, 2.6, 0);
    boss.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 3.0), obsidianMat);
    foot.position.set(lx, 0.55, 0.6);
    boss.add(foot);
  });

  const armorChunks = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(2.05, 0), crackedRockMat);
    chunk.position.set(Math.cos(a) * 3.3, 5.0 + (i % 3) * 2.2, Math.sin(a) * 3.0);
    boss.add(chunk);
    armorChunks.push(chunk);
  }
  boss.position.set(x, y, z);
  boss.visible = false;
  boss.userData = { armorChunks, tumbleTimer: 0, hits: 0 };
  return boss;
}

function createMeteorProjectile(startPos, targetPos, isLavaMeteor = false) {
  const mat = new THREE.MeshStandardMaterial({
    color: isLavaMeteor ? 0xfacc15 : 0xff4500,
    emissive: isLavaMeteor ? 0xff5500 : 0xd93800,
    emissiveIntensity: 1.0,
    roughness: 0.4
  });
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), mat);
  m.position.copy(startPos);
  const dir = new THREE.Vector3().subVectors(targetPos, startPos).normalize();
  m.userData = { dir, speed: 52, life: 0 };
  return m;
}

// --- Game State ---
let levelGroup = new THREE.Group();
scene.add(levelGroup);

let gameState = 'menu';
let currentLevel = 1;
let stage = 'find_purple';
let l2Stage = 'l2_approach';

let player = null;
let submarine = null;
let inSubmarine = false;
let subTugs = 0;
let sandMound = null;
let playerVelY = 0;
let onGround = true;

let allEyeSeaweeds = [];
let bossCoralGuys = [];
let bossTentacles = [];
let bossHead = null;
let blueRockets = [];
let rocketsHeld = 0;
let tentaclesSquished = 0;

let sandParticles = [];
let bigBubbles = [];
let crackLeftWall = null;
let crackRightWall = null;
let crackGlow = null;
let crackOpenAmount = 0;

let purpleBeacon = null;
let greenBeacon = null;
let hugeBeacon = null;
let subBeacon = null;
let middleTugBeacon = null;

let sceneSinging = false;
let swackTimer = 0;
let rocketSpawnTimer = 0;

let lavaEels = [];
let lowerLavaEels = [];
let deadPurpleCount = 0;
let lavaDriftStreams = [];
let waterfallBits = [];
let grabbedBit = null;
let lavaWaveMesh = null;
let landPieceMesh = null;
let giantHand = null;
let grabbedChunk = null;
let spreadingLavaPool = null;
let handTimer = 0;
let waveLaunchTimer = 0;
let l2EntranceBeacon = null;
let fireSparks = [];

const moltenCenter = new THREE.Vector3(0, -28, -285);
let moltenFloorLava = null;
let moltenRing = null;
let burningBlock = null;
let bossEel = null;
let twoLavaHands = [];
let lavaGiantBoss = null;
let playerLandShield = null;
let meteorProjectiles = [];
let circlingLandPiece = null;
let finalVortex = null;
let l2SceneTimer = 0;
let meteorCooldown = 0;

// Level 3 (Amazon Jungle) animals & Pond!
let jungleGorillas = [];
let jungleJaguars = [];
let jungleParrots = [];
let jungleMonkeys = [];
let jungleFrogs = [];
let jungleAnacondas = [];
let jungleIguanas = [];
let swingingMonkeys = [];
let jungleTrees = [];
let activeSwingVine = null;
let isVineSwinging = false;
let vineSwingAngle = 0;
let vineSwingDir = 0;
let vineAnchor = null;
let pondLilyPads = [];
let pondSwimRipple = null;
const amazonPondCenter = new THREE.Vector3(16, 0, 8);
const amazonPondRadius = 15.5;

// Level 3 Mystery & Ancient Forest Statue Boss state
let l3Stage = 'zone1';
let tikiCat = null;
let statueBoss = null;
let statueArenaCenter = new THREE.Vector3(0, 32, -370);
let l3Blasts = [];
let l3SceneTimer = 0;
let l3BlastCooldown = 0;
let fadingSpirits = [];

// Level 4 (Southern Antarctica — Ice Level) state
let l4Stage = 'l4_geyser'; // l4_geyser -> l4_sky_ice -> l4_rescue -> l4_castle_star -> l4_door -> l4_orca_eel -> l4_saved
let iceGeysers = [];
let hugeCenterGeyser = null;
let rotatingIcePlatform = null;
let iceSculpture = null;
let trappedPenguins = [];
let trappedSeal = null;
let trappedOrca = null;
let connectedChainsMesh = null;
let chainsRemoved = false;
let birdCages = [];
let freedAnimalsCount = 0;
let freedCagesCount = 0;
let iceEels = [];
let penguins = [];
let seals = [];
let walruses = [];
let orcas = [];
let snowBirds = [];

// Level 4 Upward Ice Bridge, Ice Castle, Magical Ice Star, Arrow Door & Huge Orca-Eel Boss!
const iceCastleY = 24;
const iceCastleCenter = new THREE.Vector3(0, iceCastleY, -155);
const orcaEelArenaCenter = new THREE.Vector3(0, iceCastleY, -238);
let magicalIceStar = null;
let iceStarSpots = [];
let doorArrow = null;
let castleDoorPos = new THREE.Vector3(0, iceCastleY, -184);
let hugeOrcaEel = null;
let l4Blasts = [];
let l4BlastCooldown = 0;

// Level 5 (Ancient Temple, Bathroom Paper Towel, Unwrapped Mummy & Moving Face Statue Boss!)
let l5Stage = 'l5_entrance'; // l5_entrance -> l5_fall -> l5_bathroom -> l5_mummy -> l5_cage_flip -> l5_face_boss -> l5_won
let ancientMummies = [];
let l5PaperTowel = null;
let l5SecretDoor = null;
let l5UnwrappedMummy = null;
let l5MummyWrap = null;
let l5MummyUnwrapped = false;
let l5Cage = null;
let l5BigBlockPos = new THREE.Vector3(0, 0, -28);
let l5Pipe = null;
let l5FaceBoss = null;
let l5Blasts = [];
let l5Timer = 0;
let l5BlastCooldown = 0;
const l5BathCenter = new THREE.Vector3(0, -32, -85);
const l5BossCenter = new THREE.Vector3(0, 18, -160);

// Level 6 (Electric World) state
let l6Stage = 'l6_run'; // l6_run -> l6_stomp -> l6_egg -> l6_dino_chase -> l6_big_dino -> l6_swamp -> l6_crazy_swarm -> l6_won
let l6ElectricThings = [];
let l6BlueThing = null;
let l6LittleThing = null;
let l6GreenThings = [];
let l6Egg = null;
let l6BabyDino = null;
let l6BigDino = null;
let l6SwampPos = new THREE.Vector3(0, 0, -135);
let l6CrazySwarm = [];
let l6Blasts = [];
let l6BlastCooldown = 0;
let l6PassedCount = 0;
let l6SwarmDefeated = 0;
let l6Timer = 0;

const blueCenterPos = new THREE.Vector3(0, 0, 74);
const purpleCenterPos = new THREE.Vector3(-74, 0, 10);
const greenCenterPos = new THREE.Vector3(74, 0, -10);
const hugeCenterPos = new THREE.Vector3(0, 0, -76);
const subStartPos = new THREE.Vector3(0, 0, -108);
const crackZ = -200;
const bossCenter = new THREE.Vector3(0, 0, -252);

function spawnSandBurst(x, y, z, count = 10) {
  const sandMat = new THREE.MeshBasicMaterial({ color: 0xc2b280, transparent: true, opacity: 0.75 });
  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.25 + Math.random() * 0.35, 6, 6), sandMat);
    p.position.set(x + (Math.random() - 0.5) * 2.5, y + Math.random() * 0.8, z + (Math.random() - 0.5) * 2.5);
    p.userData = { vx: (Math.random() - 0.5) * 9, vy: 4 + Math.random() * 6, vz: (Math.random() - 0.5) * 9, life: 0, maxLife: 1.1 };
    levelGroup.add(p);
    sandParticles.push(p);
  }
}

function spawnBigBubble(x, z) {
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.65 + Math.random() * 0.95, 12, 12), new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, roughness: 0.05 }));
  b.position.set(x + (Math.random() - 0.5) * 32, 0.5, z + (Math.random() - 0.5) * 32);
  b.userData = { vy: 3.5 + Math.random() * 3.5 };
  levelGroup.add(b);
  bigBubbles.push(b);
}

// --- Input ---
const keys = {};
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') e.preventDefault();
  const wasDown = keys[e.code];
  keys[e.code] = true;

  if (e.code === 'KeyT' && !wasDown && gameState === 'playing') {
    triggerShapeshift();
    return;
  }

  if (e.code === 'Space' && !wasDown && gameState === 'playing') {
    if (currentLevel === 2) {
      if (l2Stage === 'l2_grab_bit') {
        l2Stage = 'l2_waterfall_fall';
        grabbedBit = waterfallBits[0];
        grabbedBit.position.set(0, -1, -60);
        playWaterTone(440, 0.22, 0.14);
        showActionBanner('YOU GRABBED A WEIRD BIT! Falling down the HUGE LAVA WATERFALL!!');
        updateHUD();
        return;
      }
      if (l2Stage === 'l2_lava_wave') {
        l2Stage = 'l2_wave_launch';
        waveLaunchTimer = 0;
        playWaterTone(660, 0.35, 0.16);
        showActionBanner('WHOA!! THE LAVA WAVE LAUNCHED YOU UPWARDS BACK ONTO LAND!!');
        updateHUD();
        return;
      }
      if (l2Stage === 'l2_molten_block') {
        if (Math.hypot(player.position.x - burningBlock.position.x, player.position.z - burningBlock.position.z) < 16) {
          l2Stage = 'l2_two_hands';
          l2SceneTimer = 0;
          burningBlock.scale.set(1.12, 0.82, 1.12);
          bossEel.visible = true;
          bossEel.position.set(burningBlock.position.x, -26, burningBlock.position.z + 5);
          twoLavaHands.forEach((h) => { h.visible = true; });
          playWaterTone(180, 0.45, 0.16);
          showActionBanner('CRACK!! An Eel jumps out & TWO HUGE LAVA HANDS grab it! Press SPACE to throw your Land Piece!');
          updateHUD();
        } else {
          showActionBanner('Skate closer to the huge burning cracked block and press SPACE!');
        }
        return;
      }
      if (l2Stage === 'l2_two_hands') {
        l2Stage = 'l2_boss_reveal';
        l2SceneTimer = 0;
        twoLavaHands.forEach((h) => { h.visible = false; });
        bossEel.visible = false;
        burningBlock.visible = false;
        lavaGiantBoss.visible = true;
        lavaGiantBoss.position.set(moltenCenter.x, -42, moltenCenter.z - 16);
        if (!playerLandShield) {
          playerLandShield = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65, 1), new THREE.MeshStandardMaterial({ color: 0x78716c, transparent: true, opacity: 0.48, roughness: 0.85 }));
          playerLandShield.position.y = 1.25;
          player.add(playerLandShield);
        }
        playWaterTone(120, 0.6, 0.18);
        showActionBanner('HAND FROZE UP!! THE HUGE LAVA BOSS RISES & YOUR LAND PIECE SHIELDS YOUR WHOLE BODY!');
        updateHUD();
        return;
      }
      if (l2Stage === 'l2_boss_fight' && meteorCooldown <= 0) {
        meteorCooldown = 0.35;
        const isLavaMeteor = lavaGiantBoss.userData.hits >= 3;
        const m = createMeteorProjectile(
          new THREE.Vector3(player.position.x, player.position.y + 2.0, player.position.z),
          new THREE.Vector3(lavaGiantBoss.position.x, lavaGiantBoss.position.y + 6.5, lavaGiantBoss.position.z),
          isLavaMeteor
        );
        levelGroup.add(m);
        meteorProjectiles.push(m);
        playWaterTone(isLavaMeteor ? 520 : 340, 0.18, 0.14);
        return;
      }
      if (l2Stage === 'l2_ring_finish') {
        l2Stage = 'l2_boss_sink';
        l2SceneTimer = 0;
        circlingLandPiece.visible = true;
        finalVortex.visible = true;
        playWaterTone(740, 0.4, 0.16);
        showActionBanner('LAND PIECE CIRCLING THE RING!! THE VORTEX IS PULLING THE FULL-LAVA BOSS DOWN!!');
        updateHUD();
        return;
      }
      return;
    }

    if (stage === 'tug_sub') {
      subTugs++;
      playWaterTone(220 + subTugs * 45, 0.16, 0.12);
      spawnSandBurst(submarine.position.x, 0.6, submarine.position.z, 14);
      submarine.rotation.z = (subTugs % 2 === 0 ? 1 : -1) * 0.24;
      showActionBanner(`TUGGING SUBMARINE OUT OF SAND! (${subTugs} / 7) — Keep pressing SPACE!`);
      if (subTugs >= 7) {
        stage = 'drive_to_crack';
        submarine.rotation.set(0, Math.PI, 0);
        submarine.position.y = 1.2;
        if (sandMound) sandMound.visible = false;
        spawnSandBurst(submarine.position.x, 1.0, submarine.position.z, 35);
        playWaterTone(660, 0.35, 0.14);
        showActionBanner('');
        goalText.textContent = 'YOU BROKE FREE! Drive the Submarine north past the rocks & singing corals to the CRACK!';
        updateHUD();
      }
      return;
    }

    if (stage === 'boss_tug') {
      const activeObj = inSubmarine ? submarine : player;
      if (Math.hypot(activeObj.position.x - bossCenter.x, activeObj.position.z - bossCenter.z) < 9.5) {
        stage = 'boss_rockets';
        if (middleTugBeacon) middleTugBeacon.visible = false;
        bossHead.userData.state = 'jumping';
        bossHead.userData.timer = 0;
        spawnSandBurst(bossCenter.x, 1.5, bossCenter.z, 45);
        playWaterTone(160, 0.45, 0.18);
        showActionBanner('WHOA!! THE CRAZY BLUE OCTOPUS HEAD JUMPED OUT!!');
        goalText.textContent = 'Press SPACE to JUMP & grab 3 BLUE ROCKETS, then touch a crazy tentacle to SQUISH IT! (Do all 8!)';
        updateHUD();
        for (let i = 0; i < 24; i++) spawnBigBubble(bossCenter.x, bossCenter.z);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const r = 13 + Math.random() * 14;
          const rocket = createBlueRocket(bossCenter.x + Math.cos(a) * r, bossCenter.z + Math.sin(a) * r);
          levelGroup.add(rocket);
          blueRockets.push(rocket);
        }
      } else {
        showActionBanner('Go into the glowing MIDDLE circle and press SPACE to TUG!');
      }
      return;
    }

    // Level 6 Special SPACE Actions (Stomp Little Electric Thing -> Cook/Hatch Egg -> Blast Crazy Electric Swarm!)
    if (currentLevel === 6 && player) {
      if (l6Stage === 'l6_stomp' && l6LittleThing) {
        if (Math.hypot(player.position.x - l6LittleThing.position.x, player.position.z - l6LittleThing.position.z) < 8.5) {
          l6Stage = 'l6_egg';
          l6LittleThing.visible = false;
          // Hits the Blue-Purple Thing -> Creates GREEN Electric Things & spawns the Dinosaur Egg!
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const gt = createElectricThing(0x22c55e, null, 1.05);
            gt.position.set(l6BlueThing.position.x + Math.cos(a) * 10, 0, l6BlueThing.position.z + Math.sin(a) * 10);
            levelGroup.add(gt);
            l6GreenThings.push(gt);
          }
          if (l6Egg) l6Egg.visible = true;
          playWaterTone(660, 0.35, 0.16);
          showActionBanner('ZAP!! You stomped it into the Blue-Purple Thing & created GREEN Electric Things! Find the EGG & press SPACE to cook it!');
          goalText.textContent = 'Walk to the Dinosaur Egg and press SPACE to cook it on a Green Electric Thing!';
          updateHUD();
          return;
        }
      }
      if (l6Stage === 'l6_egg' && l6Egg && l6Egg.visible) {
        if (Math.hypot(player.position.x - l6Egg.position.x, player.position.z - l6Egg.position.z) < 9.0) {
          l6Stage = 'l6_dino_chase';
          l6Timer = 0;
          l6Egg.visible = false;
          l6BabyDino.visible = true;
          l6BabyDino.position.set(l6Egg.position.x, 0, l6Egg.position.z);
          // Loud Dinosaur Roar sound!
          playWaterTone(110, 0.55, 0.2);
          setTimeout(() => playWaterTone(85, 0.6, 0.2), 160);
          showActionBanner('CRACK-ZAP!! The Electric Thing wrapped around the Egg & hatched an ELECTRIC BABY DINOSAUR! RUN NORTH to the Electric Swamp!');
          goalText.textContent = 'RUN! The Electric Baby Dinosaur is chasing you—head north toward the glowing Electric Swamp!';
          updateHUD();
          return;
        }
      }
      if (l6Stage === 'l6_crazy_swarm' && l6BlastCooldown <= 0) {
        l6BlastCooldown = 0.3;
        // Blast nearest crazy electric thing!
        let target = l6CrazySwarm.find((c) => c.visible);
        if (target) {
          const startPos = new THREE.Vector3(player.position.x, player.position.y + 1.8, player.position.z);
          const targetPos = new THREE.Vector3(target.position.x, 1.5, target.position.z);
          const blast = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          blast.position.copy(startPos);
          blast.userData = { dir: new THREE.Vector3().subVectors(targetPos, startPos).normalize(), speed: 52, life: 0 };
          levelGroup.add(blast);
          l6Blasts.push(blast);
          playWaterTone(580, 0.14, 0.12);
          return;
        }
      }
    }

    // Level 5 Special SPACE Actions (Pull Paper Towel -> Throw Unwrapped Mummy in Cage -> Blast Moving Face Statue Boss!)
    if (currentLevel === 5 && player) {
      if (l5Stage === 'l5_bathroom' && l5PaperTowel) {
        if (Math.hypot(player.position.x - l5PaperTowel.position.x, player.position.z - l5PaperTowel.position.z) < 8.5) {
          // Pulling the paper towel sticking out of the door UNWRAPS the Mummy, PULLS it out, and opens the door!
          l5Stage = 'l5_mummy';
          l5MummyUnwrapped = true;
          l5PaperTowel.visible = false;
          if (l5SecretDoor) l5SecretDoor.visible = false;
          if (l5MummyWrap) l5MummyWrap.visible = false;
          if (l5UnwrappedMummy && l5UnwrappedMummy.userData.bandagePile) l5UnwrappedMummy.userData.bandagePile.visible = true;
          if (l5UnwrappedMummy) l5UnwrappedMummy.position.set(-2, l5BathCenter.y, l5BathCenter.z - 13);
          playWaterTone(660, 0.3, 0.16);
          showActionBanner('HAHA!! PULLING THE PAPER TOWEL UNWRAPPED THE MUMMY & PULLED HIM RIGHT THROUGH THE DOOR!! Press SPACE to throw him in the Cage!');
          goalText.textContent = 'Press SPACE near the unwrapped Mummy to throw him into the Cage!';
          updateHUD();
          return;
        } else {
          showActionBanner('Walk up to the little paper towel sticking out of the closed door and press SPACE to pull it!');
          return;
        }
      }
      if (l5Stage === 'l5_mummy' && l5UnwrappedMummy) {
        if (Math.hypot(player.position.x - l5UnwrappedMummy.position.x, player.position.z - l5UnwrappedMummy.position.z) < 10) {
          if (!l5MummyUnwrapped) {
            // Step 1: UNWRAP the Mummy so all its bandages fall off!
            l5MummyUnwrapped = true;
            if (l5MummyWrap) l5MummyWrap.visible = false;
            if (l5UnwrappedMummy.userData.bandagePile) l5UnwrappedMummy.userData.bandagePile.visible = true;
            playWaterTone(680, 0.28, 0.15);
            showActionBanner('WHOA!! YOU UNWRAPPED THE MUMMY!! Now press SPACE again to throw it in the Cage!');
            goalText.textContent = 'Press SPACE again to throw the unwrapped Mummy into the Cage!';
            updateHUD();
            return;
          }
          // Step 2: Throw him in the Cage -> reveals ANOTHER PIPE you go near to get sucked up!
          l5Stage = 'l5_pipe_wait';
          l5UnwrappedMummy.position.copy(l5Cage.position);
          if (l5Pipe) l5Pipe.visible = true;
          playWaterTone(360, 0.3, 0.15);
          showActionBanner('THREW HIM IN THE CAGE!! Now go near the glowing PIPE next to the cage!');
          goalText.textContent = 'Walk near the glowing Pipe next to the Cage!';
          updateHUD();
          return;
        } else {
          showActionBanner('Walk closer to the Mummy and press SPACE!');
          return;
        }
      }
      if (l5Stage === 'l5_face_boss' && l5FaceBoss && l5BlastCooldown <= 0) {
        l5BlastCooldown = 0.35;
        const startPos = new THREE.Vector3(player.position.x, player.position.y + 1.8, player.position.z);
        const targetPos = new THREE.Vector3(l5FaceBoss.position.x, l5FaceBoss.position.y + 5.5, l5FaceBoss.position.z);
        const blast = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        blast.position.copy(startPos);
        blast.userData = { dir: new THREE.Vector3().subVectors(targetPos, startPos).normalize(), speed: 48, life: 0 };
        levelGroup.add(blast);
        l5Blasts.push(blast);
        playWaterTone(480, 0.16, 0.12);
        return;
      }
    }

    // Level 4 Special SPACE Actions: Hit Ice Sculpture OR Open Ice Bird Cages!
    if (currentLevel === 4 && player) {
      if (l4Stage === 'l4_sky_ice' && iceSculpture) {
        const scWorld = new THREE.Vector3();
        iceSculpture.getWorldPosition(scWorld);
        if (Math.hypot(player.position.x - scWorld.x, player.position.z - scWorld.z) < 9.5) {
          // CRASH!! Shatter Ice Sculpture -> everyone drops down to the main ice shelf!
          iceSculpture.visible = false;
          l4Stage = 'l4_rescue';
          playWaterTone(160, 0.45, 0.18);

          // Move Penguins & Seal down to the ice shelf WITH THEIR CHAINS STILL CONNECTED TOGETHER!
          chainsRemoved = false;
          trappedPenguins.forEach((p, idx) => {
            rotatingIcePlatform.remove(p);
            levelGroup.add(p);
            p.rotation.z = 0;
            p.position.set(-10 + idx * 10, 0, -4);
            p.userData.rescued = false;
          });
          if (trappedSeal) {
            rotatingIcePlatform.remove(trappedSeal);
            levelGroup.add(trappedSeal);
            trappedSeal.position.set(0, 0, 5);
            trappedSeal.userData.rescued = false;
          }
          // Visible connected chain bars linking the fallen Penguins & Seal together!
          const linkMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.3 });
          connectedChainsMesh = new THREE.Group();
          const bar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 20, 8), linkMat);
          bar1.rotation.z = Math.PI / 2;
          bar1.position.set(0, 0.35, -4);
          connectedChainsMesh.add(bar1);
          const bar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.5, 8), linkMat);
          bar2.rotation.x = Math.PI / 2;
          bar2.position.set(0, 0.35, 0.5);
          connectedChainsMesh.add(bar2);
          levelGroup.add(connectedChainsMesh);

          if (trappedOrca) {
            rotatingIcePlatform.remove(trappedOrca);
            levelGroup.add(trappedOrca);
            trappedOrca.rotation.z = Math.PI / 2; // Lying fainted on its side until pushed in water!
            trappedOrca.position.set(22, 0.8, 4);
            trappedOrca.userData.rescued = false;
            trappedOrca.userData.swimAngle = 0;
          }
          birdCages.forEach((c, idx) => {
            rotatingIcePlatform.remove(c);
            levelGroup.add(c);
            c.position.set(-16 + idx * 16, 0, 18);
            c.userData.opened = false;
          });

          player.position.set(0, 18, 26);
          playerVelY = -4;
          showActionBanner('CRASH!! Their chains are still connected! Walk to the Seal & press SPACE to PULL OFF the chains! Push the Orca into the water!');
          goalText.textContent = 'Press SPACE by the Seal to pull off the chains, push everyone into the water, and open the 3 Bird Cages!';
          updateHUD();
          return;
        }
      }
      if (l4Stage === 'l4_rescue') {
        // 1. Pull & take off the connected chains from the Seal & Penguins!
        if (!chainsRemoved && trappedSeal && Math.hypot(player.position.x - trappedSeal.position.x, player.position.z - trappedSeal.position.z) < 8.5) {
          chainsRemoved = true;
          if (connectedChainsMesh) connectedChainsMesh.visible = false;
          if (trappedSeal.userData.tailChain) trappedSeal.userData.tailChain.visible = false;
          trappedPenguins.forEach((p) => { if (p.userData.footChain) p.userData.footChain.visible = false; });
          playWaterTone(620, 0.3, 0.16);
          showActionBanner('YOU PULLED THE CHAINS RIGHT OFF THE SEAL & PENGUINS!! Now push them & the Orca into the water!');
          updateHUD();
          return;
        }
        // 2. Open Bird Cages!
        for (let i = 0; i < birdCages.length; i++) {
          const cage = birdCages[i];
          if (!cage.userData.opened && Math.hypot(player.position.x - cage.position.x, player.position.z - cage.position.z) < 6.5) {
            cage.userData.opened = true;
            cage.userData.bars.visible = false;
            freedCagesCount++;
            playWaterTone(760, 0.25, 0.14);
            showActionBanner(`OPENED A BIRD CAGE!! Little Ice Birds are flying free! (${freedCagesCount} / ${birdCages.length})`);
            updateHUD();
            return;
          }
        }
      }
      // 3. Hit the Magical Ice Star inside the Ice Castle (gets BIGGER on each hit until HUGE -> falls apart into ice spots!)
      if (l4Stage === 'l4_castle_star' && magicalIceStar && l4BlastCooldown <= 0) {
        if (Math.hypot(player.position.x - magicalIceStar.position.x, player.position.z - magicalIceStar.position.z) < 18) {
          l4BlastCooldown = 0.35;
          magicalIceStar.userData.hits++;
          const h = magicalIceStar.userData.hits;
          const newScale = 1.0 + h * 0.72; // Gets BIGGER & BIGGER each hit until HUGE!
          magicalIceStar.scale.set(newScale, newScale, newScale);
          playWaterTone(460 + h * 90, 0.25, 0.15);
          if (h < 5) {
            showActionBanner(`HIT THE MAGICAL ICE STAR! IT GOT EVEN BIGGER!! (${h} / 5)`);
          } else {
            // HUGE -> FALLS APART INTO ICE SPOTS + GLOWING ARROW POINTS AT THE DOOR!!
            magicalIceStar.visible = false;
            for (let s = 0; s < 14; s++) {
              const spot = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.85, 0),
                new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.7 })
              );
              const a = (s / 14) * Math.PI * 2;
              const r = 3 + Math.random() * 12;
              spot.position.set(iceCastleCenter.x + Math.cos(a) * r, iceCastleY + 0.6, iceCastleCenter.z + Math.sin(a) * r);
              levelGroup.add(spot);
              iceStarSpots.push(spot);
            }
            if (doorArrow) doorArrow.visible = true;
            l4Stage = 'l4_door';
            playWaterTone(880, 0.45, 0.16);
            showActionBanner('CRASH!! THE HUGE ICE STAR FELL APART INTO ICE SPOTS! Follow the YELLOW ARROW into the DOOR!');
            goalText.textContent = 'Follow the glowing YELLOW ARROW through the Ice Castle Door!';
          }
          updateHUD();
          return;
        }
      }
      // 4. Blast the HUGE JUMPING ORCA-EEL BOSS!
      if (l4Stage === 'l4_orca_eel' && hugeOrcaEel && l4BlastCooldown <= 0) {
        l4BlastCooldown = 0.35;
        const startPos = new THREE.Vector3(player.position.x, player.position.y + 1.8, player.position.z);
        const targetPos = new THREE.Vector3(hugeOrcaEel.position.x, hugeOrcaEel.position.y + 2.0, hugeOrcaEel.position.z);
        const blast = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
        blast.position.copy(startPos);
        blast.userData = { dir: new THREE.Vector3().subVectors(targetPos, startPos).normalize(), speed: 50, life: 0 };
        levelGroup.add(blast);
        l4Blasts.push(blast);
        playWaterTone(540, 0.16, 0.12);
        return;
      }
      if (player.userData.type === 'icebird') {
        playerVelY = 12.5;
        onGround = false;
        playWaterTone(560 + Math.min(360, player.position.y * 12), 0.14, 0.08);
        showActionBanner('❄️ Flying high as the Realistic Ice Bird! Press SPACE to fly even higher!');
        return;
      }
    }

    // Level 3 Special Jump / Statue Boss Attack Triggers
    if (currentLevel === 3 && player) {
      if (l3Stage === 'statue_boss' && statueBoss && l3BlastCooldown <= 0) {
        l3BlastCooldown = 0.4;
        const startPos = new THREE.Vector3(player.position.x, player.position.y + 1.8, player.position.z);
        const targetPos = new THREE.Vector3(statueBoss.position.x, statueBoss.position.y + 5.2, statueBoss.position.z);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0x4ade80 })
        );
        orb.position.copy(startPos);
        orb.userData = { dir: new THREE.Vector3().subVectors(targetPos, startPos).normalize(), speed: 46, life: 0 };
        levelGroup.add(orb);
        l3Blasts.push(orb);
        playWaterTone(580, 0.16, 0.12);
        return;
      }
      const pt = player.userData.type;
      if (pt === 'parrot' || pt === 'toucan') {
        playerVelY = 12.5; // Every press of SPACE boosts you HIGHER and HIGHER!
        onGround = false;
        playWaterTone(520 + Math.min(400, player.position.y * 15), 0.14, 0.08);
        showActionBanner(`🦜 Flying higher!! (Height: ${Math.round(player.position.y + 2)}m — press SPACE to fly even higher!)`);
        return;
      }
      if (pt === 'gorilla' || pt === 'monkey') {
        // If already swinging on a vine, pressing SPACE launches you forward off the vine!
        if (isVineSwinging) {
          isVineSwinging = false;
          if (activeSwingVine) activeSwingVine.visible = false;
          playerVelY = 14.5;
          onGround = false;
          playWaterTone(520, 0.2, 0.12);
          showActionBanner(pt === 'gorilla' ? '🦍 LAUNCHED OFF THE VINE!! Press SPACE near another tree to swing again!' : '🐒 LAUNCHED OFF THE VINE!! Press SPACE near another tree to swing again!');
          return;
        }
        // Check if next to ANY jungle tree (even mid-air so you can swing from tree to tree!)
        let nearest = null;
        let bestD = 11.5;
        for (let i = 0; i < jungleTrees.length; i++) {
          const tr = jungleTrees[i];
          const d = Math.hypot(player.position.x - tr.x, player.position.z - tr.z);
          if (d < bestD) { bestD = d; nearest = tr; }
        }
        if (nearest) {
          vineAnchor = new THREE.Vector3(nearest.x, nearest.h, nearest.z);
          isVineSwinging = true;
          vineSwingAngle = -0.85;
          vineSwingDir = player.rotation.y;
          onGround = false;
          playWaterTone(380, 0.22, 0.11);
          showActionBanner(pt === 'gorilla' ? '🦍 SWINGING ON THE VINE! Keep swinging or press SPACE to launch off!' : '🐒 SWINGING ON THE VINE! Keep swinging or press SPACE to launch off!');
          return;
        }
      }
    }

    if (onGround) {
      playerVelY = 12.2;
      onGround = false;
      playWaterTone(320, 0.14, 0.08);
    }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

function updateHUD() {
  if (currentLevel === 6) {
    if (l6Stage === 'l6_run') crowdCountEl.textContent = `Electric Things Run Through: ${l6PassedCount}/4`;
    else if (l6Stage === 'l6_stomp') crowdCountEl.textContent = 'Press SPACE to STOMP the Little Electric Thing!';
    else if (l6Stage === 'l6_egg') crowdCountEl.textContent = 'Find the Egg & press SPACE to cook/hatch it!';
    else if (l6Stage === 'l6_dino_chase' || l6Stage === 'l6_big_dino') crowdCountEl.textContent = 'Electric Baby Dino chasing! Run to the Swamp!';
    else if (l6Stage === 'l6_crazy_swarm') crowdCountEl.textContent = `Crazy Electric Swarm Defeated: ${l6SwarmDefeated}/6`;
    else crowdCountEl.textContent = 'YOU BEAT LEVEL 6 ELECTRIC WORLD!!';
    return;
  }
  if (currentLevel === 5) {
    if (l5Stage === 'l5_entrance') crowdCountEl.textContent = 'Go near the BIG BLOCK by the Big Mummy!';
    else if (l5Stage === 'l5_fall') crowdCountEl.textContent = 'Getting sucked up to the Bathroom Spot!';
    else if (l5Stage === 'l5_bathroom') crowdCountEl.textContent = 'Press SPACE to pull the BATHROOM Paper Towel!';
    else if (l5Stage === 'l5_mummy') crowdCountEl.textContent = l5MummyUnwrapped ? 'Press SPACE to throw it in the Cage!' : 'Press SPACE to UNWRAP the Mummy!';
    else if (l5Stage === 'l5_pipe_wait') crowdCountEl.textContent = 'Go near the PIPE to get sucked up!';
    else if (l5Stage === 'l5_cage_flip') crowdCountEl.textContent = 'You do not fit in the pipe! Popping to the Boss!';
    else if (l5Stage === 'l5_face_boss') crowdCountEl.textContent = `Ancient Face Statue Boss Hits: ${l5FaceBoss ? l5FaceBoss.userData.hits : 0} / 6`;
    else crowdCountEl.textContent = 'YOU BEAT LEVEL 5 ANCIENT TEMPLE!!';
    return;
  }
  if (currentLevel === 4) {
    if (l4Stage === 'l4_geyser') crowdCountEl.textContent = 'Step on the HUGE Middle Geyser!';
    else if (l4Stage === 'l4_sky_ice') crowdCountEl.textContent = 'Press SPACE to HIT the Ice Sculpture!';
    else if (l4Stage === 'l4_rescue') {
      const chTxt = chainsRemoved ? 'Chains: OFF!' : 'Chains: ON (Press SPACE by Seal!)';
      crowdCountEl.textContent = `${chTxt} | Water: ${freedAnimalsCount}/5 | Cages: ${freedCagesCount}/3`;
    } else if (l4Stage === 'l4_castle_star') crowdCountEl.textContent = `Magical Ice Star Hits: ${magicalIceStar ? magicalIceStar.userData.hits : 0} / 5`;
    else if (l4Stage === 'l4_door') crowdCountEl.textContent = 'Follow the YELLOW ARROW into the Door!';
    else if (l4Stage === 'l4_orca_eel') crowdCountEl.textContent = `HUGE ORCA-EEL BOSS Hits: ${hugeOrcaEel ? hugeOrcaEel.userData.hits : 0} / 6`;
    else crowdCountEl.textContent = 'YOU BEAT LEVEL 4 ANTARCTICA!!';
    return;
  }
  if (currentLevel === 3) {
    if (l3Stage === 'zone1') crowdCountEl.textContent = 'Sightings: 🦍 🐒 🦎 🦜 🐆 🐸 (All Here!)';
    else if (l3Stage === 'zone2') crowdCountEl.textContent = 'Sightings: 🦍 🐒 🦎 🦜 | Missing: 🐆 🐸';
    else if (l3Stage === 'zone3') crowdCountEl.textContent = 'Sightings: 🦍 🐒 🦎 | Missing: 🐆 🐸 🦜';
    else if (l3Stage === 'zone4') crowdCountEl.textContent = 'Sightings: 🦍 ONLY! | Missing: 🐆 🐸 🦜 🦎 🐒';
    else if (l3Stage === 'zone5') crowdCountEl.textContent = 'Sightings: NONE! (All Missing!) -> Tiki Cat!';
    else if (l3Stage === 'tiki_suck') crowdCountEl.textContent = 'Sucked up by the Tiki Cat!!';
    else if (l3Stage === 'statue_boss') crowdCountEl.textContent = `Ancient Forest Statue Hits: ${statueBoss ? statueBoss.userData.hits : 0} / 5`;
    else crowdCountEl.textContent = 'Sightings: 🦍 🐒 🦎 🦜 🐆 🐸 ALL SAVED!';
    return;
  }
  if (currentLevel === 2) {
    if (l2Stage === 'l2_approach') crowdCountEl.textContent = 'Skate to the Lava Waterfall Entrance!';
    else if (l2Stage === 'l2_grab_bit') crowdCountEl.textContent = 'Press SPACE to grab a falling bit!';
    else if (l2Stage === 'l2_waterfall_fall') crowdCountEl.textContent = 'Falling down the Lava Waterfall!';
    else if (l2Stage === 'l2_lava_wave') crowdCountEl.textContent = 'Press SPACE to jump onto the Land Piece!';
    else if (l2Stage === 'l2_wave_launch') crowdCountEl.textContent = 'Launching off the Lava Wave!';
    else if (l2Stage === 'l2_giant_hand') crowdCountEl.textContent = 'A GIANT HAND is grabbing the land!!';
    else if (l2Stage === 'l2_eels_pop') crowdCountEl.textContent = `Purple X-Eye Eels: ${deadPurpleCount} / ${lowerLavaEels.length}`;
    else if (l2Stage === 'l2_suck_player') crowdCountEl.textContent = 'Getting pulled into the Lava Vortex!';
    else if (l2Stage === 'l2_molten_block') crowdCountEl.textContent = 'Press SPACE at the Burning Block!';
    else if (l2Stage === 'l2_two_hands') crowdCountEl.textContent = 'Press SPACE to throw Land Piece!';
    else if (l2Stage === 'l2_boss_reveal') crowdCountEl.textContent = 'HUGE LAVA BOSS APPEARING!';
    else if (l2Stage === 'l2_boss_fight') {
      const h = lavaGiantBoss ? lavaGiantBoss.userData.hits : 0;
      crowdCountEl.textContent = h < 3 ? `Fire Meteor Hits: ${h} / 3` : `Lava Meteor Hits: ${h} / 10`;
    } else if (l2Stage === 'l2_ring_finish') crowdCountEl.textContent = 'FULL LAVA BOSS! Press SPACE on Ring!';
    else crowdCountEl.textContent = 'Boss Sinking into the Vortex!';
    return;
  }
  if (stage === 'find_purple') crowdCountEl.textContent = 'Part 1: Blue Seaweeds';
  else if (stage === 'find_green') crowdCountEl.textContent = 'Part 1: Found Purple!';
  else if (stage === 'find_huge') crowdCountEl.textContent = 'Part 1: Found Green!';
  else if (stage === 'find_sub') crowdCountEl.textContent = 'Find the Submarine!';
  else if (stage === 'tug_sub') crowdCountEl.textContent = `Submarine Tugs: ${subTugs}/7`;
  else if (stage === 'drive_to_crack') crowdCountEl.textContent = 'Driving Submarine -> Crack';
  else if (stage === 'boss_tug') crowdCountEl.textContent = 'BOSS: Tug in the Middle!';
  else if (stage === 'boss_rockets') crowdCountEl.textContent = `Blue Rockets: ${rocketsHeld}/3 | Tentacles Stuck: ${tentaclesSquished}/8`;
  else if (stage === 'boss_launch') crowdCountEl.textContent = 'WHOLE BOSS LAUNCHING UP!!';
  else crowdCountEl.textContent = 'LEVEL 1 COMPLETE!';
}

function clearLevel() {
  scene.remove(levelGroup);
  levelGroup = new THREE.Group();
  scene.add(levelGroup);
  allEyeSeaweeds = [];
  bossCoralGuys = [];
  bossTentacles = [];
  blueRockets = [];
  sandParticles = [];
  bigBubbles = [];
  lavaEels = [];
  lowerLavaEels = [];
  lavaDriftStreams = [];
  waterfallBits = [];
  grabbedBit = null;
  twoLavaHands = [];
  meteorProjectiles = [];
  fireSparks = [];
  jungleGorillas = [];
  jungleJaguars = [];
  jungleParrots = [];
  jungleMonkeys = [];
  jungleFrogs = [];
  jungleAnacondas = [];
  jungleIguanas = [];
  swingingMonkeys = [];
  jungleTrees = [];
  activeSwingVine = null;
  isVineSwinging = false;
  vineSwingAngle = 0;
  vineAnchor = null;
  pondLilyPads = [];
  pondSwimRipple = null;
  l3Stage = 'zone1';
  tikiCat = null;
  statueBoss = null;
  l3Blasts = [];
  l3SceneTimer = 0;
  l3BlastCooldown = 0;
  fadingSpirits = [];
  l4Stage = 'l4_geyser';
  iceGeysers = [];
  hugeCenterGeyser = null;
  rotatingIcePlatform = null;
  iceSculpture = null;
  trappedPenguins = [];
  trappedSeal = null;
  trappedOrca = null;
  connectedChainsMesh = null;
  chainsRemoved = false;
  birdCages = [];
  freedAnimalsCount = 0;
  freedCagesCount = 0;
  iceEels = [];
  penguins = [];
  seals = [];
  walruses = [];
  orcas = [];
  snowBirds = [];
  magicalIceStar = null;
  iceStarSpots = [];
  doorArrow = null;
  hugeOrcaEel = null;
  l4Blasts = [];
  l4BlastCooldown = 0;
  l5Stage = 'l5_entrance';
  ancientMummies = [];
  l5PaperTowel = null;
  l5SecretDoor = null;
  l5UnwrappedMummy = null;
  l5MummyWrap = null;
  l5MummyUnwrapped = false;
  l5Cage = null;
  l5Pipe = null;
  l5FaceBoss = null;
  l5Blasts = [];
  l5Timer = 0;
  l5BlastCooldown = 0;
  l6Stage = 'l6_run';
  l6ElectricThings = [];
  l6BlueThing = null;
  l6LittleThing = null;
  l6GreenThings = [];
  l6Egg = null;
  l6BabyDino = null;
  l6BigDino = null;
  l6CrazySwarm = [];
  l6Blasts = [];
  l6BlastCooldown = 0;
  l6PassedCount = 0;
  l6SwarmDefeated = 0;
  l6Timer = 0;
  playerLandShield = null;
  inSubmarine = false;
  subTugs = 0;
  rocketsHeld = 0;
  tentaclesSquished = 0;
  crackOpenAmount = 0;
  deadPurpleCount = 0;
  sceneSinging = false;
  songBanner.classList.remove('show');
  showActionBanner('');
  stopHumanSong();
}

function loadLevel1() {
  clearLevel();
  currentLevel = 1;
  stage = 'find_purple';
  scene.background = new THREE.Color(0x0b3b36);
  scene.fog = new THREE.FogExp2(0x0b3b36, 0.0075);

  const seaSurface = new THREE.Mesh(new THREE.PlaneGeometry(520, 720, 16, 16), new THREE.MeshStandardMaterial({ color: 0x3b8c82, transparent: true, opacity: 0.36, roughness: 0.18, side: THREE.DoubleSide }));
  seaSurface.rotation.x = Math.PI / 2;
  seaSurface.position.set(0, 28, -90);
  levelGroup.add(seaSurface);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 720, 32, 32), new THREE.MeshStandardMaterial({ map: createSeabedTexture(), roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -90);
  levelGroup.add(ground);

  currentMorphIndex = 0;
  player = buildCharacterMesh(selectedCharacter);
  player.position.set(blueCenterPos.x, 0, blueCenterPos.z + 9);
  levelGroup.add(player);
  transformBtn.style.display = selectedCharacter === 'shapeshifter' ? 'inline-block' : 'none';

  const bluePalette = [0x1d4ed8, 0x0284c7, 0x1e3a8a];
  const purplePalette = [0x6d28d9, 0x7e22ce, 0x4c1d95];
  const greenPalette = [0x2d4a22, 0x3b5323, 0x15803d];
  const palettes = [
    { colors: bluePalette, iris: '#38bdf8' },
    { colors: purplePalette, iris: '#c084fc' },
    { colors: greenPalette, iris: '#4ade80' }
  ];

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 2.8 + Math.random() * 4.5;
    const sw = createOneEyedSeaweed(blueCenterPos.x + Math.cos(a) * r, blueCenterPos.z + Math.sin(a) * r, bluePalette, '#38bdf8', 0.95);
    levelGroup.add(sw); allEyeSeaweeds.push(sw);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 2.5 + Math.random() * 4.5;
    const sw = createOneEyedSeaweed(purpleCenterPos.x + Math.cos(a) * r, purpleCenterPos.z + Math.sin(a) * r, purplePalette, '#c084fc', 0.95);
    levelGroup.add(sw); allEyeSeaweeds.push(sw);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 2.5 + Math.random() * 4.5;
    const sw = createOneEyedSeaweed(greenCenterPos.x + Math.cos(a) * r, greenCenterPos.z + Math.sin(a) * r, greenPalette, '#4ade80', 0.95);
    levelGroup.add(sw); allEyeSeaweeds.push(sw);
  }
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2 + Math.random() * 0.2;
    const r = 3.5 + Math.random() * 13.5;
    const p = palettes[i % 3];
    const sw = createOneEyedSeaweed(hugeCenterPos.x + Math.cos(a) * r, hugeCenterPos.z + Math.sin(a) * r, p.colors, p.iris, 0.95 + Math.random() * 0.25);
    levelGroup.add(sw); allEyeSeaweeds.push(sw);
  }

  purpleBeacon = createBeacon(0xa855f7, purpleCenterPos.x, purpleCenterPos.z); levelGroup.add(purpleBeacon);
  greenBeacon = createBeacon(0x22c55e, greenCenterPos.x, greenCenterPos.z); greenBeacon.visible = false; levelGroup.add(greenBeacon);
  hugeBeacon = createBeacon(0xfacc15, hugeCenterPos.x, hugeCenterPos.z); hugeBeacon.visible = false; levelGroup.add(hugeBeacon);

  submarine = createSubmarine();
  submarine.position.set(subStartPos.x, -0.35, subStartPos.z);
  submarine.rotation.set(0.28, Math.PI, 0.14);
  levelGroup.add(submarine);

  sandMound = new THREE.Mesh(new THREE.SphereGeometry(3.8, 14, 10), new THREE.MeshStandardMaterial({ color: 0x8b7d5b, roughness: 0.95 }));
  sandMound.scale.set(1.3, 0.48, 1.4);
  sandMound.position.set(subStartPos.x, 0.2, subStartPos.z);
  levelGroup.add(sandMound);

  subBeacon = createBeacon(0xfde047, subStartPos.x, subStartPos.z, 34); subBeacon.visible = false; levelGroup.add(subBeacon);

  for (let z = -126; z >= -192; z -= 11) {
    [-16, 16].forEach((sideX, idx) => {
      levelGroup.add(createRock(sideX + (Math.random() - 0.5) * 4, z, 1.4 + Math.random() * 0.9));
      const p = palettes[Math.abs(Math.floor(z)) % 3];
      const sw = createOneEyedSeaweed(sideX * 0.72, z + (idx === 0 ? 2 : -2), p.colors, p.iris, 1.0);
      levelGroup.add(sw); allEyeSeaweeds.push(sw);
    });
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2c3533, roughness: 0.95 });
  crackLeftWall = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 5), wallMat);
  crackLeftWall.position.set(-12.2, 10, crackZ);
  levelGroup.add(crackLeftWall);
  crackRightWall = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 5), wallMat);
  crackRightWall.position.set(12.2, 10, crackZ);
  levelGroup.add(crackRightWall);
  crackGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 14), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  crackGlow.position.set(0, 7, crackZ + 2.6);
  levelGroup.add(crackGlow);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    if (Math.sin(a) > 0.85) continue;
    levelGroup.add(createRock(bossCenter.x + Math.cos(a) * 38, bossCenter.z + Math.sin(a) * 38, 2.2));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const t = createBlueTentacle(bossCenter.x + Math.cos(a) * 9.5, bossCenter.z + Math.sin(a) * 9.5, a);
    levelGroup.add(t); bossTentacles.push(t);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    const p = palettes[i % 3];
    const sw = createOneEyedSeaweed(bossCenter.x + Math.cos(a) * 15.5, bossCenter.z + Math.sin(a) * 15.5, p.colors, p.iris, 1.0);
    levelGroup.add(sw); allEyeSeaweeds.push(sw); bossCoralGuys.push(sw);
  }

  bossHead = createCrazyBlueOctopusHead(bossCenter.x, bossCenter.z);
  levelGroup.add(bossHead);
  middleTugBeacon = createBeacon(0x38bdf8, bossCenter.x, bossCenter.z, 18); middleTugBeacon.visible = false; levelGroup.add(middleTugBeacon);

  levelBadge.textContent = 'Level 1: The New Sea';
  const charLabel = selectedCharacter === 'diver' ? 'Swimming Diver' : 'Stingray';
  goalText.textContent = `Swim your ${charLabel} far to the PURPLE light!`;
  updateHUD();
}

function loadLevel2() {
  clearLevel();
  currentLevel = 2;
  l2Stage = 'l2_approach';
  scene.background = new THREE.Color(0x2a0a06);
  scene.fog = new THREE.FogExp2(0x2a0a06, 0.0068);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.92 });
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.95 });
  const lavaMat = new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0xff3b00, emissiveIntensity: 0.9, roughness: 0.25 });

  const upperGround = new THREE.Mesh(new THREE.BoxGeometry(110, 4, 115), rockMat);
  upperGround.position.set(0, -2, 2);
  levelGroup.add(upperGround);

  const upperLava = new THREE.Mesh(new THREE.PlaneGeometry(18, 112), lavaMat);
  upperLava.rotation.x = -Math.PI / 2;
  upperLava.position.set(0, 0.08, 2);
  levelGroup.add(upperLava);

  [[-4, 24], [5, 8], [-5, -10], [4, -26]].forEach(([ex, ez]) => {
    const eel = createCrazyLavaEel(ex, ez, 0.1);
    levelGroup.add(eel); lavaEels.push(eel);
  });

  [-12, 12].forEach((ax) => levelGroup.add(createRock(ax, -53, 2.2)));
  l2EntranceBeacon = createBeacon(0xfacc15, 0, -52, 32); levelGroup.add(l2EntranceBeacon);

  for (let i = 0; i < 4; i++) {
    const drift = new THREE.Mesh(new THREE.PlaneGeometry(6 + i * 2, 48), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff5500 : 0xfacc15, transparent: true, opacity: 0.88, side: THREE.DoubleSide }));
    drift.position.set(-9 + i * 6, -23, -57.5 - (i % 2) * 0.4);
    levelGroup.add(drift); lavaDriftStreams.push(drift);
  }

  const bitMat = new THREE.MeshStandardMaterial({ color: 0x57534e, emissive: 0x9a3412, emissiveIntensity: 0.35, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const bit = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), bitMat);
    bit.scale.set(1.3, 0.55, 1.3);
    bit.position.set((i % 3 - 1) * 4.5, -4 - i * 7, -60.5);
    levelGroup.add(bit); waterfallBits.push(bit);
  }

  const bottomLava = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), lavaMat);
  bottomLava.rotation.x = -Math.PI / 2;
  bottomLava.position.set(0, -44, -82);
  levelGroup.add(bottomLava);

  lavaWaveMesh = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 28, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xff5500, emissive: 0xff7b00, emissiveIntensity: 0.95 }));
  lavaWaveMesh.rotation.z = Math.PI / 2;
  lavaWaveMesh.position.set(0, -44, -76);
  levelGroup.add(lavaWaveMesh);

  landPieceMesh = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.2, 5.5), cliffMat);
  landPieceMesh.position.set(0, -42.2, -68);
  levelGroup.add(landPieceMesh);

  const lowerArena = new THREE.Mesh(new THREE.BoxGeometry(130, 6, 100), rockMat);
  lowerArena.position.set(0, -31, -155);
  levelGroup.add(lowerArena);

  grabbedChunk = new THREE.Mesh(new THREE.CylinderGeometry(11, 9, 4.5, 14), cliffMat);
  grabbedChunk.position.set(0, -28.8, -155);
  levelGroup.add(grabbedChunk);

  spreadingLavaPool = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0xff4500 }));
  spreadingLavaPool.rotation.x = -Math.PI / 2;
  spreadingLavaPool.position.set(0, -27.85, -155);
  spreadingLavaPool.visible = false;
  levelGroup.add(spreadingLavaPool);

  giantHand = createGiantHand();
  giantHand.position.set(0, 14, -155);
  giantHand.visible = false;
  levelGroup.add(giantHand);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const eel = createCrazyLavaEel(Math.cos(a) * 10, -155 + Math.sin(a) * 10, -27.6);
    eel.visible = false;
    levelGroup.add(eel); lowerLavaEels.push(eel);
  }

  const moltenArena = new THREE.Mesh(new THREE.CylinderGeometry(52, 54, 6, 32), rockMat);
  moltenArena.position.set(moltenCenter.x, moltenCenter.y - 3, moltenCenter.z);
  levelGroup.add(moltenArena);

  moltenFloorLava = new THREE.Mesh(new THREE.CircleGeometry(46, 32), lavaMat);
  moltenFloorLava.rotation.x = -Math.PI / 2;
  moltenFloorLava.position.set(moltenCenter.x, moltenCenter.y + 0.08, moltenCenter.z);
  levelGroup.add(moltenFloorLava);

  moltenRing = new THREE.Mesh(new THREE.RingGeometry(18, 25, 40), new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide }));
  moltenRing.rotation.x = -Math.PI / 2;
  moltenRing.position.set(moltenCenter.x, moltenCenter.y + 0.16, moltenCenter.z);
  levelGroup.add(moltenRing);

  burningBlock = new THREE.Group();
  const blkMesh = new THREE.Mesh(new THREE.BoxGeometry(12, 12, 10), cliffMat);
  blkMesh.position.y = 6;
  burningBlock.add(blkMesh);
  const crackLava = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: 0xff5500, side: THREE.DoubleSide }));
  crackLava.position.set(0, 6, 5.1);
  burningBlock.add(crackLava);
  burningBlock.position.set(moltenCenter.x, moltenCenter.y, moltenCenter.z - 22);
  levelGroup.add(burningBlock);

  bossEel = createCrazyLavaEel(moltenCenter.x, moltenCenter.z - 16, moltenCenter.y + 1);
  bossEel.visible = false;
  levelGroup.add(bossEel);

  [-8, 8].forEach((hx) => {
    const lh = createGiantHand();
    lh.scale.set(0.75, 0.75, 0.75);
    lh.rotation.x = Math.PI;
    lh.position.set(moltenCenter.x + hx, moltenCenter.y + 2, moltenCenter.z - 10);
    lh.visible = false;
    levelGroup.add(lh); twoLavaHands.push(lh);
  });

  lavaGiantBoss = createLavaGiantBoss(moltenCenter.x, moltenCenter.y, moltenCenter.z - 16);
  levelGroup.add(lavaGiantBoss);

  circlingLandPiece = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.8, 5.5), cliffMat);
  circlingLandPiece.position.set(moltenCenter.x + 21, moltenCenter.y + 1.5, moltenCenter.z);
  circlingLandPiece.visible = false;
  levelGroup.add(circlingLandPiece);

  finalVortex = new THREE.Mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.85 }));
  finalVortex.rotation.x = -Math.PI / 2;
  finalVortex.position.set(moltenCenter.x, moltenCenter.y + 0.25, moltenCenter.z);
  finalVortex.visible = false;
  levelGroup.add(finalVortex);

  currentMorphIndex = 0;
  player = buildCharacterMesh(selectedCharacter);
  player.position.set(18, 0, 44);
  levelGroup.add(player);
  transformBtn.style.display = selectedCharacter === 'shapeshifter' ? 'inline-block' : 'none';

  levelBadge.textContent = 'Level 2: The Fire Land';
  goalText.textContent = 'Dodge the Crazy Lava Eels in the lava & skate to the YELLOW Entrance at the Huge Lava Waterfall!';
  updateHUD();
}

// --- Build LEVEL 3: THE AMAZON JUNGLE (Gorillas & Jungle Animals Doing Their Normal Stuff!) ---
function loadLevel3() {
  clearLevel();
  currentLevel = 3;
  scene.background = new THREE.Color(0x4ade80);
  scene.fog = new THREE.FogExp2(0x166534, 0.0072);

  // Lush Amazon forest floor (Zone 1: Z = +60 to -58)
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e5128, roughness: 0.92 });
  const ground1 = new THREE.Mesh(new THREE.BoxGeometry(180, 4, 120), floorMat);
  ground1.position.set(0, -2, 2);
  levelGroup.add(ground1);

  // JUNGLE BRIDGE #1 (Z = -58 to -82) -> ZONE 2 (Gorillas, Monkeys, Iguanas, Toucans & Parrots HERE — Jaguars & Frogs MISSING!)
  levelGroup.add(createJungleBridge(-58, -82));
  const ground2 = new THREE.Mesh(new THREE.BoxGeometry(110, 4, 62), floorMat);
  ground2.position.set(0, -2, -112);
  levelGroup.add(ground2);
  for (let i = 0; i < 3; i++) {
    const g = createGorillaModel(1.0); g.position.set(-18 + i * 18, 0, -106); g.userData.home = g.position.clone(); levelGroup.add(g); jungleGorillas.push(g);
    const ig = createIguanaModel(-14 + i * 14, -122); levelGroup.add(ig); jungleIguanas.push(ig);
    const mk = createMonkeyModel(); mk.position.set(-16 + i * 16, 0, -114); mk.userData.home = mk.position.clone(); levelGroup.add(mk); jungleMonkeys.push(mk);
  }
  // Toucans & Parrots flying right over Zone 2 so you clearly see them before they disappear after Bridge 2!
  for (let i = 0; i < 6; i++) {
    const bird = i % 2 === 0 ? createToucanModel() : createParrotModel();
    bird.userData.centerZ = -112;
    bird.userData.radius = 12 + i * 3;
    bird.userData.height = 8 + (i % 3) * 2.5;
    bird.userData.speed = 0.55;
    levelGroup.add(bird);
    jungleParrots.push(bird);
  }
  levelGroup.add(createBeacon(0x4ade80, 0, -56, 28));

  // JUNGLE BRIDGE #2 (Z = -142 to -166) -> ZONE 3 (Toucans & Parrots MISSING too!)
  levelGroup.add(createJungleBridge(-142, -166));
  const ground3 = new THREE.Mesh(new THREE.BoxGeometry(110, 4, 160), floorMat);
  ground3.position.set(0, -2, -245);
  levelGroup.add(ground3);
  for (let i = 0; i < 3; i++) {
    const ig = createIguanaModel(-15 + i * 15, -185); levelGroup.add(ig); jungleIguanas.push(ig);
    const mk = createMonkeyModel(); mk.position.set(-12 + i * 12, 0, -198); mk.userData.home = mk.position.clone(); levelGroup.add(mk); jungleMonkeys.push(mk);
    const g = createGorillaModel(1.0); g.position.set(-18 + i * 18, 0, -206); g.userData.home = g.position.clone(); levelGroup.add(g); jungleGorillas.push(g);
  }
  // Zone 4 (Z = -215 to -262): Iguanas & Monkeys MISSING — ONLY Gorillas left!
  for (let i = 0; i < 4; i++) {
    const g = createGorillaModel(1.05); g.position.set(-18 + i * 12, 0, -236 - (i % 2) * 10); g.userData.home = g.position.clone(); levelGroup.add(g); jungleGorillas.push(g);
  }
  // Zone 5 (Z = -265 to -320): ALL ANIMALS MISSING — Giant Glowing TIKI CAT ahead!
  tikiCat = createTikiCat(0, -308);
  levelGroup.add(tikiCat);
  levelGroup.add(createBeacon(0xa855f7, 0, -305, 36));

  // Iguanas in Zone 1 too!
  for (let i = 0; i < 5; i++) {
    const ig = createIguanaModel(-18 + i * 7, -12 - (i % 2) * 8);
    levelGroup.add(ig);
    jungleIguanas.push(ig);
  }

  // ANCIENT SKY-TEMPLE BOSS ARENA (Y = 32, Z = -370)
  const skyTemple = new THREE.Mesh(
    new THREE.CylinderGeometry(38, 40, 4, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b4a3e, roughness: 0.9 })
  );
  skyTemple.position.set(statueArenaCenter.x, statueArenaCenter.y - 2, statueArenaCenter.z);
  levelGroup.add(skyTemple);

  statueBoss = createAncientForestStatueBoss(statueArenaCenter.x, statueArenaCenter.y + 2, statueArenaCenter.z - 14);
  levelGroup.add(statueBoss);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0.75 })
    );
    sp.position.set(statueArenaCenter.x + Math.cos(a) * 18, statueArenaCenter.y + 3, statueArenaCenter.z + Math.sin(a) * 18);
    levelGroup.add(sp);
    fadingSpirits.push(sp);
  }

  // Beautiful Amazon Jungle Pond (ONLY Jaguars swimming & Frogs jumping on lily pads can go in!)
  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(amazonPondRadius, 36),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.14, metalness: 0.28 })
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.set(amazonPondCenter.x, 0.1, amazonPondCenter.z);
  levelGroup.add(pondWater);

  // Rocky/mossy pond rim
  const pondRim = new THREE.Mesh(
    new THREE.RingGeometry(amazonPondRadius - 0.5, amazonPondRadius + 1.4, 36),
    new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.9, side: THREE.DoubleSide })
  );
  pondRim.rotation.x = -Math.PI / 2;
  pondRim.position.set(amazonPondCenter.x, 0.12, amazonPondCenter.z);
  levelGroup.add(pondRim);

  // Giant green Lily Pads floating on the pond (for Frogs to jump on!)
  const padMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5, side: THREE.DoubleSide });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const r = (i % 2 === 0 ? 5.5 : 10.5);
    const lx = amazonPondCenter.x + Math.cos(a) * r;
    const lz = amazonPondCenter.z + Math.sin(a) * r;
    const pad = new THREE.Mesh(new THREE.CircleGeometry(1.55, 16, 0.25, Math.PI * 1.85), padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(lx, 0.16, lz);
    levelGroup.add(pad);
    if (i % 3 === 0) {
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.45, 6), lotusMat);
      lotus.position.set(lx, 0.38, lz);
      levelGroup.add(lotus);
    }
    pondLilyPads.push(new THREE.Vector3(lx, 0.2, lz));
  }

  // Swimming water ripple ring (shows around Jaguar when swimming in the pond!)
  pondSwimRipple = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.55, 24),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
  );
  pondSwimRipple.rotation.x = -Math.PI / 2;
  pondSwimRipple.visible = false;
  levelGroup.add(pondSwimRipple);

  // Giant Amazon Rainforest Trees + Hanging Vines + MONKEYS SWINGING IN THE TREES!
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
  for (let i = 0; i < 52; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 14 + Math.random() * 80;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    if (Math.hypot(tx - amazonPondCenter.x, tz - amazonPondCenter.z) < amazonPondRadius + 4) continue;
    if (Math.hypot(tx + 10, tz - 18) < 12) continue; // Keep starting clearing open
    const tree = new THREE.Group();
    const h = 10 + Math.random() * 8;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.85, h, 8), trunkMat);
    trunk.position.y = h / 2;
    tree.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4 + Math.random() * 2.0, 1), canopyMat);
    crown.scale.set(1.3, 0.75, 1.3);
    crown.position.y = h + 1.5;
    tree.add(crown);

    // Swinging Vine + Monkey OR Gorilla hanging & swinging up in the tree!
    if (i < 16) {
      const vinePivot = new THREE.Group();
      vinePivot.position.set(1.9, h, 0.6);
      const vineLen = 5.5;
      const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, vineLen, 5), vineMat);
      vine.position.y = -vineLen / 2;
      vinePivot.add(vine);

      const isGorillaSwinger = i % 2 === 1;
      const swinger = isGorillaSwinger ? createGorillaModel(0.85) : createMonkeyModel();
      swinger.position.set(0, -vineLen - (isGorillaSwinger ? 0.9 : 0.5), 0);
      swinger.userData.leftArm.rotation.x = -2.6;
      swinger.userData.rightArm.rotation.x = -2.6;
      vinePivot.add(swinger);
      vinePivot.userData = { phase: Math.random() * Math.PI * 2, speed: 1.9 + Math.random() * 1.0 };
      tree.add(vinePivot);
      swingingMonkeys.push(vinePivot);
    }

    tree.position.set(tx, 0, tz);
    levelGroup.add(tree);
    jungleTrees.push({ x: tx, z: tz, h });
  }

  // Dedicated swinging-monkey & swinging-gorilla trees right near the starting clearing!
  [[-22, 8, true], [-4, -4, false], [4, 24, true]].forEach(([tx, tz, isGor]) => {
    const tree = new THREE.Group();
    const h = 11.5;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, h, 8), trunkMat);
    trunk.position.y = h / 2;
    tree.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(4.5, 1), canopyMat);
    crown.scale.set(1.3, 0.75, 1.3);
    crown.position.y = h + 1.4;
    tree.add(crown);
    const vinePivot = new THREE.Group();
    vinePivot.position.set(2.0, h, 0.6);
    const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 5.4, 5), vineMat);
    vine.position.y = -2.7;
    vinePivot.add(vine);
    const sm = isGor ? createGorillaModel(0.85) : createMonkeyModel();
    sm.position.set(0, isGor ? -6.4 : -6.0, 0);
    sm.userData.leftArm.rotation.x = -2.6;
    sm.userData.rightArm.rotation.x = -2.6;
    vinePivot.add(sm);
    vinePivot.userData = { phase: Math.random() * Math.PI * 2, speed: 2.2 };
    tree.add(vinePivot);
    swingingMonkeys.push(vinePivot);
    tree.position.set(tx, 0, tz);
    levelGroup.add(tree);
    jungleTrees.push({ x: tx, z: tz, h });
  });

  // Visible vine line used when YOU swing through a tree as Gorilla or Monkey!
  activeSwingVine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 1, 6),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  activeSwingVine.visible = false;
  levelGroup.add(activeSwingVine);

  // 10 Gorillas strolling on land (staying OUT of the pond!)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const gx = -32 + Math.cos(a) * 26;
    const gz = Math.sin(a) * 34;
    const g = createGorillaModel(0.95 + Math.random() * 0.25);
    g.position.set(gx, 0, gz);
    g.userData.home = new THREE.Vector3(gx, 0, gz);
    levelGroup.add(g);
    jungleGorillas.push(g);
  }

  // 6 Spotted Jaguars — including one SWIMMING right through the Amazon Pond!!
  const pondSwimmerJag = createJaguarModel();
  pondSwimmerJag.position.set(amazonPondCenter.x, -0.45, amazonPondCenter.z);
  pondSwimmerJag.userData.isPondSwimmer = true;
  levelGroup.add(pondSwimmerJag);
  jungleJaguars.push(pondSwimmerJag);

  for (let i = 0; i < 5; i++) {
    const jx = -46 + (i % 3) * 22;
    const jz = -36 + Math.floor(i / 3) * 58;
    const jag = createJaguarModel();
    jag.position.set(jx, 0, jz);
    jag.userData.home = new THREE.Vector3(jx, 0, jz);
    levelGroup.add(jag);
    jungleJaguars.push(jag);
  }

  // 16 Realistic Scarlet Macaw Parrots & Toco Toucans flying through the canopy!
  for (let i = 0; i < 16; i++) {
    const bird = i % 3 === 0 ? createToucanModel() : createParrotModel();
    bird.userData.radius = 12 + Math.random() * 32;
    bird.userData.height = 8 + Math.random() * 7;
    bird.userData.speed = 0.45 + Math.random() * 0.42;
    levelGroup.add(bird);
    jungleParrots.push(bird);
  }

  // 10 Frogs JUMPING FROM LILY PAD TO LILY PAD right on the Amazon Pond!
  for (let i = 0; i < 10; i++) {
    const frog = createFrogModel();
    const padIdx = i % pondLilyPads.length;
    frog.position.copy(pondLilyPads[padIdx]);
    frog.userData.padIdx = padIdx;
    frog.userData.nextPadIdx = (padIdx + 1) % pondLilyPads.length;
    frog.userData.hopT = Math.random();
    levelGroup.add(frog);
    jungleFrogs.push(frog);
  }

  // 5 Giant Green Anacondas slithering on the mossy jungle floor (outside the pond!)
  for (let i = 0; i < 5; i++) {
    const ana = createAnacondaModel();
    const ax = -22 + (i % 2 === 0 ? -10 : 8);
    const az = -42 + i * 20;
    ana.position.set(ax, 0, az);
    ana.userData.home = new THREE.Vector3(ax, 0, az);
    levelGroup.add(ana);
    jungleAnacondas.push(ana);
  }

  // Sunlit clearing showcase right near spawn
  const showcaseGorilla = createGorillaModel(1.1);
  showcaseGorilla.position.set(-16, 0, 12); showcaseGorilla.userData.home = new THREE.Vector3(-16, 0, 12);
  levelGroup.add(showcaseGorilla); jungleGorillas.push(showcaseGorilla);

  const showcaseJaguar = createJaguarModel();
  showcaseJaguar.position.set(-6, 0, 12); showcaseJaguar.userData.home = new THREE.Vector3(-6, 0, 12);
  levelGroup.add(showcaseJaguar); jungleJaguars.push(showcaseJaguar);

  // Player (Amazon Guy, Gorilla Guy, or Weird Shapeshifter!)
  currentMorphIndex = 0;
  player = buildCharacterMesh(selectedCharacter);
  player.position.set(-10, 0, 26);
  levelGroup.add(player);
  transformBtn.style.display = selectedCharacter === 'shapeshifter' ? 'inline-block' : 'none';

  levelBadge.textContent = 'Level 3: The Amazon Jungle';
  goalText.textContent = selectedCharacter === 'shapeshifter'
    ? 'Explore the Amazon with gorillas & jungle animals! Press T anytime to TRANSFORM into anything!'
    : 'Explore the Amazon Jungle! Watch the gorillas, parrots, monkeys & frogs doing their normal stuff!';
  updateHUD();
}

// --- Build LEVEL 4: SOUTHERN ANTARCTICA (Weird Ice Geysers, Popping Ice Eels, Penguins, Seals & Orcas!) ---
function loadLevel4() {
  clearLevel();
  currentLevel = 4;
  scene.background = new THREE.Color(0x0c2d48);
  scene.fog = new THREE.FogExp2(0x164e63, 0.0065);

  // Icy Southern Ocean surrounding the Antarctic ice shelf!
  const icySea = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshStandardMaterial({ color: 0x075985, roughness: 0.15, metalness: 0.3 })
  );
  icySea.rotation.x = -Math.PI / 2;
  icySea.position.y = -0.6;
  levelGroup.add(icySea);

  // Main Southern Antarctica Ice Shelf
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xdbf4ff, roughness: 0.25, metalness: 0.1 });
  const iceShelf = new THREE.Mesh(new THREE.CylinderGeometry(58, 62, 2.4, 36), iceMat);
  iceShelf.position.y = -1.2;
  levelGroup.add(iceShelf);

  // Towering Icebergs around the horizon!
  const bergMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.22, metalness: 0.15 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 74 + Math.random() * 26;
    const berg = new THREE.Mesh(new THREE.ConeGeometry(8 + Math.random() * 8, 18 + Math.random() * 22, 6), bergMat);
    berg.position.set(Math.cos(a) * r, 7, Math.sin(a) * r);
    levelGroup.add(berg);
  }

  // Glowing Aurora Australis ribbon high in the Antarctic sky!
  const aurora = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 26),
    new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  aurora.position.set(0, 48, -95);
  levelGroup.add(aurora);

  // HUGE GEYSER RIGHT IN THE MIDDLE (0, 0, 0) — launches you up to the rotating floating ice!
  hugeCenterGeyser = createIceGeyser(0, 0);
  hugeCenterGeyser.scale.set(2.4, 1.8, 2.4);
  levelGroup.add(hugeCenterGeyser);
  levelGroup.add(createBeacon(0x38bdf8, 0, 0, 32));

  // ROTATING FLOATING ICE PLATFORM HIGH IN THE SKY (Y = 26) — keeps moving in circles!
  rotatingIcePlatform = new THREE.Group();
  rotatingIcePlatform.position.set(0, 26, 0);
  const floatIce = new THREE.Mesh(new THREE.CylinderGeometry(20, 17, 2.2, 24), iceMat);
  floatIce.position.y = -1.1;
  rotatingIcePlatform.add(floatIce);

  const chainMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 });
  const cageMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3, wireframe: true });

  // Overhead chain arch holding 3 UPSIDE-DOWN PENGUINS chained by their feet!
  const arch = new THREE.Mesh(new THREE.TorusGeometry(10, 0.45, 8, 24, Math.PI), chainMat);
  arch.position.set(0, 0, -6);
  rotatingIcePlatform.add(arch);

  for (let i = 0; i < 3; i++) {
    const pg = createPenguinModel();
    pg.rotation.z = Math.PI; // Hanging UPSIDE DOWN!
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 6), chainMat);
    chain.position.y = -1.3;
    pg.add(chain);
    pg.userData.footChain = chain;
    pg.position.set(-6 + i * 6, 7.2, -6);
    rotatingIcePlatform.add(pg);
    trappedPenguins.push(pg);
  }

  // SEAL in the middle chained by its tail!
  trappedSeal = createSealModel();
  const tailChain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 6), chainMat);
  tailChain.rotation.x = Math.PI / 2;
  tailChain.position.set(0, 0.35, -2.5);
  trappedSeal.add(tailChain);
  trappedSeal.userData.tailChain = tailChain;
  trappedSeal.position.set(-5, 0, 2);
  rotatingIcePlatform.add(trappedSeal);

  // STAND IN THE MIDDLE with an ORCA sitting on it!
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 2.4, 12), bergMat);
  stand.position.set(5, 1.2, 0);
  rotatingIcePlatform.add(stand);
  trappedOrca = createOrcaModel();
  trappedOrca.position.set(5, 2.6, 0);
  rotatingIcePlatform.add(trappedOrca);

  // 3 CAGES with REALISTIC ICE BIRDS sitting on the rotating ice!
  for (let i = 0; i < 3; i++) {
    const cage = new THREE.Group();
    const bars = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), cageMat);
    bars.position.y = 1.4;
    cage.add(bars);
    const bird = createIceBirdModel();
    bird.scale.set(0.75, 0.75, 0.75);
    bird.position.y = -0.15;
    cage.add(bird);
    cage.position.set(-8 + i * 8, 0, 9);
    cage.userData = { bars, bird, opened: false };
    rotatingIcePlatform.add(cage);
    birdCages.push(cage);
  }

  // GLOWING ICE SCULPTURE to HIT with SPACE!
  iceSculpture = new THREE.Group();
  const scMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0ea5e9, emissiveIntensity: 0.75, roughness: 0.1 });
  const scBody = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), scMat);
  scBody.scale.set(0.9, 1.8, 0.9);
  scBody.position.y = 3.6;
  iceSculpture.add(scBody);
  iceSculpture.position.set(0, 0, 14);
  rotatingIcePlatform.add(iceSculpture);

  levelGroup.add(rotatingIcePlatform);

  // UPWARD ICE BRIDGE leading from the north edge of the ice shelf (Z = -56, Y = 0) UP to the ICE CASTLE (Z = -118, Y = 24)!
  const bridgeLen = 68;
  const iceBridge = new THREE.Mesh(new THREE.BoxGeometry(10, 1.4, bridgeLen), bergMat);
  iceBridge.position.set(0, iceCastleY / 2 - 0.5, -87);
  iceBridge.rotation.x = Math.atan2(iceCastleY, 62); // Smooth upward slope!
  levelGroup.add(iceBridge);
  levelGroup.add(createBeacon(0x7dd3fc, 0, -56, 26)); // Guide to the Upward Ice Bridge!

  // TOWERING CRYSTAL ICE CASTLE (Z = -155, Y = 24)!
  const castleFloor = new THREE.Mesh(new THREE.BoxGeometry(64, 3, 66), iceMat);
  castleFloor.position.set(iceCastleCenter.x, iceCastleY - 1.5, iceCastleCenter.z);
  levelGroup.add(castleFloor);

  // Ice Castle Corner Towers & Walls!
  [[-28, -124], [28, -124], [-28, -184], [28, -184]].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 22, 8), bergMat);
    tower.position.set(tx, iceCastleY + 11, tz);
    levelGroup.add(tower);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(5.2, 10, 8), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 }));
    spire.position.set(tx, iceCastleY + 27, tz);
    levelGroup.add(spire);
  });

  // MAGICAL ICE STAR inside the Ice Castle!
  magicalIceStar = createMagicalIceStar(iceCastleCenter.x, iceCastleY + 4.5, iceCastleCenter.z);
  levelGroup.add(magicalIceStar);

  // ICE CASTLE DOOR at back (Z = -184) + GLOWING YELLOW ARROW pointing right at it!
  const doorArch = new THREE.Mesh(new THREE.BoxGeometry(11, 12, 2.5), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.5 }));
  doorArch.position.set(castleDoorPos.x, iceCastleY + 6, castleDoorPos.z);
  levelGroup.add(doorArch);
  doorArrow = createGlowingArrow(castleDoorPos.x, iceCastleY + 14.5, castleDoorPos.z + 6);
  levelGroup.add(doorArrow);

  // HUGE ORCA-EEL BOSS ARENA behind the door (Z = -238, Y = 24)!
  const orcaArenaFloor = new THREE.Mesh(new THREE.CylinderGeometry(42, 44, 4, 28), iceMat);
  orcaArenaFloor.position.set(orcaEelArenaCenter.x, iceCastleY - 2, orcaEelArenaCenter.z);
  levelGroup.add(orcaArenaFloor);
  // Icy center pool inside the Orca-Eel arena (Orca-Eel jumps OUT of it & goes ON LAND!)
  const arenaPool = new THREE.Mesh(new THREE.CircleGeometry(14, 28), new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.15 }));
  arenaPool.rotation.x = -Math.PI / 2;
  arenaPool.position.set(orcaEelArenaCenter.x, iceCastleY + 0.08, orcaEelArenaCenter.z);
  levelGroup.add(arenaPool);

  hugeOrcaEel = createHugeOrcaEelBoss(orcaEelArenaCenter.x, iceCastleY, orcaEelArenaCenter.z);
  levelGroup.add(hugeOrcaEel);

  // 8 Weird Ice Geysers around the outer ice shelf!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const r = 24 + (i % 2) * 14;
    const gy = createIceGeyser(Math.cos(a) * r, Math.sin(a) * r);
    levelGroup.add(gy);
    iceGeysers.push(gy);
  }

  // 8 Weird-Looking Ice Eels popping up out of holes in the ice!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 12 + (i % 2) * 16;
    const ex = Math.cos(a) * r, ez = Math.sin(a) * r;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.5, 16), new THREE.MeshBasicMaterial({ color: 0x0c4a6e }));
    hole.rotation.x = -Math.PI / 2; hole.position.set(ex, 0.06, ez);
    levelGroup.add(hole);
    const eel = createIceEelModel(ex, ez);
    levelGroup.add(eel);
    iceEels.push(eel);
  }

  // 14 Emperor Penguins waddling & sliding across the ice!
  for (let i = 0; i < 14; i++) {
    const pg = createPenguinModel();
    const px = -28 + (i % 7) * 9, pz = -20 + Math.floor(i / 7) * 28;
    pg.position.set(px, 0, pz);
    pg.userData.home = new THREE.Vector3(px, 0, pz);
    levelGroup.add(pg);
    penguins.push(pg);
  }

  // 7 Antarctic Seals lounging & scooting along the icy shore!
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const sl = createSealModel();
    sl.position.set(Math.cos(a) * 46, 0, Math.sin(a) * 46);
    sl.rotation.y = -a;
    levelGroup.add(sl);
    seals.push(sl);
  }

  // 6 Wild Walruses with huge ivory tusks waddling & scooting around Level 4 Antarctica!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    const wl = createPlayerWalrus();
    wl.position.set(Math.cos(a) * 34, 0, Math.sin(a) * 34);
    wl.userData.phase = Math.random() * Math.PI * 2;
    levelGroup.add(wl);
    walruses.push(wl);
  }

  // 5 Orcas (Killer Whales) swimming & breaching in the icy sea around the ice shelf!
  for (let i = 0; i < 5; i++) {
    const oc = createOrcaModel();
    oc.userData.radius = 66 + (i % 2) * 12;
    oc.userData.speed = 0.28 + i * 0.05;
    levelGroup.add(oc);
    orcas.push(oc);
  }

  // Realistic Snowy Ice Birds soaring overhead!
  for (let i = 0; i < 8; i++) {
    const b = createIceBirdModel();
    b.userData.radius = 18 + i * 5;
    b.userData.height = 13 + (i % 3) * 4;
    b.userData.speed = 0.45;
    b.userData.phase = i;
    levelGroup.add(b);
    snowBirds.push(b);
  }

  currentMorphIndex = 0;
  player = buildCharacterMesh(selectedCharacter);
  player.position.set(0, 0, 26);
  levelGroup.add(player);
  transformBtn.style.display = selectedCharacter === 'shapeshifter' ? 'inline-block' : 'none';

  levelBadge.textContent = 'Level 4: Southern Antarctica';
  goalText.textContent = 'Step on the HUGE Middle Geyser to launch up to the rotating ice and rescue the chained Penguins, Seal, Orca & Ice Birds!';
  updateHUD();
}

// --- Build LEVEL 5: THE ANCIENT LEVEL (Huge Brick Statue Entrance -> Fall into Bathroom -> Paper Towel -> Unwrapped Mummy & Flipping Cage -> Moving Ancient Statue Boss with a Face!) ---
function loadLevel5() {
  clearLevel();
  currentLevel = 5;
  l5Stage = 'l5_entrance';
  scene.background = new THREE.Color(0xd99b52);
  scene.fog = new THREE.FogExp2(0xc28540, 0.0062);

  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd6b073, roughness: 0.92 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9c8259, roughness: 0.9 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x574630, roughness: 0.92 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.7 });

  // 1. UPPER ANCIENT COURTYARD with lots of Ancient Statues + ONE HUGE BRICK STATUE with an Entrance!
  const ground = new THREE.Mesh(new THREE.BoxGeometry(160, 4, 140), sandMat);
  ground.position.set(0, -2, 10);
  levelGroup.add(ground);

  for (let z = 34; z >= -20; z -= 14) {
    [-16, 16].forEach((sx) => {
      const st = createAncientStatueProp(sx, z, 1.15);
      st.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      levelGroup.add(st);
    });
  }

  // GIANT ANCIENT STATUE WITH MUMMIES INSIDE + A BIG MUMMY + A GLOWING BIG BLOCK!
  const hugeBrick = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 20), stoneMat);
  hugeBrick.position.set(0, 7, -42);
  levelGroup.add(hugeBrick);
  const topStatue = createAncientStatueProp(0, -42, 1.8);
  topStatue.position.y = 14;
  levelGroup.add(topStatue);

  // BIG BLOCK right in front of the statue — go near it to get SUCKED UP to the Bathroom Spot!
  const bigBlock = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 5.5, 6.5),
    new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0x92400e, emissiveIntensity: 0.45, roughness: 0.7 })
  );
  bigBlock.position.set(l5BigBlockPos.x, 2.75, l5BigBlockPos.z);
  levelGroup.add(bigBlock);
  levelGroup.add(createBeacon(0xfacc15, l5BigBlockPos.x, l5BigBlockPos.z, 26));

  // A BIG MUMMY + regular Mummies inside/around the Big Ancient Statue!
  const bigMummy = createMummyModel(-8, -28);
  bigMummy.scale.set(2.2, 2.2, 2.2);
  levelGroup.add(bigMummy);
  ancientMummies.push(bigMummy);

  for (let i = 0; i < 4; i++) {
    const m = createMummyModel(7 + i * 4, -26 - (i % 2) * 4);
    levelGroup.add(m);
    ancientMummies.push(m);
  }

  // 2. UNDERGROUND ANCIENT BATHROOM (Y = -32, Z = -85) — where you fall down!
  const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(44, 2, 44), tileMat);
  bathFloor.position.set(l5BathCenter.x, l5BathCenter.y - 1, l5BathCenter.z);
  levelGroup.add(bathFloor);

  // Bathroom walls + cute ancient sink & toilet!
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(2, 12, 44), stoneMat);
  wallL.position.set(-22, l5BathCenter.y + 6, l5BathCenter.z);
  levelGroup.add(wallL);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(2, 12, 44), stoneMat);
  wallR.position.set(22, l5BathCenter.y + 6, l5BathCenter.z);
  levelGroup.add(wallR);
  const sink = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 2.4), whiteMat);
  sink.position.set(-18, l5BathCenter.y + 1.3, l5BathCenter.z + 6);
  levelGroup.add(sink);
  const toilet = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 1.8, 12), whiteMat);
  toilet.position.set(17, l5BathCenter.y + 0.9, l5BathCenter.z + 8);
  levelGroup.add(toilet);

  // Little PAPER TOWEL right next to the closed Bathroom Door that literally says "BATHROOM"!
  const ptCanvas = document.createElement('canvas'); ptCanvas.width = 256; ptCanvas.height = 256;
  const ptCtx = ptCanvas.getContext('2d');
  ptCtx.fillStyle = '#f8fafc'; ptCtx.fillRect(0, 0, 256, 256);
  ptCtx.strokeStyle = '#94a3b8'; ptCtx.lineWidth = 10; ptCtx.strokeRect(8, 8, 240, 240);
  ptCtx.fillStyle = '#0f172a'; ptCtx.font = 'bold 34px sans-serif'; ptCtx.textAlign = 'center';
  ptCtx.fillText('BATHROOM', 128, 138);
  const ptMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ptCanvas) });

  // Closed Bathroom Door with the little "BATHROOM" Paper Towel sticking right OUT of the door!
  l5SecretDoor = new THREE.Mesh(new THREE.BoxGeometry(12, 10, 2), darkStoneMat);
  l5SecretDoor.position.set(0, l5BathCenter.y + 5, l5BathCenter.z - 12);
  levelGroup.add(l5SecretDoor);

  l5PaperTowel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 0.25), ptMat);
  l5PaperTowel.position.set(0, l5BathCenter.y + 3.2, l5BathCenter.z - 10.6);
  l5PaperTowel.rotation.x = -0.35; // Sticking right out of the door!
  levelGroup.add(l5PaperTowel);

  // Behind the closed door: Starts FULLY WRAPPED, then you press SPACE to UNWRAP IT!
  l5UnwrappedMummy = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
  const skBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.85, 8, 10), boneMat);
  skBody.position.y = 1.2;
  l5UnwrappedMummy.add(skBody);
  const skHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), boneMat);
  skHead.position.y = 1.95;
  l5UnwrappedMummy.add(skHead);
  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    eye.position.set(ex, 1.98, 0.24);
    l5UnwrappedMummy.add(eye);
  });

  // Outer white Mummy bandage wrap (hidden when you press SPACE to unwrap it!)
  l5MummyWrap = new THREE.Group();
  const wrapBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.92, 8, 12), whiteMat);
  wrapBody.position.y = 1.22;
  l5MummyWrap.add(wrapBody);
  const wrapHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), whiteMat);
  wrapHead.position.y = 1.95;
  l5MummyWrap.add(wrapHead);
  l5UnwrappedMummy.add(l5MummyWrap);

  // Pile of fallen bandages (appears once you unwrap the Mummy!)
  const bandagePile = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.2, 8, 14), whiteMat);
  bandagePile.rotation.x = Math.PI / 2;
  bandagePile.position.y = 0.18;
  bandagePile.visible = false;
  l5UnwrappedMummy.add(bandagePile);
  l5UnwrappedMummy.userData = { bandagePile };
  l5UnwrappedMummy.position.set(-4, l5BathCenter.y, l5BathCenter.z - 18);
  levelGroup.add(l5UnwrappedMummy);

  // Flipping Cage + ANOTHER PIPE right next to it (appears once you throw the Mummy in the Cage!)
  l5Cage = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 4.2, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.3, wireframe: true })
  );
  l5Cage.position.set(7, l5BathCenter.y + 2.1, l5BathCenter.z - 18);
  levelGroup.add(l5Cage);

  l5Pipe = new THREE.Group();
  const pipeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 6.5, 16),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.4 })
  );
  pipeTube.position.y = 3.25;
  l5Pipe.add(pipeTube);
  const pipeRim = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.0, 0.8, 16),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.3, metalness: 0.4 })
  );
  pipeRim.position.y = 6.5;
  l5Pipe.add(pipeRim);
  l5Pipe.position.set(14, l5BathCenter.y, l5BathCenter.z - 18);
  l5Pipe.visible = false;
  levelGroup.add(l5Pipe);

  // 3. UPPER ANCIENT BOSS ARENA (Y = 18, Z = -160) — COLOSSAL REALISTIC ANCIENT STATUE BOSS WITH A FACE!
  const bossFloor = new THREE.Mesh(new THREE.CylinderGeometry(44, 46, 4, 28), stoneMat);
  bossFloor.position.set(l5BossCenter.x, l5BossCenter.y - 2, l5BossCenter.z);
  levelGroup.add(bossFloor);

  // Procedural weathered cracked sandstone & hieroglyph texture for the Colossus Boss!
  const stC = document.createElement('canvas'); stC.width = 256; stC.height = 256;
  const stX = stC.getContext('2d');
  stX.fillStyle = '#a8895b'; stX.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    stX.fillStyle = Math.random() > 0.5 ? 'rgba(72,54,32,0.28)' : 'rgba(225,204,165,0.22)';
    stX.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  stX.strokeStyle = 'rgba(46,34,20,0.65)'; stX.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    stX.beginPath(); stX.moveTo(x, y); stX.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 60); stX.stroke();
  }
  const colossusMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(stC), roughness: 0.88 });
  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45, metalness: 0.3 });
  const emberEyeMat = new THREE.MeshBasicMaterial({ color: 0xff6b00 });

  l5FaceBoss = new THREE.Group();

  // Huge muscular carved sandstone torso & royal gold-and-lapis pectoral collar!
  const bossChest = new THREE.Mesh(new THREE.BoxGeometry(8.6, 8.2, 5.4), colossusMat);
  bossChest.position.y = 11.2;
  l5FaceBoss.add(bossChest);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 1.5, 16), goldMat);
  collar.position.set(0, 14.8, 0.2);
  l5FaceBoss.add(collar);
  const collarTrim = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.5, 0.55, 16), lapisMat);
  collarTrim.position.set(0, 14.5, 0.2);
  l5FaceBoss.add(collarTrim);

  // Sculpted HUGE Ancient Pharaoh Head & Realistic Carved Face!
  const head = new THREE.Mesh(new THREE.BoxGeometry(5.2, 5.8, 4.8), colossusMat);
  head.position.set(0, 18.2, 0.3);
  l5FaceBoss.add(head);

  // Wide Ancient Nemes Headdress wings + golden cobra crest on forehead!
  [-3.8, 3.8].forEach((hx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6.2, 3.8), goldMat);
    wing.position.set(hx, 17.6, -0.3);
    wing.rotation.z = hx > 0 ? -0.18 : 0.18;
    l5FaceBoss.add(wing);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.1, 3.9), lapisMat);
    stripe.position.set(hx, 18.2, -0.3);
    l5FaceBoss.add(stripe);
  });
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.8, 6), goldMat);
  crest.position.set(0, 22.0, 2.2);
  l5FaceBoss.add(crest);

  // Heavy carved stone brow ridge, blazing glowing eyes, realistic stone nose, stern mouth & Pharaoh beard!
  const brow = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.75, 0.8), darkStoneMat);
  brow.position.set(0, 19.6, 2.75);
  l5FaceBoss.add(brow);

  [-1.35, 1.35].forEach((ex) => {
    const socket = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.5), darkStoneMat);
    socket.position.set(ex, 18.7, 2.65);
    l5FaceBoss.add(socket);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), emberEyeMat);
    eye.position.set(ex, 18.7, 2.88);
    l5FaceBoss.add(eye);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 4), colossusMat);
  nose.position.set(0, 17.6, 2.95);
  l5FaceBoss.add(nose);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.5), darkStoneMat);
  mouth.position.set(0, 16.2, 2.75);
  l5FaceBoss.add(mouth);

  const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 2.6, 8), goldMat);
  beard.position.set(0, 14.3, 2.55);
  l5FaceBoss.add(beard);

  // Two MASSIVE Carved Stone Arms & Clenched Fists!
  function makeColossusArm(side) {
    const p = new THREE.Group();
    p.position.set(side * 5.8, 14.2, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 8.6, 2.6), colossusMat);
    arm.position.y = -4.2;
    p.add(arm);
    const bracer = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 2.8), goldMat);
    bracer.position.y = -7.2;
    p.add(bracer);
    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), darkStoneMat);
    fist.position.y = -9.2;
    p.add(fist);
    return p;
  }
  const bossLeftArm = makeColossusArm(-1);
  const bossRightArm = makeColossusArm(1);
  l5FaceBoss.add(bossLeftArm, bossRightArm);

  // Two MASSIVE Stomping Stone Legs & Feet!
  function makeColossusLeg(side) {
    const p = new THREE.Group();
    p.position.set(side * 2.5, 7.2, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.0, 3.0), colossusMat);
    leg.position.y = -3.5;
    p.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 4.6), darkStoneMat);
    foot.position.set(0, -6.4, 0.8);
    p.add(foot);
    return p;
  }
  const bossLeftLeg = makeColossusLeg(-1);
  const bossRightLeg = makeColossusLeg(1);
  l5FaceBoss.add(bossLeftLeg, bossRightLeg);

  l5FaceBoss.position.set(l5BossCenter.x, l5BossCenter.y, l5BossCenter.z - 20);
  l5FaceBoss.userData = { hits: 0, awakeTimer: 0, leftArm: bossLeftArm, rightArm: bossRightArm, leftLeg: bossLeftLeg, rightLeg: bossRightLeg };
  levelGroup.add(l5FaceBoss);

  currentMorphIndex = 0;
  player = buildCharacterMesh(selectedCharacter);
  player.position.set(0, 0, 36);
  levelGroup.add(player);
  transformBtn.style.display = selectedCharacter === 'shapeshifter' ? 'inline-block' : 'none';

  levelBadge.textContent = 'Level 5: The Ancient Temple';
  goalText.textContent = 'Walk past the Big Mummy and go near the glowing BIG BLOCK to get sucked up!';
  updateHUD();
}

// --- Build LEVEL 6: THE ELECTRIC WORLD (Blue-Purple Electric Thing, Stomp -> Green Things, Egg -> Electric Baby Dino vs Big Dino -> Electric Swamp & Crazy Swarm!) ---
function loadLevel6() {
  clearLevel();
  currentLevel = 6;
  l6Stage = 'l6_run';
  scene.background = new THREE.Color(0x0b1026);
  scene.fog = new THREE.FogExp2(0x0f172a, 0.0068);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.25 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 420), floorMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -60);
  levelGroup.add(ground);

  // 1. 4 Weird Realistic Electric Things to run through until "DON'T MAKE ANY ODD THINGS!"
  for (let i = 0; i < 4; i++) {
    const et = createElectricThing(0x38bdf8, null, 1.2);
    et.position.set((i % 2 === 0 ? -7 : 7), 0, 26 - i * 14);
    et.userData.passed = false;
    levelGroup.add(et);
    l6ElectricThings.push(et);
  }

  // 2. Weird BLUE Electric Thing (with PURPLES & BLUES on its back!) + Little Electric Thing to STOMP!
  l6BlueThing = createElectricThing(0x2563eb, 0xa855f7, 2.2);
  l6BlueThing.position.set(0, 0, -44);
  levelGroup.add(l6BlueThing);

  l6LittleThing = createElectricThing(0xfacc15, null, 0.65);
  l6LittleThing.position.set(0, 0, -34);
  levelGroup.add(l6LittleThing);

  // 3. Speckled Dinosaur Egg (appears after Green Electric Things spawn!)
  l6Egg = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0x4ade80, emissiveIntensity: 0.25, roughness: 0.5 })
  );
  l6Egg.scale.set(0.85, 1.3, 0.85);
  l6Egg.position.set(12, 1.4, -64);
  l6Egg.visible = false;
  levelGroup.add(l6Egg);

  // 4. Realistic ELECTRIC BABY DINOSAUR + HUGE REALISTIC BIG DINOSAUR!
  l6BabyDino = createRealisticDinosaur(0.75, true);
  l6BabyDino.visible = false;
  levelGroup.add(l6BabyDino);

  l6BigDino = createRealisticDinosaur(2.4, false);
  l6BigDino.position.set(-22, 0, -96);
  l6BigDino.visible = false;
  levelGroup.add(l6BigDino);

  // 5. Glowing ELECTRIC SWAMP at (0, 0, -135)!
  const swampPool = new THREE.Mesh(
    new THREE.CircleGeometry(18, 32),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.82 })
  );
  swampPool.rotation.x = -Math.PI / 2;
  swampPool.position.set(l6SwampPos.x, 0.12, l6SwampPos.z);
  levelGroup.add(swampPool);
  const swampRim = new THREE.Mesh(
    new THREE.RingGeometry(17.5, 20, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  swampRim.rotation.x = -Math.PI / 2;
  swampRim.position.set(l6SwampPos.x, 0.14, l6SwampPos.z);
  levelGroup.add(swampRim);

  currentMorphIndex = 0;
  player = buildCharacterMesh(selectedCharacter);
  player.position.set(0, 0, 44);
  levelGroup.add(player);
  transformBtn.style.display = selectedCharacter === 'shapeshifter' ? 'inline-block' : 'none';

  levelBadge.textContent = 'Level 6: The Electric World';
  goalText.textContent = 'Run through the 4 weird Electric Things ahead!';
  updateHUD();
}

startBtn.onclick = () => {
  initAudio();
  overlay.classList.add('hidden');
  if (selectedLevel === 6) loadLevel6();
  else if (selectedLevel === 5) loadLevel5();
  else if (selectedLevel === 4) loadLevel4();
  else if (selectedLevel === 3) loadLevel3();
  else if (selectedLevel === 2) loadLevel2();
  else loadLevel1();
  gameState = 'playing';
};

// --- Main Loop ---
const clock = new THREE.Clock();
let totalTime = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  totalTime += dt;

  for (let i = sandParticles.length - 1; i >= 0; i--) {
    const p = sandParticles[i];
    p.userData.life += dt;
    p.userData.vy -= 12 * dt;
    p.position.x += p.userData.vx * dt;
    p.position.y = Math.max(0.1, p.position.y + p.userData.vy * dt);
    p.position.z += p.userData.vz * dt;
    if (p.userData.life >= p.userData.maxLife) { levelGroup.remove(p); sandParticles.splice(i, 1); }
  }
  for (let i = bigBubbles.length - 1; i >= 0; i--) {
    const b = bigBubbles[i];
    b.position.y += b.userData.vy * dt;
    if (b.position.y > 27) b.position.y = 0.5;
  }

  if (gameState === 'playing' && player) {
    // --- LEVEL 6: ELECTRIC WORLD UPDATE ---
    if (currentLevel === 6) {
      if (l6BlastCooldown > 0) l6BlastCooldown -= dt;
      let mx = 0, mz = 0;
      if (keys['ArrowUp'] || keys['KeyW']) mz -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) mz += 1;
      if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
      const isMoving = mx !== 0 || mz !== 0;
      if (isMoving) {
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        player.position.x += mx * 20.5 * dt;
        player.position.z += mz * 20.5 * dt;
        player.rotation.y = Math.atan2(mx, mz);
      }
      player.position.x = Math.max(-65, Math.min(65, player.position.x));
      player.position.z = Math.max(-175, Math.min(55, player.position.z));
      playerVelY -= 21 * dt;
      player.position.y += playerVelY * dt;
      if (player.position.y <= 0) { player.position.y = 0; playerVelY = 0; onGround = true; }
      if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) player.userData.orbitRing.rotation.z += 3.5 * dt;

      // Spin crackling arcs on all Electric Things!
      [...l6ElectricThings, l6BlueThing, l6LittleThing, ...l6GreenThings, ...l6CrazySwarm].filter(Boolean).forEach((et) => {
        if (et.userData.arc1) { et.userData.arc1.rotation.y += 4 * dt; et.userData.arc2.rotation.z += 3.5 * dt; }
      });

      if (l6Stage === 'l6_run') {
        l6ElectricThings.forEach((et) => {
          if (!et.userData.passed && Math.hypot(player.position.x - et.position.x, player.position.z - et.position.z) < 5.5) {
            et.userData.passed = true;
            l6PassedCount++;
            playWaterTone(440 + l6PassedCount * 90, 0.18, 0.12);
            updateHUD();
            if (l6PassedCount >= 4) {
              l6Stage = 'l6_stomp';
              showActionBanner('⚡ "DON\'T MAKE ANY ODD THINGS!" — Walk to the little Electric Thing by the Blue-Purple Thing & press SPACE to STOMP it!');
              goalText.textContent = 'Press SPACE on the little Electric Thing to stomp it into the Blue-Purple Thing!';
              updateHUD();
            }
          }
        });
      } else if (l6Stage === 'l6_dino_chase' || l6Stage === 'l6_big_dino') {
        l6Timer += dt;
        // Electric Baby Dino chases you!
        if (l6BabyDino && l6BabyDino.visible) {
          const dx = player.position.x - l6BabyDino.position.x, dz = player.position.z - l6BabyDino.position.z, d = Math.hypot(dx, dz);
          if (d > 4.2) {
            l6BabyDino.position.x += (dx / d) * 14.5 * dt;
            l6BabyDino.position.z += (dz / d) * 14.5 * dt;
            l6BabyDino.rotation.y = Math.atan2(dx, dz);
          }
          if (l6BabyDino.userData.sparkRing) l6BabyDino.userData.sparkRing.rotation.y += 8 * dt;
        }

        // Big Realistic Dinosaur arrives after 2.2s, roars, gets zapped by Electric Baby Dino & FALLS DOWN!
        if (l6Stage === 'l6_dino_chase' && l6Timer >= 2.2) {
          l6Stage = 'l6_big_dino';
          l6BigDino.visible = true;
          playWaterTone(95, 0.65, 0.22);
          showActionBanner('ROAAAR!! A HUGE REALISTIC DINOSAUR SHOWED UP—THE ELECTRIC BABY DINO ZAPPED IT & IT FELL DOWN!! Keep running to the Electric Swamp!');
        }
        if (l6Stage === 'l6_big_dino' && l6BigDino.visible) {
          if (l6Timer < 3.6) {
            l6BigDino.position.x += 8 * dt;
          } else {
            // Big Realistic Dinosaur FALLS DOWN on its side!
            l6BigDino.rotation.z = Math.min(Math.PI / 2, l6BigDino.rotation.z + 3.2 * dt);
            l6BigDino.position.y = Math.max(0.8, l6BigDino.position.y - 2 * dt);
          }
        }

        // Reach the Electric Swamp -> SWAMPS the Electric Baby Dinosaur & calls out MORE CRAZY ELECTRIC THINGS!
        if (Math.hypot(player.position.x - l6SwampPos.x, player.position.z - l6SwampPos.z) < 22) {
          l6Stage = 'l6_crazy_swarm';
          l6BabyDino.position.set(l6SwampPos.x, -0.7, l6SwampPos.z); // Swamped in the Electric Swamp!
          const crazyColors = [0xf43f5e, 0xa855f7, 0xfacc15, 0x22c55e, 0x38bdf8, 0xf97316];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const cr = createElectricThing(crazyColors[i], 0xfef08a, 1.35);
            cr.position.set(l6SwampPos.x + Math.cos(a) * 26, 0, l6SwampPos.z + Math.sin(a) * 26);
            levelGroup.add(cr);
            l6CrazySwarm.push(cr);
          }
          playWaterTone(200, 0.45, 0.16);
          showActionBanner('SPLORCH!! The Electric Swamp SWAMPED the Baby Dino—it called out 6 CRAZY ELECTRIC THINGS! Press SPACE to zap them all!');
          goalText.textContent = 'Press SPACE to zap all 6 Crazy Electric Things (0/6)!';
          updateHUD();
        }
      } else if (l6Stage === 'l6_crazy_swarm') {
        l6CrazySwarm.forEach((cr) => {
          if (!cr.visible) return;
          const dx = player.position.x - cr.position.x, dz = player.position.z - cr.position.z, d = Math.hypot(dx, dz);
          if (d > 4.0) { cr.position.x += (dx / d) * 9.5 * dt; cr.position.z += (dz / d) * 9.5 * dt; }
        });
        for (let i = l6Blasts.length - 1; i >= 0; i--) {
          const b = l6Blasts[i];
          b.userData.life += dt;
          b.position.addScaledVector(b.userData.dir, b.userData.speed * dt);
          for (let j = 0; j < l6CrazySwarm.length; j++) {
            const cr = l6CrazySwarm[j];
            if (cr.visible && Math.hypot(b.position.x - cr.position.x, b.position.z - cr.position.z) < 3.8) {
              cr.visible = false;
              levelGroup.remove(b); l6Blasts.splice(i, 1);
              l6SwarmDefeated++;
              playWaterTone(520 + l6SwarmDefeated * 80, 0.22, 0.14);
              showActionBanner(`ZAPPED A CRAZY ELECTRIC THING!! (${l6SwarmDefeated} / 6)`);
              updateHUD();
              if (l6SwarmDefeated >= 6) {
                l6Stage = 'l6_won';
                gameState = 'won';
                showActionBanner('');
                overlayTitle.textContent = '⚡🏆 YOU BEAT LEVEL 6 ELECTRIC WORLD!! 🏆⚡';
                overlayDesc.innerHTML = 'You stomped the Electric Thing, hatched the Electric Baby Dinosaur, watched it knock down the Big Dinosaur, swamped it in the Electric Swamp, and zapped the Crazy Swarm!!';
                startBtn.textContent = 'PLAY AGAIN';
                overlay.classList.remove('hidden');
              }
              break;
            }
          }
          if (b && b.userData.life > 2.0) { levelGroup.remove(b); l6Blasts.splice(i, 1); }
        }
      }

      camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 10.5, player.position.z + 17.5), 5.5 * dt);
      camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z - 4);
      renderer.render(scene, camera);
      return;
    }

    // --- LEVEL 5: HUGE BRICK STATUE -> FALL TO BATHROOM -> PAPER TOWEL -> UNWRAPPED MUMMY & CAGE -> MOVING FACE STATUE BOSS! ---
    if (currentLevel === 5) {
      if (l5BlastCooldown > 0) l5BlastCooldown -= dt;
      let mx = 0, mz = 0;
      const canMove = l5Stage !== 'l5_fall' && l5Stage !== 'l5_cage_flip';
      if (canMove) {
        if (keys['ArrowUp'] || keys['KeyW']) mz -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) mz += 1;
        if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
      }
      const isMoving = mx !== 0 || mz !== 0;
      if (isMoving) {
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        player.position.x += mx * 18.5 * dt;
        player.position.z += mz * 18.5 * dt;
        player.rotation.y = Math.atan2(mx, mz);
      }

      if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) player.userData.orbitRing.rotation.z += 3.5 * dt;

      if (l5Stage === 'l5_entrance') {
        player.position.x = Math.max(-55, Math.min(55, player.position.x));
        player.position.z = Math.max(-33, Math.min(55, player.position.z));
        player.position.y = 0;
        // Go near the BIG BLOCK by the Big Mummy -> SUCKED UP to the Bathroom Spot!
        if (Math.hypot(player.position.x - l5BigBlockPos.x, player.position.z - l5BigBlockPos.z) < 7.5) {
          l5Stage = 'l5_fall';
          l5Timer = 0;
          playWaterTone(260, 0.4, 0.14);
          showActionBanner('WHOA!! THE BIG BLOCK SUCKED YOU UP TO THE BATHROOM SPOT!!');
          updateHUD();
        }
      } else if (l5Stage === 'l5_fall') {
        l5Timer += dt;
        const t = Math.min(1, l5Timer / 1.6);
        player.position.set(0, Math.sin(t * Math.PI) * 16 - t * 32, -28 - t * 47);
        player.rotation.y += 8 * dt;
        if (t >= 1) {
          l5Stage = 'l5_bathroom';
          player.position.set(0, l5BathCenter.y, l5BathCenter.z + 10);
          showActionBanner('YOU LANDED IN THE BATHROOM SPOT! Walk to the little "BATHROOM" Paper Towel & press SPACE to pull it!');
          goalText.textContent = 'Pull the little "BATHROOM" Paper Towel by the closed door (press SPACE)!';
          updateHUD();
        }
      } else if (l5Stage === 'l5_bathroom' || l5Stage === 'l5_mummy' || l5Stage === 'l5_pipe_wait') {
        player.position.y = l5BathCenter.y;
        player.position.x = Math.max(-20, Math.min(20, player.position.x));
        const minZ = l5Stage === 'l5_bathroom' ? l5BathCenter.z - 10 : l5BathCenter.z - 20;
        player.position.z = Math.max(minZ, Math.min(l5BathCenter.z + 19, player.position.z));
        if (l5UnwrappedMummy) l5UnwrappedMummy.rotation.y = Math.sin(totalTime * 6) * 0.4;

        // Go near the Pipe -> tries to suck you up, YOU DON'T FIT -> pops you straight into the Boss Battle!
        if (l5Stage === 'l5_pipe_wait' && l5Pipe && Math.hypot(player.position.x - l5Pipe.position.x, player.position.z - l5Pipe.position.z) < 5.5) {
          l5Stage = 'l5_cage_flip';
          l5Timer = 0;
          playWaterTone(320, 0.35, 0.16);
          showActionBanner('SUCKED UP INTO THE PIPE—WAIT, YOU DO NOT FIT!! POPPING STRAIGHT INTO THE BOSS BATTLE!!');
          updateHUD();
        }
      } else if (l5Stage === 'l5_cage_flip') {
        l5Timer += dt;
        if (l5Cage) { l5Cage.rotation.x += 7 * dt; l5Cage.rotation.z += 5 * dt; }
        const t = Math.min(1, l5Timer / 2.2);
        player.position.set(0, l5BathCenter.y + t * (l5BossCenter.y - l5BathCenter.y) + Math.sin(t * Math.PI) * 18, l5BathCenter.z - 18 - t * 40);
        if (t >= 1) {
          l5Stage = 'l5_face_boss';
          player.position.set(l5BossCenter.x, l5BossCenter.y, l5BossCenter.z + 18);
          // Makes a funny eerie little noise first before moving!
          playWaterTone(310, 0.16, 0.16);
          setTimeout(() => playWaterTone(240, 0.25, 0.16), 180);
          showActionBanner('BEEP-GROAN!! The Ancient Statue with a Face made a weird noise—NOW IT IS MOVING TO ATTACK YOU! Press SPACE 6 times!');
          goalText.textContent = 'Press SPACE to blast the moving Ancient Statue Boss with a Face (0/6)!';
          updateHUD();
        }
      } else if (l5Stage === 'l5_face_boss' && l5FaceBoss) {
        player.position.y = l5BossCenter.y;
        const dx = player.position.x - l5BossCenter.x, dz = player.position.z - l5BossCenter.z, dist = Math.hypot(dx, dz);
        if (dist > 36) { player.position.x = l5BossCenter.x + (dx / dist) * 36; player.position.z = l5BossCenter.z + (dz / dist) * 36; }

        l5FaceBoss.userData.awakeTimer += dt;
        if (l5FaceBoss.userData.awakeTimer > 1.0) {
          // Huge Colossus Statue STOMPS & swings its giant stone arms toward you!
          const bdx = player.position.x - l5FaceBoss.position.x, bdz = player.position.z - l5FaceBoss.position.z, bd = Math.hypot(bdx, bdz);
          if (bd > 7.5) {
            l5FaceBoss.position.x += (bdx / bd) * 9.5 * dt;
            l5FaceBoss.position.z += (bdz / bd) * 9.5 * dt;
            l5FaceBoss.rotation.y = Math.atan2(bdx, bdz);
          }
          const stomp = Math.sin(totalTime * 5.0);
          l5FaceBoss.position.y = l5BossCenter.y + Math.abs(stomp) * 0.9;
          if (l5FaceBoss.userData.leftLeg) {
            l5FaceBoss.userData.leftLeg.rotation.x = stomp * 0.42;
            l5FaceBoss.userData.rightLeg.rotation.x = -stomp * 0.42;
            l5FaceBoss.userData.leftArm.rotation.x = -stomp * 0.55;
            l5FaceBoss.userData.rightArm.rotation.x = stomp * 0.55;
          }
        }

        for (let i = l5Blasts.length - 1; i >= 0; i--) {
          const b = l5Blasts[i];
          b.userData.life += dt;
          b.position.addScaledVector(b.userData.dir, b.userData.speed * dt);
          if (Math.hypot(b.position.x - l5FaceBoss.position.x, b.position.z - l5FaceBoss.position.z) < 5.2) {
            levelGroup.remove(b); l5Blasts.splice(i, 1);
            l5FaceBoss.userData.hits++;
            playWaterTone(520 + l5FaceBoss.userData.hits * 80, 0.22, 0.16);
            showActionBanner(`HIT THE ANCIENT FACE STATUE!! (${l5FaceBoss.userData.hits} / 6)`);
            updateHUD();
            if (l5FaceBoss.userData.hits >= 6) {
              l5FaceBoss.visible = false;
              l5Stage = 'l5_won';
              gameState = 'won';
              showActionBanner('');
              overlayTitle.textContent = '🏛️🏆 YOU BEAT LEVEL 5 ANCIENT TEMPLE!! 🏆🏛️';
              overlayDesc.innerHTML = 'You fell into the Ancient Bathroom, pulled the Paper Towel, caged the silly unwrapped Mummy, and defeated the Moving Ancient Statue with a Face!!';
              startBtn.textContent = 'PLAY AGAIN';
              overlay.classList.remove('hidden');
            }
            continue;
          }
          if (b.userData.life > 2.2) { levelGroup.remove(b); l5Blasts.splice(i, 1); }
        }
      }

      // Courtyard Mummies shuffling
      ancientMummies.forEach((m) => {
        const a = totalTime * 0.55 + m.userData.phase;
        m.position.x = m.userData.home.x + Math.cos(a) * 3.5;
        m.position.z = m.userData.home.z + Math.sin(a) * 3.5;
        m.rotation.y = -a;
      });

      camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 9.5, player.position.z + 16.5), 5.5 * dt);
      camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z - 2);
      renderer.render(scene, camera);
      return;
    }

    // --- LEVEL 4: SOUTHERN ANTARCTICA UPDATE ---
    if (currentLevel === 4) {
      let mx = 0, mz = 0;
      if (keys['ArrowUp'] || keys['KeyW']) mz -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) mz += 1;
      if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
      const isMoving = mx !== 0 || mz !== 0;
      if (isMoving) {
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        player.position.x += mx * 19.5 * dt;
        player.position.z += mz * 19.5 * dt;
        player.rotation.y = Math.atan2(mx, mz);
      }
      if (l4BlastCooldown > 0) l4BlastCooldown -= dt;

      // Determine floor height smoothly (Main Ice Shelf -> Upward Ice Bridge -> Ice Castle -> Orca-Eel Arena!)
      let iceFloorY = 0;
      if (l4Stage === 'l4_sky_ice') {
        iceFloorY = 26;
        const dSky = Math.hypot(player.position.x, player.position.z);
        if (dSky > 18) { player.position.x = (player.position.x / dSky) * 18; player.position.z = (player.position.z / dSky) * 18; }
      } else if (player.position.z <= -56 && player.position.z >= -118 && Math.abs(player.position.x) < 7) {
        // Walking UP the Ice Bridge!
        const t = Math.max(0, Math.min(1, (-56 - player.position.z) / 62));
        iceFloorY = t * iceCastleY;
      } else if (player.position.z < -118) {
        iceFloorY = iceCastleY;
        player.position.x = Math.max(-36, Math.min(36, player.position.x));
        player.position.z = Math.max(-276, player.position.z);
      } else {
        const distIce = Math.hypot(player.position.x, player.position.z);
        const maxIceR = player.userData.type === 'orca' ? 85 : 57;
        if (distIce > maxIceR && !(player.position.z < -52 && Math.abs(player.position.x) < 6)) {
          player.position.x = (player.position.x / distIce) * maxIceR;
          player.position.z = (player.position.z / distIce) * maxIceR;
        }
      }

      // Entering the Ice Castle starts the Magical Ice Star battle!
      if ((l4Stage === 'l4_geyser' || l4Stage === 'l4_rescue') && player.position.z < -124) {
        l4Stage = 'l4_castle_star';
        showActionBanner('INSIDE THE ICE CASTLE!! The MAGICAL ICE STAR is attacking! Press SPACE to hit it (it gets BIGGER each time!)');
        goalText.textContent = 'Press SPACE near the Magical Ice Star to make it grow HUGE and fall apart! (0/5)';
        updateHUD();
      }
      // Walking through the Door pointed at by the Yellow Arrow -> HUGE ORCA-EEL BOSS!!
      if (l4Stage === 'l4_door' && Math.hypot(player.position.x - castleDoorPos.x, player.position.z - castleDoorPos.z) < 7.5) {
        l4Stage = 'l4_orca_eel';
        player.position.set(orcaEelArenaCenter.x, iceCastleY, orcaEelArenaCenter.z + 28);
        if (doorArrow) doorArrow.visible = false;
        hugeOrcaEel.visible = true;
        hugeOrcaEel.position.set(orcaEelArenaCenter.x, iceCastleY, orcaEelArenaCenter.z);
        playWaterTone(140, 0.55, 0.18);
        showActionBanner('WHOA!! A HUGE ORCA-EEL BURST OUT!! It keeps JUMPING & goes ON LAND! Press SPACE 6 times to defeat it!');
        goalText.textContent = 'Press SPACE to blast the HUGE JUMPING ORCA-EEL BOSS (0/6)!';
        updateHUD();
      }

      // Magical Ice Star attacks & spins inside the Ice Castle!
      if (l4Stage === 'l4_castle_star' && magicalIceStar && magicalIceStar.visible) {
        magicalIceStar.rotation.y += 2.5 * dt;
        magicalIceStar.rotation.x += 1.4 * dt;
        magicalIceStar.position.y = iceCastleY + 4.5 + Math.sin(totalTime * 3.5) * 1.2;
        const dx = player.position.x - magicalIceStar.position.x;
        const dz = player.position.z - magicalIceStar.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 4.5) {
          magicalIceStar.position.x += (dx / d) * 6.5 * dt;
          magicalIceStar.position.z += (dz / d) * 6.5 * dt;
        }
      }
      if (doorArrow && doorArrow.visible) {
        doorArrow.position.y = iceCastleY + 14.5 + Math.sin(totalTime * 5) * 1.2;
      }

      // HUGE ORCA-EEL BOSS: Keeps JUMPING high & goes right ON LAND chasing you!
      if (l4Stage === 'l4_orca_eel' && hugeOrcaEel && hugeOrcaEel.visible) {
        const bdx = player.position.x - hugeOrcaEel.position.x;
        const bdz = player.position.z - hugeOrcaEel.position.z;
        const bdist = Math.hypot(bdx, bdz);
        if (bdist > 5.0) {
          hugeOrcaEel.position.x += (bdx / bdist) * 11.5 * dt;
          hugeOrcaEel.position.z += (bdz / bdist) * 11.5 * dt;
          hugeOrcaEel.rotation.y = Math.atan2(bdx, bdz);
        }
        // Keeps JUMPING high in big arcs right onto the icy land!
        hugeOrcaEel.userData.jumpTimer += dt;
        if (hugeOrcaEel.position.y <= iceCastleY + 0.1 && hugeOrcaEel.userData.jumpTimer >= 1.8) {
          hugeOrcaEel.userData.jumpTimer = 0;
          hugeOrcaEel.userData.vy = 18.5;
          playWaterTone(220, 0.25, 0.12);
        }
        hugeOrcaEel.userData.vy -= 26 * dt;
        hugeOrcaEel.position.y = Math.max(iceCastleY, hugeOrcaEel.position.y + hugeOrcaEel.userData.vy * dt);
        hugeOrcaEel.userData.segs.forEach((s, idx) => {
          s.position.x = Math.sin(totalTime * 6 + idx * 0.55) * 0.7;
        });

        // Update player blasts hitting the Huge Orca-Eel!
        for (let i = l4Blasts.length - 1; i >= 0; i--) {
          const b = l4Blasts[i];
          b.userData.life += dt;
          b.position.addScaledVector(b.userData.dir, b.userData.speed * dt);
          if (Math.hypot(b.position.x - hugeOrcaEel.position.x, b.position.z - hugeOrcaEel.position.z) < 5.5) {
            levelGroup.remove(b); l4Blasts.splice(i, 1);
            hugeOrcaEel.userData.hits++;
            playWaterTone(520 + hugeOrcaEel.userData.hits * 80, 0.22, 0.16);
            showActionBanner(`HIT THE HUGE ORCA-EEL!! (${hugeOrcaEel.userData.hits} / 6)`);
            updateHUD();
            if (hugeOrcaEel.userData.hits >= 6) {
              hugeOrcaEel.visible = false;
              l4Stage = 'l4_saved';
              gameState = 'won';
              showActionBanner('');
              overlayTitle.textContent = '❄️🏆 YOU BEAT LEVEL 4 ANTARCTICA!! 🏆❄️';
              overlayDesc.innerHTML = 'You rescued the Penguins, Seal, Orca & Ice Birds, climbed the Ice Bridge, shattered the Magical Ice Star, and defeated the HUGE JUMPING ORCA-EEL!!';
              startBtn.textContent = 'PLAY AGAIN';
              overlay.classList.remove('hidden');
            }
            continue;
          }
          if (b.userData.life > 2.2) { levelGroup.remove(b); l4Blasts.splice(i, 1); }
        }
      }
      if (player.userData.type === 'icebird') {
        if (keys['Space']) { playerVelY = Math.max(playerVelY, 9.5); onGround = false; }
        else { playerVelY = Math.max(-2.4, playerVelY - 7.5 * dt); }
        player.position.y = Math.min(38, player.position.y + playerVelY * dt);
        const fl = Math.sin(totalTime * 11) * 0.65;
        player.userData.lWing.rotation.z = fl;
        player.userData.rWing.rotation.z = -fl;
      } else {
        playerVelY -= 21 * dt;
        player.position.y += playerVelY * dt;
      }
      if (player.position.y <= iceFloorY) { player.position.y = iceFloorY; playerVelY = 0; onGround = true; }

      // Rotating floating ice platform keeps spinning in circles!
      if (rotatingIcePlatform) {
        rotatingIcePlatform.rotation.y += 0.55 * dt;
      }
      if (hugeCenterGeyser) {
        hugeCenterGeyser.userData.plume.scale.set(1, 1.3 + Math.sin(totalTime * 6) * 0.25, 1);
        hugeCenterGeyser.userData.plume.position.y = 10;
        if (l4Stage === 'l4_geyser' && Math.hypot(player.position.x, player.position.z) < 5.5) {
          l4Stage = 'l4_sky_ice';
          player.position.set(0, 27, 10);
          playerVelY = 5;
          playWaterTone(720, 0.35, 0.16);
          showActionBanner('WHOA!! LAUNCHED UP TO THE ROTATING ICE! Press SPACE next to the glowing Ice Sculpture to HIT IT!');
          goalText.textContent = 'Press SPACE near the glowing Ice Sculpture to shatter it and drop the trapped animals!';
          updateHUD();
        }
      }

      // Rescue phase down on the ice shelf: Pull off connected chains + PUSH Penguins, Seal & Orca into the water + open Bird Cages!
      if (l4Stage === 'l4_rescue') {
        const pushables = [...trappedPenguins, trappedSeal, trappedOrca].filter(Boolean);
        pushables.forEach((animal) => {
          if (animal.userData.rescued) {
            if (animal === trappedOrca) {
              animal.userData.swimAngle = (animal.userData.swimAngle || 0) + 0.55 * dt;
              const a = animal.userData.swimAngle;
              animal.position.set(Math.cos(a) * 64, -0.5 + Math.max(0, Math.sin(totalTime * 2.2)) * 2.4, Math.sin(a) * 64);
              animal.rotation.z = 0;
              animal.rotation.y = -a;
            } else {
              // Saved Penguins & Seal swim happily around the edge of the icy ocean!
              animal.userData.swimAngle = (animal.userData.swimAngle || Math.atan2(animal.position.z, animal.position.x)) + 0.45 * dt;
              const a = animal.userData.swimAngle;
              animal.position.set(Math.cos(a) * 60, -0.25 + Math.sin(totalTime * 4 + a) * 0.2, Math.sin(a) * 60);
              animal.rotation.z = 0;
              animal.rotation.y = -a;
            }
            return;
          }
          // Once unchained, Penguins waddle & Seal scoots actively on their own toward the icy water!
          if (chainsRemoved && animal !== trappedOrca) {
            const distC = Math.hypot(animal.position.x, animal.position.z) || 1;
            const outX = animal.position.x / distC;
            const outZ = animal.position.z / distC;
            const moveSpd = animal === trappedSeal ? 6.5 : 8.0;
            animal.position.x += outX * moveSpd * dt;
            animal.position.z += outZ * moveSpd * dt;
            animal.rotation.y = Math.atan2(outX, outZ);
            animal.rotation.z = Math.sin(totalTime * 10) * 0.18; // Happy waddle / scoot!
          }
          const dx = animal.position.x - player.position.x;
          const dz = animal.position.z - player.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 4.8) {
            // Penguins & Seal need their connected chains pulled off first (press SPACE by the Seal!)
            if (animal !== trappedOrca && !chainsRemoved) {
              showActionBanner('Their chains are still connected! Walk up to the Seal & press SPACE to pull the chains off first!');
            } else {
              // Slide smoothly across the slippery ice right toward the water!
              animal.position.x += (dx / (dist || 1)) * 26 * dt;
              animal.position.z += (dz / (dist || 1)) * 26 * dt;
            }
          }
          // Reached the icy water edge (radius >= 54)!
          if (Math.hypot(animal.position.x, animal.position.z) >= 54) {
            animal.userData.rescued = true;
            if (animal === trappedOrca) {
              animal.userData.swimAngle = Math.atan2(animal.position.z, animal.position.x);
              animal.rotation.z = 0;
              showActionBanner('🐋 SPLASH!! THE ORCA IS BACK IN THE WATER AND SWIMMING!!');
            } else {
              showActionBanner(`SPLASH!! Saved into the water! (${freedAnimalsCount + 1} / 5)`);
            }
            freedAnimalsCount++;
            playWaterTone(620 + freedAnimalsCount * 75, 0.28, 0.14);
            updateHUD();
          }
        });

        // Opened Bird Cages -> little Ice Birds fly up into the sky!
        birdCages.forEach((cage) => {
          if (cage.userData.opened && cage.userData.bird) {
            cage.userData.bird.position.y += 9 * dt;
            cage.userData.bird.rotation.y += 4 * dt;
          }
        });

        // Once all 5 animals are in the water & all 3 bird cages are opened -> guide player UP the Ice Bridge to the Ice Castle!
        if (freedAnimalsCount >= 5 && freedCagesCount >= 3) {
          showActionBanner('ALL ANIMALS RESCUED!! Now climb the ICE BRIDGE to the north up to the ICE CASTLE!');
          goalText.textContent = 'Climb the upward Ice Bridge north to the Ice Castle to face the Magical Ice Star!';
        }
      }

      if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) {
        player.userData.orbitRing.rotation.z += 3.5 * dt;
      } else if (player.userData.type === 'walrus' && player.userData.lFlip) {
        const wFlap = Math.sin(totalTime * (isMoving ? 9 : 2.5)) * (isMoving ? 0.45 : 0.1);
        player.userData.lFlip.rotation.z = wFlap;
        player.userData.rFlip.rotation.z = -wFlap;
        player.rotation.z = Math.sin(totalTime * (isMoving ? 7 : 2)) * (isMoving ? 0.09 : 0.02);
      }

      // Weird Ice Geysers erupting & launching you up into the sky!
      iceGeysers.forEach((gy) => {
        const wave = Math.sin(totalTime * 1.8 + gy.userData.phase);
        const erupting = wave > 0.35;
        gy.userData.erupting = erupting;
        const hScale = erupting ? (0.4 + (wave - 0.35) * 1.4) : 0.05;
        gy.userData.plume.scale.set(1, hScale, 1);
        gy.userData.plume.position.y = 8 * hScale;
        if (erupting && Math.hypot(player.position.x - gy.position.x, player.position.z - gy.position.z) < 2.6 && player.position.y < 3) {
          playerVelY = 24;
          onGround = false;
          playWaterTone(680, 0.3, 0.14);
          showActionBanner('❄️ WHOA!! AN ICE GEYSER LAUNCHED YOU HIGH INTO THE ANTARCTIC SKY!!');
        }
      });

      // Weird Ice Eels popping up & down out of the ice holes!
      iceEels.forEach((eel) => {
        const pop = Math.sin(totalTime * 1.7 + eel.userData.phase);
        eel.position.y = pop > 0 ? -0.4 + pop * 1.2 : -4.5;
        eel.rotation.y += 1.5 * dt;
        eel.userData.segs.forEach((s, idx) => { s.position.x = Math.sin(totalTime * 6 + eel.userData.phase + idx * 0.6) * 0.22; });
      });

      // Penguins waddling, Seals wiggling, Orcas swimming & breaching, Snow Birds soaring!
      penguins.forEach((pg) => {
        const a = totalTime * 0.45 + pg.userData.phase;
        const nx = pg.userData.home.x + Math.cos(a) * 5;
        const nz = pg.userData.home.z + Math.sin(a) * 5;
        pg.rotation.y = Math.atan2(nx - pg.position.x, nz - pg.position.z);
        pg.position.x = nx; pg.position.z = nz;
        pg.rotation.z = Math.sin(totalTime * 8 + pg.userData.phase) * 0.14;
      });
      // Antarctic Seals actively scooting & gliding around the icy shore!
      seals.forEach((sl, idx) => {
        const a = totalTime * 0.28 + sl.userData.phase + idx;
        const r = 45 + Math.sin(totalTime * 1.1 + idx) * 4;
        const nx = Math.cos(a) * r;
        const nz = Math.sin(a) * r;
        sl.rotation.y = Math.atan2(nx - sl.position.x, nz - sl.position.z);
        sl.position.set(nx, Math.abs(Math.sin(totalTime * 5 + sl.userData.phase)) * 0.18, nz);
        sl.rotation.z = Math.sin(totalTime * 6 + sl.userData.phase) * 0.14;
      });
      // Wild Walruses waddling & flapping their flippers around Antarctica!
      walruses.forEach((wl, idx) => {
        const a = totalTime * 0.22 + wl.userData.phase + idx;
        const r = 34 + Math.sin(totalTime * 0.9 + idx) * 4;
        const nx = Math.cos(a) * r;
        const nz = Math.sin(a) * r;
        wl.rotation.y = Math.atan2(nx - wl.position.x, nz - wl.position.z);
        wl.position.set(nx, 0, nz);
        wl.rotation.z = Math.sin(totalTime * 5 + wl.userData.phase) * 0.1;
        if (wl.userData.lFlip) {
          wl.userData.lFlip.rotation.z = Math.sin(totalTime * 6 + idx) * 0.35;
          wl.userData.rFlip.rotation.z = -Math.sin(totalTime * 6 + idx) * 0.35;
        }
      });

      orcas.forEach((oc) => {
        const a = totalTime * oc.userData.speed + oc.userData.phase;
        oc.position.set(Math.cos(a) * oc.userData.radius, -0.8 + Math.max(0, Math.sin(totalTime * 1.4 + oc.userData.phase)) * 3.8, Math.sin(a) * oc.userData.radius);
        oc.rotation.y = -a;
      });
      snowBirds.forEach((b) => {
        const a = totalTime * b.userData.speed + b.userData.phase;
        b.position.set(Math.cos(a) * b.userData.radius, b.userData.height, Math.sin(a) * b.userData.radius);
        b.rotation.y = -a;
        const fl = Math.sin(totalTime * 10 + b.userData.phase) * 0.55;
        if (b.userData.lWing) b.userData.lWing.rotation.z = fl;
        if (b.userData.rWing) b.userData.rWing.rotation.z = -fl;
      });

      camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 10.5, player.position.z + 17.5), 5.5 * dt);
      camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z - 2);
      renderer.render(scene, camera);
      return;
    }

    // --- LEVEL 3: AMAZON JUNGLE UPDATE (Each Animal Does What It Actually Does!) ---
    if (currentLevel === 3) {
      tickJungleMusic(dt);
      const pType = player.userData.type;
      const isBird = pType === 'parrot' || pType === 'toucan';
      const isSwinger = pType === 'gorilla' || pType === 'monkey';
      const isJaguar = pType === 'jaguar';
      const isFrog = pType === 'frog';
      const isSnake = pType === 'anaconda';

      let mx = 0, mz = 0;
      if (keys['ArrowUp'] || keys['KeyW']) mz -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) mz += 1;
      if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
      const isMoving = mx !== 0 || mz !== 0;

      // Real animal movement speeds!
      let spd = 17.5;
      if (isJaguar) spd = 26.5;       // Jaguar sprints super fast!
      else if (isBird) spd = 24.0;    // Parrot & Toucan fly fast!
      else if (isSnake) spd = 21.0;   // Anaconda slithers fast!
      else if (isSwinger && !onGround) spd = 24.0; // Swinging fast through trees!

      if (isMoving) {
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        player.position.x += mx * spd * dt;
        player.position.z += mz * spd * dt;
        player.rotation.y = Math.atan2(mx, mz);
      }
      player.position.x = Math.max(-95, Math.min(95, player.position.x));
      if (l3Stage === 'statue_boss') {
        const dx = player.position.x - statueArenaCenter.x;
        const dz = player.position.z - statueArenaCenter.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 34) {
          player.position.x = statueArenaCenter.x + (dx / dist) * 34;
          player.position.z = statueArenaCenter.z + (dz / dist) * 34;
        }
      } else {
        player.position.z = Math.max(-314, Math.min(55, player.position.z));
      }

      if (l3Stage === 'zone1' && player.position.z < -82) {
        l3Stage = 'zone2';
        showActionBanner('Crossed Bridge 1! Wait... the JAGUARS and FROGS are MISSING!! Keep going to Bridge 2!');
        goalText.textContent = 'Jaguars & Frogs are missing! Cross Jungle Bridge #2 straight ahead!';
        updateHUD();
      } else if (l3Stage === 'zone2' && player.position.z < -166) {
        l3Stage = 'zone3';
        showActionBanner('Crossed Bridge 2! Now the TOUCANS and PARROTS are MISSING too!! Keep going north!');
        goalText.textContent = 'Toucans & Parrots are missing too! Keep going deeper into the jungle!';
        updateHUD();
      } else if (l3Stage === 'zone3' && player.position.z < -215) {
        l3Stage = 'zone4';
        showActionBanner('Now the IGUANAS and MONKEYS are MISSING!! Only the Gorillas are left!');
        goalText.textContent = 'Only Gorillas are left! Keep walking north!';
        updateHUD();
      } else if (l3Stage === 'zone4' && player.position.z < -265) {
        l3Stage = 'zone5';
        showActionBanner('Even the GORILLAS are missing—ALL animals are gone!! Walk up to the glowing TIKI CAT!');
        goalText.textContent = 'ALL animals are missing! Walk up to the Tiki Cat ahead!';
        updateHUD();
      } else if (l3Stage === 'zone5' && tikiCat && Math.hypot(player.position.x - tikiCat.position.x, player.position.z - tikiCat.position.z) < 8.5) {
        l3Stage = 'tiki_suck';
        l3SceneTimer = 0;
        isVineSwinging = false;
        if (activeSwingVine) activeSwingVine.visible = false;
        playWaterTone(240, 0.5, 0.16);
        showActionBanner('WHOA!! THE TIKI CAT IS SUCKING YOU UP INTO THE ANCIENT FOREST TEMPLE!!');
        updateHUD();
      }

      if (l3Stage === 'tiki_suck') {
        l3SceneTimer += dt;
        const t = Math.min(1, l3SceneTimer / 2.2);
        player.position.x = (1 - t) * player.position.x;
        player.position.y = t * statueArenaCenter.y + Math.sin(t * Math.PI) * 14;
        player.position.z = -308 - t * 44;
        player.rotation.y += 10 * dt;
        if (t >= 1) {
          l3Stage = 'statue_boss';
          player.position.set(statueArenaCenter.x, statueArenaCenter.y, statueArenaCenter.z + 18);
          playGoAwaySound();
          showActionBanner('LEVEL 3 BOSS: FLYING ANCIENT FOREST STATUE! "GO AWAY!" — Press SPACE to blast him 5 times!');
          goalText.textContent = 'Press SPACE to fire Jungle Spirit Blasts at the Flying Ancient Forest Statue (0/5)!';
          updateHUD();
        }
        camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 9.5, player.position.z + 16), 5.5 * dt);
        camera.lookAt(player.position.x, player.position.y + 2, player.position.z - 4);
        renderer.render(scene, camera);
        return;
      }

      if (l3Stage === 'statue_boss' && statueBoss) {
        if (l3BlastCooldown > 0) l3BlastCooldown -= dt;
        statueBoss.position.y = statueArenaCenter.y + 2.5 + Math.sin(totalTime * 2.2) * 1.1;
        statueBoss.rotation.y = Math.atan2(player.position.x - statueBoss.position.x, player.position.z - statueBoss.position.z);

        statueBoss.userData.spellTimer += dt;
        if (statueBoss.userData.spellTimer >= 3.6) {
          statueBoss.userData.spellTimer = 0;
          statueBoss.userData.forceDown = 1.4;
          playGoAwaySound();
          showActionBanner('🗿 ANCIENT FOREST STATUE: "GO AWAY!" (Forces hands down & casts spells!) — Press SPACE to blast him!');
        }
        if (statueBoss.userData.forceDown > 0) {
          statueBoss.userData.forceDown -= dt;
          statueBoss.userData.leftHand.position.y = 2.0;
          statueBoss.userData.rightHand.position.y = 2.0;
          fadingSpirits.forEach((sp) => { sp.material.opacity = Math.max(0.12, sp.material.opacity - 0.35 * dt); });
        } else {
          statueBoss.userData.leftHand.position.y = 5.4 + Math.sin(totalTime * 3) * 0.45;
          statueBoss.userData.rightHand.position.y = 5.4 - Math.sin(totalTime * 3) * 0.45;
        }

        for (let i = l3Blasts.length - 1; i >= 0; i--) {
          const b = l3Blasts[i];
          b.userData.life += dt;
          b.position.addScaledVector(b.userData.dir, b.userData.speed * dt);
          if (Math.hypot(b.position.x - statueBoss.position.x, b.position.z - statueBoss.position.z) < 5.0) {
            levelGroup.remove(b);
            l3Blasts.splice(i, 1);
            statueBoss.userData.hits++;
            playWaterTone(500 + statueBoss.userData.hits * 90, 0.25, 0.16);
            showActionBanner(`HIT THE ANCIENT STATUE!! (${statueBoss.userData.hits} / 5)`);
            updateHUD();
            if (statueBoss.userData.hits >= 5) {
              statueBoss.visible = false;
              l3Stage = 'saved';
              gameState = 'won';
              showActionBanner('');
              overlayTitle.textContent = '🌴🏆 YOU SAVED THE AMAZON FOREST!! 🏆🌴';
              overlayDesc.innerHTML = 'You defeated the Flying Ancient Forest Statue and brought back ALL the Jaguars, Frogs, Toucans, Parrots, Iguanas, Monkeys, and Gorillas!!';
              startBtn.textContent = 'PLAY AGAIN';
              overlay.classList.remove('hidden');
            }
            continue;
          }
          if (b.userData.life > 2.2) { levelGroup.remove(b); l3Blasts.splice(i, 1); }
        }
      }

      // POND RULE: NOBODY can enter the Amazon Pond EXCEPT a Jaguar (swimming!) or a Frog (jumping on lily pads!)
      // (Flying birds can soar high over it!)
      const pDx = player.position.x - amazonPondCenter.x;
      const pDz = player.position.z - amazonPondCenter.z;
      const pDist = Math.hypot(pDx, pDz);
      const isInSkyArena = l3Stage === 'statue_boss';
      let floorY = isInSkyArena ? statueArenaCenter.y : 0;

      if (pDist < amazonPondRadius && !(isBird && player.position.y > 3.5)) {
        if (!isJaguar && !isFrog) {
          player.position.x = amazonPondCenter.x + (pDx / (pDist || 1)) * (amazonPondRadius + 0.4);
          player.position.z = amazonPondCenter.z + (pDz / (pDist || 1)) * (amazonPondRadius + 0.4);
          showActionBanner('Only the Jaguar (swimming!) or Frogs (jumping on lily pads!) can go into the Pond! Press T as Shapeshifter!');
          if (pondSwimRipple) pondSwimRipple.visible = false;
        } else if (isJaguar) {
          floorY = -0.42;
          if (pondSwimRipple) {
            pondSwimRipple.visible = true;
            pondSwimRipple.position.set(player.position.x, 0.16, player.position.z);
            const s = 1.0 + Math.sin(totalTime * 6) * 0.18;
            pondSwimRipple.scale.set(s, s, 1);
          }
          showActionBanner('🐆 Swimming through the Amazon Pond as the Jaguar!');
        } else if (isFrog) {
          floorY = 0.2;
          if (pondSwimRipple) pondSwimRipple.visible = false;
          showActionBanner('🐸 Jumping across the lily pads as the Frog!');
        }
      } else {
        if (pondSwimRipple) pondSwimRipple.visible = false;
      }

      // Real animal vertical physics!
      if (isBird) {
        isVineSwinging = false;
        if (activeSwingVine) activeSwingVine.visible = false;
        if (keys['Space']) {
          playerVelY = Math.max(playerVelY, 9.5);
          onGround = false;
        } else {
          playerVelY = Math.max(-2.4, playerVelY - 7.5 * dt);
        }
        player.position.y = Math.min(34, player.position.y + playerVelY * dt);
      } else if (isVineSwinging && isSwinger && vineAnchor && activeSwingVine) {
        // Real LONG smooth pendulum vine swinging! Stays swinging until you press SPACE to launch off!
        vineSwingAngle += dt * 2.4;
        if (mx !== 0 || mz !== 0) {
          vineSwingDir = Math.atan2(mx, mz);
        }
        const swingArc = Math.sin(vineSwingAngle) * 0.95; // Big wide pendulum swing!
        const ropeLen = Math.max(5.5, vineAnchor.y - 4.5);
        const horiz = Math.sin(swingArc) * ropeLen;
        const drop = Math.cos(swingArc) * ropeLen;

        player.position.x = vineAnchor.x + Math.sin(vineSwingDir) * horiz;
        player.position.z = vineAnchor.z + Math.cos(vineSwingDir) * horiz;
        player.position.y = Math.max(1.5, vineAnchor.y - drop - 1.8);
        player.rotation.y = vineSwingDir;

        // Draw green vine from treetop to raised hands!
        const handPos = new THREE.Vector3(player.position.x, player.position.y + 2.2, player.position.z);
        const mid = new THREE.Vector3().addVectors(vineAnchor, handPos).multiplyScalar(0.5);
        const vLen = vineAnchor.distanceTo(handPos);
        activeSwingVine.visible = true;
        activeSwingVine.position.copy(mid);
        activeSwingVine.scale.set(1, vLen, 1);
        activeSwingVine.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3().subVectors(vineAnchor, handPos).normalize()
        );
        onGround = false;
      } else {
        isVineSwinging = false;
        if (activeSwingVine) activeSwingVine.visible = false;
        if (keys['Space'] && onGround) {
          if (isFrog) {
            playerVelY = 18.5;
            showActionBanner('🐸 MEGA FROG LEAP!!');
          } else {
            playerVelY = 12.2;
          }
          onGround = false;
        }
        playerVelY -= 22 * dt;
        player.position.y += playerVelY * dt;
      }
      if (player.position.y <= floorY) { player.position.y = floorY; playerVelY = 0; onGround = true; }

      // Animate whichever character / morphed form you are!
      if (isSwinger && !onGround) {
        // Reach arms UP while swinging through the trees!
        player.userData.leftArm.rotation.x = -2.6;
        player.userData.rightArm.rotation.x = -2.6;
      } else if (pType === 'gorilla' && !isMoving && onGround && Math.sin(totalTime * 1.2) > 0.45) {
        // Gorilla beats its chest when standing still!
        const beat = Math.sin(totalTime * 12) * 0.35;
        player.userData.leftArm.rotation.x = -1.2 + beat;
        player.userData.rightArm.rotation.x = -1.2 - beat;
      } else if (player.userData.leftLeg && player.userData.rightLeg) {
        const sw = Math.sin(totalTime * (isMoving ? 9.5 : 2.0)) * (isMoving ? 0.55 : 0.06);
        player.userData.leftLeg.rotation.x = sw;
        player.userData.rightLeg.rotation.x = -sw;
        if (player.userData.leftArm) player.userData.leftArm.rotation.x = -sw * 0.8;
        if (player.userData.rightArm) player.userData.rightArm.rotation.x = sw * 0.8;
      }
      if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) {
        player.userData.orbitRing.rotation.z += 3.5 * dt;
        player.userData.body.position.y = 1.25 + Math.sin(totalTime * 4) * 0.14;
      } else if (player.userData.lWing && player.userData.rWing) {
        const fl = Math.sin(totalTime * 11) * 0.65;
        player.userData.lWing.rotation.z = fl;
        player.userData.rWing.rotation.z = -fl;
      } else if (player.userData.segs) {
        player.userData.segs.forEach((seg, s) => { seg.position.x = Math.sin(totalTime * 7 + s * 0.7) * 0.35; });
      }

      // Monkeys SWINGING on vines up in the rainforest trees!
      swingingMonkeys.forEach((vp) => {
        vp.rotation.z = Math.sin(totalTime * vp.userData.speed + vp.userData.phase) * 0.65;
      });

      // Jaguars: one SWIMMING through the Amazon Pond, others prowling on land!
      jungleJaguars.forEach((jag) => {
        if (jag.userData.isPondSwimmer) {
          const a = totalTime * 0.55;
          const nx = amazonPondCenter.x + Math.cos(a) * 8.0;
          const nz = amazonPondCenter.z + Math.sin(a) * 8.0;
          jag.rotation.y = Math.atan2(nx - jag.position.x, nz - jag.position.z);
          jag.position.set(nx, -0.42 + Math.sin(totalTime * 5) * 0.06, nz);
          if (jag.userData.leftLeg && jag.userData.rightLeg) {
            jag.userData.leftLeg.rotation.x = Math.sin(totalTime * 9) * 0.7;
            jag.userData.rightLeg.rotation.x = -Math.sin(totalTime * 9) * 0.7;
          }
        } else {
          const a = totalTime * 0.55 + jag.userData.phase;
          const nx = jag.userData.home.x + Math.cos(a) * 9;
          const nz = jag.userData.home.z + Math.sin(a) * 9;
          jag.rotation.y = Math.atan2(nx - jag.position.x, nz - jag.position.z);
          jag.position.x = nx; jag.position.z = nz;
        }
      });

      // Anacondas slithering smoothly on the mossy forest floor
      jungleAnacondas.forEach((ana) => {
        const a = totalTime * 0.5 + ana.userData.phase;
        ana.position.x = ana.userData.home.x + Math.sin(a) * 4;
        ana.position.z = ana.userData.home.z + Math.cos(a) * 8;
        ana.rotation.y = Math.cos(a) * 0.6;
        ana.userData.segs.forEach((seg, s) => { seg.position.x = Math.sin(totalTime * 6 + ana.userData.phase + s * 0.7) * 0.38; });
      });

      // Gorillas doing their normal stuff (strolling & beating their chests!)
      jungleGorillas.forEach((g) => {
        const a = totalTime * 0.35 + g.userData.phase;
        const nx = g.userData.home.x + Math.cos(a) * 6;
        const nz = g.userData.home.z + Math.sin(a) * 6;
        g.rotation.y = Math.atan2(nx - g.position.x, nz - g.position.z);
        g.position.x = nx; g.position.z = nz;
        const beat = Math.sin(totalTime * 10 + g.userData.phase);
        if (Math.sin(totalTime * 0.6 + g.userData.phase) > 0.55) {
          g.userData.leftArm.rotation.x = -1.2 + beat * 0.35;
          g.userData.rightArm.rotation.x = -1.2 - beat * 0.35;
        } else {
          g.userData.leftArm.rotation.x = Math.sin(totalTime * 3.5 + g.userData.phase) * 0.4;
          g.userData.rightArm.rotation.x = -Math.sin(totalTime * 3.5 + g.userData.phase) * 0.4;
        }
      });

      // Parrots & Toucans soaring in circles over their own zone (Zone 1 & Zone 2!)
      jungleParrots.forEach((p) => {
        const a = totalTime * p.userData.speed + p.userData.phase;
        const cz = p.userData.centerZ || 0;
        p.position.set(Math.cos(a) * p.userData.radius, p.userData.height + Math.sin(totalTime * 2 + p.userData.phase) * 1.2, cz + Math.sin(a) * p.userData.radius);
        p.rotation.y = -a;
        const fl = Math.sin(totalTime * 12 + p.userData.phase) * 0.65;
        p.userData.lWing.rotation.z = fl;
        p.userData.rWing.rotation.z = -fl;
      });

      // Iguanas scuttling & Monkeys bouncing in Zones 1-3!
      jungleIguanas.forEach((ig) => {
        const a = totalTime * 0.8 + ig.userData.phase;
        ig.position.x = ig.userData.home.x + Math.cos(a) * 3.5;
        ig.position.z = ig.userData.home.z + Math.sin(a) * 3.5;
        ig.rotation.y = -a;
      });
      jungleMonkeys.forEach((mk) => {
        const a = totalTime * 0.9 + mk.userData.phase;
        mk.position.x = mk.userData.home.x + Math.cos(a) * 4.0;
        mk.position.z = mk.userData.home.z + Math.sin(a) * 4.0;
        mk.position.y = Math.abs(Math.sin(totalTime * 5 + mk.userData.phase)) * 1.2;
        mk.rotation.y = -a;
      });

      // Frogs JUMPING FROM LILY PAD TO LILY PAD right on the Amazon Pond!
      jungleFrogs.forEach((f) => {
        if (pondLilyPads.length < 2) return;
        f.userData.hopT += dt * 0.55;
        if (f.userData.hopT >= 1) {
          f.userData.hopT = 0;
          f.userData.padIdx = f.userData.nextPadIdx;
          f.userData.nextPadIdx = (f.userData.padIdx + 1) % pondLilyPads.length;
        }
        const from = pondLilyPads[f.userData.padIdx];
        const to = pondLilyPads[f.userData.nextPadIdx];
        const t = f.userData.hopT;
        f.position.x = from.x + (to.x - from.x) * t;
        f.position.z = from.z + (to.z - from.z) * t;
        f.position.y = 0.2 + Math.sin(t * Math.PI) * 2.2;
        f.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
      });

      camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 9.5, player.position.z + 15.5), 5.5 * dt);
      camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z - 2);
      renderer.render(scene, camera);
      return;
    }

    if (currentLevel === 2) {
      tickFireLandMusic(dt);
      let mx = 0, mz = 0;
      const canSkate = ['l2_approach', 'l2_giant_hand', 'l2_eels_pop', 'l2_molten_block', 'l2_two_hands', 'l2_boss_fight', 'l2_ring_finish', 'l2_boss_sink'].includes(l2Stage);
      if (canSkate) {
        if (keys['ArrowUp'] || keys['KeyW']) mz -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) mz += 1;
        if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
      }
      const isMoving = mx !== 0 || mz !== 0;
      if (isMoving) {
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        player.position.x += mx * 24 * dt;
        player.position.z += mz * 24 * dt;
        player.rotation.y = Math.atan2(mx, mz);
        if (Math.random() < 0.45) {
          const spark = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0xfacc15 : 0xff5500 }));
          spark.position.set(player.position.x + (Math.random() - 0.5) * 0.6, player.position.y + 0.2, player.position.z + (Math.random() - 0.5) * 0.6);
          spark.userData = { vy: 2.5 + Math.random() * 2, life: 0, maxLife: 0.45 };
          levelGroup.add(spark); fireSparks.push(spark);
        }
      }
      const stride = Math.sin(totalTime * (isMoving ? 9.5 : 2.5)) * (isMoving ? 0.56 : 0.08);
      if (player.userData.leftLeg) player.userData.leftLeg.rotation.x = stride;
      if (player.userData.rightLeg) player.userData.rightLeg.rotation.x = -stride;
      if (player.userData.leftArm) player.userData.leftArm.rotation.x = -stride * 0.75;
      if (player.userData.rightArm) player.userData.rightArm.rotation.x = stride * 0.75;
      if (player.userData.tailPivot) player.userData.tailPivot.rotation.y = Math.sin(totalTime * 6) * 0.26;
      if (player.userData.orbitRing) player.userData.orbitRing.rotation.z += 3.5 * dt;
      if (player.userData.flameTufts) {
        player.userData.flameTufts.forEach((ft) => { ft.mesh.scale.set(1, 0.8 + Math.sin(totalTime * 16 + ft.phase) * 0.28, 1); });
      }
      for (let i = fireSparks.length - 1; i >= 0; i--) {
        const sp = fireSparks[i];
        sp.userData.life += dt; sp.position.y += sp.userData.vy * dt;
        if (sp.userData.life >= sp.userData.maxLife) { levelGroup.remove(sp); fireSparks.splice(i, 1); }
      }
      lavaDriftStreams.forEach((d, i) => { d.material.opacity = 0.72 + Math.sin(totalTime * 6 + i) * 0.22; });
      waterfallBits.forEach((b) => { if (b !== grabbedBit) { b.position.y -= 9.5 * dt; if (b.position.y < -43) b.position.y = -2; } });

      if (l2Stage === 'l2_approach') {
        player.position.x = Math.max(-50, Math.min(50, player.position.x));
        player.position.z = Math.max(-53, Math.min(54, player.position.z));
        player.position.y = 0;
        lavaEels.forEach((eel) => {
          const targetX = Math.max(-7.5, Math.min(7.5, player.position.x)); // Strictly inside the lava!
          eel.position.x += (targetX - eel.position.x) * 1.4 * dt;
          eel.position.z = eel.userData.center.z + Math.sin(totalTime * 2.2 + eel.userData.phase) * 4.5;
          eel.userData.segs.forEach((seg, s) => { seg.position.x = Math.sin(totalTime * 8 + eel.userData.phase + s * 0.7) * 0.5; });
          if (Math.hypot(player.position.x - eel.position.x, player.position.z - eel.position.z) < 3.2) {
            player.position.x += player.position.x >= 0 ? 5.5 : -5.5;
            playWaterTone(180, 0.22, 0.14);
            showActionBanner('WHOA! A Lava Eel tried to get you!');
          }
        });
        if (Math.hypot(player.position.x, player.position.z + 52) < 9.0) {
          l2Stage = 'l2_grab_bit';
          if (l2EntranceBeacon) l2EntranceBeacon.visible = false;
          showActionBanner('HUGE LAVA WATERFALL! Press SPACE to grab onto a weird falling bit!');
          updateHUD();
        }
      } else if (l2Stage === 'l2_waterfall_fall' && grabbedBit) {
        grabbedBit.position.y -= 13.5 * dt;
        player.position.set(grabbedBit.position.x, grabbedBit.position.y + 1.0, grabbedBit.position.z);
        if (grabbedBit.position.y <= -41.5) {
          l2Stage = 'l2_lava_wave'; grabbedBit = null;
          player.position.set(0, -41.5, -66);
          showActionBanner('GIANT LAVA WAVE COMING!! Press SPACE to JUMP onto the Land Piece!');
          updateHUD();
        }
      } else if (l2Stage === 'l2_lava_wave') {
        lavaWaveMesh.position.z = -74 + Math.sin(totalTime * 3.5) * 4;
        landPieceMesh.position.y = -42.0 + Math.sin(totalTime * 5) * 0.45;
      } else if (l2Stage === 'l2_wave_launch') {
        waveLaunchTimer += dt;
        const t = Math.min(1, waveLaunchTimer / 2.2);
        const arcY = -41.5 + t * 13.5 + Math.sin(t * Math.PI) * 26.0;
        const arcZ = -66 - t * 56;
        player.position.set(0, arcY, arcZ);
        landPieceMesh.position.set(0, arcY - 1.1, arcZ);
        if (t >= 1) {
          l2Stage = 'l2_giant_hand'; handTimer = 0;
          player.position.set(0, -28, -124);
          giantHand.visible = true; giantHand.position.set(0, 12, -155);
          playWaterTone(110, 0.6, 0.18);
          showActionBanner('WATCH OUT!! A GIANT HAND IS REACHING DOWN TO GRAB A CHUNK OF LAND!!');
          updateHUD();
        }
      } else if (l2Stage === 'l2_giant_hand') {
        player.position.y = -28;
        handTimer += dt;
        if (handTimer < 2.0) giantHand.position.y = 12 - (handTimer / 2.0) * 38;
        else if (handTimer < 4.5) {
          const lift = (handTimer - 2.0) / 2.5;
          giantHand.position.y = -26 + lift * 44;
          grabbedChunk.position.y = -28.8 + lift * 44;
          spreadingLavaPool.visible = true;
          const sr = 1 + lift * 16;
          spreadingLavaPool.scale.set(sr, sr, 1);
        } else {
          giantHand.visible = false; grabbedChunk.visible = false;
          lowerLavaEels.forEach((e) => { e.visible = true; });
          l2Stage = 'l2_eels_pop';
          showActionBanner('THE LAVA SPREAD OUT! The Lava Eels inside look out, get sucked down & POP OUT PURPLE with PURPLE X-EYES!');
          updateHUD();
        }
      } else if (l2Stage === 'l2_eels_pop') {
        player.position.y = -28;
        spreadingLavaPool.rotation.z += 1.5 * dt;
        lowerLavaEels.forEach((eel, i) => {
          if (eel.userData.state === 'alive') {
            eel.userData.timer += dt;
            const a = totalTime * 1.1 + eel.userData.phase;
            const r = Math.max(4, 11 - eel.userData.timer * 1.4);
            eel.position.x = Math.cos(a) * r;
            eel.position.z = -155 + Math.sin(a) * r;
            eel.rotation.y = -a;
            if (eel.userData.timer >= 1.2 + i * 0.7) { eel.userData.state = 'looking_out'; eel.userData.timer = 0; }
          } else if (eel.userData.state === 'looking_out') {
            eel.userData.timer += dt;
            eel.position.y = -26.2;
            eel.rotation.x = -0.65;
            eel.rotation.y = Math.sin(eel.userData.timer * 6.5) * 1.1;
            if (eel.userData.timer >= 1.25) { eel.rotation.x = 0; eel.userData.state = 'sucking'; eel.userData.timer = 0; playWaterTone(260, 0.3, 0.12); }
          } else if (eel.userData.state === 'sucking') {
            eel.userData.timer += dt;
            eel.position.y -= 10 * dt;
            eel.rotation.y += 9 * dt;
            if (eel.userData.timer >= 0.85) {
              eel.userData.state = 'dead_purple';
              turnEelPurpleDead(eel);
              eel.userData.vy = 15 + Math.random() * 4;
              eel.rotation.z = Math.PI;
              deadPurpleCount++;
              playWaterTone(720, 0.28, 0.14);
              showActionBanner(`POP!! A Lava Eel popped out PURPLE with PURPLE X-EYES!! (${deadPurpleCount} / ${lowerLavaEels.length})`);
              updateHUD();
              if (deadPurpleCount >= lowerLavaEels.length) {
                l2Stage = 'l2_suck_player'; l2SceneTimer = 0;
                showActionBanner('WHOA!! THE LAVA VORTEX IS PULLING YOU IN AND SHOOTING YOU OUT!!');
                updateHUD();
              }
            }
          } else if (eel.userData.state === 'dead_purple') {
            if (eel.position.y > -27.2 || eel.userData.vy > 0) {
              eel.userData.vy -= 22 * dt;
              eel.position.y += eel.userData.vy * dt;
              if (eel.position.y < -27.2) { eel.position.y = -27.2; eel.userData.vy = 0; }
            }
          }
        });
      } else if (l2Stage === 'l2_suck_player') {
        l2SceneTimer += dt;
        const t = Math.min(1, l2SceneTimer / 2.2);
        player.position.x = (1 - t) * player.position.x;
        player.position.z = -155 - t * 110;
        player.position.y = -28 + Math.sin(t * Math.PI) * 32;
        player.rotation.y += 10 * dt;
        if (t >= 1) {
          l2Stage = 'l2_molten_block';
          player.position.set(moltenCenter.x, moltenCenter.y, moltenCenter.z + 21);
          showActionBanner('YOU LANDED ON THE LAVA RING! Skate to the Huge Burning Block & press SPACE to CRACK IT!');
          updateHUD();
        }
      } else if (l2Stage === 'l2_molten_block' || l2Stage === 'l2_two_hands') {
        player.position.y = moltenCenter.y;
        const dx = player.position.x - moltenCenter.x, dz = player.position.z - moltenCenter.z, dist = Math.hypot(dx, dz);
        if (dist > 44) { player.position.x = moltenCenter.x + (dx / dist) * 44; player.position.z = moltenCenter.z + (dz / dist) * 44; }
        if (l2Stage === 'l2_two_hands') {
          l2SceneTimer += dt;
          bossEel.position.y = moltenCenter.y + 1.5 - Math.min(2.2, l2SceneTimer * 0.7);
          bossEel.rotation.y += 5 * dt;
          twoLavaHands[0].position.y = moltenCenter.y + 3 + Math.sin(totalTime * 5) * 1.2;
          twoLavaHands[1].position.y = moltenCenter.y + 3 - Math.sin(totalTime * 5) * 1.2;
        }
      } else if (l2Stage === 'l2_boss_reveal') {
        l2SceneTimer += dt;
        player.position.y = moltenCenter.y;
        lavaGiantBoss.position.y = Math.min(moltenCenter.y, -42 + l2SceneTimer * 10);
        if (l2SceneTimer >= 2.2) {
          if (moltenFloorLava) moltenFloorLava.visible = false;
          l2Stage = 'l2_boss_fight';
          showActionBanner('BOSS FIGHT!! Press SPACE to throw FIRE METEOR ROCKS at him! (0 / 3)');
          updateHUD();
        }
      } else if (l2Stage === 'l2_boss_fight' || l2Stage === 'l2_ring_finish') {
        player.position.y = moltenCenter.y;
        const dx = player.position.x - moltenCenter.x, dz = player.position.z - moltenCenter.z, dist = Math.hypot(dx, dz);
        if (dist > 44) { player.position.x = moltenCenter.x + (dx / dist) * 44; player.position.z = moltenCenter.z + (dz / dist) * 44; }
        if (meteorCooldown > 0) meteorCooldown -= dt;

        if (lavaGiantBoss.userData.tumbleTimer > 0) {
          lavaGiantBoss.userData.tumbleTimer -= dt;
          lavaGiantBoss.rotation.x = Math.sin(lavaGiantBoss.userData.tumbleTimer * 6) * 0.95;
        } else {
          lavaGiantBoss.rotation.x *= 0.85;
          const bdx = player.position.x - lavaGiantBoss.position.x, bdz = player.position.z - lavaGiantBoss.position.z, bdist = Math.hypot(bdx, bdz);
          const chaseSpd = l2Stage === 'l2_ring_finish' ? 14.5 : 10.5;
          if (bdist > 5.5) {
            lavaGiantBoss.position.x += (bdx / bdist) * chaseSpd * dt;
            lavaGiantBoss.position.z += (bdz / bdist) * chaseSpd * dt;
            lavaGiantBoss.rotation.y = Math.atan2(bdx, bdz);
          }
        }
        for (let i = meteorProjectiles.length - 1; i >= 0; i--) {
          const m = meteorProjectiles[i];
          m.userData.life += dt;
          m.position.addScaledVector(m.userData.dir, m.userData.speed * dt);
          m.rotation.x += 6 * dt; m.rotation.y += 5 * dt;
          if (Math.hypot(m.position.x - lavaGiantBoss.position.x, m.position.z - lavaGiantBoss.position.z) < 5.5) {
            levelGroup.remove(m); meteorProjectiles.splice(i, 1);
            lavaGiantBoss.userData.hits++;
            lavaGiantBoss.userData.tumbleTimer = 0.75;
            playWaterTone(180 + lavaGiantBoss.userData.hits * 45, 0.25, 0.16);
            const h = lavaGiantBoss.userData.hits;
            if (h >= 3 && lavaGiantBoss.userData.armorChunks.length > 0) {
              const c = lavaGiantBoss.userData.armorChunks.pop();
              if (c) c.visible = false;
            }
            if (h < 3) showActionBanner(`BOOM!! Boss tumbled down! Fire Meteor Hits: ${h} / 3`);
            else if (h === 3) showActionBanner('HIS LAND ARMOR IS BREAKING! Now throw FREE LAVA METEOR ROCKS! (3 / 10)');
            else if (h < 10) showActionBanner(`LAVA METEOR HIT!! (${h} / 10)`);
            else {
              lavaGiantBoss.userData.armorChunks.forEach((c) => { c.visible = false; });
              l2Stage = 'l2_ring_finish';
              showActionBanner('10 HITS!! HE IS FULL LAVA NOW! Skate on the RING & press SPACE to drop a Land Piece!');
            }
            updateHUD();
            continue;
          }
          if (m.userData.life > 2.2) { levelGroup.remove(m); meteorProjectiles.splice(i, 1); }
        }
      } else if (l2Stage === 'l2_boss_sink') {
        l2SceneTimer += dt;
        player.position.y = moltenCenter.y;
        const angle = l2SceneTimer * 7.5;
        circlingLandPiece.position.set(moltenCenter.x + Math.cos(angle) * 21, moltenCenter.y + 1.5, moltenCenter.z + Math.sin(angle) * 21);
        circlingLandPiece.rotation.y = -angle;
        finalVortex.rotation.z += 4.5 * dt;
        lavaGiantBoss.position.x += (moltenCenter.x - lavaGiantBoss.position.x) * 2.5 * dt;
        lavaGiantBoss.position.z += (moltenCenter.z - lavaGiantBoss.position.z) * 2.5 * dt;
        lavaGiantBoss.rotation.y += 6 * dt;
        lavaGiantBoss.position.y -= 5.5 * dt;
        if (l2SceneTimer >= 3.6) {
          lavaGiantBoss.visible = false;
          gameState = 'won';
          showActionBanner('');
          overlayTitle.textContent = '🔥🏆 YOU BEAT LEVEL 2!! 🏆🔥';
          overlayDesc.innerHTML = 'You rode the Lava Waterfall, launched off the Lava Wave, smashed the Burning Block, threw 10 Fire & Lava Meteors, and sucked the Full-Lava Boss into the Vortex!!';
          startBtn.textContent = 'PLAY AGAIN';
          overlay.classList.remove('hidden');
        }
      }

      const camDist = l2Stage === 'l2_giant_hand' ? 28 : 16.5;
      const camH = l2Stage === 'l2_giant_hand' ? 14 : 9.5;
      camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + camH, player.position.z + camDist), 5.5 * dt);
      camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z - 6);
      renderer.render(scene, camera);
      return;
    }

    // --- LEVEL 1 UPDATE ---
    const activeObj = inSubmarine ? submarine : player;
    const canMove = stage !== 'tug_sub';
    let mx = 0, mz = 0;
    if (canMove) {
      if (keys['ArrowUp'] || keys['KeyW']) mz -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) mz += 1;
      if (keys['ArrowLeft'] || keys['KeyA']) mx -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) mx += 1;
    }
    const moveSpeed = inSubmarine ? 22.0 : 18.0;
    const isMoving = mx !== 0 || mz !== 0;
    if (isMoving) {
      const len = Math.hypot(mx, mz);
      mx /= len; mz /= len;
      activeObj.position.x += mx * moveSpeed * dt;
      activeObj.position.z += mz * moveSpeed * dt;
      activeObj.rotation.y = Math.atan2(mx, mz);
    }

    if (stage === 'drive_to_crack') {
      activeObj.position.x = Math.max(-13, Math.min(13, activeObj.position.x));
      if (crackOpenAmount < 0.85) activeObj.position.z = Math.max(crackZ + 3.2, activeObj.position.z);
    } else if (stage === 'boss_tug' || stage === 'boss_rockets' || stage === 'boss_launch') {
      const dx = activeObj.position.x - bossCenter.x, dz = activeObj.position.z - bossCenter.z, dist = Math.hypot(dx, dz);
      if (dist > 34) { activeObj.position.x = bossCenter.x + (dx / dist) * 34; activeObj.position.z = bossCenter.z + (dz / dist) * 34; }
    } else {
      activeObj.position.x = Math.max(-105, Math.min(105, activeObj.position.x));
      activeObj.position.z = Math.max(-120, Math.min(105, activeObj.position.z));
    }

    const baseFloorY = inSubmarine && stage !== 'tug_sub' ? 1.2 : 0;
    if (stage !== 'tug_sub') {
      playerVelY -= 21 * dt;
      activeObj.position.y += playerVelY * dt;
      if (activeObj.position.y <= baseFloorY) { activeObj.position.y = baseFloorY; playerVelY = 0; onGround = true; }
    }
    if (inSubmarine && submarine.userData.prop) submarine.userData.prop.rotation.z += (isMoving ? 14 : 4) * dt;
    else if (!inSubmarine) {
      if (player.userData.type === 'stingray') {
        const flap = Math.sin(totalTime * (isMoving ? 6.5 : 2.6)) * (isMoving ? 0.28 : 0.12);
        player.userData.leftWing.rotation.z = flap;
        player.userData.rightWing.rotation.z = -flap;
        player.userData.tailPivot.rotation.y = Math.sin(totalTime * 4) * 0.2;
      } else if (player.userData.type === 'diver') {
        const kick = Math.sin(totalTime * (isMoving ? 8.5 : 3.0)) * (isMoving ? 0.38 : 0.12);
        player.userData.leftLeg.rotation.x = kick;
        player.userData.rightLeg.rotation.x = -kick;
        player.userData.leftArm.rotation.x = -kick * 0.45;
        player.userData.rightArm.rotation.x = kick * 0.45;
      } else if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) {
        player.userData.orbitRing.rotation.z += 3.5 * dt;
      } else if (player.userData.leftLeg && player.userData.rightLeg) {
        const sw = Math.sin(totalTime * (isMoving ? 8.5 : 2.0)) * (isMoving ? 0.5 : 0.06);
        player.userData.leftLeg.rotation.x = sw;
        player.userData.rightLeg.rotation.x = -sw;
      }
    }

    allEyeSeaweeds.forEach((sw) => { if (sw.userData.eyeHolder) sw.userData.eyeHolder.lookAt(activeObj.position.x, activeObj.position.y + 1.2, activeObj.position.z); });
    if (sceneSinging) {
      lyricTimer += dt;
      if (lyricTimer >= 3.2) { lyricTimer = 0; lyricIdx = (lyricIdx + 1) % EAT_LYRICS.length; songBanner.textContent = EAT_LYRICS[lyricIdx]; }
    }

    if (stage === 'find_purple' && Math.hypot(activeObj.position.x - purpleCenterPos.x, activeObj.position.z - purpleCenterPos.z) < 9.5) {
      purpleBeacon.visible = false; greenBeacon.visible = true; stage = 'find_green'; playWaterTone(520, 0.25, 0.1);
      goalText.textContent = 'Found Purple! Now swim far to the GREEN light!'; updateHUD();
    } else if (stage === 'find_green' && Math.hypot(activeObj.position.x - greenCenterPos.x, activeObj.position.z - greenCenterPos.z) < 9.5) {
      greenBeacon.visible = false; hugeBeacon.visible = true; stage = 'find_huge'; playWaterTone(640, 0.25, 0.1);
      goalText.textContent = 'Found Green! Swim to the YELLOW light for the HUGE group of all of them!'; updateHUD();
    } else if (stage === 'find_huge' && Math.hypot(activeObj.position.x - hugeCenterPos.x, activeObj.position.z - hugeCenterPos.z) < 19.0) {
      hugeBeacon.visible = false; subBeacon.visible = true; sceneSinging = true; songBanner.classList.add('show'); startHumanSong();
      stage = 'find_sub'; goalText.textContent = 'They are singing about eating you! Swim past them to the SUBMARINE stuck in the sand!'; updateHUD();
    } else if (stage === 'find_sub' && Math.hypot(activeObj.position.x - subStartPos.x, activeObj.position.z - subStartPos.z) < 6.5) {
      subBeacon.visible = false; inSubmarine = true; player.visible = false; stage = 'tug_sub';
      showActionBanner('You got inside the Submarine! Press SPACE again and again to TUG it out of the sand! (0 / 7)');
      goalText.textContent = 'Press SPACE fast to tug the Submarine out of the sand!'; updateHUD();
    } else if (stage === 'drive_to_crack') {
      if (activeObj.position.z <= crackZ + 7.5 && Math.abs(activeObj.position.x) < 6) {
        crackOpenAmount = Math.min(1, crackOpenAmount + dt * 0.75);
        crackLeftWall.position.x = -12.2 - crackOpenAmount * 8.5;
        crackRightWall.position.x = 12.2 + crackOpenAmount * 8.5;
        crackGlow.material.opacity = 0.55 * (1 - crackOpenAmount);
        showActionBanner('Squeezing into the crack... IT IS OPENING!');
      }
      if (activeObj.position.z < crackZ - 10) {
        stage = 'boss_tug'; middleTugBeacon.visible = true;
        showActionBanner('LEVEL 1 BOSS! Go into the MIDDLE and press SPACE to TUG!');
        goalText.textContent = '8 crazy blue tentacles! Go to the glowing MIDDLE and press SPACE to TUG!'; updateHUD();
      } else if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) {
        player.userData.orbitRing.rotation.z += 3.5 * dt;
      } else if (player.userData.leftLeg && player.userData.rightLeg) {
        const sw = Math.sin(totalTime * (isMoving ? 8.5 : 2.0)) * (isMoving ? 0.5 : 0.06);
        player.userData.leftLeg.rotation.x = sw;
        player.userData.rightLeg.rotation.x = -sw;
      }
    }

    if (stage === 'boss_tug' || stage === 'boss_rockets') {
      bossTentacles.forEach((t, i) => {
        const joints = t.userData.joints;
        if (t.userData.stuck) {
          joints.forEach((jt) => { jt.rotation.x *= 0.88; jt.rotation.z = Math.sin(totalTime * 2 + i) * 0.04; });
        } else {
          const cm = stage === 'boss_rockets' ? 1.35 : 1.0;
          joints.forEach((jt, j) => {
            jt.rotation.x = Math.sin(totalTime * 5.2 * cm + t.userData.phase + j * 0.65) * 0.42;
            jt.rotation.z = Math.cos(totalTime * 4.4 * cm + t.userData.phase + j * 0.55) * 0.42;
          });
          if (Math.random() < 0.04) spawnSandBurst(t.position.x, 0.3, t.position.z, 2);
        }
      });

      swackTimer += dt;
      if (swackTimer >= 3.0 && bossCoralGuys.length > 0) {
        swackTimer = 0;
        const pick = bossCoralGuys[Math.floor(Math.random() * bossCoralGuys.length)];
        if (!pick.userData.fallen) {
          pick.userData.fallen = true; pick.userData.fallTimer = 2.6; pick.rotation.z = Math.PI / 2.2;
          playOhSound(); spawnSandBurst(pick.position.x, 0.5, pick.position.z, 8);
          if (Math.random() < 0.45 && stage === 'boss_tug') {
            pick.position.set(bossCenter.x + (Math.random() - 0.5) * 4, 0, bossCenter.z + (Math.random() - 0.5) * 4);
            showActionBanner('A tentacle SWACKED a coral guy ("Oh!") and pulled it into the MIDDLE! Press SPACE there to TUG!');
          } else showActionBanner('SWACK!! Coral guy fell over: "Oh!"');
        }
      }
      bossCoralGuys.forEach((c) => { if (c.userData.fallen) { c.userData.fallTimer -= dt; if (c.userData.fallTimer <= 0) { c.userData.fallen = false; c.rotation.z = 0; } } });

      if (bossHead.userData.state === 'jumping') {
        bossHead.position.y = Math.min(-0.2, bossHead.position.y + 18 * dt);
        if (bossHead.position.y >= -0.2) { bossHead.userData.state = 'mouth_open'; bossHead.userData.timer = 0; }
      } else if (bossHead.userData.state === 'mouth_open') {
        bossHead.userData.timer += dt;
        bossHead.userData.mouth.scale.set(1.4, 1.35, 0.8);
        if (bossHead.userData.timer >= 1.0) { bossHead.userData.mouth.scale.set(1.0, 0.12, 0.8); bossHead.userData.state = 'connected_to_sand'; }
      } else if (bossHead.userData.state === 'connected_to_sand') {
        bossHead.position.y = -0.2;
        bossHead.rotation.y = Math.atan2(activeObj.position.x - bossHead.position.x, activeObj.position.z - bossHead.position.z);
      }

      if (stage === 'boss_rockets') {
        rocketSpawnTimer += dt;
        if (rocketSpawnTimer >= 1.6 && blueRockets.length < 10) {
          rocketSpawnTimer = 0;
          const a = Math.random() * Math.PI * 2, r = 13 + Math.random() * 17;
          const rocket = createBlueRocket(bossCenter.x + Math.cos(a) * r, bossCenter.z + Math.sin(a) * r);
          levelGroup.add(rocket); blueRockets.push(rocket);
          spawnSandBurst(rocket.position.x, 0.2, rocket.position.z, 6);
        }
        for (let i = blueRockets.length - 1; i >= 0; i--) {
          const r = blueRockets[i];
          if (r.position.y < r.userData.targetY) r.position.y = Math.min(r.userData.targetY, r.position.y + 8.0 * dt);
          r.rotation.y += 2.2 * dt;
          const distXZ = Math.hypot(activeObj.position.x - r.position.x, activeObj.position.z - r.position.z);
          const distY = Math.abs((activeObj.position.y + 1.5) - (r.position.y + 0.8));
          if (rocketsHeld < 3 && distXZ < 4.2 && distY < 3.0) {
            levelGroup.remove(r); blueRockets.splice(i, 1); rocketsHeld++;
            playWaterTone(500 + rocketsHeld * 120, 0.2, 0.12); updateHUD();
            showActionBanner(rocketsHeld === 3 ? 'GOT 3 BLUE ROCKETS! Touch a crazy blue tentacle to SQUISH IT UP!' : `Jumped & grabbed ${rocketsHeld} / 3 Blue Rockets! (Press SPACE to jump!)`);
          }
        }
        if (rocketsHeld >= 3) {
          for (let i = 0; i < bossTentacles.length; i++) {
            const t = bossTentacles[i];
            if (!t.userData.stuck && Math.hypot(activeObj.position.x - t.position.x, activeObj.position.z - t.position.z) < 5.5) {
              t.userData.stuck = true; rocketsHeld = 0; tentaclesSquished++;
              playWaterTone(880, 0.35, 0.16); spawnSandBurst(t.position.x, 2, t.position.z, 18);
              for (let k = 0; k < 3; k++) {
                const sr = createBlueRocket(0, 0);
                sr.scale.set(0.8, 0.8, 0.8);
                sr.position.set(Math.cos(k * 2.1) * 0.65, 2.5 + k * 2.3, Math.sin(k * 2.1) * 0.65);
                t.add(sr);
              }
              showActionBanner(`SQUISHED! Tentacle pulled UP with 3 Blue Rockets! (${tentaclesSquished} / 8)`);
              updateHUD();
              if (tentaclesSquished >= 8) {
                stage = 'boss_launch'; l2SceneTimer = 0;
                if (bossHead.userData.sandBase) bossHead.userData.sandBase.visible = false;
                spawnSandBurst(bossCenter.x, 1.5, bossCenter.z, 50);
                playWaterTone(980, 0.6, 0.18);
                showActionBanner('ALL 8 TENTACLES PULLED UP!! THE WHOLE OCTOPUS BOSS IS LAUNCHING OUT OF THE SAND!!');
                updateHUD();
              }
              break;
            }
          }
        }
      } else if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) {
        player.userData.orbitRing.rotation.z += 3.5 * dt;
      } else if (player.userData.leftLeg && player.userData.rightLeg) {
        const sw = Math.sin(totalTime * (isMoving ? 8.5 : 2.0)) * (isMoving ? 0.5 : 0.06);
        player.userData.leftLeg.rotation.x = sw;
        player.userData.rightLeg.rotation.x = -sw;
      }
    }

    if (stage === 'boss_launch') {
      l2SceneTimer += dt;
      bossHead.position.y += 16 * dt;
      bossHead.rotation.y += 4 * dt;
      bossTentacles.forEach((bt) => { bt.position.y += 16 * dt; });
      if (l2SceneTimer >= 2.8) {
        stage = 'won'; gameState = 'won'; stopHumanSong(); songBanner.classList.remove('show'); showActionBanner('');
        overlayTitle.textContent = '🎉 YOU BEAT LEVEL 1!! 🎉';
        overlayDesc.innerHTML = 'You put 3 Blue Rockets on ALL 8 tentacles and LAUNCHED the entire Crazy Blue Octopus Boss out of the sand!!';
        startBtn.textContent = 'PLAY AGAIN';
        overlay.classList.remove('hidden');
      } else if (player.userData.type === 'shapeshifter' && player.userData.orbitRing) {
        player.userData.orbitRing.rotation.z += 3.5 * dt;
      } else if (player.userData.leftLeg && player.userData.rightLeg) {
        const sw = Math.sin(totalTime * (isMoving ? 8.5 : 2.0)) * (isMoving ? 0.5 : 0.06);
        player.userData.leftLeg.rotation.x = sw;
        player.userData.rightLeg.rotation.x = -sw;
      }
    }

    const camHeight = inSubmarine ? 12.5 : 8.5;
    const camDist = inSubmarine ? 19.5 : 13.5;
    camera.position.lerp(new THREE.Vector3(activeObj.position.x, activeObj.position.y + camHeight, activeObj.position.z + camDist), 5.5 * dt);
    camera.lookAt(activeObj.position.x, activeObj.position.y + 1.8, activeObj.position.z - 2);
  } else {
    camera.position.set(Math.sin(totalTime * 0.25) * 30, 14, Math.cos(totalTime * 0.25) * 30);
    camera.lookAt(0, 1, 0);
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
