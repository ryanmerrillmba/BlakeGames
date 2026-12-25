// World Animal Farm 3D (Realistic Edition!)
// Order:
// #1 Cow (1 min, starts unlocked)
// #2 Chicken (2 min)
// #3 Shark (3 min, realistic glass ocean tank!)
// #4 Sheep (4 min)
// #5 Octopus (5 min, realistic glass coral reef tank!)
// + Animals from the whole world (up to 6 of each in custom cages!)
// Only Wheat right now + Playable Realistic Human + Sell Stand + Auto-Save!

const MAX_PER_ANIMAL = 6;

const ANIMALS = [
  { id: "cow",       name: "Cow",        emoji: "🐄", region: "Home Farm",     cageType: "corral",  wheatCost: 3,  unlockCost: 0,    buyCost: 5,   sackMins: 1,  eatSecs: 10, unlocked: true,  aquatic: false, goodie: "Milk",            goodieEmoji: "🥛", goodiePrice: 6  },
  { id: "chicken",   name: "Chicken",    emoji: "🐔", region: "Home Farm",     cageType: "coop",    wheatCost: 4,  unlockCost: 15,   buyCost: 8,   sackMins: 2,  eatSecs: 12, unlocked: false, aquatic: false, goodie: "Egg",             goodieEmoji: "🥚", goodiePrice: 8  },
  { id: "shark",     name: "Shark",      emoji: "🦈", region: "Deep Ocean",    cageType: "ocean",   wheatCost: 5,  unlockCost: 25,   buyCost: 12,  sackMins: 3,  eatSecs: 14, unlocked: false, aquatic: true,  goodie: "Shark Tooth",     goodieEmoji: "🦷", goodiePrice: 13 },
  { id: "sheep",     name: "Sheep",      emoji: "🐑", region: "Europe",        cageType: "meadow",  wheatCost: 6,  unlockCost: 38,   buyCost: 16,  sackMins: 4,  eatSecs: 15, unlocked: false, aquatic: false, goodie: "Wool",            goodieEmoji: "🧶", goodiePrice: 16 },
  { id: "octopus",   name: "Octopus",    emoji: "🐙", region: "Coral Reef",    cageType: "reef",    wheatCost: 7,  unlockCost: 52,   buyCost: 20,  sackMins: 5,  eatSecs: 16, unlocked: false, aquatic: true,  goodie: "Ocean Pearl",     goodieEmoji: "🦪", goodiePrice: 20 },
  { id: "horse",     name: "Horse",      emoji: "🐴", region: "North America", cageType: "ranch",   wheatCost: 8,  unlockCost: 68,   buyCost: 25,  sackMins: 6,  eatSecs: 17, unlocked: false, aquatic: false, goodie: "Horseshoe",       goodieEmoji: "🧲", goodiePrice: 24 },
  { id: "pig",       name: "Pig",        emoji: "🐷", region: "Farmyard",      cageType: "mud",     wheatCost: 9,  unlockCost: 85,   buyCost: 30,  sackMins: 7,  eatSecs: 18, unlocked: false, aquatic: false, goodie: "Truffle",         goodieEmoji: "🍄", goodiePrice: 28 },
  { id: "bunny",     name: "Bunny",      emoji: "🐰", region: "Meadow",        cageType: "burrow",  wheatCost: 9,  unlockCost: 100,  buyCost: 34,  sackMins: 8,  eatSecs: 18, unlocked: false, aquatic: false, goodie: "Lucky Clover",    goodieEmoji: "🍀", goodiePrice: 32 },
  { id: "duck",       name: "Duck",       emoji: "🦆", region: "Lake",          cageType: "pond",    wheatCost: 10, unlockCost: 120,  buyCost: 38,  sackMins: 9,  eatSecs: 19, unlocked: false, aquatic: false, goodie: "Duck Feather",    goodieEmoji: "🪶", goodiePrice: 36 },
  { id: "dolphin",    name: "Dolphin",    emoji: "🐬", region: "Blue Ocean",    cageType: "ocean",   wheatCost: 11, unlockCost: 140,  buyCost: 42,  sackMins: 10, eatSecs: 20, unlocked: false, aquatic: true,  goodie: "Sea Shell",       goodieEmoji: "🐚", goodiePrice: 40 },
  { id: "seaturtle",  name: "Sea Turtle", emoji: "🐢", region: "Blue Ocean",    cageType: "ocean",   wheatCost: 11, unlockCost: 165,  buyCost: 48,  sackMins: 11, eatSecs: 20, unlocked: false, aquatic: true,  goodie: "Sea Kelp",        goodieEmoji: "🌿", goodiePrice: 46 },
  { id: "tortoise",   name: "Tortoise",   emoji: "🐢", region: "Sunny Land",    cageType: "pond",    wheatCost: 12, unlockCost: 190,  buyCost: 54,  sackMins: 12, eatSecs: 20, unlocked: false, aquatic: false, goodie: "Tortoise Shell",  goodieEmoji: "🛡️", goodiePrice: 52 },
  { id: "pufferfish", name: "Pufferfish", emoji: "🐡", region: "Coral Reef",    cageType: "reef",    wheatCost: 12, unlockCost: 215,  buyCost: 60,  sackMins: 13, eatSecs: 21, unlocked: false, aquatic: true,  goodie: "Bubble Pearl",    goodieEmoji: "🫧", goodiePrice: 58 },
  { id: "crocodile",  name: "Crocodile",  emoji: "🐊", region: "Swamp River",   cageType: "swamp",   wheatCost: 13, unlockCost: 245,  buyCost: 68,  sackMins: 14, eatSecs: 21, unlocked: false, aquatic: false, goodie: "Swamp Emerald",   goodieEmoji: "💚", goodiePrice: 66 },
  { id: "gecko",      name: "Gecko",      emoji: "🦎", region: "Rainforest",    cageType: "jungle",  wheatCost: 14, unlockCost: 275,  buyCost: 75,  sackMins: 15, eatSecs: 21, unlocked: false, aquatic: false, goodie: "Jungle Dew",      goodieEmoji: "💧", goodiePrice: 72 },
  { id: "lizard",     name: "Lizard",     emoji: "🦎", region: "Desert Rocks",  cageType: "desert",  wheatCost: 14, unlockCost: 310,  buyCost: 84,  sackMins: 16, eatSecs: 22, unlocked: false, aquatic: false, goodie: "Sun Stone",       goodieEmoji: "🪨", goodiePrice: 80 },
  { id: "chameleon",  name: "Chameleon",  emoji: "🦎", region: "Madagascar",    cageType: "vine",    wheatCost: 15, unlockCost: 350,  buyCost: 94,  sackMins: 17, eatSecs: 22, unlocked: false, aquatic: false, goodie: "Color Prism",     goodieEmoji: "🌈", goodiePrice: 90 },
  { id: "panda",      name: "Panda",      emoji: "🐼", region: "Asia",          cageType: "bamboo",  wheatCost: 16, unlockCost: 395,  buyCost: 105, sackMins: 18, eatSecs: 23, unlocked: false, aquatic: false, goodie: "Bamboo Shoot",    goodieEmoji: "🎋", goodiePrice: 100 },
  { id: "gorilla",      name: "Gorilla",       emoji: "🦍", region: "Africa Jungle", cageType: "primate", wheatCost: 16, unlockCost: 445,  buyCost: 116, sackMins: 19, eatSecs: 23, unlocked: false, aquatic: false, goodie: "Silver Leaf",     goodieEmoji: "🍃", goodiePrice: 112 },
  { id: "redpanda",     name: "Red Panda",     emoji: "🦊", region: "Mountains",     cageType: "bamboo",  wheatCost: 17, unlockCost: 495,  buyCost: 130, sackMins: 20, eatSecs: 24, unlocked: false, aquatic: false, goodie: "Red Berry",       goodieEmoji: "🍒", goodiePrice: 124 },
  { id: "monkey",       name: "Monkey",        emoji: "🐒", region: "South America", cageType: "primate", wheatCost: 18, unlockCost: 550,  buyCost: 144, sackMins: 21, eatSecs: 24, unlocked: false, aquatic: false, goodie: "Jungle Fruit",    goodieEmoji: "🍌", goodiePrice: 138 },
  { id: "parrot",       name: "Parrot",        emoji: "🦜", region: "South America", cageType: "aviary",  wheatCost: 18, unlockCost: 610,  buyCost: 160, sackMins: 22, eatSecs: 25, unlocked: false, aquatic: false, goodie: "Rainbow Feather", goodieEmoji: "🪶", goodiePrice: 152 },
  { id: "toucan",       name: "Toucan",        emoji: "🦜", region: "Rainforest",    cageType: "aviary",  wheatCost: 19, unlockCost: 675,  buyCost: 176, sackMins: 23, eatSecs: 25, unlocked: false, aquatic: false, goodie: "Tropical Mango",  goodieEmoji: "🥭", goodiePrice: 168 },
  { id: "tiger",        name: "Tiger",         emoji: "🐯", region: "Asia",          cageType: "jungle",  wheatCost: 20, unlockCost: 745,  buyCost: 195, sackMins: 24, eatSecs: 26, unlocked: false, aquatic: false, goodie: "Tiger Charm",     goodieEmoji: "✨", goodiePrice: 186 },
  { id: "baboon",       name: "Baboon",        emoji: "🐒", region: "Africa Cliffs", cageType: "primate", wheatCost: 20, unlockCost: 820,  buyCost: 215, sackMins: 25, eatSecs: 26, unlocked: false, aquatic: false, goodie: "Cliff Fig",       goodieEmoji: "🍇", goodiePrice: 205 },
  { id: "spidermonkey", name: "Spider Monkey", emoji: "🐒", region: "Rainforest",    cageType: "primate", wheatCost: 21, unlockCost: 900,  buyCost: 238, sackMins: 26, eatSecs: 26, unlocked: false, aquatic: false, goodie: "Canopy Nut",      goodieEmoji: "🥥", goodiePrice: 225 },
  { id: "koala",        name: "Koala",         emoji: "🐨", region: "Australia",     cageType: "gumtree", wheatCost: 21, unlockCost: 960,  buyCost: 252, sackMins: 27, eatSecs: 26, unlocked: false, aquatic: false, goodie: "Gum Leaf",        goodieEmoji: "🍃", goodiePrice: 240 },
  { id: "farmdog",      name: "Farm Dog",      emoji: "🐕", region: "Home Farm",     cageType: "kennel",  wheatCost: 22, unlockCost: 1030, buyCost: 270, sackMins: 28, eatSecs: 26, unlocked: false, aquatic: false, goodie: "Lucky Bone",      goodieEmoji: "🦴", goodiePrice: 258 },
  { id: "farmcat",      name: "Farm Cat",      emoji: "🐈", region: "Home Farm",     cageType: "catyard", wheatCost: 22, unlockCost: 1110, buyCost: 292, sackMins: 29, eatSecs: 27, unlocked: false, aquatic: false, goodie: "Yarn Ball",       goodieEmoji: "🧶", goodiePrice: 280 },
  { id: "dumbooctopus", name: "Dumbo Octopus", emoji: "🐙", region: "Midnight Zone", cageType: "deepsea", wheatCost: 23, unlockCost: 1200, buyCost: 315, sackMins: 30, eatSecs: 27, unlocked: false, aquatic: true,  goodie: "Deep Pearl",      goodieEmoji: "🔮", goodiePrice: 302 },
  { id: "anglerfish",   name: "Anglerfish",    emoji: "🐟", region: "Abyssal Zone",  cageType: "deepsea", wheatCost: 24, unlockCost: 1300, buyCost: 342, sackMins: 31, eatSecs: 28, unlocked: false, aquatic: true,  goodie: "Glow Lantern",    goodieEmoji: "💡", goodiePrice: 328 },
  { id: "gulpereel",    name: "Gulper Eel",    emoji: "🐍", region: "Abyssal Zone",  cageType: "deepsea", wheatCost: 25, unlockCost: 1410, buyCost: 372, sackMins: 32, eatSecs: 28, unlocked: false, aquatic: true,  goodie: "Abyssal Gem",     goodieEmoji: "💜", goodiePrice: 356 },
  { id: "tripodfish",   name: "Tripod Fish",   emoji: "🐟", region: "Ocean Floor",   cageType: "deepsea", wheatCost: 26, unlockCost: 1530, buyCost: 405, sackMins: 33, eatSecs: 28, unlocked: false, aquatic: true,  goodie: "Seafloor Star",   goodieEmoji: "⭐", goodiePrice: 388 },
  { id: "giraffe",      name: "Giraffe",       emoji: "🦒", region: "Africa",        cageType: "tall",    wheatCost: 26, unlockCost: 1660, buyCost: 440, sackMins: 34, eatSecs: 28, unlocked: false, aquatic: false, goodie: "Sky Leaf",        goodieEmoji: "🌿", goodiePrice: 422 },
  { id: "lion",         name: "Lion",          emoji: "🦁", region: "Africa",        cageType: "pride",   wheatCost: 27, unlockCost: 1800, buyCost: 478, sackMins: 35, eatSecs: 28, unlocked: false, aquatic: false, goodie: "Royal Crown",     goodieEmoji: "👑", goodiePrice: 458 },
  { id: "elephant",     name: "Elephant",      emoji: "🐘", region: "Africa",        cageType: "savanna", wheatCost: 28, unlockCost: 1950, buyCost: 520, sackMins: 36, eatSecs: 28, unlocked: false, aquatic: false, goodie: "Savanna Pearl",   goodieEmoji: "⚪", goodiePrice: 498 },
  { id: "zebra",        name: "Zebra",         emoji: "🦓", region: "Africa",        cageType: "savanna", wheatCost: 28, unlockCost: 2110, buyCost: 565, sackMins: 37, eatSecs: 29, unlocked: false, aquatic: false, goodie: "Stripe Ribbon",   goodieEmoji: "🎗️", goodiePrice: 540 },
  { id: "penguin",      name: "Penguin",       emoji: "🐧", region: "Antarctica",    cageType: "ice",     wheatCost: 29, unlockCost: 2280, buyCost: 612, sackMins: 38, eatSecs: 29, unlocked: false, aquatic: false, goodie: "Ice Crystal",     goodieEmoji: "❄️", goodiePrice: 585 },
  { id: "seal",         name: "Seal",          emoji: "🦭", region: "Arctic Coast",  cageType: "ice",     wheatCost: 30, unlockCost: 2460, buyCost: 662, sackMins: 39, eatSecs: 29, unlocked: false, aquatic: false, goodie: "Frost Clam",      goodieEmoji: "🐚", goodiePrice: 635 },
  { id: "orca",         name: "Orca",          emoji: "🐋", region: "Cold Ocean",    cageType: "ocean",   wheatCost: 31, unlockCost: 2650, buyCost: 715, sackMins: 40, eatSecs: 29, unlocked: false, aquatic: true,  goodie: "Ocean Crown",     goodieEmoji: "👑", goodiePrice: 688 },
  { id: "polarbear",    name: "Polar Bear",    emoji: "🐻‍❄️", region: "Arctic",        cageType: "snow",    wheatCost: 32, unlockCost: 2850, buyCost: 770, sackMins: 41, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Snow Globe",      goodieEmoji: "🔮", goodiePrice: 742 },
  { id: "camel",        name: "Camel",         emoji: "🐪", region: "Desert",        cageType: "desert",  wheatCost: 32, unlockCost: 3060, buyCost: 830, sackMins: 42, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Desert Gold",     goodieEmoji: "🪙", goodiePrice: 800 },
  { id: "chipmunk",     name: "Chipmunk",      emoji: "🐿️", region: "Forest",        cageType: "burrow",  wheatCost: 33, unlockCost: 3280, buyCost: 892, sackMins: 43, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Golden Acorn",    goodieEmoji: "🌰", goodiePrice: 860 },
  { id: "hummingbird",  name: "Hummingbird",   emoji: "🐦", region: "Garden",        cageType: "aviary",  wheatCost: 34, unlockCost: 3510, buyCost: 958, sackMins: 44, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Sweet Nectar",    goodieEmoji: "🌺", goodiePrice: 925 },
  { id: "fennecfox",    name: "Fennec Fox",    emoji: "🦊", region: "Desert",        cageType: "desert",  wheatCost: 34, unlockCost: 3750, buyCost: 1025, sackMins: 45, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Sand Ruby",       goodieEmoji: "💎", goodiePrice: 990 },
  { id: "meerkat",      name: "Meerkat",       emoji: "🐾", region: "Desert",        cageType: "desert",  wheatCost: 35, unlockCost: 4000, buyCost: 1095, sackMins: 46, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Desert Jewel",   goodieEmoji: "✨", goodiePrice: 1060 },
  { id: "scorpion",     name: "Scorpion",      emoji: "🦂", region: "Desert",        cageType: "desert",  wheatCost: 36, unlockCost: 4260, buyCost: 1170, sackMins: 47, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Amber Gem",      goodieEmoji: "🔶", goodiePrice: 1135 },
  { id: "rattlesnake",  name: "Rattlesnake",   emoji: "🐍", region: "Desert",        cageType: "desert",  wheatCost: 36, unlockCost: 4530, buyCost: 1248, sackMins: 48, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Desert Rattle",  goodieEmoji: "🔔", goodiePrice: 1210 },
  { id: "kangaroo",     name: "Kangaroo",      emoji: "🦘", region: "Australia",     cageType: "outback", wheatCost: 37, unlockCost: 4810, buyCost: 1330, sackMins: 49, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Outback Gem",    goodieEmoji: "💎", goodiePrice: 1290 },
  { id: "platypus",     name: "Platypus",      emoji: "🦆", region: "Australia",     cageType: "pond",    wheatCost: 38, unlockCost: 5100, buyCost: 1415, sackMins: 50, eatSecs: 30, unlocked: false, aquatic: false, goodie: "River Opal",     goodieEmoji: "💠", goodiePrice: 1375 },
  { id: "wombat",       name: "Wombat",        emoji: "🐻", region: "Australia",     cageType: "outback", wheatCost: 38, unlockCost: 5400, buyCost: 1505, sackMins: 51, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Outback Pebble", goodieEmoji: "🪨", goodiePrice: 1465 },
  { id: "emu",          name: "Emu",           emoji: "🐦", region: "Australia",     cageType: "outback", wheatCost: 39, unlockCost: 5720, buyCost: 1600, sackMins: 52, eatSecs: 30, unlocked: false, aquatic: false, goodie: "Emerald Egg",    goodieEmoji: "🥚", goodiePrice: 1560 },
];

ANIMALS.forEach((a, i) => {
  const angle = (i / ANIMALS.length) * Math.PI * 2 - Math.PI / 2;
  const radius = 58.5;
  a.spotPos = { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius };
  a.count = 0;
  a.sackReadyCount = 0;
  a.makingSackUntil = 0;
  a.eatingUntil = 0;
  a.goodieCount = 0;
});

// ==================== GAME STATE ====================
const state = {
  money: 10,
  wheat: 0,
  soundOn: true,
};

// ==================== PROCEDURAL REALISTIC TEXTURES ====================
function makeNoiseTexture(baseHex, speckleHex, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? speckleHex : "rgba(255,255,255,0.06)";
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function makeWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#8d5b32";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? "rgba(60,30,10,0.22)" : "rgba(255,220,180,0.08)";
    ctx.fillRect(0, y, 256, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const grassTex = makeNoiseTexture("#5fa84d", "rgba(38, 82, 28, 0.25)", 14);
const soilTex = makeNoiseTexture("#6b4226", "rgba(42, 24, 12, 0.35)", 2);
const pathTex = makeNoiseTexture("#c9a276", "rgba(120, 82, 46, 0.22)", 8);
const woodTex = makeWoodTexture();

// ==================== SOUND EFFECTS ====================
let audioCtx = null;
function playTone(freq, duration = 0.12, type = "sine", vol = 0.14) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}
function playPop() {
  playTone(520, 0.08, "triangle", 0.16);
  setTimeout(() => playTone(760, 0.09, "triangle", 0.13), 55);
}
function playCoin() {
  playTone(880, 0.08, "sine", 0.16);
  setTimeout(() => playTone(1174, 0.14, "sine", 0.16), 70);
}
function playSuccess() {
  playTone(523, 0.11, "triangle", 0.16);
  setTimeout(() => playTone(659, 0.11, "triangle", 0.16), 95);
  setTimeout(() => playTone(784, 0.2, "triangle", 0.18), 190);
}

// ==================== REALISTIC ANIMAL NOISES (Web Audio) ====================
function playNoiseBurst(duration, filterFreq, q = 1, vol = 0.16, delay = 0) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const start = audioCtx.currentTime + delay;
    const bufferSize = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, start);
    filter.Q.setValueAtTime(q, start);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(start);
    src.stop(start + duration);
  } catch (_) {}
}

function playGlide(f1, f2, duration, type = "sawtooth", vol = 0.14, delay = 0, filterFreq = 1200, vibratoHz = 0) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const start = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), start + duration);

    if (vibratoHz > 0) {
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.setValueAtTime(vibratoHz, start);
      lfoGain.gain.setValueAtTime(f1 * 0.08, start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(start);
      lfo.stop(start + duration);
    }

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, start);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration);
  } catch (_) {}
}

function playAnimalSound(id) {
  if (!state.soundOn) return;
  if (id === "cow") {
    // Deep warm "Moooo!"
    playGlide(135, 165, 0.35, "sawtooth", 0.16, 0, 500);
    playGlide(165, 118, 0.55, "sawtooth", 0.16, 0.32, 420);
  } else if (id === "chicken") {
    // Cluck-cluck-bawk!
    playGlide(520, 740, 0.09, "triangle", 0.16, 0, 1800);
    playGlide(560, 780, 0.09, "triangle", 0.16, 0.12, 1800);
    playGlide(780, 440, 0.22, "sawtooth", 0.14, 0.24, 1400);
  } else if (id === "sheep") {
    // Vibrato "Baaaa!"
    playGlide(340, 310, 0.55, "sawtooth", 0.14, 0, 950, 18);
  } else if (id === "pig") {
    // Snorting "Oink! Oink!"
    playGlide(180, 290, 0.14, "sawtooth", 0.15, 0, 620);
    playGlide(190, 310, 0.16, "sawtooth", 0.15, 0.19, 640);
  } else if (id === "horse" || id === "zebra") {
    // Whinny / Neigh!
    playGlide(760, 420, 0.55, "sawtooth", 0.14, 0, 1600, 14);
  } else if (id === "duck") {
    // Nasal "Quack! Quack!"
    playGlide(420, 290, 0.15, "sawtooth", 0.15, 0, 900);
    playGlide(440, 280, 0.17, "sawtooth", 0.15, 0.2, 900);
  } else if (id === "farmdog") {
    // Punchy "Woof! Woof!"
    playGlide(320, 130, 0.14, "sawtooth", 0.18, 0, 800);
    playGlide(350, 140, 0.16, "sawtooth", 0.18, 0.2, 850);
  } else if (id === "farmcat") {
    // Sweet "Meow!"
    playGlide(480, 760, 0.22, "triangle", 0.16, 0, 2000);
    playGlide(760, 420, 0.34, "triangle", 0.15, 0.2, 1600);
  } else if (id === "lion" || id === "tiger" || id === "polarbear") {
    // Deep rumbling ROAR!
    playGlide(140, 72, 0.72, "sawtooth", 0.2, 0, 380, 9);
    playNoiseBurst(0.68, 380, 1.2, 0.18, 0.04);
  } else if (id === "elephant") {
    // Brassy Elephant Trumpet!
    playGlide(280, 640, 0.28, "sawtooth", 0.17, 0, 2200);
    playGlide(640, 480, 0.42, "sawtooth", 0.17, 0.26, 2000, 10);
  } else if (id === "monkey" || id === "baboon" || id === "spidermonkey") {
    // Excited "Ooh-ooh ah-ah!"
    playGlide(420, 720, 0.13, "triangle", 0.16, 0, 2000);
    playGlide(460, 780, 0.13, "triangle", 0.16, 0.17, 2000);
    playGlide(720, 480, 0.16, "triangle", 0.15, 0.34, 1800);
  } else if (id === "gorilla") {
    // Deep gorilla grunt & chest thump
    playGlide(125, 85, 0.22, "sawtooth", 0.18, 0, 320);
    playGlide(115, 80, 0.24, "sawtooth", 0.18, 0.26, 300);
  } else if (id === "parrot" || id === "toucan") {
    // Bright tropical bird squawk!
    playGlide(980, 1480, 0.16, "sawtooth", 0.13, 0, 2600);
    playGlide(1350, 820, 0.2, "sawtooth", 0.13, 0.18, 2200);
  } else if (id === "hummingbird") {
    // Rapid wing hum + tiny high chirp
    playGlide(160, 175, 0.35, "sine", 0.1, 0, 500, 26);
    playGlide(1900, 2300, 0.09, "sine", 0.1, 0.1, 3000);
  } else if (id === "penguin" || id === "seal") {
    // Playful honk / arf!
    playGlide(340, 520, 0.14, "sawtooth", 0.14, 0, 1100);
    playGlide(360, 540, 0.16, "sawtooth", 0.14, 0.19, 1100);
  } else if (id === "dolphin" || id === "orca") {
    // Underwater dolphin/orca whistle & clicks!
    playGlide(1100, 2100, 0.28, "sine", 0.14, 0, 3500);
    playGlide(1900, 1300, 0.22, "sine", 0.13, 0.28, 3200);
  } else if (id === "rattlesnake") {
    // Dry rattling hiss!
    for (let i = 0; i < 6; i++) playNoiseBurst(0.06, 4200, 3.0, 0.14, i * 0.065);
  } else if (id === "crocodile") {
    // Deep swamp hiss & low rumble
    playGlide(95, 65, 0.45, "sawtooth", 0.16, 0, 260);
    playNoiseBurst(0.42, 1400, 1.5, 0.13, 0.05);
  } else if (["shark", "octopus", "seaturtle", "pufferfish", "dumbooctopus", "anglerfish", "gulpereel", "tripodfish"].includes(id)) {
    // Underwater ocean bubble bloop!
    playGlide(240, 520, 0.14, "sine", 0.14, 0, 1200);
    playGlide(310, 680, 0.14, "sine", 0.12, 0.13, 1400);
  } else if (["bunny", "chipmunk", "meerkat", "fennecfox", "gecko", "lizard", "chameleon"].includes(id)) {
    // Cute high squeak / chirp!
    playGlide(920, 1320, 0.09, "sine", 0.13, 0, 2800);
    playGlide(1050, 1420, 0.09, "sine", 0.12, 0.11, 2800);
  } else {
    // Gentle warm animal call (Panda, Red Panda, Koala, Kangaroo, Giraffe, Camel, Tortoise, Wombat, Platypus, Emu, Scorpion)
    playGlide(220, 280, 0.2, "triangle", 0.14, 0, 900);
    playGlide(270, 200, 0.24, "triangle", 0.13, 0.18, 800);
  }
}

// ==================== THREE.JS SCENE ====================
const container = document.getElementById("game-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88ccee);
scene.fog = new THREE.FogExp2(0x9fd5ef, 0.0075);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 240);
let camAngle = 0.25;
let camRadius = 18;
let camHeight = 11.5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// Realistic Lighting
const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x4f7d3a, 0.78);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4d9, 1.15);
sunLight.position.set(28, 44, 24);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.bias = -0.0005;
const sd = 44;
sunLight.shadow.camera.left = -sd;
sunLight.shadow.camera.right = sd;
sunLight.shadow.camera.top = sd;
sunLight.shadow.camera.bottom = -sd;
scene.add(sunLight);

// Ground & Path
const clickableObjects = [];
const groundMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(74, 76, 2, 80),
  new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 })
);
groundMesh.position.y = -1;
groundMesh.receiveShadow = true;
groundMesh.userData = { type: "ground" };
scene.add(groundMesh);
clickableObjects.push(groundMesh);

const outerGrass = new THREE.Mesh(
  new THREE.PlaneGeometry(500, 500),
  new THREE.MeshStandardMaterial({ color: 0x4f8f41, roughness: 0.96 })
);
outerGrass.rotation.x = -Math.PI / 2;
outerGrass.position.y = -1.2;
scene.add(outerGrass);

// Dirt walkway ring
const pathRing = new THREE.Mesh(
  new THREE.RingGeometry(50.0, 53.0, 80),
  new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.95, side: THREE.DoubleSide })
);
pathRing.rotation.x = -Math.PI / 2;
pathRing.position.y = 0.025;
pathRing.receiveShadow = true;
scene.add(pathRing);

// Realistic Layered Trees around outer edge
function createRealisticTree(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.44, 3.0, 10),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 })
  );
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  g.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2d6a36, roughness: 0.85 });
  [[0, 3.5, 0, 1.6], [-0.9, 3.0, 0.6, 1.15], [0.9, 3.1, -0.5, 1.2], [0.2, 4.4, 0.2, 1.05]].forEach(([fx, fy, fz, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), foliageMat);
    puff.position.set(fx, fy, fz);
    puff.castShadow = true;
    g.add(puff);
  });
  g.position.set(x, 0, z);
  scene.add(g);
}
for (let i = 0; i < 24; i++) {
  const a = (i / 24) * Math.PI * 2 + 0.12;
  createRealisticTree(Math.cos(a) * 69.5, Math.sin(a) * 69.5);
}

// Soft Clouds
const clouds = [];
for (let i = 0; i < 7; i++) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1.0 });
  for (let p = 0; p < 5; p++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1.7 + Math.random() * 1.1, 12, 10), mat);
    puff.position.set((p - 2) * 1.5, Math.random() * 0.6, (Math.random() - 0.5) * 1.1);
    g.add(puff);
  }
  g.position.set(-48 + i * 16, 24 + (i % 3) * 2.5, -28 + (i % 4) * 16);
  scene.add(g);
  clouds.push(g);
}

// ==================== REALISTIC 3D HUMAN FARMER ====================
const human = new THREE.Group();
function buildHuman() {
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
  const denimMat = new THREE.MeshStandardMaterial({ color: 0x2a5c8f, roughness: 0.85 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xc93b3b, roughness: 0.8 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x4a2e19, roughness: 0.75 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xe6c267, roughness: 0.9 });

  const makeLimb = (rTop, rBot, len, mat, boot) => {
    const piv = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 10), mat);
    m.position.y = -len / 2;
    m.castShadow = true;
    piv.add(m);
    if (boot) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.34), bootMat);
      b.position.set(0, -len, 0.05);
      b.castShadow = true;
      piv.add(b);
    }
    return piv;
  };

  // Legs pivoted at hip
  const leftLeg = makeLimb(0.14, 0.12, 0.72, denimMat, true);
  leftLeg.position.set(-0.17, 0.82, 0);
  const rightLeg = makeLimb(0.14, 0.12, 0.72, denimMat, true);
  rightLeg.position.set(0.17, 0.82, 0);
  human.add(leftLeg, rightLeg);

  // Torso (shirt + overalls)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.84, 12), denimMat);
  torso.position.y = 1.24;
  torso.castShadow = true;
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), shirtMat);
  shoulders.scale.set(1.15, 0.55, 0.75);
  shoulders.position.y = 1.56;
  shoulders.castShadow = true;
  human.add(torso, shoulders);

  // Arms pivoted at shoulder
  const leftArm = makeLimb(0.1, 0.085, 0.64, skinMat, false);
  leftArm.position.set(-0.42, 1.56, 0);
  const rightArm = makeLimb(0.1, 0.085, 0.64, skinMat, false);
  rightArm.position.set(0.42, 1.56, 0);
  human.add(leftArm, rightArm);

  // Neck + Smooth Head + Face
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 10), skinMat);
  neck.position.y = 1.74;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 14), skinMat);
  head.position.y = 2.02;
  head.castShadow = true;
  human.add(neck, head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.2 });
  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(ex, 2.06, 0.27);
    human.add(eye);
  });

  // Realistic Straw Sun Hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.05, 20), hatMat);
  brim.position.y = 2.24;
  brim.castShadow = true;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.28, 16), hatMat);
  crown.position.y = 2.38;
  crown.castShadow = true;
  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.07, 16), shirtMat);
  ribbon.position.y = 2.29;
  human.add(brim, crown, ribbon);

  human.userData = { leftLeg, rightLeg, leftArm, rightArm };
  human.position.set(0, 0, 6.0);
  scene.add(human);
}
buildHuman();

const humanTarget = { active: false, x: 0, z: 6.0 };
const keys = { up: false, down: false, left: false, right: false };

function updateCamera() {
  camera.position.x = human.position.x + Math.sin(camAngle) * camRadius;
  camera.position.z = human.position.z + Math.cos(camAngle) * camRadius;
  camera.position.y = camHeight;
  camera.lookAt(human.position.x, 1.3, human.position.z);
}
updateCamera();

// ==================== CENTER FARM BUILDINGS ====================
// Realistic Wooden Red Barn
(function createBarn() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 3.4, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xb52b27, roughness: 0.85 })
  );
  body.position.y = 1.7;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(4.1, 2.3, 4),
    new THREE.MeshStandardMaterial({ color: 0x4b3526, roughness: 0.9 })
  );
  roof.position.y = 4.5;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.1, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xf4eee1, roughness: 0.8 })
  );
  door.position.set(0, 1.05, 2.02);
  g.add(door);

  g.position.set(0, 0, -7.2);
  scene.add(g);
})();

// Realistic Metallic 3D Animal Food Machine
const machineGroup = new THREE.Group();
const mBase = new THREE.Mesh(
  new THREE.BoxGeometry(3.4, 3.5, 2.5),
  new THREE.MeshStandardMaterial({ color: 0xc93338, roughness: 0.35, metalness: 0.35 })
);
mBase.position.y = 1.75;
mBase.castShadow = true;
machineGroup.add(mBase);

const mTrim = new THREE.Mesh(
  new THREE.BoxGeometry(3.6, 0.3, 2.7),
  new THREE.MeshStandardMaterial({ color: 0xd9dee3, roughness: 0.3, metalness: 0.65 })
);
mTrim.position.y = 3.55;
machineGroup.add(mTrim);

const mScreen = new THREE.Mesh(
  new THREE.BoxGeometry(2.3, 1.25, 0.15),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, roughness: 0.2 })
);
mScreen.position.set(0, 2.4, 1.26);
machineGroup.add(mScreen);

const mChute = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 0.85, 0.55),
  new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.4, metalness: 0.6 })
);
mChute.position.set(0, 0.72, 1.3);
machineGroup.add(mChute);

const mTopLight = new THREE.Mesh(
  new THREE.SphereGeometry(0.42, 16, 12),
  new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xb37700, roughness: 0.2 })
);
mTopLight.position.set(0, 4.0, 0);
machineGroup.add(mTopLight);

machineGroup.position.set(-7.0, 0, -5.0);
scene.add(machineGroup);
machineGroup.traverse((o) => {
  if (o.isMesh) {
    o.userData = { type: "machine" };
    clickableObjects.push(o);
  }
});

// Realistic Wooden Sell Stand
const sellGroup = new THREE.Group();
const sCounter = new THREE.Mesh(
  new THREE.BoxGeometry(3.8, 1.35, 2.1),
  new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 })
);
sCounter.position.y = 0.68;
sCounter.castShadow = true;
sellGroup.add(sCounter);

[-1.6, 1.6].forEach((px) => {
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 3.1, 10),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85 })
  );
  post.position.set(px, 1.55, -0.75);
  post.castShadow = true;
  sellGroup.add(post);
});

const sAwning = new THREE.Mesh(
  new THREE.BoxGeometry(4.2, 0.28, 2.6),
  new THREE.MeshStandardMaterial({ color: 0x2b9348, roughness: 0.75 })
);
sAwning.position.set(0, 3.1, 0);
sAwning.rotation.x = 0.15;
sAwning.castShadow = true;
sellGroup.add(sAwning);

const sCoin = new THREE.Mesh(
  new THREE.CylinderGeometry(0.55, 0.55, 0.16, 20),
  new THREE.MeshStandardMaterial({ color: 0xffc300, emissive: 0x664d00, metalness: 0.7, roughness: 0.25 })
);
sCoin.rotation.x = Math.PI / 2;
sCoin.position.set(0, 3.8, 0.1);
sellGroup.add(sCoin);

sellGroup.position.set(7.0, 0, -5.0);
scene.add(sellGroup);
sellGroup.traverse((o) => {
  if (o.isMesh) {
    o.userData = { type: "sell" };
    clickableObjects.push(o);
  }
});

// ==================== WHEAT FARM PLOTS (ONLY WHEAT!) ====================
const farmPlots = [];
const plotCoords = [
  [-4.4, -0.5], [-2.2, -0.5], [0, -0.5], [2.2, -0.5], [4.4, -0.5],
  [-4.4, 1.8],  [-2.2, 1.8],  [0, 1.8],  [2.2, 1.8],  [4.4, 1.8],
];

function createWheatMesh() {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xc2b24b, roughness: 0.85 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.75 });
  for (let i = 0; i < 9; i++) {
    const sx = ((i % 3) - 1) * 0.48 + (Math.random() - 0.5) * 0.1;
    const sz = (Math.floor(i / 3) - 1) * 0.48 + (Math.random() - 0.5) * 0.1;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.95, 6), stemMat);
    stalk.position.set(sx, 0.48, sz);
    stalk.castShadow = true;
    const grain = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), headMat);
    grain.scale.set(0.85, 2.2, 0.85);
    grain.position.set(sx, 1.02, sz);
    grain.castShadow = true;
    g.add(stalk, grain);
  }
  return g;
}

plotCoords.forEach(([x, z], idx) => {
  const g = new THREE.Group();
  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.24, 1.85),
    new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.95 })
  );
  soil.position.y = 0.12;
  soil.receiveShadow = true;
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.14, 2.0),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 })
  );
  rim.position.y = 0.06;
  g.add(soil, rim);
  g.position.set(x, 0, z);
  scene.add(g);

  const plot = { idx, group: g, planted: false, plantedAt: 0, growSec: 3, ready: false, mesh: null };
  soil.userData = { type: "plot", plot };
  rim.userData = { type: "plot", plot };
  clickableObjects.push(soil, rim);
  farmPlots.push(plot);
});

// ==================== REALISTIC 3D ANIMAL BUILDER (22 UNIQUE ANIMALS!) ====================
function createAnimalMesh(animalId) {
  const g = new THREE.Group();
  const mat = (col, rough = 0.78, metal = 0.0) =>
    new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal });

  const addSphere = (r, sx, sy, sz, col, x, y, z, rough = 0.78) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat(col, rough));
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const addCyl = (rt, rb, h, col, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 10), mat(col));
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const addCone = (r, h, col, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat(col));
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const addBox = (w, h, d, col, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col));
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const addEyes = (y, z, sep = 0.14) => {
    addSphere(0.042, 1, 1, 1, 0x111111, -sep, y, z, 0.2);
    addSphere(0.042, 1, 1, 1, 0x111111, sep, y, z, 0.2);
  };
  g.userData.legs = [];
  const addLegPivot = (rt, rb, h, col, x, z, phase = 0, footBox = null) => {
    const piv = new THREE.Group();
    piv.position.set(x, h, z);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 10), mat(col));
    m.position.y = -h / 2;
    m.castShadow = true;
    piv.add(m);
    if (footBox) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(footBox[0], footBox[1], footBox[2]), mat(col));
      f.position.set(0, -h + footBox[1] / 2, footBox[3] || 0.05);
      f.castShadow = true;
      piv.add(f);
    }
    g.add(piv);
    g.userData.legs.push({ pivot: piv, phase });
    return piv;
  };
  const add4Legs = (col, xOff, zOff, h, r = 0.08) => {
    [
      [-xOff, -zOff, 0],
      [xOff, -zOff, Math.PI],
      [-xOff, zOff, Math.PI],
      [xOff, zOff, 0],
    ].forEach(([lx, lz, phase]) => addLegPivot(r, r * 0.85, h, col, lx, lz, phase));
  };

  if (animalId === "cow") {
    addSphere(0.56, 0.86, 0.76, 1.38, 0xf8f8f5, 0, 0.78, 0);
    addSphere(0.25, 1, 0.9, 1.1, 0x1e1e1e, 0.34, 0.86, 0.18);
    addSphere(0.22, 1, 0.9, 1.0, 0x1e1e1e, -0.32, 0.82, -0.25);
    addSphere(0.18, 1, 0.65, 1.0, 0xf4a8ba, 0, 0.44, -0.18); // udder
    addSphere(0.34, 0.9, 0.85, 1.05, 0xf8f8f5, 0, 1.02, 0.82);
    addSphere(0.25, 1.15, 0.65, 0.72, 0xf2b5c4, 0, 0.88, 1.12); // pink snout
    addCyl(0.03, 0.06, 0.26, 0xe8dcc4, -0.22, 1.32, 0.76, 0, 0.35);
    addCyl(0.03, 0.06, 0.26, 0xe8dcc4, 0.22, 1.32, 0.76, 0, -0.35);
    addCyl(0.025, 0.02, 0.48, 0xf8f8f5, 0, 0.64, -0.78, -0.45, 0); // tail
    addEyes(1.08, 1.1, 0.17);
    add4Legs(0x2a2a2a, 0.28, 0.45, 0.56, 0.09);

  } else if (animalId === "chicken") {
    addSphere(0.34, 0.88, 0.85, 1.18, 0xffffff, 0, 0.56, 0);
    addSphere(0.22, 0.32, 0.75, 1.0, 0xf0eee9, -0.3, 0.56, 0); // left wing
    addSphere(0.22, 0.32, 0.75, 1.0, 0xf0eee9, 0.3, 0.56, 0); // right wing
    addCone(0.16, 0.36, 0xffffff, 0, 0.72, -0.42, -0.7, 0); // tail feathers
    addSphere(0.2, 0.95, 0.95, 1.0, 0xffffff, 0, 0.88, 0.34);
    addCone(0.08, 0.22, 0xf59e0b, 0, 0.86, 0.56, Math.PI / 2, 0); // beak
    addSphere(0.085, 0.7, 1.1, 1.35, 0xdc2626, 0, 1.09, 0.34); // red comb
    addSphere(0.06, 0.8, 1.1, 0.8, 0xdc2626, 0, 0.74, 0.48); // wattle
    addEyes(0.92, 0.5, 0.1);
    addLegPivot(0.03, 0.03, 0.32, 0xf59e0b, -0.12, 0, 0);
    addLegPivot(0.03, 0.03, 0.32, 0xf59e0b, 0.12, 0, Math.PI);

  } else if (animalId === "shark") {
    addSphere(0.45, 0.85, 0.75, 2.3, 0x5c7285, 0, 0.9, 0, 0.32);
    addSphere(0.36, 0.82, 0.55, 1.9, 0xe8eff5, 0, 0.76, 0.08, 0.35);
    addCone(0.22, 0.65, 0x4b6073, 0, 1.38, -0.05, -0.35, 0); // dorsal fin
    [-1, 1].forEach((side) => addCone(0.16, 0.58, 0x4b6073, side * 0.48, 0.78, 0.15, -0.2, side * -1.15));
    const tail = new THREE.Group();
    tail.position.set(0, 0.9, -0.95);
    const topLobe = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 4), mat(0x4b6073, 0.35));
    topLobe.position.set(0, 0.22, -0.18);
    topLobe.rotation.x = -0.7;
    const botLobe = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), mat(0x4b6073, 0.35));
    botLobe.position.set(0, -0.15, -0.15);
    botLobe.rotation.x = -2.4;
    tail.add(topLobe, botLobe);
    g.add(tail);
    g.userData.swimTail = tail;
    addEyes(0.95, 0.78, 0.22);

  } else if (animalId === "sheep") {
    [[0, 0.75, 0, 0.46], [-0.24, 0.78, 0.24, 0.33], [0.24, 0.78, 0.24, 0.33], [-0.24, 0.78, -0.26, 0.33], [0.24, 0.78, -0.26, 0.33], [0, 0.98, 0, 0.34], [0, 0.8, -0.45, 0.26]]
      .forEach(([wx, wy, wz, r]) => addSphere(r, 1, 0.95, 1.05, 0xf5f3ee, wx, wy, wz, 0.96));
    addSphere(0.26, 0.85, 0.85, 1.05, 0x303030, 0, 0.92, 0.68);
    addSphere(0.12, 1.5, 0.45, 0.6, 0x303030, -0.28, 0.95, 0.6); // floppy ears
    addSphere(0.12, 1.5, 0.45, 0.6, 0x303030, 0.28, 0.95, 0.6);
    addEyes(0.96, 0.92, 0.12);
    add4Legs(0x2b2b2b, 0.24, 0.32, 0.48, 0.075);

  } else if (animalId === "octopus") {
    addSphere(0.45, 0.95, 1.15, 0.95, 0xd64550, 0, 1.15, 0, 0.35);
    addSphere(0.32, 1.0, 0.7, 1.0, 0xc23844, 0, 0.78, 0, 0.35);
    addEyes(0.95, 0.36, 0.18);
    const tentacles = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tGroup = new THREE.Group();
      tGroup.position.set(Math.cos(a) * 0.28, 0.68, Math.sin(a) * 0.28);
      for (let s = 0; s < 3; s++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.11 - s * 0.025, 8, 8), mat(0xd64550, 0.35));
        seg.position.set(Math.cos(a) * (s * 0.22), -s * 0.16, Math.sin(a) * (s * 0.22));
        tGroup.add(seg);
      }
      g.add(tGroup);
      tentacles.push(tGroup);
    }
    g.userData.tentacles = tentacles;

  } else if (animalId === "horse") {
    // Tall graceful horse with arched neck, long snout, mane & flowing tail!
    addSphere(0.48, 0.78, 0.75, 1.48, 0x7c4a26, 0, 1.05, 0);
    addCyl(0.16, 0.24, 0.82, 0x7c4a26, 0, 1.45, 0.62, 0.48, 0); // arched neck
    addBox(0.12, 0.72, 0.18, 0x26160c, 0, 1.54, 0.46, 0.48, 0); // dark mane
    addSphere(0.24, 0.85, 0.85, 1.5, 0x7c4a26, 0, 1.78, 0.96); // long head/snout
    addCone(0.06, 0.22, 0x7c4a26, -0.14, 2.04, 0.82, 0, 0.15);
    addCone(0.06, 0.22, 0x7c4a26, 0.14, 2.04, 0.82, 0, -0.15);
    addCyl(0.06, 0.1, 0.72, 0x26160c, 0, 0.75, -0.78, -0.35, 0); // long tail
    addEyes(1.85, 1.14, 0.14);
    add4Legs(0x5e361a, 0.24, 0.52, 0.86, 0.08);

  } else if (animalId === "pig") {
    // Round chubby pink pig with flat round snout, nostrils, floppy ears & curly tail!
    addSphere(0.48, 0.98, 0.85, 1.2, 0xf6a9bc, 0, 0.56, 0);
    addSphere(0.32, 0.98, 0.92, 0.95, 0xf6a9bc, 0, 0.68, 0.58);
    addCyl(0.14, 0.15, 0.16, 0xe8869f, 0, 0.64, 0.88, Math.PI / 2, 0); // flat round pig snout!
    addSphere(0.03, 1, 1, 1, 0x5c2432, -0.05, 0.65, 0.96); // nostrils
    addSphere(0.03, 1, 1, 1, 0x5c2432, 0.05, 0.65, 0.96);
    addCone(0.12, 0.22, 0xe8869f, -0.22, 0.92, 0.58, 0.5, 0.5); // floppy pig ears
    addCone(0.12, 0.22, 0xe8869f, 0.22, 0.92, 0.58, 0.5, -0.5);
    addSphere(0.08, 1, 1, 1, 0xe8869f, 0, 0.66, -0.62); // curly tail nub
    addEyes(0.76, 0.82, 0.14);
    add4Legs(0xe8869f, 0.24, 0.34, 0.32, 0.075);

  } else if (animalId === "bunny") {
    // Sitting bunny with TWO TALL ears, fluffy cotton tail, big back feet!
    addSphere(0.36, 0.92, 0.95, 1.15, 0xf7f2eb, 0, 0.42, -0.05);
    addSphere(0.26, 0.95, 0.92, 1.0, 0xf7f2eb, 0, 0.76, 0.24);
    // Tall upright ears with pink insides!
    addSphere(0.08, 0.85, 3.6, 0.55, 0xf7f2eb, -0.12, 1.22, 0.16);
    addSphere(0.08, 0.85, 3.6, 0.55, 0xf7f2eb, 0.12, 1.22, 0.16);
    addSphere(0.045, 0.7, 2.8, 0.4, 0xffb3c1, -0.12, 1.2, 0.2);
    addSphere(0.045, 0.7, 2.8, 0.4, 0xffb3c1, 0.12, 1.2, 0.2);
    addSphere(0.05, 1.2, 0.9, 0.9, 0xff8fab, 0, 0.75, 0.5); // pink nose
    addSphere(0.16, 1, 1, 1, 0xffffff, 0, 0.36, -0.48); // fluffy cotton tail!
    addLegPivot(0.08, 0.08, 0.24, 0xede6dc, -0.22, 0.02, 0, [0.16, 0.09, 0.34, 0.08]); // moving bunny legs!
    addLegPivot(0.08, 0.08, 0.24, 0xede6dc, 0.22, 0.02, Math.PI, [0.16, 0.09, 0.34, 0.08]);
    addEyes(0.82, 0.46, 0.11);

  } else if (animalId === "duck") {
    // Mallard duck: plump body, emerald green head, wide flat orange bill, webbed feet!
    addSphere(0.35, 0.85, 0.72, 1.28, 0xb59b7c, 0, 0.46, 0);
    addSphere(0.22, 0.3, 0.6, 1.0, 0x8d7255, -0.3, 0.48, -0.02); // wings
    addSphere(0.22, 0.3, 0.6, 1.0, 0x8d7255, 0.3, 0.48, -0.02);
    addCyl(0.11, 0.14, 0.32, 0x2b7a4b, 0, 0.74, 0.32, 0.2, 0); // green neck
    addSphere(0.2, 0.95, 0.92, 1.02, 0x1b6b3a, 0, 0.95, 0.36); // emerald green head!
    addBox(0.22, 0.08, 0.28, 0xf59e0b, 0, 0.9, 0.62); // wide flat orange duck bill!
    addCone(0.12, 0.28, 0x6b553e, 0, 0.58, -0.48, -0.9, 0); // upturned tail
    addEyes(0.99, 0.52, 0.11);
    addLegPivot(0.03, 0.03, 0.26, 0xf59e0b, -0.12, 0, 0, [0.16, 0.04, 0.22, 0.06]);
    addLegPivot(0.03, 0.03, 0.26, 0xf59e0b, 0.12, 0, Math.PI, [0.16, 0.04, 0.22, 0.06]);

  } else if (animalId === "dolphin") {
    // Sleek bottle-nose dolphin with smooth blue-grey back, white belly, dorsal fin & tail flukes!
    addSphere(0.38, 0.85, 0.78, 2.35, 0x6b9ac4, 0, 0.92, 0, 0.28);
    addSphere(0.32, 0.78, 0.52, 1.95, 0xe8f4fa, 0, 0.78, 0.08, 0.3); // pale belly
    addCyl(0.08, 0.14, 0.42, 0x6b9ac4, 0, 0.86, 0.98, Math.PI / 2, 0); // bottle nose snout!
    addCone(0.16, 0.48, 0x5684ad, 0, 1.32, -0.05, -0.45, 0); // curved dorsal fin
    [-1, 1].forEach((side) => addCone(0.12, 0.46, 0x5684ad, side * 0.42, 0.76, 0.2, -0.25, side * -1.15)); // flippers
    const tail = new THREE.Group();
    tail.position.set(0, 0.9, -0.92);
    const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.07, 0.28), mat(0x5684ad, 0.3));
    fluke.position.set(0, 0, -0.12);
    tail.add(fluke);
    g.add(tail);
    g.userData.swimTail = tail;
    addEyes(0.98, 0.66, 0.2);

  } else if (animalId === "seaturtle") {
    // Swimming Sea Turtle with sleek hydrodynamic shell & long flat ocean flippers!
    addSphere(0.52, 0.98, 0.42, 1.24, 0x2e6f56, 0, 0.85, 0, 0.4); // sleek ocean shell
    addSphere(0.54, 1.02, 0.16, 1.28, 0xd4c28f, 0, 0.74, 0, 0.5); // rim
    addSphere(0.24, 0.85, 0.35, 0.95, 0x1e523e, 0, 0.98, 0, 0.4); // shell ridge
    addCyl(0.08, 0.095, 0.25, 0x529471, 0, 0.82, 0.68, 1.35, 0); // neck
    addSphere(0.16, 0.9, 0.82, 1.15, 0x529471, 0, 0.84, 0.86, 0.4); // head
    addEyes(0.88, 0.98, 0.1);
    // Long wide swimming front flippers!
    const leftFlip = addBox(0.62, 0.07, 0.26, 0x458061, -0.58, 0.78, 0.25, 0, -0.18);
    const rightFlip = addBox(0.62, 0.07, 0.26, 0x458061, 0.58, 0.78, 0.25, 0, 0.18);
    // Back steering flippers
    addBox(0.32, 0.06, 0.2, 0x458061, -0.34, 0.76, -0.52, 0, 0.15);
    addBox(0.32, 0.06, 0.2, 0x458061, 0.34, 0.76, -0.52, 0, -0.15);
    g.userData.flippers = [leftFlip, rightFlip];

  } else if (animalId === "tortoise") {
    // Land Tortoise with tall heavy domed shell & sturdy walking legs (doesn't swim!)
    addSphere(0.56, 1.0, 0.78, 1.16, 0x6b5b3e, 0, 0.48, 0, 0.88); // tall domed brown-olive shell
    addSphere(0.58, 1.04, 0.22, 1.2, 0xc2a86b, 0, 0.28, 0, 0.9); // shell rim
    addSphere(0.28, 0.9, 0.6, 0.9, 0x4e422c, 0, 0.74, 0, 0.9); // top shell pattern
    addCyl(0.09, 0.1, 0.26, 0x7c8c58, 0, 0.4, 0.68, 1.15, 0); // neck
    addSphere(0.18, 0.95, 0.88, 1.1, 0x7c8c58, 0, 0.48, 0.86); // head
    addEyes(0.54, 1.0, 0.11);
    addCone(0.07, 0.2, 0x7c8c58, 0, 0.3, -0.68, -1.3, 0); // little tail
    // Thick sturdy land tortoise legs!
    add4Legs(0x677548, 0.37, 0.35, 0.32, 0.12);

  } else if (animalId === "pufferfish") {
    // Round chubby spiky pufferfish with big cute eyes, side fins & spikes all over!
    addSphere(0.48, 1.02, 0.98, 1.06, 0xe9c46a, 0, 0.92, 0, 0.45);
    addSphere(0.4, 0.96, 0.65, 0.95, 0xfff8dc, 0, 0.74, 0.04, 0.45); // cream belly
    // Cute 3D spikes all around!
    const spikeDirs = [
      [0, 1, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0.7, 0.7], [0, 0.7, -0.7],
      [1, 0, 0], [-1, 0, 0], [0.7, 0, 0.7], [-0.7, 0, 0.7], [0.7, 0, -0.7], [-0.7, 0, -0.7],
      [0.6, -0.6, 0], [-0.6, -0.6, 0], [0, -0.6, 0.6], [0, -0.6, -0.6],
    ];
    spikeDirs.forEach(([dx, dy, dz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), mat(0xd4a353, 0.5));
      sp.position.set(dx * 0.48, 0.92 + dy * 0.48, dz * 0.48);
      sp.lookAt(dx * 2, 0.92 + dy * 2, dz * 2);
      sp.rotateX(Math.PI / 2);
      g.add(sp);
    });
    // Big cute eyes + tiny side fins + tail
    addSphere(0.095, 1, 1, 0.7, 0xffffff, -0.22, 1.02, 0.42, 0.2);
    addSphere(0.095, 1, 1, 0.7, 0xffffff, 0.22, 1.02, 0.42, 0.2);
    addEyes(1.02, 0.48, 0.22);
    addBox(0.24, 0.14, 0.05, 0xf4d35e, -0.52, 0.9, 0.05, 0, 0.3);
    addBox(0.24, 0.14, 0.05, 0xf4d35e, 0.52, 0.9, 0.05, 0, -0.3);
    const tail = new THREE.Group();
    tail.position.set(0, 0.92, -0.48);
    const tFin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 4), mat(0xe9c46a, 0.4));
    tFin.rotation.x = -Math.PI / 2;
    tFin.position.z = -0.14;
    tail.add(tFin);
    g.add(tail);
    g.userData.swimTail = tail;

  } else if (animalId === "crocodile") {
    // Long low scaly green crocodile with flat toothy snout, bumpy back & long tail!
    addSphere(0.36, 1.05, 0.55, 2.0, 0x3b6e34, 0, 0.34, 0, 0.85); // long body
    addBox(0.44, 0.22, 0.92, 0x3b6e34, 0, 0.34, 1.05); // long flat crocodile snout!
    // White crocodile teeth along sides of snout!
    [0.78, 1.0, 1.22, 1.4].forEach((tz) => {
      addCone(0.035, 0.1, 0xffffff, -0.2, 0.24, tz, Math.PI, 0);
      addCone(0.035, 0.1, 0xffffff, 0.2, 0.24, tz, Math.PI, 0);
    });
    // Bumpy scales along back
    [-0.5, -0.2, 0.1, 0.4].forEach((bz) => addCone(0.08, 0.14, 0x2a5225, 0, 0.56, bz));
    // Long scaly tail
    addCone(0.22, 1.25, 0x3b6e34, 0, 0.32, -1.25, -Math.PI / 2, 0);
    // Raised eyes on top of head
    addSphere(0.08, 1, 1, 1, 0x4b8242, -0.16, 0.5, 0.68);
    addSphere(0.08, 1, 1, 1, 0x4b8242, 0.16, 0.5, 0.68);
    addEyes(0.52, 0.74, 0.16);
    add4Legs(0x2f5a29, 0.34, 0.48, 0.28, 0.095);

  } else if (animalId === "gecko") {
    // Bright lime-green Gecko with orange spots, big buggy eyes, sticky toe pads & long tail!
    addSphere(0.24, 0.95, 0.6, 1.8, 0x70e000, 0, 0.28, 0, 0.45);
    addSphere(0.08, 1, 0.7, 1, 0xff7b00, 0.12, 0.38, 0.12); // orange spots
    addSphere(0.08, 1, 0.7, 1, 0xff7b00, -0.1, 0.38, -0.14);
    addSphere(0.22, 1.05, 0.72, 1.15, 0x70e000, 0, 0.34, 0.54, 0.45); // broad head
    addSphere(0.09, 1, 1, 1, 0xffd166, -0.15, 0.44, 0.64, 0.2); // big golden gecko eyes!
    addSphere(0.09, 1, 1, 1, 0xffd166, 0.15, 0.44, 0.64, 0.2);
    addEyes(0.44, 0.71, 0.15);
    addCone(0.11, 0.85, 0x70e000, 0, 0.26, -0.78, -Math.PI / 2, 0); // long tail
    add4Legs(0x57cc00, 0.28, 0.26, 0.24, 0.055);

  } else if (animalId === "lizard") {
    // Sleek sandy-olive desert lizard with spiny back crest, pointed snout & long whip tail!
    addSphere(0.26, 0.85, 0.62, 1.9, 0x8a9a5b, 0, 0.3, 0, 0.75);
    [-0.3, -0.1, 0.1, 0.3].forEach((sz) => addCone(0.05, 0.14, 0x5f6f3a, 0, 0.48, sz)); // dorsal crest
    addCone(0.19, 0.52, 0x8a9a5b, 0, 0.36, 0.68, Math.PI / 2, 0); // pointed lizard head
    addEyes(0.42, 0.66, 0.13);
    addCone(0.1, 1.15, 0x7a8a4d, 0, 0.26, -0.95, -Math.PI / 2, 0); // long whip tail
    add4Legs(0x6d7d44, 0.28, 0.34, 0.24, 0.055);

  } else if (animalId === "chameleon") {
    // Vivid turquoise-green Chameleon with tall casque head crest, cone turret eyes & curly tail!
    addSphere(0.32, 0.62, 1.05, 1.45, 0x00b894, 0, 0.56, 0, 0.5); // arched leaf-like body
    addSphere(0.24, 0.78, 0.95, 1.1, 0x00cec9, 0, 0.74, 0.52, 0.5); // head
    addCone(0.14, 0.36, 0x00a884, 0, 1.02, 0.44, -0.35, 0); // tall casque crest!
    addSphere(0.085, 1, 1, 1, 0xfdcb6e, -0.18, 0.78, 0.62, 0.2); // turret eyes
    addSphere(0.085, 1, 1, 1, 0xfdcb6e, 0.18, 0.78, 0.62, 0.2);
    addEyes(0.78, 0.69, 0.18);
    // Curly spiral chameleon tail!
    const spiral = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 18, Math.PI * 1.65), mat(0x00b894, 0.5));
    spiral.position.set(0, 0.42, -0.64);
    spiral.rotation.y = Math.PI / 2;
    spiral.castShadow = true;
    g.add(spiral);
    add4Legs(0x00997a, 0.2, 0.3, 0.38, 0.055);

  } else if (animalId === "gorilla") {
    // Massive broad-shouldered Silverback Gorilla!
    addSphere(0.56, 1.08, 1.12, 0.9, 0x222222, 0, 0.98, 0, 0.9); // huge chest/torso
    addSphere(0.46, 0.98, 0.9, 0.55, 0x9ca3af, 0, 1.02, -0.32, 0.9); // silverback!
    addSphere(0.32, 0.95, 0.98, 0.95, 0x1e1e1e, 0, 1.56, 0.22, 0.85); // head
    addSphere(0.22, 1.05, 0.72, 0.65, 0x3b3b3b, 0, 1.48, 0.42, 0.8); // face & brow
    addEyes(1.58, 0.52, 0.12);
    addCyl(0.16, 0.14, 1.05, 0x222222, -0.58, 0.68, 0.22, 0.25, 0.15); // huge strong arms!
    addCyl(0.16, 0.14, 1.05, 0x222222, 0.58, 0.68, 0.22, 0.25, -0.15);
    addLegPivot(0.16, 0.14, 0.62, 0x222222, -0.28, -0.12, 0);
    addLegPivot(0.16, 0.14, 0.62, 0x222222, 0.28, -0.12, Math.PI);

  } else if (animalId === "redpanda") {
    // Cute rusty-red Red Panda with white face cheeks & long bushy striped tail!
    addSphere(0.36, 0.88, 0.8, 1.3, 0xc84b26, 0, 0.52, 0, 0.85); // rusty red body
    addSphere(0.28, 0.98, 0.9, 0.95, 0xc84b26, 0, 0.72, 0.56, 0.85); // head
    addSphere(0.16, 1.15, 0.75, 0.6, 0xfaf5ee, 0, 0.66, 0.76); // white cheeks & muzzle
    addCone(0.1, 0.2, 0xfaf5ee, -0.2, 0.98, 0.52, 0, 0.2); // white-rimmed ears
    addCone(0.1, 0.2, 0xfaf5ee, 0.2, 0.98, 0.52, 0, -0.2);
    // Long bushy red-and-cream striped tail!
    addCyl(0.13, 0.1, 0.92, 0xc84b26, 0, 0.52, -0.82, -1.2, 0);
    [-0.65, -0.9, -1.1].forEach((tz) => addSphere(0.125, 1, 1, 0.55, 0xf5d7b2, 0, 0.5, tz));
    addEyes(0.76, 0.82, 0.12);
    add4Legs(0x2a1e17, 0.2, 0.34, 0.34, 0.08);

  } else if (animalId === "toucan") {
    // Glossy black Toucan with bright yellow chest & HUGE colorful orange-yellow beak!
    addSphere(0.26, 0.85, 1.28, 0.92, 0x16161a, 0, 0.72, 0, 0.45); // black body
    addSphere(0.21, 0.82, 0.95, 0.55, 0xffd166, 0, 0.84, 0.18, 0.6); // bright yellow chest!
    addSphere(0.21, 0.95, 0.95, 0.95, 0x16161a, 0, 1.12, 0.06, 0.45); // black head
    // HUGE iconic colorful Toucan beak!
    addCone(0.12, 0.58, 0xff9f1c, 0, 1.1, 0.46, Math.PI / 2 + 0.12, 0);
    addSphere(0.09, 0.85, 0.85, 1.2, 0xe63946, 0, 1.07, 0.72, 0.4); // red tip!
    addBox(0.16, 0.55, 0.06, 0x16161a, 0, 0.36, -0.26, 0.4, 0); // black tail
    addLegPivot(0.03, 0.03, 0.34, 0x457b9d, -0.09, 0.04, 0);
    addLegPivot(0.03, 0.03, 0.34, 0x457b9d, 0.09, 0.04, Math.PI);
    addEyes(1.16, 0.22, 0.11);

  } else if (animalId === "baboon") {
    // Baboon with shaggy grey-brown mane, long dog-like snout & bright pink-red rump!
    addSphere(0.42, 0.85, 0.85, 1.3, 0x7c7163, 0, 0.68, 0, 0.9);
    addSphere(0.44, 0.96, 0.95, 0.72, 0x9c9182, 0, 0.84, 0.34, 0.95); // shaggy shoulder mane!
    addSphere(0.24, 0.85, 0.85, 1.38, 0x5c4f44, 0, 0.94, 0.78); // long dog-like baboon snout!
    addSphere(0.2, 1.0, 0.85, 0.55, 0xe86b7a, 0, 0.68, -0.52); // bright pink-red seat!
    addCyl(0.045, 0.04, 0.55, 0x7c7163, 0, 0.88, -0.68, 0.6, 0);
    addEyes(1.0, 0.96, 0.12);
    add4Legs(0x63594d, 0.22, 0.42, 0.52, 0.08);

  } else if (animalId === "spidermonkey") {
    // Agile black Spider Monkey with SUPER long skinny arms, legs & long prehensile tail!
    addSphere(0.28, 0.8, 1.25, 0.8, 0x1b1b1e, 0, 0.96, 0, 0.85);
    addSphere(0.22, 0.92, 0.92, 0.9, 0x1b1b1e, 0, 1.42, 0.08);
    addSphere(0.16, 0.95, 0.8, 0.45, 0xc99c7a, 0, 1.38, 0.24); // tan face mask
    addCyl(0.045, 0.04, 1.02, 0x1b1b1e, -0.34, 0.86, 0.12, 0, 0.22); // super long skinny arms!
    addCyl(0.045, 0.04, 1.02, 0x1b1b1e, 0.34, 0.86, 0.12, 0, -0.22);
    addLegPivot(0.05, 0.045, 0.68, 0x1b1b1e, -0.14, 0, 0);
    addLegPivot(0.05, 0.045, 0.68, 0x1b1b1e, 0.14, 0, Math.PI);
    addCyl(0.032, 0.025, 1.28, 0x1b1b1e, 0, 1.15, -0.46, 0.55, 0); // extra-long tail!
    addEyes(1.44, 0.34, 0.08);

  } else if (animalId === "farmdog") {
    // Friendly golden-brown Farm Dog with floppy ears, red collar & wagging tail!
    addSphere(0.4, 0.82, 0.78, 1.35, 0xd49b54, 0, 0.68, 0, 0.82);
    addCyl(0.19, 0.2, 0.12, 0xd62828, 0, 0.84, 0.48, 0.6, 0); // red collar!
    addSphere(0.27, 0.92, 0.88, 1.15, 0xd49b54, 0, 0.98, 0.66);
    addSphere(0.15, 0.95, 0.75, 1.05, 0xc28740, 0, 0.92, 0.95); // dog snout
    addSphere(0.055, 1.1, 0.85, 0.85, 0x1a1a1a, 0, 0.95, 1.12); // wet black nose
    addBox(0.1, 0.32, 0.16, 0xa86f2d, -0.26, 0.92, 0.62, 0.1, 0.22); // floppy ears
    addBox(0.1, 0.32, 0.16, 0xa86f2d, 0.26, 0.92, 0.62, 0.1, -0.22);
    addCyl(0.045, 0.03, 0.52, 0xd49b54, 0, 0.86, -0.68, 0.75, 0); // happy tail
    addEyes(1.04, 0.92, 0.12);
    add4Legs(0xc28740, 0.2, 0.4, 0.5, 0.075);

  } else if (animalId === "farmcat") {
    // Sleek orange tabby Farm Cat with pointy triangular ears & curved upright tail!
    addSphere(0.32, 0.8, 0.78, 1.32, 0xe88b35, 0, 0.52, 0, 0.75);
    addSphere(0.24, 0.95, 0.9, 0.95, 0xe88b35, 0, 0.78, 0.52);
    addCone(0.085, 0.22, 0xe88b35, -0.15, 1.04, 0.5, 0, 0.12); // pointy cat ears!
    addCone(0.085, 0.22, 0xe88b35, 0.15, 1.04, 0.5, 0, -0.12);
    addSphere(0.04, 1.2, 0.8, 0.8, 0xff8fab, 0, 0.76, 0.76); // pink cat nose
    addCyl(0.038, 0.03, 0.62, 0xe88b35, 0, 0.82, -0.52, -0.2, 0); // upright tail!
    addEyes(0.82, 0.72, 0.1);
    add4Legs(0xd97925, 0.16, 0.32, 0.38, 0.06);

  } else if (animalId === "dumbooctopus") {
    // Adorable pastel peach-pink Dumbo Octopus with TWO flapping ear-fins on top of its head!
    addSphere(0.42, 0.95, 1.1, 0.95, 0xffb5a7, 0, 1.05, 0, 0.32); // soft dome head
    addCone(0.48, 0.45, 0xff9f8e, 0, 0.68, 0, 0, 0); // webbed bell skirt
    // Iconic Dumbo ear-fins!
    const leftEar = addSphere(0.22, 1.4, 0.45, 0.75, 0xff9f8e, -0.48, 1.24, 0, 0.32);
    const rightEar = addSphere(0.22, 1.4, 0.45, 0.75, 0xff9f8e, 0.48, 1.24, 0, 0.32);
    g.userData.flippers = [leftEar, rightEar];
    addEyes(0.98, 0.38, 0.16);

  } else if (animalId === "anglerfish") {
    // Deep-sea Anglerfish with HUGE toothy mouth & glowing bioluminescent lantern lure!
    addSphere(0.46, 0.95, 0.92, 1.22, 0x2b2d42, 0, 0.92, 0, 0.4); // dark deep-sea body
    addBox(0.54, 0.24, 0.42, 0x1b1c29, 0, 0.78, 0.48, 0.2, 0); // huge lower jaw
    // Sharp white teeth!
    [-0.2, -0.07, 0.07, 0.2].forEach((tx) => addCone(0.035, 0.16, 0xffffff, tx, 0.94, 0.64));
    // Curved stalk + GLOWING golden lantern!
    addCyl(0.025, 0.025, 0.65, 0x4a4e69, 0, 1.42, 0.42, 0.65, 0);
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe66d, emissive: 0xffb703, emissiveIntensity: 1.4 })
    );
    lantern.position.set(0, 1.52, 0.78);
    g.add(lantern);
    addEyes(1.06, 0.42, 0.24);
    const tail = new THREE.Group();
    tail.position.set(0, 0.92, -0.56);
    const tFin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 4), mat(0x2b2d42, 0.4));
    tFin.rotation.x = -Math.PI / 2;
    tFin.position.z = -0.18;
    tail.add(tFin);
    g.add(tail);
    g.userData.swimTail = tail;

  } else if (animalId === "gulpereel") {
    // Long black deep-sea Gulper Eel with HUGE pelican-like mouth pouch & glowing pink tail tip!
    addSphere(0.38, 0.95, 0.85, 1.35, 0x14141c, 0, 0.96, 0.42, 0.3); // giant pelican head/pouch!
    addSphere(0.32, 0.9, 0.55, 1.15, 0x3b1f2b, 0, 0.72, 0.48, 0.35); // lower gulper pouch
    addCyl(0.14, 0.05, 1.45, 0x14141c, 0, 0.92, -0.55, Math.PI / 2, 0); // long eel body
    const tail = new THREE.Group();
    tail.position.set(0, 0.92, -1.25);
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.015, 0.7, 8), mat(0x14141c, 0.3));
    whip.rotation.x = Math.PI / 2;
    whip.position.z = -0.35;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xff6b9d, emissive: 0xff2a6d, emissiveIntensity: 1.3 })
    );
    tip.position.z = -0.7;
    tail.add(whip, tip);
    g.add(tail);
    g.userData.swimTail = tail;
    addEyes(1.12, 0.82, 0.2);

  } else if (animalId === "tripodfish") {
    // Deep-sea Tripod Fish perched on the ocean floor on THREE super-long stilt fin rays!
    addSphere(0.24, 0.75, 0.78, 2.2, 0xa8c5da, 0, 1.18, 0, 0.32); // slender silvery-blue fish body
    addCone(0.18, 0.36, 0x8eaec7, 0, 1.18, -0.62, -Math.PI / 2, 0); // tail base
    // THREE iconic stilt fin rays touching the ocean floor!
    addCyl(0.024, 0.018, 1.2, 0xd8e8f2, -0.28, 0.58, 0.16, 0.12, -0.2); // left stilt
    addCyl(0.024, 0.018, 1.2, 0xd8e8f2, 0.28, 0.58, 0.16, 0.12, 0.2); // right stilt
    addCyl(0.024, 0.018, 1.28, 0xd8e8f2, 0, 0.58, -0.78, -0.18, 0); // back tail stilt!
    // Long sensitive feeler pectoral fins!
    addCyl(0.015, 0.01, 0.75, 0xd8e8f2, -0.26, 1.36, 0.28, -0.5, -0.55);
    addCyl(0.015, 0.01, 0.75, 0xd8e8f2, 0.26, 1.36, 0.28, -0.5, 0.55);
    addEyes(1.22, 0.44, 0.14);

  } else if (animalId === "lionfish") {
    // Striped red-and-white Lionfish with dramatic long spiky fan fins!
    addSphere(0.32, 0.75, 0.95, 1.45, 0xfff8f0, 0, 0.92, 0, 0.38);
    [-0.25, -0.05, 0.15, 0.32].forEach((sz) => addBox(0.5, 0.55, 0.08, 0xb81d24, 0, 0.92, sz)); // red stripes
    // Dramatic fan spines!
    for (let i = 0; i < 7; i++) {
      const a = -0.8 + i * 0.27;
      addCyl(0.015, 0.03, 0.85, 0xd62828, 0, 1.38, -0.15 + i * 0.08, a, 0); // top dorsal spines
      addCyl(0.015, 0.028, 0.78, 0xf8f9fa, -0.42, 0.92, 0.05, a, 1.25); // left fan spines
      addCyl(0.015, 0.028, 0.78, 0xf8f9fa, 0.42, 0.92, 0.05, a, -1.25); // right fan spines
    }
    addEyes(0.98, 0.38, 0.16);

  } else if (animalId === "seal") {
    // Sleek lounging/swimming grey Seal with flippers & cute round face!
    addSphere(0.4, 0.85, 0.72, 1.75, 0x7a8594, 0, 0.42, 0, 0.42);
    addSphere(0.26, 0.92, 0.92, 1.0, 0x7a8594, 0, 0.74, 0.62, 0.42); // raised head
    addSphere(0.06, 1.1, 0.8, 0.8, 0x1a1a1a, 0, 0.72, 0.88); // nose
    addLegPivot(0.08, 0.08, 0.26, 0x626c7a, -0.34, 0.28, 0, [0.32, 0.08, 0.22, 0.04]); // moving seal flippers!
    addLegPivot(0.08, 0.08, 0.26, 0x626c7a, 0.34, 0.28, Math.PI, [0.32, 0.08, 0.22, 0.04]);
    addBox(0.48, 0.08, 0.28, 0x626c7a, 0, 0.2, -0.78); // back flippers
    addEyes(0.8, 0.82, 0.13);

  } else if (animalId === "orca") {
    // Huge black-and-white Killer Whale (Orca) with tall dorsal fin & white eye patches!
    addSphere(0.55, 0.88, 0.85, 2.35, 0x121318, 0, 0.95, 0, 0.24);
    addSphere(0.44, 0.82, 0.52, 1.85, 0xffffff, 0, 0.72, 0.12, 0.28); // white belly
    addSphere(0.14, 0.45, 0.65, 1.5, 0xffffff, -0.4, 1.04, 0.62, 0.25); // iconic white eye patches!
    addSphere(0.14, 0.45, 0.65, 1.5, 0xffffff, 0.4, 1.04, 0.62, 0.25);
    addCone(0.22, 0.85, 0x121318, 0, 1.62, -0.05, -0.22, 0); // tall iconic dorsal fin!
    [-1, 1].forEach((side) => addSphere(0.28, 1.4, 0.22, 0.9, 0x121318, side * 0.56, 0.72, 0.28, 0.25)); // flippers
    const tail = new THREE.Group();
    tail.position.set(0, 0.92, -1.18);
    const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.36), mat(0x121318, 0.25));
    fluke.position.z = -0.16;
    tail.add(fluke);
    g.add(tail);
    g.userData.swimTail = tail;

  } else if (animalId === "chipmunk") {
    // Cute striped Chipmunk with puffy cheeks & fluffy upright tail!
    addSphere(0.26, 0.85, 0.88, 1.25, 0xa86b3a, 0, 0.36, 0, 0.85);
    addBox(0.05, 0.05, 0.48, 0x2b190d, -0.1, 0.56, 0); // racing stripes!
    addBox(0.05, 0.05, 0.48, 0xfff3d6, 0, 0.57, 0);
    addBox(0.05, 0.05, 0.48, 0x2b190d, 0.1, 0.56, 0);
    addSphere(0.2, 1.08, 0.92, 1.0, 0xb87a46, 0, 0.58, 0.34); // puffy cheeks!
    addSphere(0.07, 1, 1, 0.6, 0xa86b3a, -0.13, 0.76, 0.28);
    addSphere(0.07, 1, 1, 0.6, 0xa86b3a, 0.13, 0.76, 0.28);
    addCyl(0.09, 0.07, 0.56, 0x8d5524, 0, 0.58, -0.38, -0.25, 0); // fluffy upright tail
    addEyes(0.62, 0.5, 0.1);
    add4Legs(0x8d5524, 0.14, 0.2, 0.2, 0.045);

  } else if (animalId === "hummingbird") {
    // Tiny jewel-bright emerald & ruby Hummingbird with long needle beak & shimmering wings!
    addSphere(0.18, 0.85, 0.9, 1.35, 0x10b981, 0, 1.15, 0, 0.25); // shimmering green body
    addSphere(0.14, 0.95, 0.95, 1.0, 0x059669, 0, 1.32, 0.22, 0.25); // head
    addSphere(0.1, 1.0, 0.8, 0.7, 0xe11d48, 0, 1.24, 0.32, 0.25); // ruby throat!
    addCyl(0.012, 0.025, 0.42, 0x1e293b, 0, 1.3, 0.52, Math.PI / 2, 0); // long needle beak!
    const lWing = addBox(0.42, 0.04, 0.18, 0x34d399, -0.28, 1.2, 0, 0, 0.2);
    const rWing = addBox(0.42, 0.04, 0.18, 0x34d399, 0.28, 1.2, 0, 0, -0.2);
    g.userData.flippers = [lWing, rWing];
    addEyes(1.34, 0.33, 0.08);

  } else if (animalId === "fennecfox") {
    // Cream Desert Fennec Fox with GIANT ears & fluffy tail!
    addSphere(0.32, 0.82, 0.78, 1.35, 0xf2d7b6, 0, 0.48, 0, 0.85);
    addSphere(0.22, 0.92, 0.88, 1.15, 0xf2d7b6, 0, 0.74, 0.48);
    addCone(0.16, 0.52, 0xf2d7b6, -0.2, 1.08, 0.44, 0, 0.28); // GIANT desert ears!
    addCone(0.16, 0.52, 0xf2d7b6, 0.2, 1.08, 0.44, 0, -0.28);
    addCyl(0.1, 0.08, 0.62, 0xe5c195, 0, 0.52, -0.62, -0.8, 0); // fluffy tail
    addEyes(0.78, 0.68, 0.1);
    add4Legs(0xe0ba8d, 0.16, 0.3, 0.36, 0.055);

  } else if (animalId === "meerkat") {
    // Upright standing lookout Meerkat!
    addSphere(0.22, 0.85, 1.65, 0.85, 0xd4a373, 0, 0.66, 0, 0.85);
    addSphere(0.19, 0.95, 0.9, 1.05, 0xd4a373, 0, 1.14, 0.08);
    addSphere(0.065, 1.1, 0.9, 0.5, 0x3b2a1e, -0.09, 1.16, 0.24); // dark eye rings
    addSphere(0.065, 1.1, 0.9, 0.5, 0x3b2a1e, 0.09, 1.16, 0.24);
    addCyl(0.045, 0.04, 0.36, 0xc28f5e, -0.2, 0.78, 0.16, 0.8, 0); // tucked front paws
    addCyl(0.045, 0.04, 0.36, 0xc28f5e, 0.2, 0.78, 0.16, 0.8, 0);
    addCyl(0.04, 0.03, 0.58, 0x8d5524, 0, 0.32, -0.34, -0.65, 0); // balancing tail
    addLegPivot(0.055, 0.05, 0.34, 0xc28f5e, -0.1, 0, 0);
    addLegPivot(0.055, 0.05, 0.34, 0xc28f5e, 0.1, 0, Math.PI);

  } else if (animalId === "scorpion") {
    // Armored desert Scorpion with two big front pincers & curved stinger tail!
    addSphere(0.3, 0.95, 0.45, 1.55, 0x3a2618, 0, 0.24, 0, 0.45);
    // Two big pincer claws!
    [-1, 1].forEach((s) => {
      addCyl(0.05, 0.05, 0.48, 0x4a301e, s * 0.32, 0.24, 0.56, Math.PI / 2, s * -0.4);
      addSphere(0.12, 1.1, 0.7, 1.3, 0x2b1a0e, s * 0.42, 0.24, 0.82);
    });
    // Curved segmented stinger tail over back!
    [[0, 0.34, -0.5], [0, 0.54, -0.62], [0, 0.76, -0.5], [0, 0.9, -0.28]].forEach(([tx, ty, tz]) =>
      addSphere(0.085, 1, 1, 1, 0x3a2618, tx, ty, tz, 0.45)
    );
    addCone(0.05, 0.22, 0xd62828, 0, 0.92, -0.12, Math.PI / 2, 0); // stinger!
    [-0.25, 0, 0.25].forEach((lz, i) => {
      addLegPivot(0.03, 0.025, 0.28, 0x2b1a0e, -0.32, lz, i % 2 === 0 ? 0 : Math.PI);
      addLegPivot(0.03, 0.025, 0.28, 0x2b1a0e, 0.32, lz, i % 2 === 0 ? Math.PI : 0);
    });

  } else if (animalId === "rattlesnake") {
    // Coiled sandy-brown Rattlesnake with raised head & tan tail rattle!
    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.11, 10, 24), mat(0xa88b5a, 0.75));
    coil1.rotation.x = Math.PI / 2;
    coil1.position.y = 0.16;
    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.095, 10, 20), mat(0x8c7042, 0.75));
    coil2.rotation.x = Math.PI / 2;
    coil2.position.y = 0.32;
    g.add(coil1, coil2);
    addCyl(0.07, 0.085, 0.48, 0xa88b5a, 0.25, 0.56, 0.2, 0.2, 0); // raised neck
    addSphere(0.14, 1.1, 0.7, 1.35, 0xa88b5a, 0.25, 0.82, 0.32); // triangular head
    addEyes(0.86, 0.44, 0.08);
    // Rattle tip sticking up!
    [0.36, 0.48, 0.6].forEach((ry, i) => addSphere(0.065 - i * 0.01, 1, 1.2, 1, 0xe8dcc4, -0.42, ry, -0.18));

  } else if (animalId === "platypus") {
    // Furry brown Australian Platypus with wide duck bill & flat beaver tail!
    addSphere(0.34, 0.92, 0.65, 1.48, 0x5c3d28, 0, 0.36, 0, 0.8);
    addSphere(0.24, 0.95, 0.78, 1.0, 0x5c3d28, 0, 0.44, 0.56);
    addBox(0.26, 0.09, 0.34, 0x3b4252, 0, 0.38, 0.86); // wide flat dark duck bill!
    addBox(0.28, 0.08, 0.58, 0x472f1e, 0, 0.28, -0.78); // flat beaver tail!
    addEyes(0.5, 0.72, 0.12);
    add4Legs(0x3b4252, 0.26, 0.32, 0.22, 0.075);

  } else if (animalId === "wombat") {
    // Chunky round furry brown Australian Wombat!
    addSphere(0.46, 1.05, 0.88, 1.25, 0x7a5c43, 0, 0.48, 0, 0.92);
    addSphere(0.3, 1.05, 0.92, 0.95, 0x7a5c43, 0, 0.56, 0.56, 0.92);
    addSphere(0.08, 1.2, 0.9, 0.8, 0x2a1d14, 0, 0.52, 0.84); // cute round nose
    addSphere(0.09, 1, 1, 0.5, 0x664b35, -0.22, 0.8, 0.52);
    addSphere(0.09, 1, 1, 0.5, 0x664b35, 0.22, 0.8, 0.52);
    addEyes(0.62, 0.8, 0.14);
    add4Legs(0x5e4430, 0.26, 0.34, 0.26, 0.095);

  } else if (animalId === "emu") {
    // Tall flightless shaggy brown Australian Emu!
    addSphere(0.44, 0.88, 0.82, 1.25, 0x5c4b3b, 0, 1.15, 0, 0.95);
    addCyl(0.09, 0.13, 0.92, 0x4a3d30, 0, 1.72, 0.34, 0.18, 0); // long neck
    addSphere(0.16, 0.9, 0.9, 1.1, 0x3b3026, 0, 2.22, 0.44); // small head
    addCone(0.06, 0.22, 0x2b2b2b, 0, 2.2, 0.64, Math.PI / 2, 0); // beak
    addEyes(2.26, 0.56, 0.09);
    addLegPivot(0.055, 0.045, 0.98, 0x6c584c, -0.18, 0, 0); // two tall running legs!
    addLegPivot(0.055, 0.045, 0.98, 0x6c584c, 0.18, 0, Math.PI);

  } else if (animalId === "kangaroo") {
    // Upright standing kangaroo with huge tail, big hind feet, tiny arms, tall ears!
    addSphere(0.38, 0.85, 1.25, 0.95, 0xc67c3b, 0, 0.82, 0);
    addSphere(0.24, 0.85, 0.85, 0.65, 0xe8c39e, 0, 0.76, 0.28); // belly pouch
    addCyl(0.12, 0.18, 0.45, 0xc67c3b, 0, 1.35, 0.12, 0.25, 0);
    addSphere(0.22, 0.85, 0.85, 1.25, 0xc67c3b, 0, 1.62, 0.24);
    addSphere(0.07, 0.8, 2.8, 0.5, 0xc67c3b, -0.12, 1.94, 0.14); // tall ears
    addSphere(0.07, 0.8, 2.8, 0.5, 0xc67c3b, 0.12, 1.94, 0.14);
    addCyl(0.14, 0.06, 1.15, 0xb06b2e, 0, 0.45, -0.68, -1.05, 0); // huge tail!
    addCyl(0.05, 0.04, 0.32, 0xc67c3b, -0.26, 1.05, 0.34, 1.1, 0); // tiny front paws
    addCyl(0.05, 0.04, 0.32, 0xc67c3b, 0.26, 1.05, 0.34, 1.1, 0);
    addLegPivot(0.09, 0.08, 0.42, 0x9c5a25, -0.22, 0.06, 0, [0.16, 0.1, 0.44, 0.14]); // moving kangaroo legs!
    addLegPivot(0.09, 0.08, 0.42, 0x9c5a25, 0.22, 0.06, Math.PI, [0.16, 0.1, 0.44, 0.14]);
    addEyes(1.66, 0.48, 0.11);

  } else if (animalId === "koala") {
    // Sitting chubby grey koala with huge fuzzy round ears & big black oval nose!
    addSphere(0.42, 0.95, 1.1, 0.92, 0x8f98a6, 0, 0.56, 0);
    addSphere(0.28, 0.85, 0.9, 0.6, 0xe5e7eb, 0, 0.56, 0.24); // white belly
    addSphere(0.32, 1.0, 0.95, 0.92, 0x8f98a6, 0, 1.08, 0.12);
    addSphere(0.2, 1.0, 1.0, 0.45, 0x7b8494, -0.34, 1.16, 0.08); // giant fuzzy round ears!
    addSphere(0.2, 1.0, 1.0, 0.45, 0x7b8494, 0.34, 1.16, 0.08);
    addSphere(0.12, 1.0, 1.0, 0.4, 0xf3f4f6, -0.34, 1.16, 0.14);
    addSphere(0.12, 1.0, 1.0, 0.4, 0xf3f4f6, 0.34, 1.16, 0.14);
    addSphere(0.09, 0.85, 1.35, 0.8, 0x1e1e1e, 0, 1.05, 0.42); // big oval black nose!
    addEyes(1.13, 0.38, 0.14);
    addSphere(0.14, 0.9, 1.3, 0.9, 0x7b8494, -0.34, 0.65, 0.22);
    addSphere(0.14, 0.9, 1.3, 0.9, 0x7b8494, 0.34, 0.65, 0.22);
    addLegPivot(0.1, 0.09, 0.32, 0x7b8494, -0.2, 0.05, 0); // moving koala legs!
    addLegPivot(0.1, 0.09, 0.32, 0x7b8494, 0.2, 0.05, Math.PI);

  } else if (animalId === "panda") {
    // Round chubby giant panda with black shoulder band, black ears, black eye patches!
    addSphere(0.52, 0.98, 0.88, 1.18, 0xfafaf8, 0, 0.68, 0);
    addSphere(0.5, 1.02, 0.9, 0.48, 0x1a1a1a, 0, 0.72, 0.24); // black shoulder band
    addSphere(0.36, 1.02, 0.96, 0.95, 0xfafaf8, 0, 1.04, 0.62);
    addSphere(0.13, 1, 1, 0.65, 0x1a1a1a, -0.28, 1.34, 0.56); // round black ears
    addSphere(0.13, 1, 1, 0.65, 0x1a1a1a, 0.28, 1.34, 0.56);
    addSphere(0.095, 1.1, 0.85, 0.45, 0x1a1a1a, -0.15, 1.08, 0.92); // eye patches
    addSphere(0.095, 1.1, 0.85, 0.45, 0x1a1a1a, 0.15, 1.08, 0.92);
    addSphere(0.06, 1.2, 0.8, 0.8, 0x1a1a1a, 0, 0.96, 0.98); // nose
    add4Legs(0x1a1a1a, 0.28, 0.38, 0.46, 0.12);

  } else if (animalId === "tiger") {
    // Sleek striped orange tiger with white belly & long striped tail!
    addSphere(0.42, 0.82, 0.72, 1.55, 0xe87a1e, 0, 0.72, 0);
    addSphere(0.32, 0.75, 0.55, 1.3, 0xfdf8f0, 0, 0.58, 0); // white belly
    [-0.35, -0.1, 0.15, 0.4].forEach((sz) => addBox(0.72, 0.42, 0.08, 0x1a1a1a, 0, 0.76, sz)); // crisp black stripes!
    addSphere(0.28, 1.0, 0.92, 0.95, 0xe87a1e, 0, 0.9, 0.76);
    addSphere(0.16, 1.1, 0.7, 0.7, 0xfdf8f0, 0, 0.82, 0.98); // white muzzle
    addSphere(0.09, 1, 1, 0.5, 0xe87a1e, -0.2, 1.14, 0.72);
    addSphere(0.09, 1, 1, 0.5, 0xe87a1e, 0.2, 1.14, 0.72);
    addCyl(0.045, 0.035, 0.88, 0xe87a1e, 0, 0.72, -0.92, -1.05, 0); // long tail
    addEyes(0.95, 1.0, 0.13);
    add4Legs(0xe87a1e, 0.23, 0.46, 0.54, 0.085);

  } else if (animalId === "monkey") {
    // Upright agile brown monkey with tan face, side ears, long arms & curled tail!
    addSphere(0.32, 0.85, 1.25, 0.82, 0x7c4a26, 0, 0.74, 0);
    addSphere(0.22, 0.8, 1.0, 0.55, 0xe8be94, 0, 0.74, 0.18); // tan belly
    addSphere(0.26, 0.95, 0.95, 0.92, 0x7c4a26, 0, 1.24, 0.08);
    addSphere(0.2, 1.0, 0.88, 0.5, 0xe8be94, 0, 1.2, 0.26); // tan face
    addSphere(0.1, 0.9, 1.0, 0.45, 0xe8be94, -0.28, 1.24, 0.08); // side ears
    addSphere(0.1, 0.9, 1.0, 0.45, 0xe8be94, 0.28, 1.24, 0.08);
    addCyl(0.065, 0.055, 0.65, 0x7c4a26, -0.34, 0.72, 0.08, 0, 0.25); // long arms
    addCyl(0.065, 0.055, 0.65, 0x7c4a26, 0.34, 0.72, 0.08, 0, -0.25);
    addLegPivot(0.07, 0.06, 0.46, 0x7c4a26, -0.14, 0, 0);
    addLegPivot(0.07, 0.06, 0.46, 0x7c4a26, 0.14, 0, Math.PI);
    addCyl(0.04, 0.035, 0.85, 0x7c4a26, 0, 0.82, -0.45, 0.7, 0); // tall curved tail
    addEyes(1.27, 0.36, 0.09);

  } else if (animalId === "parrot") {
    // Colorful scarlet & blue tropical parrot perched upright!
    addSphere(0.26, 0.85, 1.3, 0.9, 0xd62828, 0, 0.72, 0); // red body
    addSphere(0.2, 0.3, 1.15, 0.85, 0x0077b6, -0.23, 0.72, -0.02); // blue wings
    addSphere(0.2, 0.3, 1.15, 0.85, 0x0077b6, 0.23, 0.72, -0.02);
    addSphere(0.21, 0.95, 0.95, 0.95, 0xd62828, 0, 1.12, 0.06); // red head
    addCone(0.09, 0.22, 0xffd166, 0, 1.08, 0.28, 1.9, 0); // hooked yellow beak!
    addBox(0.14, 0.65, 0.06, 0xf4d35e, 0, 0.36, -0.26, 0.4, 0); // long yellow tail feathers
    addLegPivot(0.03, 0.03, 0.34, 0x6c757d, -0.09, 0.04, 0);
    addLegPivot(0.03, 0.03, 0.34, 0x6c757d, 0.09, 0.04, Math.PI);
    addEyes(1.16, 0.22, 0.11);

  } else if (animalId === "penguin") {
    // Upright tuxedo penguin with flippers & orange beak!
    addSphere(0.36, 0.88, 1.35, 0.82, 0x1b2a41, 0, 0.66, 0);
    addSphere(0.28, 0.82, 1.15, 0.55, 0xffffff, 0, 0.64, 0.16); // white tuxedo belly
    addSphere(0.22, 0.95, 0.92, 0.92, 0x1b2a41, 0, 1.18, 0.04);
    addCone(0.08, 0.22, 0xf59e0b, 0, 1.14, 0.28, Math.PI / 2, 0); // orange beak
    addBox(0.08, 0.52, 0.2, 0x1b2a41, -0.35, 0.68, 0, 0, 0.25); // flippers
    addBox(0.08, 0.52, 0.2, 0x1b2a41, 0.35, 0.68, 0, 0, -0.25);
    addLegPivot(0.05, 0.05, 0.18, 0xf59e0b, -0.14, 0.04, 0, [0.16, 0.06, 0.24, 0.08]); // waddling penguin feet!
    addLegPivot(0.05, 0.05, 0.18, 0xf59e0b, 0.14, 0.04, Math.PI, [0.16, 0.06, 0.24, 0.08]);
    addEyes(1.22, 0.22, 0.11);

  } else if (animalId === "polarbear") {
    // Huge snow-white polar bear with long snout & heavy paws!
    addSphere(0.58, 0.95, 0.85, 1.35, 0xf4f8fc, 0, 0.82, 0);
    addSphere(0.34, 0.92, 0.88, 1.18, 0xf4f8fc, 0, 1.06, 0.82);
    addSphere(0.1, 1, 1, 0.6, 0xf4f8fc, -0.22, 1.32, 0.72);
    addSphere(0.1, 1, 1, 0.6, 0xf4f8fc, 0.22, 1.32, 0.72);
    addSphere(0.075, 1.2, 0.85, 0.9, 0x1b1b1b, 0, 1.04, 1.22); // black nose
    addEyes(1.12, 1.1, 0.16);
    add4Legs(0xe9f2f9, 0.32, 0.48, 0.56, 0.14);

  } else if (animalId === "elephant") {
    // Massive grey elephant with curving trunk, ivory tusks & giant flapping ears!
    addSphere(0.7, 0.92, 0.88, 1.22, 0x848f9c, 0, 0.96, 0);
    addSphere(0.46, 0.95, 0.95, 0.95, 0x848f9c, 0, 1.14, 0.84);
    addCyl(0.12, 0.065, 0.92, 0x848f9c, 0, 0.7, 1.28, 0.28, 0); // trunk
    addCone(0.05, 0.38, 0xfff8e7, -0.2, 0.88, 1.22, 1.1, 0.15); // ivory tusks!
    addCone(0.05, 0.38, 0xfff8e7, 0.2, 0.88, 1.22, 1.1, -0.15);
    addSphere(0.42, 0.2, 1.18, 0.92, 0x737e8c, -0.52, 1.16, 0.74); // giant ears
    addSphere(0.42, 0.2, 1.18, 0.92, 0x737e8c, 0.52, 1.16, 0.74);
    addEyes(1.24, 1.22, 0.22);
    add4Legs(0x737e8c, 0.36, 0.46, 0.64, 0.15);

  } else if (animalId === "lion") {
    // Golden lion with HUGE fluffy dark brown mane & tufted tail!
    addSphere(0.45, 0.84, 0.76, 1.42, 0xdba959, 0, 0.76, 0);
    addSphere(0.46, 1.08, 1.08, 0.62, 0x7a3b14, 0, 1.0, 0.62, 0.95); // HUGE mane!
    addSphere(0.28, 0.95, 0.92, 1.0, 0xdba959, 0, 0.98, 0.86);
    addSphere(0.09, 1, 1, 0.5, 0xdba959, -0.22, 1.26, 0.72);
    addSphere(0.09, 1, 1, 0.5, 0xdba959, 0.22, 1.26, 0.72);
    addCyl(0.04, 0.03, 0.78, 0xdba959, 0, 0.72, -0.86, -0.9, 0); // tail
    addSphere(0.11, 1, 1, 1.2, 0x7a3b14, 0, 0.52, -1.18); // tail tuft!
    addEyes(1.04, 1.1, 0.13);
    add4Legs(0xc99445, 0.24, 0.46, 0.56, 0.09);

  } else if (animalId === "giraffe") {
    // Super tall spotted giraffe!
    addSphere(0.46, 0.82, 0.78, 1.25, 0xe8a856, 0, 1.08, 0);
    addSphere(0.14, 1, 1, 1, 0x8b4513, 0.3, 1.12, 0.15); // spots
    addSphere(0.14, 1, 1, 1, 0x8b4513, -0.28, 1.06, -0.2);
    addCyl(0.11, 0.17, 1.45, 0xe8a856, 0, 1.9, 0.44, 0.22, 0); // super tall neck
    addSphere(0.22, 0.85, 0.8, 1.3, 0xe8a856, 0, 2.58, 0.62);
    addCyl(0.025, 0.025, 0.22, 0x8b4513, -0.09, 2.82, 0.55); // ossicone horns
    addCyl(0.025, 0.025, 0.22, 0x8b4513, 0.09, 2.82, 0.55);
    addEyes(2.62, 0.84, 0.11);
    add4Legs(0xd48c3b, 0.24, 0.38, 0.96, 0.07);

  } else if (animalId === "zebra") {
    // White horse-like body covered in crisp black stripes + spiky striped mane!
    addSphere(0.46, 0.78, 0.75, 1.42, 0xf8f8f5, 0, 1.0, 0);
    [-0.4, -0.18, 0.04, 0.26, 0.45].forEach((sz) => addBox(0.74, 0.48, 0.075, 0x181818, 0, 1.02, sz)); // zebra stripes!
    addCyl(0.15, 0.22, 0.75, 0xf8f8f5, 0, 1.38, 0.58, 0.46, 0);
    addBox(0.1, 0.65, 0.14, 0x181818, 0, 1.48, 0.44, 0.46, 0); // spiky mane
    addSphere(0.22, 0.85, 0.85, 1.42, 0xf8f8f5, 0, 1.7, 0.9);
    addSphere(0.14, 0.9, 0.85, 0.7, 0x222222, 0, 1.66, 1.15); // dark muzzle
    addEyes(1.76, 1.06, 0.13);
    add4Legs(0xf8f8f5, 0.23, 0.48, 0.82, 0.075);

  } else {
    // Desert Camel with prominent hump & curved neck!
    addSphere(0.48, 0.82, 0.78, 1.45, 0xd4a373, 0, 1.08, 0);
    addSphere(0.36, 0.88, 1.15, 1.05, 0xc28f5e, 0, 1.54, -0.05); // big camel hump!
    addCyl(0.13, 0.18, 0.75, 0xd4a373, 0, 1.45, 0.72, 0.38, 0);
    addSphere(0.22, 0.85, 0.82, 1.35, 0xd4a373, 0, 1.82, 1.02);
    addEyes(1.88, 1.18, 0.13);
    add4Legs(0xc28f5e, 0.24, 0.48, 0.9, 0.075);
  }

  return g;
}

// ==================== 3D ANIMAL PREVIEW SNAPSHOTS ====================
const ANIMAL_THUMBS = {};
function generateAnimalThumbnails() {
  try {
    const thumbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbRenderer.setSize(180, 156);
    thumbRenderer.setPixelRatio(1);

    const thumbScene = new THREE.Scene();
    thumbScene.add(new THREE.HemisphereLight(0xffffff, 0x88aa88, 1.0));
    const keyLight = new THREE.DirectionalLight(0xfff8e7, 1.15);
    keyLight.position.set(4, 6, 5);
    thumbScene.add(keyLight);

    const thumbCam = new THREE.PerspectiveCamera(36, 180 / 156, 0.1, 50);

    ANIMALS.forEach((a) => {
      const mesh = createAnimalMesh(a.id);
      mesh.rotation.y = 0.55; // nice 3/4 view so you see face + body!
      thumbScene.add(mesh);

      const box = new THREE.Box3().setFromObject(mesh);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.8);
      const dist = maxDim * 2.15;

      thumbCam.position.set(center.x, center.y + maxDim * 0.22, center.z + dist);
      thumbCam.lookAt(center);

      thumbRenderer.render(thumbScene, thumbCam);
      ANIMAL_THUMBS[a.id] = thumbRenderer.domElement.toDataURL("image/png");
      thumbScene.remove(mesh);
    });

    thumbRenderer.dispose();
  } catch (_) {}
}
generateAnimalThumbnails();

// ==================== CUSTOM 3D CAGES & AQUARIUM TANKS ====================
const animalCages = [];

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createCageLabel(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  sprite.scale.set(3.4, 1.25, 1);
  sprite.position.set(0, 3.35, 0);

  const redraw = (line1, line2) => {
    ctx.clearRect(0, 0, 256, 96);
    ctx.fillStyle = "rgba(255,253,246,0.94)";
    ctx.strokeStyle = "#f4a261";
    ctx.lineWidth = 8;
    drawRoundedRect(ctx, 6, 6, 244, 84, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2f2419";
    ctx.font = "bold 25px Comic Sans MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(line1, 128, 42);
    ctx.fillStyle = "#2b9348";
    ctx.font = "bold 24px Comic Sans MS, sans-serif";
    ctx.fillText(line2, 128, 76);
    tex.needsUpdate = true;
  };
  redraw(text, `0 / ${MAX_PER_ANIMAL}`);
  return { sprite, redraw };
}

function addClosedVent(group, zPos = -2.62, yPos = 0.75) {
  // Closed metallic vent panel with tight horizontal louvers so nothing can escape!
  const ventFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.58, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.7 })
  );
  ventFrame.position.set(1.5, yPos, zPos);
  group.add(ventFrame);
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.06, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.8 })
    );
    slat.position.set(1.5, yPos + i * 0.1, zPos);
    group.add(slat);
  }
}

function addEnclosureFood(group, animal) {
  // Put real 3D food that this specific animal eats right inside its enclosure!
  const id = animal.id;
  if (["cow", "horse", "sheep", "camel", "zebra", "giraffe"].includes(id)) {
    // Golden hay bale + leafy greens
    const hay = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.6, 0.8), new THREE.MeshStandardMaterial({ color: 0xe6c255, roughness: 0.95 }));
    hay.position.set(-1.55, 0.45, -1.55);
    group.add(hay);
  } else if (["monkey", "gorilla", "baboon", "spidermonkey", "parrot", "toucan"].includes(id)) {
    // Bunch of bright yellow bananas & tropical fruit!
    for (let i = 0; i < 3; i++) {
      const banana = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.42, 6), new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.6 }));
      banana.position.set(-1.35 + i * 0.18, 0.35, -1.45);
      banana.rotation.z = 0.5 + i * 0.25;
      group.add(banana);
    }
  } else if (["panda", "redpanda", "koala"].includes(id)) {
    // Fresh green bamboo / eucalyptus stalks!
    for (let i = 0; i < 4; i++) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0x52b788, roughness: 0.7 }));
      stalk.position.set(-1.7 + i * 0.24, 0.85, -1.65);
      group.add(stalk);
    }
  } else if (["bunny", "kangaroo"].includes(id)) {
    // Fresh orange carrots!
    for (let i = 0; i < 3; i++) {
      const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 7), new THREE.MeshStandardMaterial({ color: 0xff7b00, roughness: 0.7 }));
      carrot.rotation.x = Math.PI / 2;
      carrot.position.set(-1.5 + i * 0.22, 0.28, -1.5);
      group.add(carrot);
    }
  } else if (["tiger", "lion", "crocodile", "polarbear"].includes(id)) {
    // Meat / fish meal bowl
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.22, 12), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.5 }));
    bowl.position.set(-1.5, 0.28, -1.5);
    const meat = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xc93b3b, roughness: 0.7 }));
    meat.scale.set(1.2, 0.65, 0.9);
    meat.position.set(-1.5, 0.42, -1.5);
    group.add(bowl, meat);
  } else if (animal.aquatic || id === "penguin") {
    // Fish & sea kelp snack inside the water/ice habitat!
    for (let i = 0; i < 3; i++) {
      const fish = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0x94d2bd, roughness: 0.3 }));
      fish.scale.set(0.6, 0.7, 1.8);
      fish.position.set(-1.5 + i * 0.35, 0.38, -1.5);
      group.add(fish);
    }
  } else {
    // Food trough with grain/kibble/berries (Chicken, Duck, Pig, Tortoise, Farm Dog, Farm Cat, Gecko, Lizard, Chameleon, Elephant)
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.5 }));
    bowl.position.set(-1.5, 0.28, -1.5);
    const kibble = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.9 }));
    kibble.scale.set(1, 0.4, 1);
    kibble.position.set(-1.5, 0.38, -1.5);
    group.add(bowl, kibble);
  }
}

function buildCustomCageDecor(group, animal) {
  const cageType = animal.cageType;

  // 1. Aquatic Glass Ocean / Reef / Deep-Sea Midnight Tanks (completely sealed glass + closed vent!)
  if (animal.aquatic) {
    const isDeep = cageType === "deepsea";
    const sandColor = isDeep ? 0x222638 : cageType === "ocean" ? 0xc2b280 : 0xe9d8a6;
    const sandFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.28, 5.6),
      new THREE.MeshStandardMaterial({ color: sandColor, roughness: 0.95 })
    );
    sandFloor.position.y = 0.14;
    sandFloor.receiveShadow = true;
    group.add(sandFloor);

    const waterColor = isDeep ? 0x0b1d45 : cageType === "ocean" ? 0x0077b6 : 0x00b4d8;
    const waterBox = new THREE.Mesh(
      new THREE.BoxGeometry(5.3, 2.3, 5.3),
      new THREE.MeshStandardMaterial({
        color: waterColor,
        transparent: true,
        opacity: isDeep ? 0.56 : 0.34,
        roughness: 0.12,
        metalness: 0.1,
      })
    );
    waterBox.position.y = 1.4;
    group.add(waterBox);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.7 });
    [[-2.65, -2.65], [2.65, -2.65], [-2.65, 2.65], [2.65, 2.65]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), frameMat);
      post.position.set(px, 1.38, pz);
      group.add(post);
    });
    // Sealed top glass lid frame
    const topLid = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.12, 5.5), new THREE.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.35 }));
    topLid.position.y = 2.62;
    group.add(topLid);

    const rockColors = isDeep ? [0x3b2f63, 0x1e3a5f] : cageType === "reef" ? [0xff6b6b, 0xff9f1c, 0x9b5de5] : [0x6c757d, 0x495057];
    rockColors.forEach((rc, i) => {
      const coral = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: rc, roughness: 0.8 }));
      coral.position.set(1.2 - i * 0.9, 0.45, -1.6);
      group.add(coral);
    });

    addClosedVent(group, -2.7, 0.65);
    addEnclosureFood(group, animal);
    return sandFloor;
  }

  // 2. Escape-Proof Primate Fortress Cage (Monkey, Gorilla, Baboon, Spider Monkey!)
  if (cageType === "primate") {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.24, 5.6),
      new THREE.MeshStandardMaterial({ color: 0x4f9154, roughness: 0.92 })
    );
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    group.add(pad);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.78 });
    const h = 3.1;
    // Dense vertical steel bars on ALL 4 sides (no opening!)
    for (let s = -2.6; s <= 2.61; s += 0.65) {
      [[-2.6, s], [2.6, s], [s, -2.6], [s, 2.6]].forEach(([bx, bz]) => {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, h, 6), steelMat);
        bar.position.set(bx, h / 2, bz);
        group.add(bar);
      });
    }
    // Strong steel barred roof so Monkeys & Gorillas can NEVER break out!
    for (let s = -2.6; s <= 2.61; s += 0.85) {
      const roofBar1 = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.08, 0.08), steelMat);
      roofBar1.position.set(0, h, s);
      const roofBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 5.3), steelMat);
      roofBar2.position.set(s, h, 0);
      group.add(roofBar1, roofBar2);
    }
    // Climbing jungle branch inside
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.6, 8), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 }));
    branch.position.set(1.4, 1.3, -1.4);
    branch.rotation.z = 0.25;
    group.add(branch);

    addClosedVent(group, -2.65, 0.65);
    addEnclosureFood(group, animal);
    return pad;
  }

  // 3. Real Birdcage (Parrot & Toucan — fully sealed with bars & dome roof!)
  if (cageType === "aviary") {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 2.8, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: 0x6cb57c, roughness: 0.9 })
    );
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    group.add(pad);

    const cageMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.35, metalness: 0.65 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.9, 6), cageMat);
      bar.position.set(Math.cos(a) * 2.5, 1.55, Math.sin(a) * 2.5);
      group.add(bar);
    }
    [1.4, 2.95].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.06, 8, 28), cageMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      group.add(ring);
    });
    const roofDome = new THREE.Mesh(
      new THREE.SphereGeometry(2.52, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xd4a359, wireframe: true })
    );
    roofDome.position.y = 2.95;
    group.add(roofDome);

    const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 }));
    perch.rotation.z = Math.PI / 2;
    perch.position.set(0, 1.0, -0.5);
    group.add(perch);
    addClosedVent(group, -2.5, 0.55);
    addEnclosureFood(group, animal);
    return pad;
  }

  // 4. Penguin Spot: Ice Spot + Water Spot (closed low icy walls — no opening, no birdcage roof!)
  if (cageType === "ice") {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.24, 5.6),
      new THREE.MeshStandardMaterial({ color: 0xe6f7ff, roughness: 0.35 })
    );
    base.position.y = 0.12;
    base.receiveShadow = true;
    group.add(base);

    const iceShelf = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.32, 5.2), new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.3 }));
    iceShelf.position.set(-1.35, 0.22, 0);
    iceShelf.receiveShadow = true;
    group.add(iceShelf);

    const iceberg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: 0xbde8ff, roughness: 0.2 }));
    iceberg.position.set(-1.7, 0.85, -1.6);
    group.add(iceberg);

    const waterPool = new THREE.Mesh(
      new THREE.BoxGeometry(2.55, 0.26, 5.1),
      new THREE.MeshStandardMaterial({ color: 0x0096c7, roughness: 0.1, metalness: 0.15, transparent: true, opacity: 0.85 })
    );
    waterPool.position.set(1.38, 0.2, 0);
    group.add(waterPool);

    // Fully closed icy barrier on ALL 4 sides!
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x90e0ef, roughness: 0.25, transparent: true, opacity: 0.72 });
    [[0, -2.65, 5.4, 0.14], [0, 2.65, 5.4, 0.14], [-2.65, 0, 0.14, 5.4], [2.65, 0, 0.14, 5.4]].forEach(([wx, wz, ww, wd]) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.95, wd), wallMat);
      w.position.set(wx, 0.55, wz);
      group.add(w);
    });
    addClosedVent(group, -2.7, 0.55);
    addEnclosureFood(group, animal);
    return base;
  }

  // 5. All Other Land Enclosures — CLOSED ON ALL 4 SIDES (NO OPENINGS!), Unique Props, Closed Vent & Food!
  const floorColors = {
    corral: 0x7cb56b, coop: 0xd9b36c, mud: 0x8d5b3a, meadow: 0x74c67a,
    ranch: 0xc99c6b, pond: 0x7ec8e3, swamp: 0x557a46, burrow: 0x84c472, outback: 0xd4714e,
    gumtree: 0x6ea86d, bamboo: 0x52a362, jungle: 0x3b7d4c, vine: 0x4a9458,
    kennel: 0x70b85e, catyard: 0x8ecae6, snow: 0xeaf6fc, savanna: 0xe3c27d,
    pride: 0xdcb464, tall: 0xe3c27d, desert: 0xe6be83,
  };
  const barColors = {
    corral: 0x8d5524, coop: 0xc93338, mud: 0x6f4019, meadow: 0xf4f4f0,
    ranch: 0x7f4f24, pond: 0x457b9d, swamp: 0x3b5c2e, burrow: 0x52b788, outback: 0xa65c21,
    gumtree: 0x586836, bamboo: 0x65b83c, jungle: 0x2d6a4f, vine: 0x2b9348,
    kennel: 0xb5651d, catyard: 0xf4a261, snow: 0x7dd3fc, savanna: 0xa47b58,
    pride: 0x8c5a3c, tall: 0xa47b58, desert: 0xc29362,
  };

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.24, 5.6),
    new THREE.MeshStandardMaterial({ color: floorColors[cageType] || 0x7cb56b, roughness: 0.92 })
  );
  pad.position.y = 0.12;
  pad.receiveShadow = true;
  group.add(pad);

  const barMat = new THREE.MeshStandardMaterial({ color: barColors[cageType] || 0x8d5524, roughness: 0.78 });
  const height = cageType === "tall" ? 2.4 : 1.55;

  // All 8 posts around ALL 4 sides
  [[-2.6, -2.6], [0, -2.6], [2.6, -2.6], [-2.6, 0], [2.6, 0], [-2.6, 2.6], [0, 2.6], [2.6, 2.6]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, height, 8), barMat);
    post.position.set(px, height / 2, pz);
    post.castShadow = true;
    group.add(post);
  });

  // CLOSED horizontal rails on ALL 4 SIDES (front, back, left, right — NO OPENING!)
  [0.45, 0.95, height - 0.18].forEach((ry) => {
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.12, 0.12), barMat);
    backRail.position.set(0, ry, -2.6);
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.12, 0.12), barMat);
    frontRail.position.set(0, ry, 2.6);
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 5.3), barMat);
    leftRail.position.set(-2.6, ry, 0);
    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 5.3), barMat);
    rightRail.position.set(2.6, ry, 0);
    group.add(backRail, frontRail, leftRail, rightRail);
  });

  // Unique habitat decoration per enclosure type!
  if (cageType === "coop" || cageType === "kennel") {
    const house = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.1, 1.25), new THREE.MeshStandardMaterial({ color: cageType === "coop" ? 0xb52b27 : 0x8d5524, roughness: 0.85 }));
    house.position.set(1.5, 0.68, -1.5);
    house.castShadow = true;
    group.add(house);
  } else if (cageType === "catyard") {
    // Scratching post tower for Farm Cats!
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.95 }));
    post.position.set(1.5, 0.85, -1.5);
    const topPad = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.85), new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.8 }));
    topPad.position.set(1.5, 1.62, -1.5);
    group.add(post, topPad);
  } else if (cageType === "snow") {
    const ice = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 0), new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.25 }));
    ice.position.set(1.5, 0.68, -1.5);
    group.add(ice);
  } else if (cageType === "swamp") {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.0, 8), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.95 }));
    log.rotation.z = Math.PI / 2;
    log.position.set(1.2, 0.34, -1.5);
    group.add(log);
  } else if (cageType === "desert" || cageType === "outback") {
    const dune = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.0, 5), new THREE.MeshStandardMaterial({ color: 0xc9935b, roughness: 0.95 }));
    dune.position.set(1.5, 0.62, -1.5);
    group.add(dune);
  }

  addClosedVent(group, -2.65, 0.65);
  addEnclosureFood(group, animal);
  return pad;
}

const CAGE_SLOTS = [
  [-1.35, 0.85], [0, 0.95], [1.35, 0.85],
  [-1.25, -0.85], [0.15, -0.95], [1.4, -0.75],
];

ANIMALS.forEach((animal) => {
  const g = new THREE.Group();
  const pad = buildCustomCageDecor(g, animal);

  const label = createCageLabel(`${animal.emoji} ${animal.name}`);
  g.add(label.sprite);

  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.92 })
  );
  sack.scale.set(1, 1.18, 0.9);
  sack.position.set(0, 0.65, 1.5);
  sack.visible = false;
  g.add(sack);

  g.position.set(animal.spotPos.x, 0, animal.spotPos.z);
  g.lookAt(0, 0, 0);
  scene.add(g);

  const cage = {
    animal,
    group: g,
    pad,
    label,
    sack,
    animalMeshes: [],
    eatingMesh: null,
    goodieTimer: 0,
  };

  pad.userData = { type: "cage", cage };
  sack.userData = { type: "cage", cage };
  clickableObjects.push(pad, sack);
  animalCages.push(cage);
});

// ==================== INPUT & MOVEMENT ====================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let isDragging = false;
let dragMoved = false;
let lastMouseX = 0;

renderer.domElement.addEventListener("pointerdown", (e) => {
  isDragging = true;
  dragMoved = false;
  lastMouseX = e.clientX;
});

window.addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastMouseX;
  if (Math.abs(dx) > 4) dragMoved = true;
  camAngle -= dx * 0.006;
  lastMouseX = e.clientX;
  updateCamera();
});

window.addEventListener("pointerup", (e) => {
  if (isDragging && !dragMoved && e.target === renderer.domElement) {
    handleWorldClick(e.clientX, e.clientY);
  }
  isDragging = false;
});

renderer.domElement.addEventListener("wheel", (e) => {
  camRadius = Math.max(10, Math.min(36, camRadius + e.deltaY * 0.015));
  camHeight = camRadius * 0.64;
  updateCamera();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.up = true;
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keys.down = true;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
  if (e.code === "Space" && !e.repeat) {
    e.preventDefault();
    const target = farmPlots.find((p) => p.ready) || farmPlots.find((p) => !p.planted) || farmPlots[0];
    if (target) {
      walkHumanToward(target.group.position.x, target.group.position.z);
      clickPlot(target);
    }
  }
});
window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.up = false;
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") keys.down = false;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

document.querySelectorAll(".walk-btn").forEach((btn) => {
  const dir = btn.dataset.dir;
  btn.addEventListener("pointerdown", () => { keys[dir] = true; });
  btn.addEventListener("pointerup", () => { keys[dir] = false; });
  btn.addEventListener("pointerleave", () => { keys[dir] = false; });
});

function handleWorldClick(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(clickableObjects, false);
  if (!hits.length) return;

  const hit = hits[0];
  const data = hit.object.userData;

  if (data.type === "plot") {
    walkHumanToward(data.plot.group.position.x, data.plot.group.position.z);
    clickPlot(data.plot);
  } else if (data.type === "machine") {
    walkHumanToward(machineGroup.position.x, machineGroup.position.z + 2.8);
    openModal("machine-modal");
  } else if (data.type === "sell") {
    walkHumanToward(sellGroup.position.x, sellGroup.position.z + 2.8);
    openModal("sell-modal");
  } else if (data.type === "cage") {
    walkHumanToward(data.cage.group.position.x * 0.74, data.cage.group.position.z * 0.74);
    clickCage(data.cage);
  } else if (data.type === "ground") {
    walkHumanToward(hit.point.x, hit.point.z);
  }
}

function walkHumanToward(x, z) {
  const dist = Math.hypot(x, z);
  const clamped = dist > 66 ? 66 / dist : 1;
  humanTarget.x = x * clamped;
  humanTarget.z = z * clamped;
  humanTarget.active = true;
}

// ==================== FARM & CAGE ACTIONS ====================
function clickPlot(plot) {
  if (!plot.planted) {
    plot.planted = true;
    plot.plantedAt = performance.now();
    plot.ready = false;
    const mesh = createWheatMesh();
    mesh.scale.set(0.2, 0.2, 0.2);
    mesh.position.y = 0.22;
    plot.group.add(mesh);
    plot.mesh = mesh;
    playTone(390, 0.09, "sine", 0.14);
    renderUI();
    return;
  }

  if (plot.ready) {
    state.wheat += 1;
    plot.group.remove(plot.mesh);
    plot.mesh = null;
    plot.planted = false;
    plot.ready = false;
    playPop();
    showToast("+1 🌾 Wheat!");
    saveGame();
    renderUI();
  } else {
    showToast("🌾 Wheat is still growing!");
  }
}

function clickCage(cage) {
  const a = cage.animal;
  if (!a.unlocked) {
    showToast(`🔒 Unlock ${a.emoji} ${a.name} in 🌍 World Animals first!`);
    openModal("animals-modal");
    return;
  }
  if (a.eatingUntil > Date.now()) {
    const left = Math.ceil((a.eatingUntil - Date.now()) / 1000);
    playAnimalSound(a.id);
    showToast(`${a.emoji} ${a.name} is eating the sack! (${left}s left)`);
    return;
  }
  if (a.sackReadyCount > 0 && a.count < MAX_PER_ANIMAL) {
    startAnimalEating(cage);
    return;
  }
  // If you already have animals in this cage, clicking feeds them 1 Wheat & plays their real-life sound!
  if (a.count > 0) {
    playAnimalSound(a.id);
    if (state.wheat >= 1) {
      state.wheat -= 1;
      a.goodieCount += 1;
      cage.animalMeshes.forEach((m) => (m.position.y += 0.35));
      showToast(`🌾 Fed ${a.emoji} ${a.name}! They loved it! (+1 ${a.goodieEmoji} ${a.goodie})`);
      saveGame();
      renderUI();
    } else {
      showToast(`${a.emoji} ${a.name} says hi! Grow 🌾 Wheat to feed them!`);
    }
    return;
  }
  openModal("machine-modal");
}

function startAnimalEating(cage) {
  const a = cage.animal;
  if (a.sackReadyCount <= 0 || a.count >= MAX_PER_ANIMAL || a.eatingUntil > Date.now()) return;
  a.sackReadyCount -= 1;
  a.eatingUntil = Date.now() + a.eatSecs * 1000;
  cage.sack.visible = true;
  cage.sack.scale.set(1, 1.18, 0.9);

  const muncher = createAnimalMesh(a.id);
  muncher.scale.setScalar(ANIMAL_SCALES[a.id] || 1.0);
  muncher.position.set(0, a.aquatic ? 0.55 : 0.22, 0.5);
  cage.group.add(muncher);
  cage.eatingMesh = muncher;

  playAnimalSound(a.id);
  showToast(`🎒 ${a.emoji} ${a.name} is eating the food sack! (${a.eatSecs}s)`);
  saveGame();
  renderUI();
}

// ==================== REAL-LIFE ANIMAL SIZES ====================
// Relative to our Human Farmer (tiny birds/bugs small, Elephants/Giraffes/Orcas HUGE!)
const ANIMAL_SCALES = {
  hummingbird: 0.30, scorpion: 0.34, gecko: 0.38, chipmunk: 0.40,
  lizard: 0.44, chameleon: 0.46, pufferfish: 0.50, bunny: 0.52,
  parrot: 0.54, toucan: 0.58, chicken: 0.56, duck: 0.58,
  platypus: 0.60, meerkat: 0.62, farmcat: 0.64, fennecfox: 0.64,
  dumbooctopus: 0.62, tripodfish: 0.65, anglerfish: 0.68, rattlesnake: 0.68,
  koala: 0.78, redpanda: 0.78, wombat: 0.80, tortoise: 0.82,
  penguin: 0.82, farmdog: 0.88, monkey: 0.86, spidermonkey: 0.88,
  baboon: 0.92, pig: 0.92, sheep: 0.92, gulpereel: 0.95,
  seaturtle: 1.05, kangaroo: 1.08, emu: 1.12, seal: 1.06,
  octopus: 1.08, cow: 1.24, horse: 1.28, zebra: 1.22,
  gorilla: 1.24, panda: 1.20, tiger: 1.22, lion: 1.24,
  crocodile: 1.28, dolphin: 1.26, polarbear: 1.38, camel: 1.38,
  shark: 1.44, giraffe: 1.65, elephant: 1.75, orca: 1.85,
};

function spawnAnimalInCage(cage, slotIdx) {
  const a = cage.animal;
  const mesh = createAnimalMesh(a.id);
  const scale = ANIMAL_SCALES[a.id] || 1.0;
  mesh.scale.setScalar(scale);
  const [sx, sz] = CAGE_SLOTS[slotIdx % CAGE_SLOTS.length];
  mesh.position.set(sx, a.aquatic ? 0.6 : 0.24, sz);
  mesh.userData.baseX = sx;
  mesh.userData.baseZ = sz;
  mesh.traverse((o) => {
    if (o.isMesh) {
      o.userData = { type: "cage", cage };
      clickableObjects.push(o);
    }
  });
  cage.group.add(mesh);
  cage.animalMeshes.push(mesh);
  cage.label.redraw(`${a.emoji} ${a.name}`, `${a.count} / ${MAX_PER_ANIMAL}`);
}

function finishAnimalEating(cage) {
  const a = cage.animal;
  a.eatingUntil = 0;
  cage.sack.visible = false;
  if (cage.eatingMesh) {
    cage.group.remove(cage.eatingMesh);
    cage.eatingMesh = null;
  }

  const slotIdx = a.count;
  a.count += 1;
  spawnAnimalInCage(cage, slotIdx);

  playAnimalSound(a.id);
  showToast(`🎉 ${a.emoji} ${a.name} finished eating! (${a.count} / ${MAX_PER_ANIMAL})`);
  saveGame();
  renderUI();
}

// ==================== AUTO-SAVE / LOAD ====================
const SAVE_KEY = "world_animal_farm_3d_v3";
function saveGame() {
  try {
    const data = {
      money: state.money,
      wheat: state.wheat,
      animals: ANIMALS.map((a) => ({
        id: a.id,
        unlocked: a.unlocked,
        count: a.count,
        sackReadyCount: a.sackReadyCount,
        makingSackUntil: a.makingSackUntil,
        eatingUntil: a.eatingUntil,
        goodieCount: a.goodieCount,
      })),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (_) {}
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (typeof data.money === "number") state.money = data.money;
    if (typeof data.wheat === "number") state.wheat = data.wheat;
    if (Array.isArray(data.animals)) {
      data.animals.forEach((saved) => {
        const a = ANIMALS.find((x) => x.id === saved.id);
        if (!a) return;
        a.unlocked = !!saved.unlocked;
        a.count = Math.min(MAX_PER_ANIMAL, saved.count || 0);
        a.sackReadyCount = saved.sackReadyCount || 0;
        a.makingSackUntil = saved.makingSackUntil || 0;
        a.eatingUntil = saved.eatingUntil || 0;
        a.goodieCount = saved.goodieCount || 0;
        const cage = animalCages.find((c) => c.animal.id === a.id);
        if (cage) {
          for (let i = 0; i < a.count; i++) spawnAnimalInCage(cage, i);
          if (a.eatingUntil > Date.now()) {
            cage.sack.visible = true;
            const muncher = createAnimalMesh(a.id);
            muncher.position.set(0, a.aquatic ? 0.55 : 0.22, 0.5);
            cage.group.add(muncher);
            cage.eatingMesh = muncher;
          } else if (a.eatingUntil > 0) {
            finishAnimalEating(cage);
          }
        }
      });
    }
  } catch (_) {}
}
loadGame();

// ==================== FORMAT TIME ====================
function formatTime(msLeft) {
  const totalSec = Math.max(0, Math.ceil(msLeft / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

// ==================== MODALS & UI ====================
function openModal(id) {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  renderUI();
}
function closeModals() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
}
document.querySelectorAll(".close-btn").forEach((b) => b.addEventListener("click", closeModals));
document.getElementById("open-machine-btn").addEventListener("click", () => openModal("machine-modal"));
document.getElementById("open-sell-btn").addEventListener("click", () => openModal("sell-modal"));
document.getElementById("open-animals-btn").addEventListener("click", () => openModal("animals-modal"));

document.getElementById("sound-btn").addEventListener("click", (e) => {
  state.soundOn = !state.soundOn;
  e.target.textContent = state.soundOn ? "🔊" : "🔇";
});
document.getElementById("cam-left").addEventListener("click", () => { camAngle -= 0.45; updateCamera(); });
document.getElementById("cam-right").addEventListener("click", () => { camAngle += 0.45; updateCamera(); });
document.getElementById("cam-zoom-in").addEventListener("click", () => {
  camRadius = Math.max(10, camRadius - 3);
  camHeight = camRadius * 0.64;
  updateCamera();
});
document.getElementById("cam-zoom-out").addEventListener("click", () => {
  camRadius = Math.min(36, camRadius + 3);
  camHeight = camRadius * 0.64;
  updateCamera();
});

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2600);
}

function renderTimersBar() {
  const bar = document.getElementById("timers-bar");
  bar.innerHTML = "";
  const now = Date.now();

  ANIMALS.forEach((a) => {
    if (a.makingSackUntil > now) {
      const chip = document.createElement("div");
      chip.className = "timer-chip";
      chip.innerHTML = `<span>🏭 ${a.emoji} ${a.name} Sack</span><span>⏳ ${formatTime(a.makingSackUntil - now)}</span>`;
      bar.appendChild(chip);
    }
    if (a.sackReadyCount > 0) {
      const chip = document.createElement("div");
      chip.className = "timer-chip ready";
      chip.innerHTML = `<span>🎒 ${a.emoji} ${a.name} Ready!</span><span>Tap to Feed!</span>`;
      chip.addEventListener("click", () => {
        const cage = animalCages.find((c) => c.animal.id === a.id);
        if (cage) startAnimalEating(cage);
      });
      bar.appendChild(chip);
    }
    if (a.eatingUntil > now) {
      const chip = document.createElement("div");
      chip.className = "timer-chip eating";
      chip.innerHTML = `<span>😋 ${a.emoji} ${a.name} Eating</span><span>⏳ ${formatTime(a.eatingUntil - now)}</span>`;
      bar.appendChild(chip);
    }
  });
}

function renderUI() {
  const totalAnimals = ANIMALS.reduce((sum, a) => sum + a.count, 0);
  document.getElementById("money-count").textContent = `$${state.money}`;
  document.getElementById("wheat-count").textContent = state.wheat;
  document.getElementById("animal-count").textContent = `${totalAnimals}`;

  const hint = document.getElementById("hint-banner");
  const cow = ANIMALS[0];
  if (cow.count === 0 && cow.makingSackUntil === 0 && cow.sackReadyCount === 0 && cow.eatingUntil === 0) {
    if (state.wheat < cow.wheatCost) {
      hint.textContent = `🌾 Grow Wheat on the brown soil! (${state.wheat}/${cow.wheatCost} for Cow)`;
    } else {
      hint.textContent = `🏭 Open the Food Machine to get a Cow Sack! (Takes 1 min)`;
    }
  } else if (ANIMALS.some((a) => a.sackReadyCount > 0)) {
    hint.textContent = `🎒 Your Animal Food Sack is ready! Give it to the cage!`;
  } else {
    hint.textContent = `🏪 Sell Wheat & goodies for Money 💵 — unlock Chicken, Shark, Sheep & Octopus!`;
  }

  renderTimersBar();

  // ---- FOOD MACHINE MODAL ----
  if (!document.getElementById("machine-modal").classList.contains("hidden")) {
    const list = document.getElementById("machine-list");
    list.innerHTML = "";
    const now = Date.now();

    ANIMALS.forEach((a) => {
      const isFull = a.count >= MAX_PER_ANIMAL;
      const isMaking = a.makingSackUntil > now;
      const isEating = a.eatingUntil > now;
      const canAfford = state.wheat >= a.wheatCost && state.money >= a.buyCost;

      const card = document.createElement("div");
      card.className = "item-card " + (isFull ? "full" : a.unlocked ? "unlocked" : "locked");

      let btnHtml = "";
      if (!a.unlocked) {
        btnHtml = `<button class="card-btn" disabled>🔒 Unlock ${a.name} First</button>`;
      } else if (isFull) {
        btnHtml = `<button class="card-btn" disabled>⭐ Full Cage (6 / 6)</button>`;
      } else if (isEating) {
        btnHtml = `<button class="card-btn orange" disabled>😋 Eating... ${formatTime(a.eatingUntil - now)}</button>`;
      } else if (a.sackReadyCount > 0) {
        btnHtml = `<button class="card-btn orange" data-feed="${a.id}">🎒 Give Sack To ${a.name}!</button>`;
      } else if (isMaking) {
        btnHtml = `<button class="card-btn red" disabled>⏳ Making Sack... ${formatTime(a.makingSackUntil - now)}</button>`;
      } else {
        btnHtml = `<button class="card-btn" data-make="${a.id}" ${canAfford ? "" : "disabled"}>🏭 Make Sack (${a.wheatCost} 🌾 + $${a.buyCost})</button>`;
      }

      const previewImg = ANIMAL_THUMBS[a.id]
        ? `<img class="animal-preview ${a.aquatic ? "aquatic" : ""}" src="${ANIMAL_THUMBS[a.id]}" alt="${a.name}" />`
        : `<div class="card-emoji">${a.emoji}</div>`;

      card.innerHTML = `
        ${previewImg}
        <div class="card-title">${a.name} (${a.count}/${MAX_PER_ANIMAL})</div>
        <div class="card-question">Do you have ${a.wheatCost} Wheat to get this ${a.name}?</div>
        <div class="card-meta">⏱️ Sack time: ${a.sackMins} min • 💰 Price: $${a.buyCost}</div>
        ${btnHtml}
      `;
      list.appendChild(card);
    });

    list.querySelectorAll("[data-make]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = ANIMALS.find((x) => x.id === btn.dataset.make);
        if (!a || !a.unlocked || a.count >= MAX_PER_ANIMAL) return;
        if (state.wheat >= a.wheatCost && state.money >= a.buyCost) {
          state.wheat -= a.wheatCost;
          state.money -= a.buyCost;
          a.makingSackUntil = Date.now() + a.sackMins * 60 * 1000;
          playPop();
          showToast(`🏭 Making ${a.name} Sack! Ready in ${a.sackMins} min!`);
          saveGame();
          renderUI();
        }
      });
    });

    list.querySelectorAll("[data-feed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cage = animalCages.find((c) => c.animal.id === btn.dataset.feed);
        if (cage) {
          startAnimalEating(cage);
          closeModals();
        }
      });
    });
  }

  // ---- SELL STAND MODAL ----
  if (!document.getElementById("sell-modal").classList.contains("hidden")) {
    const summary = document.getElementById("sell-summary");
    const list = document.getElementById("sell-list");
    list.innerHTML = "";

    let totalValue = state.wheat * 2;
    ANIMALS.forEach((a) => (totalValue += a.goodieCount * a.goodiePrice));

    summary.innerHTML = `
      <span>💵 Everything you can sell is worth: <b>$${totalValue}</b></span>
      <button id="sell-all-btn" class="card-btn" style="width:auto;padding:8px 18px;" ${totalValue > 0 ? "" : "disabled"}>💰 Sell All!</button>
    `;
    const sellAllBtn = document.getElementById("sell-all-btn");
    if (sellAllBtn) {
      sellAllBtn.addEventListener("click", () => {
        if (totalValue <= 0) return;
        state.money += totalValue;
        state.wheat = 0;
        ANIMALS.forEach((a) => (a.goodieCount = 0));
        playCoin();
        showToast(`💰 Sold everything for $${totalValue}!`);
        saveGame();
        renderUI();
      });
    }

    const wCard = document.createElement("div");
    wCard.className = "item-card unlocked";
    wCard.innerHTML = `
      <div class="card-emoji">🌾</div>
      <div class="card-title">Wheat (Have ${state.wheat})</div>
      <div class="card-meta">Sells for $2 each</div>
      <button class="card-btn" id="sell-wheat-1" ${state.wheat > 0 ? "" : "disabled"}>Sell 1 Wheat (+$2)</button>
      <button class="card-btn orange" id="sell-wheat-all" ${state.wheat > 0 ? "" : "disabled"}>Sell All Wheat (+$${state.wheat * 2})</button>
    `;
    list.appendChild(wCard);
    document.getElementById("sell-wheat-1").addEventListener("click", () => {
      if (state.wheat > 0) { state.wheat -= 1; state.money += 2; playCoin(); saveGame(); renderUI(); }
    });
    document.getElementById("sell-wheat-all").addEventListener("click", () => {
      if (state.wheat > 0) { const earned = state.wheat * 2; state.wheat = 0; state.money += earned; playCoin(); showToast(`💰 +$${earned}!`); saveGame(); renderUI(); }
    });

    ANIMALS.filter((a) => a.count > 0 || a.goodieCount > 0).forEach((a) => {
      const card = document.createElement("div");
      card.className = "item-card unlocked";
      card.innerHTML = `
        <div class="card-emoji">${a.goodieEmoji}</div>
        <div class="card-title">${a.goodie} (Have ${a.goodieCount})</div>
        <div class="card-meta">From ${a.emoji} ${a.name} • $${a.goodiePrice} each</div>
        <button class="card-btn" data-sell-goodie="${a.id}" ${a.goodieCount > 0 ? "" : "disabled"}>Sell All (+$${a.goodieCount * a.goodiePrice})</button>
      `;
      list.appendChild(card);
    });

    list.querySelectorAll("[data-sell-goodie]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = ANIMALS.find((x) => x.id === btn.dataset.sellGoodie);
        if (a && a.goodieCount > 0) {
          const earned = a.goodieCount * a.goodiePrice;
          a.goodieCount = 0;
          state.money += earned;
          playCoin();
          showToast(`💰 Sold ${a.goodie} for $${earned}!`);
          saveGame();
          renderUI();
        }
      });
    });
  }

  // ---- WORLD ANIMALS MODAL ----
  if (!document.getElementById("animals-modal").classList.contains("hidden")) {
    const list = document.getElementById("animals-list");
    list.innerHTML = "";
    ANIMALS.forEach((a) => {
      const card = document.createElement("div");
      card.className = "item-card " + (a.count >= MAX_PER_ANIMAL ? "full" : a.unlocked ? "unlocked" : "locked");

      let btnHtml = "";
      if (a.unlocked) {
        btnHtml = `<button class="card-btn orange" data-open-machine="1">🏭 Go To Food Machine</button>`;
      } else {
        const canBuy = state.money >= a.unlockCost;
        btnHtml = `<button class="card-btn blue" data-unlock="${a.id}" ${canBuy ? "" : "disabled"}>🔓 Unlock ($${a.unlockCost})</button>`;
      }

      const previewImg = ANIMAL_THUMBS[a.id]
        ? `<img class="animal-preview ${a.aquatic ? "aquatic" : ""}" src="${ANIMAL_THUMBS[a.id]}" alt="${a.name}" />`
        : `<div class="card-emoji">${a.emoji}</div>`;

      card.innerHTML = `
        ${previewImg}
        <div class="card-title">${a.name} (${a.count}/${MAX_PER_ANIMAL})</div>
        <div class="card-region">🌍 ${a.region}</div>
        <div class="card-meta">⏱️ Sack: ${a.sackMins} min • Makes ${a.goodie} ($${a.goodiePrice})</div>
        ${btnHtml}
      `;
      list.appendChild(card);
    });

    list.querySelectorAll("[data-unlock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = ANIMALS.find((x) => x.id === btn.dataset.unlock);
        if (a && !a.unlocked && state.money >= a.unlockCost) {
          state.money -= a.unlockCost;
          a.unlocked = true;
          playAnimalSound(a.id);
          showToast(`🔓 Unlocked ${a.emoji} ${a.name} & its food in the Food Machine!`);
          saveGame();
          renderUI();
        }
      });
    });
    list.querySelectorAll("[data-open-machine]").forEach((btn) => {
      btn.addEventListener("click", () => openModal("machine-modal"));
    });
  }
}

renderUI();

// ==================== GAME LOOP ====================
let lastTime = performance.now();
let lastUiTick = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  // Move Human Farmer
  const speed = 10.0;
  let vx = 0;
  let vz = 0;
  if (keys.up || keys.down || keys.left || keys.right) {
    humanTarget.active = false;
    const forwardX = -Math.sin(camAngle);
    const forwardZ = -Math.cos(camAngle);
    const rightX = Math.cos(camAngle);
    const rightZ = -Math.sin(camAngle);
    if (keys.up) { vx += forwardX; vz += forwardZ; }
    if (keys.down) { vx -= forwardX; vz -= forwardZ; }
    if (keys.right) { vx += rightX; vz += rightZ; }
    if (keys.left) { vx -= rightX; vz -= rightZ; }
  } else if (humanTarget.active) {
    const dx = humanTarget.x - human.position.x;
    const dz = humanTarget.z - human.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.35) {
      vx = dx / dist;
      vz = dz / dist;
    } else {
      humanTarget.active = false;
    }
  }

  if (Math.hypot(vx, vz) > 0.01) {
    const len = Math.hypot(vx, vz);
    human.position.x += (vx / len) * speed * dt;
    human.position.z += (vz / len) * speed * dt;
    const r = Math.hypot(human.position.x, human.position.z);
    if (r > 67) {
      human.position.x *= 67 / r;
      human.position.z *= 67 / r;
    }
    human.rotation.y = Math.atan2(vx, vz);
    const swing = Math.sin(now * 0.015) * 0.65;
    human.userData.leftLeg.rotation.x = swing;
    human.userData.rightLeg.rotation.x = -swing;
    human.userData.leftArm.rotation.x = -swing;
    human.userData.rightArm.rotation.x = swing;
    updateCamera();
  } else {
    human.userData.leftLeg.rotation.x = 0;
    human.userData.rightLeg.rotation.x = 0;
    human.userData.leftArm.rotation.x = 0;
    human.userData.rightArm.rotation.x = 0;
  }

  // Clouds & coin
  clouds.forEach((c, i) => {
    c.position.x += dt * (0.35 + i * 0.07);
    if (c.position.x > 55) c.position.x = -55;
  });
  sCoin.rotation.z += dt * 1.8;
  mTopLight.scale.setScalar(1 + Math.sin(now * 0.006) * 0.12);

  // Grow & sway Wheat
  farmPlots.forEach((plot) => {
    if (!plot.planted || !plot.mesh) return;
    const elapsed = (now - plot.plantedAt) / 1000;
    const p = Math.min(1, elapsed / plot.growSec);
    if (p < 1) {
      const s = 0.2 + p * 0.8;
      plot.mesh.scale.set(s, s, s);
    } else {
      if (!plot.ready) {
        plot.ready = true;
        playTone(620, 0.07, "sine", 0.07);
      }
      plot.mesh.rotation.z = Math.sin(now * 0.004 + plot.idx) * 0.08;
      plot.mesh.scale.setScalar(1 + Math.sin(now * 0.007 + plot.idx) * 0.05);
    }
  });

  // Update Cages, Timers, & Realistic Animations
  const wallNow = Date.now();
  animalCages.forEach((cage, idx) => {
    const a = cage.animal;

    if (a.makingSackUntil > 0 && wallNow >= a.makingSackUntil) {
      a.makingSackUntil = 0;
      a.sackReadyCount += 1;
      playSuccess();
      showToast(`🎒 ${a.emoji} ${a.name} Food Sack is READY!`);
      saveGame();
      renderUI();
    }

    if (a.eatingUntil > 0) {
      const remaining = (a.eatingUntil - wallNow) / (a.eatSecs * 1000);
      if (remaining <= 0) {
        finishAnimalEating(cage);
      } else {
        const s = Math.max(0.25, remaining);
        cage.sack.scale.set(s, s * 1.18, s * 0.9);
        if (cage.eatingMesh) {
          cage.eatingMesh.position.y = (a.aquatic ? 0.55 : 0.24) + Math.abs(Math.sin(now * 0.01)) * 0.08;
          if (!a.aquatic && cage.eatingMesh.userData.legs) {
            cage.eatingMesh.userData.legs.forEach((leg) => {
              leg.pivot.rotation.x = Math.sin(now * 0.011 + leg.phase) * 0.6;
            });
          }
        }
      }
    }

    cage.animalMeshes.forEach((m, mi) => {
      if (a.aquatic) {
        // Swim smoothly in tank!
        m.position.y = 0.68 + Math.sin(now * 0.003 + idx + mi) * 0.16;
        m.rotation.y = Math.sin(now * 0.0014 + idx + mi) * 0.7;
        if (m.userData.swimTail) {
          m.userData.swimTail.rotation.y = Math.sin(now * 0.012 + mi) * 0.45;
        }
        if (m.userData.tentacles) {
          m.userData.tentacles.forEach((t, ti) => {
            t.rotation.x = Math.sin(now * 0.006 + ti) * 0.22;
          });
        }
        if (m.userData.flippers) {
          const flap = Math.sin(now * 0.006 + mi) * 0.32;
          m.userData.flippers[0].rotation.z = -0.18 + flap;
          m.userData.flippers[1].rotation.z = 0.18 - flap;
        }
      } else {
        // Walk around smoothly inside the enclosure & swing every leg!
        const walkT = now * 0.0014 + idx * 1.1 + mi * 2.1;
        const bx = m.userData.baseX ?? m.position.x;
        const bz = m.userData.baseZ ?? m.position.z;
        const walkR = 0.42;
        const nx = bx + Math.cos(walkT) * walkR;
        const nz = bz + Math.sin(walkT) * walkR;
        m.rotation.y = Math.atan2(nx - m.position.x, nz - m.position.z);
        m.position.x = nx;
        m.position.z = nz;
        m.position.y = 0.24 + Math.abs(Math.sin(now * 0.009 + idx + mi)) * 0.08;
        if (m.userData.legs && m.userData.legs.length) {
          m.userData.legs.forEach((leg) => {
            leg.pivot.rotation.x = Math.sin(now * 0.01 + idx + mi + leg.phase) * 0.68;
          });
        }
        if (m.userData.flippers) {
          const flap = Math.sin(now * 0.025 + mi) * 0.45;
          m.userData.flippers[0].rotation.z = 0.2 + flap;
          m.userData.flippers[1].rotation.z = -0.2 - flap;
        }
      }
    });

    if (a.count > 0) {
      cage.goodieTimer += dt * a.count;
      if (cage.goodieTimer >= 12) {
        cage.goodieTimer = 0;
        a.goodieCount += 1;
      }
    }
  });

  if (now - lastUiTick > 500) {
    lastUiTick = now;
    renderTimersBar();
    if (!document.getElementById("machine-modal").classList.contains("hidden")) {
      renderUI();
    }
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
