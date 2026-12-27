(() => {
  const container = document.getElementById('game-container');
  const statusMsg = document.getElementById('status-msg');
  const hornBtn = document.getElementById('btn-horn');
  const spinBtn = document.getElementById('btn-spin');

  if (!container || typeof THREE === 'undefined') {
    if (statusMsg) statusMsg.textContent = '⚓ Pirate ship is loading...';
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x5ec8f2);
  scene.fog = new THREE.Fog(0x5ec8f2, 35, 110);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.set(0, 7.5, 18);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x0c4a6e, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff3c4, 1.15);
  sunLight.position.set(18, 28, 14);
  sunLight.castShadow = true;
  scene.add(sunLight);

  // Ocean
  const oceanGeo = new THREE.PlaneGeometry(200, 200, 32, 32);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.25,
    metalness: 0.1,
    flatShading: true,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.receiveShadow = true;
  scene.add(ocean);

  // Pirate Ship Group
  const ship = new THREE.Group();
  scene.add(ship);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.5 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, side: THREE.DoubleSide });
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 6.8), woodMat);
  hull.position.y = 0.7;
  hull.castShadow = true;
  ship.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.4, 4), woodMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.8, 4.4);
  ship.add(bow);

  const stern = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.1, 1.8), woodMat);
  stern.position.set(0, 1.7, -2.5);
  ship.add(stern);

  const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.2, 6.9), trimMat);
  goldStripe.position.y = 1.15;
  ship.add(goldStripe);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 7.2, 10), mastMat);
  mast.position.set(0, 4.4, 0.2);
  ship.add(mast);

  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 8), mastMat);
  yard.rotation.z = Math.PI / 2;
  yard.position.set(0, 5.7, 0.3);
  ship.add(yard);

  const sail = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), sailMat);
  sail.position.set(0, 4.2, 0.45);
  ship.add(sail);

  // Golden emblem on the sail
  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), trimMat);
  emblem.position.set(0, 4.2, 0.55);
  ship.add(emblem);

  // Pirate flag at top of mast
  const flag = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 0.08), sailMat);
  flag.position.set(0.75, 7.65, 0.2);
  ship.add(flag);

  // Treasure Island
  const island = new THREE.Group();
  island.position.set(11, 0, -9);
  scene.add(island);

  const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.9 });
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 6.5, 1.6, 12), sandMat);
  sand.position.y = 0.5;
  island.add(sand);

  // Palm tree
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 4.5, 8), woodMat);
  trunk.position.set(-1.2, 3.2, -0.5);
  trunk.rotation.z = 0.15;
  island.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.5, 5), leafMat);
    const angle = (i / 5) * Math.PI * 2;
    leaf.position.set(-1.5 + Math.cos(angle) * 1.0, 5.3, -0.5 + Math.sin(angle) * 1.0);
    leaf.rotation.z = Math.cos(angle) * 1.1;
    leaf.rotation.x = Math.sin(angle) * 1.1;
    island.add(leaf);
  }

  // Glowing treasure chest
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.0), woodMat);
  chest.position.set(1.4, 1.75, 1.0);
  island.add(chest);

  const chestGold = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 1.06), trimMat);
  chestGold.position.set(1.4, 1.9, 1.0);
  island.add(chestGold);

  // Fluffy clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const clouds = [];
  for (let i = 0; i < 5; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1.4 - j * 0.2, 10, 10), cloudMat);
      puff.position.set(j * 1.2 - 1.2, (j % 2) * 0.35, 0);
      cloud.add(puff);
    }
    cloud.position.set(-22 + i * 11, 13 + (i % 2) * 2.5, -18 - (i % 3) * 6);
    scene.add(cloud);
    clouds.push(cloud);
  }

  // Interactive camera orbit + buttons
  let orbitAngle = 0.25;
  let autoSpin = true;
  let flagBoost = 0;
  let dragging = false;
  let lastX = 0;

  const messages = [
    '🏴‍☠️ Ahoy, Captain Blake! Full speed ahead!',
    '🪙 Treasure chest spotted on Palm Island!',
    '⛵ Setting sails for Pirate Cove!',
    '🦜 Squawk! Ready to build Pirate\'s Life 3D!',
  ];
  let msgIdx = 0;

  if (hornBtn) {
    hornBtn.addEventListener('click', () => {
      flagBoost = 1.6;
      msgIdx = (msgIdx + 1) % messages.length;
      if (statusMsg) statusMsg.textContent = messages[msgIdx];
    });
  }

  if (spinBtn) {
    spinBtn.addEventListener('click', () => {
      autoSpin = !autoSpin;
      if (statusMsg) {
        statusMsg.textContent = autoSpin
          ? '🧭 Spyglass spinning around the ship!'
          : '🧭 Spyglass paused — drag to look around!';
      }
    });
  }

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    lastX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    orbitAngle -= (e.clientX - lastX) * 0.008;
    lastX = e.clientX;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (autoSpin && !dragging) {
      orbitAngle += 0.004;
    }

    camera.position.x = Math.sin(orbitAngle) * 18;
    camera.position.z = Math.cos(orbitAngle) * 18;
    camera.position.y = 7.2 + Math.sin(t * 0.8) * 0.4;
    camera.lookAt(1, 2.5, -1);

    // Bobbing ship
    ship.position.y = Math.sin(t * 1.8) * 0.25;
    ship.rotation.z = Math.sin(t * 1.3) * 0.05;
    ship.rotation.x = Math.cos(t * 1.1) * 0.03;

    // Flag wave
    flagBoost = Math.max(0, flagBoost - 0.02);
    flag.rotation.y = Math.sin(t * (5 + flagBoost * 8)) * (0.25 + flagBoost * 0.25);
    emblem.rotation.y = t * 1.2;

    // Clouds drift
    clouds.forEach((c, idx) => {
      c.position.x += 0.015 + idx * 0.003;
      if (c.position.x > 30) c.position.x = -30;
    });

    renderer.render(scene, camera);
  }

  animate();
})();
