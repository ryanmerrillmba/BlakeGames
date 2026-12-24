(() => {
  const glCanvas = document.getElementById("zoo-canvas");
  const overlayCanvas = document.getElementById("overlay-canvas");
  const octx = overlayCanvas.getContext("2d");

  const gl = glCanvas.getContext("webgl", { antialias: true, alpha: false });
  if (!gl) {
    alert("Oops! Your browser needs WebGL to play Hogle Zoo 3D.");
    return;
  }

  // DOM Elements
  const coinEl = document.getElementById("coin-count");
  const animalCountEl = document.getElementById("animal-count");
  const visitorCountEl = document.getElementById("visitor-count");
  const missionEmojiEl = document.getElementById("mission-emoji");
  const missionTextEl = document.getElementById("mission-text");
  const actionDock = document.getElementById("action-dock");
  const dockEmoji = document.getElementById("dock-emoji");
  const dockTitle = document.getElementById("dock-title");
  const dockSub = document.getElementById("dock-sub");
  const feedEmojiEl = document.getElementById("feed-emoji");
  const btnFeed = document.getElementById("btn-feed");
  const btnPet = document.getElementById("btn-pet");
  const btnFunAction = document.getElementById("btn-fun-action");
  const funActionEmoji = document.getElementById("fun-action-emoji");
  const funActionLabel = document.getElementById("fun-action-label");
  const btnFunAction2 = document.getElementById("btn-fun-action-2");
  const funAction2Emoji = document.getElementById("fun-action-2-emoji");
  const funAction2Label = document.getElementById("fun-action-2-label");
  const btnOpenBookFromPen = document.getElementById("btn-open-book-from-pen");
  const btnBook = document.getElementById("btn-book");
  const btnSound = document.getElementById("btn-sound");
  const soundIcon = document.getElementById("sound-icon");
  const welcomeOverlay = document.getElementById("welcome-overlay");
  const btnStartGame = document.getElementById("btn-start-game");
  const bookModal = document.getElementById("book-modal");
  const bookGrid = document.getElementById("book-grid");
  const carouselModal = document.getElementById("carousel-modal");
  const carouselGrid = document.getElementById("carousel-grid");
  const ringtossModal = document.getElementById("ringtoss-modal");
  const ringtossCanvas = document.getElementById("ringtoss-canvas");
  const rtCtx = ringtossCanvas ? ringtossCanvas.getContext("2d") : null;
  const ringtossLeftEl = document.getElementById("ringtoss-left");
  const ringtossScoreEl = document.getElementById("ringtoss-score");
  const ringtossStatusEl = document.getElementById("ringtoss-status");
  const btnRingtossThrow = document.getElementById("btn-ringtoss-throw");
  const btnRingtossAgain = document.getElementById("btn-ringtoss-again");
  const toastEl = document.getElementById("toast");
  const celebrationBanner = document.getElementById("celebration-banner");
  const celebrationEmoji = document.getElementById("celebration-emoji");
  const celebrationText = document.getElementById("celebration-text");

  // ========================
  // Web Audio Sound Effects
  // ========================
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, dur = 0.14, type = "sine", vol = 0.14, delay = 0) {
    if (!soundEnabled || !audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playCoinSound() {
    playTone(880, 0.09, "triangle", 0.12, 0);
    playTone(1320, 0.14, "triangle", 0.12, 0.07);
  }

  function playHappySound() {
    playTone(523, 0.1, "sine", 0.14, 0);
    playTone(659, 0.1, "sine", 0.14, 0.08);
    playTone(784, 0.16, "sine", 0.15, 0.16);
  }

  function playWeddingFanfare() {
    const notes = [523, 698, 698, 698, 523, 784, 659, 698];
    const times = [0, 0.18, 0.36, 0.54, 0.78, 0.96, 1.14, 1.32];
    notes.forEach((n, i) => playTone(n, 0.22, "triangle", 0.16, times[i]));
  }

  function playBabyFanfare() {
    const notes = [659, 784, 987, 1318];
    notes.forEach((n, i) => playTone(n, 0.2, "sine", 0.16, i * 0.1));
  }

  function playGrowSound() {
    playTone(440, 0.1, "triangle", 0.13, 0);
    playTone(587, 0.1, "triangle", 0.13, 0.08);
    playTone(880, 0.18, "triangle", 0.14, 0.16);
  }

  // ========================
  // Minimal 3D Matrix Math
  // ========================
  function mat4Identity() {
    return new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function mat4Translate(m, x, y, z) {
    const t = mat4Identity();
    t[12] = x; t[13] = y; t[14] = z;
    return mat4Mul(m, t);
  }

  function mat4Scale(m, x, y, z) {
    const s = mat4Identity();
    s[0] = x; s[5] = y; s[10] = z;
    return mat4Mul(m, s);
  }

  function mat4RotateY(m, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    const r = new Float32Array([
      c, 0, -s, 0,
      0, 1, 0, 0,
      s, 0, c, 0,
      0, 0, 0, 1
    ]);
    return mat4Mul(m, r);
  }

  function mat4RotateX(m, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    const r = new Float32Array([
      1, 0, 0, 0,
      0, c, s, 0,
      0, -s, c, 0,
      0, 0, 0, 1
    ]);
    return mat4Mul(m, r);
  }

  function mat4RotateZ(m, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    const r = new Float32Array([
      c, s, 0, 0,
      -s, c, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]);
    return mat4Mul(m, r);
  }

  function projectToScreen(vp, wx, wy, wz) {
    const x = vp[0] * wx + vp[4] * wy + vp[8] * wz + vp[12];
    const y = vp[1] * wx + vp[5] * wy + vp[9] * wz + vp[13];
    const z = vp[2] * wx + vp[6] * wy + vp[10] * wz + vp[14];
    const w = vp[3] * wx + vp[7] * wy + vp[11] * wz + vp[15];
    if (w <= 0.1) return null;
    const ndcX = x / w;
    const ndcY = y / w;
    if (ndcX < -1.2 || ndcX > 1.2 || ndcY < -1.2 || ndcY > 1.2) return null;
    return {
      x: (ndcX * 0.5 + 0.5) * overlayCanvas.width,
      y: (-ndcY * 0.5 + 0.5) * overlayCanvas.height,
      depth: z / w
    };
  }

  // ========================
  // WebGL Shaders & Geometry
  // ========================
  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  function createProgram(vsSrc, fsSrc) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    return p;
  }

  const colorProg = createProgram(
    `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    uniform mat4 uVP;
    uniform mat4 uModel;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(uModel) * aNormal);
      gl_Position = uVP * wp;
    }
    `,
    `
    precision mediump float;
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vec3 sunDir = normalize(vec3(0.45, 0.85, 0.35));
      float diff = max(dot(normalize(vNormal), sunDir), 0.0);
      float hemi = 0.5 + 0.5 * normalize(vNormal).y;
      vec3 lit = uColor * (0.58 + 0.24 * hemi + 0.44 * diff);
      float dist = length(vWorldPos.xz) / 210.0;
      float fog = clamp(dist * dist * 0.16, 0.0, 0.22);
      vec3 skyColor = vec3(0.54, 0.84, 0.99);
      gl_FragColor = vec4(mix(lit, skyColor, fog), 1.0);
    }
    `
  );

  const texProg = createProgram(
    `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uVP;
    uniform mat4 uModel;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uVP * uModel * vec4(aPos, 1.0);
    }
    `,
    `
    precision mediump float;
    uniform sampler2D uTex;
    varying vec2 vUv;
    void main() {
      gl_FragColor = texture2D(uTex, vUv);
    }
    `
  );

  const cubeData = new Float32Array([
    // +Z front
    -0.5,-0.5, 0.5,  0, 0, 1,   0.5,-0.5, 0.5,  0, 0, 1,   0.5, 0.5, 0.5,  0, 0, 1,
    -0.5,-0.5, 0.5,  0, 0, 1,   0.5, 0.5, 0.5,  0, 0, 1,  -0.5, 0.5, 0.5,  0, 0, 1,
    // -Z back
     0.5,-0.5,-0.5,  0, 0,-1,  -0.5,-0.5,-0.5,  0, 0,-1,  -0.5, 0.5,-0.5,  0, 0,-1,
     0.5,-0.5,-0.5,  0, 0,-1,  -0.5, 0.5,-0.5,  0, 0,-1,   0.5, 0.5,-0.5,  0, 0,-1,
    // +X right
     0.5,-0.5, 0.5,  1, 0, 0,   0.5,-0.5,-0.5,  1, 0, 0,   0.5, 0.5,-0.5,  1, 0, 0,
     0.5,-0.5, 0.5,  1, 0, 0,   0.5, 0.5,-0.5,  1, 0, 0,   0.5, 0.5, 0.5,  1, 0, 0,
    // -X left
    -0.5,-0.5,-0.5, -1, 0, 0,  -0.5,-0.5, 0.5, -1, 0, 0,  -0.5, 0.5, 0.5, -1, 0, 0,
    -0.5,-0.5,-0.5, -1, 0, 0,  -0.5, 0.5, 0.5, -1, 0, 0,  -0.5, 0.5,-0.5, -1, 0, 0,
    // +Y top
    -0.5, 0.5, 0.5,  0, 1, 0,   0.5, 0.5, 0.5,  0, 1, 0,   0.5, 0.5,-0.5,  0, 1, 0,
    -0.5, 0.5, 0.5,  0, 1, 0,   0.5, 0.5,-0.5,  0, 1, 0,  -0.5, 0.5,-0.5,  0, 1, 0,
    // -Y bottom
    -0.5,-0.5,-0.5,  0,-1, 0,   0.5,-0.5,-0.5,  0,-1, 0,   0.5,-0.5, 0.5,  0,-1, 0,
    -0.5,-0.5,-0.5,  0,-1, 0,   0.5,-0.5, 0.5,  0,-1, 0,  -0.5,-0.5, 0.5,  0,-1, 0
  ]);

  const cubeBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
  gl.bufferData(gl.ARRAY_BUFFER, cubeData, gl.STATIC_DRAW);

  const quadData = new Float32Array([
    -0.5,-0.5, 0.01,  0, 1,   0.5,-0.5, 0.01,  1, 1,   0.5, 0.5, 0.01,  1, 0,
    -0.5,-0.5, 0.01,  0, 1,   0.5, 0.5, 0.01,  1, 0,  -0.5, 0.5, 0.01,  0, 0,
     0.5,-0.5,-0.01,  0, 1,  -0.5,-0.5,-0.01,  1, 1,  -0.5, 0.5,-0.01,  1, 0,
     0.5,-0.5,-0.01,  0, 1,  -0.5, 0.5,-0.01,  1, 0,   0.5, 0.5,-0.01,  0, 0
  ]);
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, quadData, gl.STATIC_DRAW);

  function createSignTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const g = c.getContext("2d");

    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#ffe066");
    grad.addColorStop(1, "#ffaa00");
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 256);

    g.strokeStyle = "#6b3e1b";
    g.lineWidth = 24;
    g.strokeRect(12, 12, 1000, 232);

    g.strokeStyle = "#ffffff";
    g.lineWidth = 8;
    g.strokeRect(28, 28, 968, 200);

    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "900 120px 'Comic Sans MS', 'Arial Rounded MT Bold', sans-serif";
    g.lineWidth = 16;
    g.strokeStyle = "#5b2c00";
    g.strokeText("HOGLE ZOO", 512, 134);
    g.fillStyle = "#16a34a";
    g.fillText("HOGLE ZOO", 512, 134);

    g.font = "84px sans-serif";
    g.fillText("🦒", 105, 132);
    g.fillText("🦍", 919, 132);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  const signTexture = createSignTexture();

  const cLoc = {
    aPos: gl.getAttribLocation(colorProg, "aPos"),
    aNormal: gl.getAttribLocation(colorProg, "aNormal"),
    uVP: gl.getUniformLocation(colorProg, "uVP"),
    uModel: gl.getUniformLocation(colorProg, "uModel"),
    uColor: gl.getUniformLocation(colorProg, "uColor")
  };

  const tLoc = {
    aPos: gl.getAttribLocation(texProg, "aPos"),
    aUv: gl.getAttribLocation(texProg, "aUv"),
    uVP: gl.getUniformLocation(texProg, "uVP"),
    uModel: gl.getUniformLocation(texProg, "uModel"),
    uTex: gl.getUniformLocation(texProg, "uTex")
  };

  // Smooth 3D Sphere & Cylinder Geometry Builders for Realistic Organic Animals!
  function buildSphereData(latSegs = 10, lonSegs = 14) {
    const verts = [];
    const pushV = (x, y, z) => {
      const len = Math.hypot(x, y, z) || 1;
      verts.push(x * 0.5, y * 0.5, z * 0.5, x / len, y / len, z / len);
    };
    for (let i = 0; i < latSegs; i++) {
      const t1 = (i / latSegs) * Math.PI;
      const t2 = ((i + 1) / latSegs) * Math.PI;
      for (let j = 0; j < lonSegs; j++) {
        const p1 = (j / lonSegs) * Math.PI * 2;
        const p2 = ((j + 1) / lonSegs) * Math.PI * 2;
        const a = [Math.sin(t1) * Math.cos(p1), Math.cos(t1), Math.sin(t1) * Math.sin(p1)];
        const b = [Math.sin(t2) * Math.cos(p1), Math.cos(t2), Math.sin(t2) * Math.sin(p1)];
        const c = [Math.sin(t2) * Math.cos(p2), Math.cos(t2), Math.sin(t2) * Math.sin(p2)];
        const d = [Math.sin(t1) * Math.cos(p2), Math.cos(t1), Math.sin(t1) * Math.sin(p2)];
        pushV(...a); pushV(...b); pushV(...c);
        pushV(...a); pushV(...c); pushV(...d);
      }
    }
    return new Float32Array(verts);
  }

  function buildCylData(segs = 12) {
    const verts = [];
    for (let i = 0; i < segs; i++) {
      const a1 = (i / segs) * Math.PI * 2;
      const a2 = ((i + 1) / segs) * Math.PI * 2;
      const x1 = Math.cos(a1) * 0.5, z1 = Math.sin(a1) * 0.5;
      const x2 = Math.cos(a2) * 0.5, z2 = Math.sin(a2) * 0.5;
      const nx1 = Math.cos(a1), nz1 = Math.sin(a1);
      const nx2 = Math.cos(a2), nz2 = Math.sin(a2);
      // Side quad
      verts.push(x1, -0.5, z1, nx1, 0, nz1,  x2, -0.5, z2, nx2, 0, nz2,  x2, 0.5, z2, nx2, 0, nz2);
      verts.push(x1, -0.5, z1, nx1, 0, nz1,  x2, 0.5, z2, nx2, 0, nz2,  x1, 0.5, z1, nx1, 0, nz1);
      // Top cap
      verts.push(0, 0.5, 0, 0, 1, 0,  x2, 0.5, z2, 0, 1, 0,  x1, 0.5, z1, 0, 1, 0);
      // Bottom cap
      verts.push(0, -0.5, 0, 0, -1, 0,  x1, -0.5, z1, 0, -1, 0,  x2, -0.5, z2, 0, -1, 0);
    }
    return new Float32Array(verts);
  }

  const sphereData = buildSphereData(10, 14);
  const sphereCount = sphereData.length / 6;
  const sphereBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, sphereBuf);
  gl.bufferData(gl.ARRAY_BUFFER, sphereData, gl.STATIC_DRAW);

  const cylData = buildCylData(12);
  const cylCount = cylData.length / 6;
  const cylBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cylBuf);
  gl.bufferData(gl.ARRAY_BUFFER, cylData, gl.STATIC_DRAW);

  let activeColorBuf = null;
  function bindColorMesh(buf) {
    if (activeColorBuf === buf) return;
    activeColorBuf = buf;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(cLoc.aPos);
    gl.vertexAttribPointer(cLoc.aPos, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(cLoc.aNormal);
    gl.vertexAttribPointer(cLoc.aNormal, 3, gl.FLOAT, false, 24, 12);
  }

  function beginColorPass(vp) {
    gl.useProgram(colorProg);
    activeColorBuf = null;
    bindColorMesh(cubeBuf);
    gl.uniformMatrix4fv(cLoc.uVP, false, vp);
  }

  function drawBox(model, color) {
    bindColorMesh(cubeBuf);
    gl.uniformMatrix4fv(cLoc.uModel, false, model);
    gl.uniform3fv(cLoc.uColor, color);
    gl.drawArrays(gl.TRIANGLES, 0, 36);
  }

  function drawSphere(model, color) {
    bindColorMesh(sphereBuf);
    gl.uniformMatrix4fv(cLoc.uModel, false, model);
    gl.uniform3fv(cLoc.uColor, color);
    gl.drawArrays(gl.TRIANGLES, 0, sphereCount);
  }

  function drawCyl(model, color) {
    bindColorMesh(cylBuf);
    gl.uniformMatrix4fv(cLoc.uModel, false, model);
    gl.uniform3fv(cLoc.uColor, color);
    gl.drawArrays(gl.TRIANGLES, 0, cylCount);
  }

  function drawWorldBox(x, y, z, sx, sy, sz, color, rotY = 0) {
    let m = mat4Translate(mat4Identity(), x, y, z);
    if (rotY) m = mat4RotateY(m, rotY);
    m = mat4Scale(m, sx, sy, sz);
    drawBox(m, color);
  }

  function drawEntranceSign(vp) {
    gl.useProgram(texProg);
    activeColorBuf = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(tLoc.aPos);
    gl.vertexAttribPointer(tLoc.aPos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(tLoc.aUv);
    gl.vertexAttribPointer(tLoc.aUv, 2, gl.FLOAT, false, 20, 12);
    gl.uniformMatrix4fv(tLoc.uVP, false, vp);

    let m = mat4Translate(mat4Identity(), 0, 6.2, 6.0);
    m = mat4Scale(m, 10.6, 2.7, 1);
    gl.uniformMatrix4fv(tLoc.uModel, false, m);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, signTexture);
    gl.uniform1i(tLoc.uTex, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 12);
  }

  // Smooth rounded front-facing 3D eyes on the +Z face of EVERY animal & person!
  function drawEyes(headMat, xOff, yOff, zOff, eyeSize = 0.14) {
    const white = [0.99, 0.99, 1.0];
    const black = [0.06, 0.06, 0.08];
    [-xOff, xOff].forEach((ex) => {
      drawSphere(mat4Scale(mat4Translate(headMat, ex, yOff, zOff), eyeSize, eyeSize, eyeSize * 0.65), white);
      drawSphere(mat4Scale(mat4Translate(headMat, ex, yOff, zOff + eyeSize * 0.25), eyeSize * 0.56, eyeSize * 0.56, eyeSize * 0.5), black);
    });
  }

  // Cute bow tie on EVERY animal's body/chest (blue for Boy, pink for Girl, sunny yellow for Baby!)
  function drawBowTie(mat, role, x, y, z, size = 1.0) {
    const col =
      role === "boy" ? [0.14, 0.5, 0.95] :
      role === "girl" ? [0.95, 0.32, 0.65] :
      [0.98, 0.78, 0.15];
    const knotCol =
      role === "boy" ? [0.08, 0.34, 0.74] :
      role === "girl" ? [0.76, 0.18, 0.48] :
      [0.82, 0.58, 0.08];
    drawBox(mat4Scale(mat4Translate(mat, x - 0.16 * size, y, z), 0.22 * size, 0.2 * size, 0.1 * size), col);
    drawBox(mat4Scale(mat4Translate(mat, x + 0.16 * size, y, z), 0.22 * size, 0.2 * size, 0.1 * size), col);
    drawBox(mat4Scale(mat4Translate(mat, x, y, z + 0.02 * size), 0.12 * size, 0.12 * size, 0.12 * size), knotCol);
  }

  // ========================
  // 20 HUGE 3D Zoo Enclosures (including Gorilla, Highland Cow, Kangaroo, Rhino, & 4 Barred Bird Cages!)
  // ========================
  const SPECIES = [
    // Row 1 (right inside the BIG entrance!)
    {
      id: "giraffe", name: "Giraffe", plural: "Giraffes", emoji: "🦒", food: "🌿",
      maxAdults: 2, boyCost: 40, girlCost: 60, realScale: 1.25, isBird: false,
      pen: { x: -10, z: -8, w: 12, d: 12, ground: [0.84, 0.77, 0.44], hasWater: false, tree: "acacia", isCage: false }
    },
    {
      id: "highlandcow", name: "Highland Cow", plural: "Highland Cows", emoji: "🐮", food: "🌾",
      maxAdults: 2, boyCost: 50, girlCost: 70, realScale: 0.95, isBird: false,
      pen: { x: 10, z: -8, w: 12, d: 12, ground: [0.46, 0.74, 0.34], hasWater: false, tree: "meadow", isCage: false }
    },
    {
      id: "gorilla", name: "Gorilla", plural: "Gorillas", emoji: "🦍", food: "🍎",
      maxAdults: 2, boyCost: 75, girlCost: 95, realScale: 1.26, isBird: false,
      pen: { x: -27, z: -8, w: 12, d: 12, ground: [0.36, 0.7, 0.34], hasWater: false, tree: "jungle", isCage: false }
    },
    {
      id: "lion", name: "Lion", plural: "Lions", emoji: "🦁", food: "🥩",
      maxAdults: 2, boyCost: 70, girlCost: 90, realScale: 0.95, isBird: false,
      pen: { x: 27, z: -8, w: 12, d: 12, ground: [0.87, 0.75, 0.41], hasWater: false, tree: "acacia", isCage: false }
    },

    // Row 2
    {
      id: "elephant", name: "Elephant", plural: "Elephants", emoji: "🐘", food: "🍉",
      maxAdults: 2, boyCost: 90, girlCost: 110, realScale: 1.32, isBird: false,
      pen: { x: -10, z: -25, w: 12, d: 12, ground: [0.76, 0.73, 0.52], hasWater: true, tree: null, isCage: false }
    },
    {
      id: "penguin", name: "Penguin", plural: "Penguins", emoji: "🐧", food: "🐟",
      maxAdults: 2, boyCost: 60, girlCost: 80, realScale: 0.68, isBird: false,
      pen: { x: 10, z: -25, w: 12, d: 12, ground: [0.92, 0.97, 1.0], hasWater: true, tree: null, isCage: false }
    },
    {
      id: "monkey", name: "Monkey", plural: "Monkeys", emoji: "🐒", food: "🍌",
      maxAdults: 2, boyCost: 50, girlCost: 70, realScale: 0.68, isBird: false,
      pen: { x: -27, z: -25, w: 12, d: 12, ground: [0.38, 0.76, 0.34], hasWater: false, tree: "jungle", isCage: false }
    },
    {
      id: "tiger", name: "Tiger", plural: "Tigers", emoji: "🐯", food: "🍗",
      maxAdults: 2, boyCost: 75, girlCost: 95, realScale: 0.96, isBird: false,
      pen: { x: 27, z: -25, w: 12, d: 12, ground: [0.42, 0.74, 0.36], hasWater: true, tree: "jungle", isCage: false }
    },

    // Row 3
    {
      id: "panda", name: "Panda", plural: "Pandas", emoji: "🐼", food: "🎋",
      maxAdults: 2, boyCost: 80, girlCost: 100, realScale: 0.92, isBird: false,
      pen: { x: -10, z: -42, w: 12, d: 12, ground: [0.46, 0.79, 0.42], hasWater: false, tree: "bamboo", isCage: false }
    },
    {
      id: "flamingo", name: "Flamingo", plural: "Flamingos", emoji: "🦩", food: "🦐",
      maxAdults: 2, boyCost: 55, girlCost: 75, realScale: 0.82, isBird: false,
      pen: { x: 10, z: -42, w: 12, d: 12, ground: [0.68, 0.86, 0.68], hasWater: true, tree: null, isCage: false }
    },
    {
      id: "crocodile", name: "Crocodile", plural: "Crocodiles", emoji: "🐊", food: "🐟",
      maxAdults: 2, boyCost: 70, girlCost: 90, realScale: 0.98, isBird: false,
      pen: { x: -27, z: -42, w: 12, d: 12, ground: [0.54, 0.68, 0.42], hasWater: true, tree: "jungle", isCage: false }
    },
    {
      id: "polarbear", name: "Polar Bear", plural: "Polar Bears", emoji: "🐻‍❄️", food: "🐟",
      maxAdults: 2, boyCost: 85, girlCost: 105, realScale: 1.12, isBird: false,
      pen: { x: 27, z: -42, w: 12, d: 12, ground: [0.94, 0.98, 1.0], hasWater: true, tree: null, isCage: false }
    },

    // Row 4 — Bird Aviaries (Full Barred Cages) + Hippo
    {
      id: "parrot", name: "Parrot", plural: "Parrots", emoji: "🦜", food: "🍓",
      maxAdults: 2, boyCost: 45, girlCost: 65, realScale: 0.62, isBird: true,
      pen: { x: -10, z: -59, w: 12, d: 12, ground: [0.42, 0.74, 0.38], hasWater: false, tree: "perch", isCage: true }
    },
    {
      id: "owl", name: "Owl", plural: "Owls", emoji: "🦉", food: "🫐",
      maxAdults: 2, boyCost: 45, girlCost: 65, realScale: 0.64, isBird: true,
      pen: { x: 10, z: -59, w: 12, d: 12, ground: [0.48, 0.66, 0.4], hasWater: false, tree: "perch", isCage: true }
    },
    {
      id: "toucan", name: "Toucan", plural: "Toucans", emoji: "🐦", food: "🥭",
      maxAdults: 2, boyCost: 50, girlCost: 70, realScale: 0.62, isBird: true,
      pen: { x: -27, z: -59, w: 12, d: 12, ground: [0.4, 0.76, 0.36], hasWater: false, tree: "perch", isCage: true }
    },
    {
      id: "hippo", name: "Hippo", plural: "Hippos", emoji: "🦛", food: "🍉",
      maxAdults: 2, boyCost: 85, girlCost: 105, realScale: 1.15, isBird: false,
      pen: { x: 27, z: -59, w: 12, d: 12, ground: [0.7, 0.68, 0.54], hasWater: true, tree: null, isCage: false }
    },

    // Row 5 — Expanded Zoo! Zebra, Kangaroo, Rhino, & Bald Eagle Cage!
    {
      id: "zebra", name: "Zebra", plural: "Zebras", emoji: "🦓", food: "🥕",
      maxAdults: 2, boyCost: 55, girlCost: 75, realScale: 0.92, isBird: false,
      pen: { x: -10, z: -76, w: 12, d: 12, ground: [0.82, 0.77, 0.46], hasWater: false, tree: "acacia", isCage: false }
    },
    {
      id: "kangaroo", name: "Kangaroo", plural: "Kangaroos", emoji: "🦘", food: "🥕",
      maxAdults: 2, boyCost: 60, girlCost: 80, realScale: 0.9, isBird: false,
      pen: { x: 10, z: -76, w: 12, d: 12, ground: [0.85, 0.7, 0.42], hasWater: false, tree: "acacia", isCage: false }
    },
    {
      id: "rhino", name: "Rhino", plural: "Rhinos", emoji: "🦏", food: "🍉",
      maxAdults: 2, boyCost: 95, girlCost: 115, realScale: 1.2, isBird: false,
      pen: { x: -27, z: -76, w: 12, d: 12, ground: [0.76, 0.72, 0.52], hasWater: true, tree: null, isCage: false }
    },
    {
      id: "eagle", name: "Bald Eagle", plural: "Bald Eagles", emoji: "🦅", food: "🐟",
      maxAdults: 2, boyCost: 65, girlCost: 85, realScale: 0.72, isBird: true,
      pen: { x: 27, z: -76, w: 12, d: 12, ground: [0.5, 0.72, 0.42], hasWater: false, tree: "perch", isCage: true }
    }
  ].map((s) => ({
    ...s,
    boyOwned: false,
    girlOwned: false,
    married: false,
    babyCount: 0,
    weddingTimer: 0,
    babyTimer: 0
  }));

  // MASSIVE Realistic 🎪 MEGA FUN ZONE (52x80 Boardwalk Theme Park on the East Side!)
  const FUN_ZONE = { x: 74, z: -38, w: 78, d: 88 };
  const FUN_ATTRACTIONS = [
    { id: "carousel", name: "Animal Carousel", emoji: "🎠", action: "Ride Carousel!", x: 41, z: -9, r: 5.5 },
    { id: "trampoline", name: "Bouncy Trampoline", emoji: "🤸", action: "Bounce!", x: 50, z: -9, r: 4.5 },
    { id: "waterslide", name: "Giant Water Slides", emoji: "🌊", action: "Ride Water Slide!", x: 62, z: -12, r: 6.5 },
    { id: "pirate", name: "Swinging Pirate Ship", emoji: "🏴‍☠️", action: "Ride Pirate Ship!", x: 77, z: -16, r: 6.5 },
    { id: "rockets", name: "Space Rocket Spinner", emoji: "🛸", action: "Fly Space Rockets!", x: 95, z: -18, r: 6.2 },
    { id: "balloons", name: "Balloon Stand", emoji: "🎈", action: "Get a Balloon!", x: 39, z: -16, r: 4.0 },
    { id: "icecream", name: "Ice Cream Stand", emoji: "🍦", action: "Get Ice Cream!", x: 49, z: -16, r: 4.0 },
    { id: "popcorn", name: "Popcorn Stand", emoji: "🍿", action: "Get Popcorn!", x: 49, z: -21.5, r: 4.0 },
    { id: "slide", name: "Playground Slide", emoji: "🛝", action: "Go Down Slide!", x: 41, z: -22, r: 4.8 },
    { id: "stuffies", name: "Stuffy Gift Shop", emoji: "🧸", action: "Get a Stuffy!", x: 39, z: -27.5, r: 4.2 },
    { id: "ferris", name: "Giant Ferris Wheel", emoji: "🎡", action: "Ride Ferris Wheel!", x: 50, z: -30, r: 6.5 },
    { id: "coaster", name: "Mega Roller Coaster", emoji: "🎢", action: "Board Roller Coaster!", x: 69.2, z: -42, r: 6.5 },
    { id: "droptower", name: "Mega Drop Tower", emoji: "🗼", action: "Ride Drop Tower!", x: 80, z: -38, r: 5.5 },
    { id: "splashpark", name: "Rainbow Splash Park", emoji: "🌈", action: "Play in Splash Park!", x: 95, z: -38, r: 6.2 },
    { id: "fountain", name: "Splash Fountain", emoji: "⛲", action: "Splash!", x: 41, z: -35, r: 4.8 },
    { id: "swings", name: "Flying Swings", emoji: "🚀", action: "Ride Swings!", x: 50, z: -43, r: 5.2 },
    { id: "castle", name: "Giant Bouncy Castle", emoji: "🏰", action: "Jump in Castle!", x: 42, z: -50, r: 5.5 },
    { id: "bumper", name: "Bumper Cars Arena", emoji: "🚗", action: "Drive Bumper Car!", x: 57, z: -60, r: 6.2 },
    { id: "teacups", name: "Spinning Teacups", emoji: "☕", action: "Ride Teacups!", x: 77, z: -56, r: 5.8 },
    { id: "carnival", name: "Ring Toss Carnival", emoji: "🎯", action: "Play Ring Toss!", x: 95, z: -56, r: 5.0 },
    { id: "cottoncandy", name: "Cotton Candy & Games", emoji: "🍭", action: "Get Cotton Candy!", x: 74, z: -68, r: 4.5 },
    { id: "pretzels", name: "Pretzel & Shake Stand", emoji: "🥨", action: "Get Pretzel & Shake!", x: 95, z: -70, r: 4.5 },
    { id: "train", name: "Zoo Train Station", emoji: "🚂", action: "Ride Zoo Train!", x: 44, z: 1.8, r: 5.5 }
  ];

  // Dedicated 3D Spectator Benches around the Fun Zone where Moms sit and watch their Kids!
  const MOM_BENCHES = {
    carousel: { x: 36.8, z: -9.0, yaw: Math.PI / 2 },
    trampoline: { x: 50.0, z: -4.2, yaw: Math.PI },
    waterslide: { x: 62.0, z: -5.5, yaw: Math.PI },
    pirate: { x: 71.8, z: -16.0, yaw: Math.PI / 2 },
    rockets: { x: 88.2, z: -18.0, yaw: Math.PI / 2 },
    ferris: { x: 44.5, z: -30.0, yaw: Math.PI / 2 },
    coaster: { x: 64.0, z: -42.0, yaw: Math.PI / 2 },
    droptower: { x: 74.8, z: -38.0, yaw: Math.PI / 2 },
    splashpark: { x: 88.2, z: -38.0, yaw: Math.PI / 2 },
    swings: { x: 44.8, z: -43.0, yaw: Math.PI / 2 },
    castle: { x: 36.8, z: -50.0, yaw: Math.PI / 2 },
    bumper: { x: 57.0, z: -53.2, yaw: Math.PI },
    teacups: { x: 71.2, z: -56.0, yaw: Math.PI / 2 },
    slide: { x: 36.8, z: -22.0, yaw: Math.PI / 2 }
  };

  // Game State
  const state = {
    started: false,
    coins: 50,
    enteredZoo: false,
    animals: [],
    visitors: [],
    floatingPopups: [],
    trees: [],
    clouds: [],
    player: {
      x: 0,
      y: 0,
      z: 14.5,
      yaw: 0,
      pitch: 0,
      walkPhase: 0,
      moving: false,
      activity: null,
      slideProgress: 0,
      waterSlideChoice: 0, // 0 = Turquoise Slide, 1 = Yellow-Orange Slide
      carouselAnimal: "giraffe",
      balloonColor: null,
      hasIceCream: false,
      hasPopcorn: false,
      hasCottonCandy: false,
      hasPretzel: false,
      hasShake: false,
      stuffySpecies: null
    },
    camYaw: 0,
    camPitch: 0.36,
    camDist: 11.5,
    keys: {},
    dpad: { up: false, down: false, left: false, right: false },
    nearestSpecies: null,
    insideSpecies: null,
    nearestFun: null,
    visitorSpawnTimer: 1.8,
    trainProgress: 0,
    trainStopTimer: 0,
    trainAtStation: false,
    trainCooldown: 0,
    carouselAngle: 0,
    carouselCycle: 0,
    carouselStopped: true,
    ferrisAngle: 0,
    ferrisStopTimer: 2.5,
    ferrisAtBottom: true,
    ferrisCooldown: 0,
    coasterProgress: 0,
    coasterStopTimer: 4.5,
    coasterAtStation: true,
    coasterCooldown: 0,
    swingsAngle: 0,
    swingsCycle: 0,
    swingsStopped: true,
    piratePhase: 0,
    pirateStopped: true,
    dropCycle: 0,
    dropHeight: 1.0,
    dropAtBottom: true,
    teacupAngle: 0,
    rocketsAngle: 0,
    rocketsCycle: 0,
    rocketsStopped: true,
    time: 0
  };

  // Perimeter trees around the HUGE 20-enclosure zoo
  const treePositions = [
    [-37, 12], [37, 12], [-38, -2], [38, -2], [-38, -18], [38, -18],
    [-38, -34], [38, -34], [-38, -50], [38, -50], [-38, -68], [38, -68],
    [-38, -84], [38, -84], [-18, -87], [18, -87], [0, -88], [-14, 15], [14, 15], [-26, 14], [26, 14]
  ];
  treePositions.forEach(([x, z], i) => {
    state.trees.push({ x, z, scale: 0.95 + (i % 3) * 0.25 });
  });

  for (let i = 0; i < 18; i++) {
    state.clouds.push({
      x: -65 + i * 8,
      y: 19 + (i % 3) * 2.5,
      z: -84 + (i % 7) * 14,
      speed: 0.6 + (i % 3) * 0.28
    });
  }

  // Pre-populate 6 cheerful Mom + Kid pairs already enjoying the HUGE Fun Zone so Moms are sitting on benches watching Kids!
  function spawnFunZoneFamilies() {
    const starterRides = [
      { id: "carousel", shirt: [0.95, 0.3, 0.45], kidShirt: [0.22, 0.68, 0.98], hair: "long", hairCol: [0.24, 0.14, 0.08] },
      { id: "pirate", shirt: [0.98, 0.56, 0.18], kidShirt: [0.3, 0.62, 0.96], hair: "long", hairCol: [0.76, 0.28, 0.14] },
      { id: "ferris", shirt: [0.2, 0.78, 0.54], kidShirt: [0.98, 0.42, 0.72], hair: "curly", hairCol: [0.14, 0.14, 0.16] },
      { id: "castle", shirt: [0.68, 0.35, 0.92], kidShirt: [0.98, 0.76, 0.16], hair: "ponytail", hairCol: [0.9, 0.74, 0.28] },
      { id: "rockets", shirt: [0.22, 0.58, 0.94], kidShirt: [0.96, 0.32, 0.38], hair: "bob", hairCol: [0.32, 0.18, 0.08] },
      { id: "coaster", shirt: [0.94, 0.42, 0.68], kidShirt: [0.24, 0.82, 0.48], hair: "ponytail", hairCol: [0.16, 0.14, 0.16] }
    ];
    starterRides.forEach((cfg, idx) => {
      const bench = MOM_BENCHES[cfg.id];
      const mom = {
        x: bench.x, y: 0.08, z: bench.z,
        waypoints: [], targetSp: null, targetFun: null,
        watchingRide: cfg.id, watchingTimer: 12 + idx * 3,
        sitting: true, pitch: 0,
        activity: null, activityTimer: 0,
        horseSlot: (idx % 3) + 1, ferrisSlot: (idx % 7) + 1,
        isKid: false, hasKid: true, isFunZoneResident: true, mom: null,
        balloonColor: null, hasIceCream: false, hasPopcorn: false, hasCottonCandy: false, stuffySpecies: null,
        stopsLeft: 0, funStopsLeft: 99, leaving: false,
        yaw: bench.yaw, walkPhase: 0, moving: false,
        bowRole: "girl", shirt: cfg.shirt, hairStyle: cfg.hair, hairColor: cfg.hairCol,
        skin: [0.98, 0.82, 0.66], viewTimer: 5
      };
      const kid = {
        x: bench.x + 1.4, y: 0, z: bench.z + 0.6,
        waypoints: [], targetSp: null, targetFun: null,
        watchingRide: null, watchingTimer: 0,
        boardedRide: null, waitingForRide: cfg.id, sitting: false, pitch: 0,
        activity: null, activityTimer: 0,
        horseSlot: ((idx + 1) % 3) + 1, ferrisSlot: ((idx + 1) % 7) + 1,
        isKid: true, hasKid: false, isFunZoneResident: true, mom,
        balloonColor: null, hasIceCream: false, hasPopcorn: false, hasCottonCandy: false, stuffySpecies: null,
        stopsLeft: 0, funStopsLeft: 0, leaving: false,
        yaw: bench.yaw, walkPhase: 0, moving: false,
        bowRole: idx % 2 === 0 ? "boy" : "girl", shirt: cfg.kidShirt,
        hairStyle: idx % 2 === 0 ? "spiky" : "pigtails", hairColor: cfg.hairCol,
        skin: [0.98, 0.82, 0.66], viewTimer: 0
      };
      state.visitors.push(mom, kid);
    });
  }
  spawnFunZoneFamilies();

  // ========================
  // Visitor Appeal & Ticket Economy (ONLY way to earn money!)
  // ========================
  function getZooAppeal() {
    let appeal = 0;
    SPECIES.forEach((sp) => {
      if (sp.boyOwned) appeal += sp.boyCost;
      if (sp.girlOwned) appeal += sp.girlCost;
      appeal += sp.babyCount * 25;
    });
    return appeal;
  }

  function getMaxVisitors() {
    const appeal = getZooAppeal();
    if (appeal <= 0) return 0;
    // Higher animal costs & more animals attract bigger visitor crowds!
    return Math.min(24, Math.max(2, Math.floor(appeal / 18) + 1));
  }

  function getTicketPrice() {
    // Ticket price starts at 10 coins and grows slightly as your zoo gets bigger & cooler!
    const appeal = getZooAppeal();
    return 10 + Math.min(20, Math.floor(appeal / 150) * 2);
  }

  // ========================
  // UI Helpers & Popups
  // ========================
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2800);
  }

  let celebTimer = null;
  function showCelebration(emoji, text) {
    celebrationEmoji.textContent = emoji;
    celebrationText.textContent = text;
    celebrationBanner.classList.remove("hidden");
    clearTimeout(celebTimer);
    celebTimer = setTimeout(() => celebrationBanner.classList.add("hidden"), 3400);
  }

  function addPopup(x, y, z, text, count = 1) {
    for (let i = 0; i < count; i++) {
      state.floatingPopups.push({
        x: x + (Math.random() - 0.5) * 1.4,
        y: y + Math.random() * 0.6,
        z: z + (Math.random() - 0.5) * 1.4,
        vy: 1.5 + Math.random() * 0.8,
        text,
        life: 1.4 + Math.random() * 0.5
      });
    }
  }

  function updateHUD() {
    coinEl.textContent = state.coins;
    animalCountEl.textContent = state.animals.length;
    if (visitorCountEl) {
      const ticketVisitors = state.visitors.filter((v) => !v.isFunZoneResident).length;
      visitorCountEl.textContent = ticketVisitors;
    }

    const giraffe = SPECIES[0];
    if (!state.enteredZoo) {
      missionEmojiEl.textContent = "🚪";
      missionTextEl.textContent = "Walk through the BIG Hogle Zoo Entrance!";
    } else if (!giraffe.boyOwned) {
      missionEmojiEl.textContent = "📖";
      missionTextEl.textContent = "Open Zoo Book to buy your first Boy Giraffe (40 🪙)!";
      btnBook.classList.add("pulse-glow");
    } else if (!giraffe.girlOwned && state.coins < giraffe.girlCost) {
      missionEmojiEl.textContent = "🎟️";
      missionTextEl.textContent = `Visitors buy tickets when they arrive! Wait for ${giraffe.girlCost} 🪙 & step inside pens to feed!`;
      btnBook.classList.remove("pulse-glow");
    } else if (!giraffe.girlOwned && state.coins >= giraffe.girlCost) {
      missionEmojiEl.textContent = "💖";
      missionTextEl.textContent = "Open Zoo Book to buy the Girl Giraffe so they can MARRY! 💍";
      btnBook.classList.add("pulse-glow");
    } else if (giraffe.babyCount === 0) {
      missionEmojiEl.textContent = "💍";
      missionTextEl.textContent = "Watch your Giraffes get married and have a Baby Giraffe!";
      btnBook.classList.remove("pulse-glow");
    } else {
      missionEmojiEl.textContent = "🎠";
      missionTextEl.textContent = "20 Enclosures, Gorilla 🦍, Carousel 🎠 & Zoo Train 🚂! More animals = more visitors!";
      btnBook.classList.remove("pulse-glow");
    }
  }

  // ========================
  // Spawn 3D Animals, Growth, Marriage & Babies!
  // ========================
  function spawnAnimal(sp, role) {
    const offset = role === "boy" ? -2.0 : role === "girl" ? 2.0 : (Math.random() - 0.5) * 2.2;
    const animal = {
      speciesId: sp.id,
      role,
      growth: role === "baby" ? 0.48 : 1.0,
      realScale: sp.realScale,
      isBird: sp.isBird,
      grownUp: role !== "baby",
      x: sp.pen.x + offset,
      y: sp.isBird ? 2.6 + Math.random() * 1.4 : 0,
      z: sp.pen.z + (role === "baby" ? 1.2 : 0),
      tx: sp.pen.x + offset,
      ty: sp.isBird ? 2.8 + Math.random() * 1.5 : 0,
      tz: sp.pen.z,
      yaw: 0,
      walkPhase: Math.random() * 6,
      moveTimer: 1 + Math.random() * 2,
      bounce: 1.0
    };
    state.animals.push(animal);
    return animal;
  }

  function buyAnimal(sp) {
    ensureAudio();
    if (!sp.boyOwned) {
      if (state.coins < sp.boyCost) {
        playTone(220, 0.16, "sawtooth", 0.1);
        showToast(`Need ${sp.boyCost - state.coins} more 🪙 from Zoo Visitor Tickets!`);
        return;
      }
      state.coins -= sp.boyCost;
      sp.boyOwned = true;
      const boy = spawnAnimal(sp, "boy");
      playHappySound();
      addPopup(boy.x, boy.y + 3.4, boy.z, "💙", 6);
      addPopup(boy.x, boy.y + 3.6, boy.z, sp.emoji, 3);
      showToast(`🎉 Boy ${sp.name} is here! More visitors will come buy tickets!`);
      state.visitorSpawnTimer = Math.min(state.visitorSpawnTimer, 0.8);
      bookModal.classList.add("hidden");
    } else if (!sp.girlOwned) {
      if (state.coins < sp.girlCost) {
        playTone(220, 0.16, "sawtooth", 0.1);
        showToast(`Need ${sp.girlCost - state.coins} more 🪙 from Zoo Visitor Tickets!`);
        return;
      }
      state.coins -= sp.girlCost;
      sp.girlOwned = true;
      const girl = spawnAnimal(sp, "girl");
      sp.married = true;
      sp.weddingTimer = 3.6;
      sp.babyTimer = 3.8;

      const boy = state.animals.find((a) => a.speciesId === sp.id && a.role === "boy");
      if (boy) {
        boy.tx = sp.pen.x - 1.1;
        boy.tz = sp.pen.z;
        boy.bounce = 1.4;
      }
      girl.tx = sp.pen.x + 1.1;
      girl.tz = sp.pen.z;
      girl.bounce = 1.4;

      playWeddingFanfare();
      showCelebration(`💍 ${sp.emoji} 💖 ${sp.emoji} 💍`, `Your ${sp.plural} Got Married!!`);
      addPopup(sp.pen.x, 4.2, sp.pen.z, "💍", 6);
      addPopup(sp.pen.x, 4.0, sp.pen.z, "💖", 10);
      addPopup(sp.pen.x, 4.4, sp.pen.z, "🔔", 4);
      state.visitorSpawnTimer = Math.min(state.visitorSpawnTimer, 0.8);
      bookModal.classList.add("hidden");
    }

    updateHUD();
    updateActionDock();
    renderZooBook();
  }

  function renderZooBook() {
    bookGrid.innerHTML = "";
    SPECIES.forEach((sp, index) => {
      const adultCount = (sp.boyOwned ? 1 : 0) + (sp.girlOwned ? 1 : 0);
      const card = document.createElement("div");
      card.className = `animal-card ${index <= 2 ? "featured" : ""} ${sp.married ? "married" : ""}`;

      let buttonHTML = "";
      if (!sp.boyOwned) {
        buttonHTML = `<button class="buy-animal-btn buy-boy" type="button">💙 Buy Boy ${sp.name} (${sp.boyCost} 🪙)</button>`;
      } else if (!sp.girlOwned) {
        buttonHTML = `<button class="buy-animal-btn buy-girl" type="button">💖 Buy Girl ${sp.name} (${sp.girlCost} 🪙)</button>`;
      } else {
        buttonHTML = `<button class="buy-animal-btn" type="button" disabled>💍 Married! (Max 2 / 2 Adults)</button>`;
      }

      const visitorsAttracted = Math.max(1, Math.round(sp.boyCost / 18));
      const cageNote = sp.pen.isCage ? " • Barred Bird Cage" : "";
      const familyHTML = sp.married
        ? `<div class="family-status">💍 Married Couple! • 🍼 Babies: ${sp.babyCount} • Attracts lots of visitors!</div>`
        : sp.boyOwned
        ? `<div class="family-status">💙 Boy ${sp.name} is inside! Get a Girl 💖 so they can marry!</div>`
        : `<div class="family-status">Max <strong>2</strong> (Boy 💙 + Girl 💖) • Attracts +${visitorsAttracted} 🎟️ visitors${cageNote}</div>`;

      card.innerHTML = `
        <div class="animal-card-top">
          <div class="animal-card-title">
            <span class="animal-big-emoji">${sp.emoji}</span>
            <span class="animal-species-name">${sp.name}</span>
          </div>
          <span class="animal-limit-badge">${adultCount} / ${sp.maxAdults}</span>
        </div>
        <div class="animal-slots">
          <div class="slot-pill ${sp.boyOwned ? "boy-owned" : ""}">
            ${sp.boyOwned ? `✅ 💙 Boy ${sp.name}` : `1. 💙 Boy (${sp.boyCost} 🪙)`}
          </div>
          <div class="slot-pill ${sp.girlOwned ? "girl-owned" : ""}">
            ${sp.girlOwned ? `✅ 💖 Girl ${sp.name}` : `2. 💖 Girl (${sp.girlCost} 🪙)`}
          </div>
        </div>
        ${familyHTML}
        ${buttonHTML}
      `;

      const btn = card.querySelector(".buy-animal-btn");
      if (btn && !btn.disabled) {
        btn.addEventListener("click", () => buyAnimal(sp));
      }
      bookGrid.appendChild(card);
    });
  }

  function isRideReadyForBoarding(rideId) {
    if (rideId === "carousel") return state.carouselStopped;
    if (rideId === "swings") return state.swingsStopped;
    if (rideId === "ferris") return state.ferrisAtBottom;
    if (rideId === "coaster") return state.coasterAtStation;
    if (rideId === "train") return state.trainAtStation;
    if (rideId === "pirate") return state.pirateStopped;
    if (rideId === "droptower") return state.dropAtBottom;
    if (rideId === "rockets") return state.rocketsStopped;
    return true;
  }

  function canExitCurrentRide() {
    const act = state.player.activity;
    if (!act) return true;
    if (act === "trampoline" || act === "castle" || act === "bumper" || act === "teacups" || act === "splashpark") return true;
    return isRideReadyForBoarding(act);
  }

  function updateActionDock() {
    const p = state.player;
    btnFunAction2.classList.add("hidden");

    // If player is on a ride/trampoline/splash park, ONLY let them get off when it's time to get off (stopped at station/platform)!
    if (["carousel", "train", "ferris", "trampoline", "swings", "coaster", "castle", "bumper", "pirate", "droptower", "teacups", "rockets", "splashpark"].includes(p.activity)) {
      actionDock.classList.remove("hidden");
      const titles = {
        carousel: ["🎠", "Riding the Animal Carousel!"],
        ferris: ["🎡", "Riding the Giant Ferris Wheel!"],
        coaster: ["🎢", "Riding the Mega Roller Coaster!"],
        train: ["🚂", "Riding the Zoo Train!"],
        trampoline: ["🤸", "Bouncing on the Trampoline!"],
        castle: ["🏰", "Jumping in the Bouncy Castle!"],
        bumper: ["🚗", "Driving a Bumper Car!"],
        swings: ["🚀", "Flying on the Swings!"],
        pirate: ["🏴‍☠️", "Swinging on the Pirate Ship!"],
        droptower: ["🗼", "Riding the Mega Drop Tower!"],
        teacups: ["☕", "Spinning in the Teacups!"],
        rockets: ["🛸", "Flying the Space Rockets!"],
        splashpark: ["🌈", "Splashing in the Rainbow Splash Park!"]
      };
      const [em, title] = titles[p.activity];
      const canExit = canExitCurrentRide();
      dockEmoji.textContent = em;
      dockTitle.textContent = title;
      dockSub.textContent = canExit
        ? "✅ Ride stopped! You can safely get off now!"
        : "🔒 Hold on! You can get off when the ride stops at the station!";
      btnFeed.classList.add("hidden");
      btnPet.classList.add("hidden");
      btnOpenBookFromPen.classList.add("hidden");
      btnFunAction.classList.remove("hidden");
      btnFunAction.disabled = !canExit;
      btnFunAction.style.opacity = canExit ? "1" : "0.55";
      funActionEmoji.textContent = canExit ? "⬇️" : "🔒";
      funActionLabel.textContent = canExit ? "Get Off Ride" : "Riding...";
      return;
    }

    // If near a Fun Zone attraction!
    if (state.nearestFun && !state.insideSpecies) {
      const f = state.nearestFun;
      actionDock.classList.remove("hidden");
      dockEmoji.textContent = f.emoji;
      dockTitle.textContent = f.name;
      btnFeed.classList.add("hidden");
      btnPet.classList.add("hidden");
      btnOpenBookFromPen.classList.add("hidden");
      btnFunAction.classList.remove("hidden");

      let canBoard = true;
      let waitMsg = "🎪 Welcome to the Fun Park! Try it out!";
      if (f.id === "train") {
        canBoard = state.trainAtStation;
        waitMsg = canBoard ? "🚂 Train is STOPPED at the station! Hop on!" : "⏳ Wait for the Zoo Train to pull into the station...";
      } else if (f.id === "coaster") {
        canBoard = state.coasterAtStation;
        waitMsg = canBoard ? "🎢 Coaster train is STOPPED at the station! Board now!" : "⏳ Wait for the Roller Coaster train to return to the station...";
      } else if (f.id === "ferris") {
        canBoard = state.ferrisAtBottom;
        waitMsg = canBoard ? "🎡 Gondola is at the loading platform! Step in!" : "⏳ Wait for a gondola to reach the bottom platform...";
      } else if (f.id === "carousel") {
        canBoard = state.carouselStopped;
        waitMsg = canBoard ? "🎠 Merry-Go-Round is stopped for boarding! Hop on!" : "⏳ Wait for the Merry-Go-Round to stop...";
      } else if (f.id === "swings") {
        canBoard = state.swingsStopped;
        waitMsg = canBoard ? "🚀 Swings are stopped for boarding! Hop in!" : "⏳ Wait for the Flying Swings to stop...";
      } else if (f.id === "pirate") {
        canBoard = state.pirateStopped;
        waitMsg = canBoard ? "🏴‍☠️ Pirate Ship is docked for boarding! Hop aboard!" : "⏳ Wait for the Pirate Ship to stop swinging...";
      } else if (f.id === "droptower") {
        canBoard = state.dropAtBottom;
        waitMsg = canBoard ? "🗼 Drop Tower seats are at the bottom! Buckle up!" : "⏳ Wait for the Drop Tower to come back down...";
      } else if (f.id === "rockets") {
        canBoard = state.rocketsStopped;
        waitMsg = canBoard ? "🛸 Space Rockets are landed for boarding! Climb in!" : "⏳ Wait for the Space Rockets to land...";
      } else if (f.id === "waterslide") {
        waitMsg = "🌊 Climb the stairs and pick EITHER Water Slide!";
        funActionEmoji.textContent = "🌊";
        funActionLabel.textContent = "Climb → Blue Slide!";
        btnFunAction.disabled = false;
        btnFunAction.style.opacity = "1";
        btnFunAction2.classList.remove("hidden");
        funAction2Emoji.textContent = "🧡";
        funAction2Label.textContent = "Climb → Yellow Slide!";
        dockSub.textContent = waitMsg;
        return;
      } else if (f.id === "pretzels") {
        waitMsg = "🥨 Pick a warm golden Pretzel OR a yummy Milkshake!";
        funActionEmoji.textContent = "🥨";
        funActionLabel.textContent = "Get a Pretzel!";
        btnFunAction.disabled = false;
        btnFunAction.style.opacity = "1";
        btnFunAction2.classList.remove("hidden");
        funAction2Emoji.textContent = "🥤";
        funAction2Label.textContent = "Get a Milkshake!";
        dockSub.textContent = waitMsg;
        return;
      }

      dockSub.textContent = waitMsg;
      btnFunAction.disabled = !canBoard;
      btnFunAction.style.opacity = canBoard ? "1" : "0.55";
      funActionEmoji.textContent = canBoard ? f.emoji : "⏳";
      funActionLabel.textContent = canBoard ? f.action : "Wait for Ride...";
      return;
    }

    btnFunAction.disabled = false;
    btnFunAction.style.opacity = "1";

    btnFunAction.classList.add("hidden");
    const sp = state.insideSpecies || state.nearestSpecies;
    if (!sp) {
      actionDock.classList.add("hidden");
      return;
    }
    actionDock.classList.remove("hidden");
    dockEmoji.textContent = sp.emoji;
    dockTitle.textContent = `${sp.name} ${sp.pen.isCage ? "Bird Cage" : "Pen"}`;
    feedEmojiEl.textContent = sp.food;

    const adultCount = (sp.boyOwned ? 1 : 0) + (sp.girlOwned ? 1 : 0);
    const isInside = state.insideSpecies === sp;

    if (adultCount === 0) {
      dockSub.textContent = `Empty (0 / 2) — Open Zoo Book to buy a Boy ${sp.name}!`;
      btnFeed.classList.add("hidden");
      btnPet.classList.add("hidden");
      btnOpenBookFromPen.classList.remove("hidden");
    } else if (!isInside) {
      dockSub.textContent = `🚪 Walk INSIDE the ${sp.pen.isCage ? "cage" : "pen"} to feed or give love!`;
      btnFeed.classList.add("hidden");
      btnPet.classList.add("hidden");
      btnOpenBookFromPen.classList.toggle("hidden", sp.girlOwned);
    } else {
      const babyText = sp.babyCount > 0 ? ` + ${sp.babyCount} Baby!` : "";
      dockSub.textContent = `Inside Pen! ${adultCount} / 2 ${sp.plural}${babyText} — Feed or Give Love! 💖`;
      btnFeed.classList.remove("hidden");
      btnPet.classList.remove("hidden");
      btnOpenBookFromPen.classList.toggle("hidden", sp.girlOwned);
    }
  }

  function openCarouselPicker() {
    carouselGrid.innerHTML = "";
    SPECIES.forEach((sp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carousel-pick-btn";
      btn.setAttribute("data-carousel-animal", sp.id);
      btn.innerHTML = `<span class="pick-emoji">${sp.emoji}</span><span>${sp.name}</span>`;
      btn.addEventListener("click", () => {
        ensureAudio();
        state.player.carouselAnimal = sp.id;
        state.player.activity = "carousel";
        state.carouselCycle = 4.2;
        state.carouselStopped = false;
        carouselModal.classList.add("hidden");
        playWeddingFanfare();
        addPopup(41, 4.8, -9, `${sp.emoji} WHEEE!`, 2);
        showToast(`🎠 You're riding the ${sp.name} on the Carousel!!`);
        updateActionDock();
      });
      carouselGrid.appendChild(btn);
    });
    carouselModal.classList.remove("hidden");
  }

  // ========================
  // Playable Ring Toss Carnival Mini-Game!
  // ========================
  const ringToss = {
    open: false,
    ringsLeft: 3,
    score: 0,
    aimX: 230,
    aimDir: 1,
    aimSpeed: 245,
    bottles: [
      { x: 85, color: "#ef4444", rings: 0 },
      { x: 182, color: "#eab308", rings: 0 },
      { x: 278, color: "#22c55e", rings: 0 },
      { x: 375, color: "#3b82f6", rings: 0 }
    ],
    flying: null, // { x, t, hitBottle, missDir }
    sparkles: []
  };

  function updateRingTossHUD() {
    if (!ringtossLeftEl) return;
    ringtossLeftEl.textContent = `Rings Left: ${"⭕".repeat(ringToss.ringsLeft) || "None"}`;
    ringtossScoreEl.textContent = `Landed: ${ringToss.score} / 3`;
  }

  function resetRingToss() {
    ringToss.ringsLeft = 3;
    ringToss.score = 0;
    ringToss.aimX = 230;
    ringToss.aimDir = 1;
    ringToss.flying = null;
    ringToss.sparkles = [];
    ringToss.bottles.forEach((b) => { b.rings = 0; });
    updateRingTossHUD();
    if (ringtossStatusEl) ringtossStatusEl.textContent = "Time your throw when the ring lines up with a bottle! 🎯";
    if (btnRingtossThrow) {
      btnRingtossThrow.classList.remove("hidden");
      btnRingtossThrow.disabled = false;
    }
    if (btnRingtossAgain) btnRingtossAgain.classList.add("hidden");
  }

  function openRingTossGame() {
    resetRingToss();
    ringToss.open = true;
    if (ringtossModal) ringtossModal.classList.remove("hidden");
  }

  function throwCarnivalRing() {
    if (!ringToss.open || ringToss.flying || ringToss.ringsLeft <= 0) return;
    ensureAudio();
    ringToss.ringsLeft -= 1;
    updateRingTossHUD();
    playTone(340, 0.12, "sine", 0.1, 0);
    // Check if aimX aligns with one of the 4 bottle necks!
    let hitBottle = null;
    ringToss.bottles.forEach((b) => {
      if (Math.abs(ringToss.aimX - b.x) <= 24) hitBottle = b;
    });
    ringToss.flying = {
      x: ringToss.aimX,
      t: 0,
      hitBottle,
      missDir: ringToss.aimX < 230 ? -1 : 1,
      resolved: false
    };
    if (btnRingtossThrow) btnRingtossThrow.disabled = true;
  }

  function updateAndDrawRingToss(dt) {
    if (!ringToss.open || !rtCtx) return;
    if (ringtossModal && ringtossModal.classList.contains("hidden")) {
      ringToss.open = false;
      return;
    }

    // Move aiming ring left & right when not mid-throw and rings remain
    if (!ringToss.flying && ringToss.ringsLeft > 0) {
      ringToss.aimX += ringToss.aimDir * ringToss.aimSpeed * dt;
      if (ringToss.aimX > 418) { ringToss.aimX = 418; ringToss.aimDir = -1; }
      if (ringToss.aimX < 42) { ringToss.aimX = 42; ringToss.aimDir = 1; }
    }

    // Update flying ring animation
    if (ringToss.flying) {
      const f = ringToss.flying;
      f.t += dt * 1.9;
      if (f.t >= 1 && !f.resolved) {
        f.resolved = true;
        if (f.hitBottle) {
          f.hitBottle.rings += 1;
          ringToss.score += 1;
          updateRingTossHUD();
          playHappySound();
          for (let s = 0; s < 12; s++) {
            const ang = (s / 12) * Math.PI * 2;
            ringToss.sparkles.push({
              x: f.hitBottle.x,
              y: 118,
              vx: Math.cos(ang) * 90,
              vy: Math.sin(ang) * 90 - 25,
              life: 0.7,
              color: s % 2 === 0 ? "#facc15" : "#ec4899"
            });
          }
          if (ringtossStatusEl) ringtossStatusEl.textContent = "🎉 CLANG! RINGED IT!! Great aim!";
        } else {
          playTone(170, 0.16, "sawtooth", 0.08, 0);
          if (ringtossStatusEl) ringtossStatusEl.textContent = "😅 Bounce! So close — aim right over a bottle!";
        }
      }
      if (f.t >= 1.38) {
        ringToss.flying = null;
        if (ringToss.ringsLeft > 0) {
          if (btnRingtossThrow) btnRingtossThrow.disabled = false;
        } else {
          // Game Over — award prize ONLY if they actually landed at least 1 ring!
          if (btnRingtossThrow) btnRingtossThrow.classList.add("hidden");
          if (btnRingtossAgain) btnRingtossAgain.classList.remove("hidden");
          if (ringToss.score === 0) {
            if (ringtossStatusEl) ringtossStatusEl.textContent = "😅 Aww, 0 rings landed! Tap Play Again to try again!";
            addPopup(95, 3.8, -56, "🎯 NICE TRY!", 2);
          } else {
            const prizePool = ["giraffe", "highlandcow", "panda", "lion", "gorilla", "penguin"];
            const won = prizePool[Math.floor(Math.random() * prizePool.length)];
            state.player.stuffySpecies = won;
            if (ringToss.score === 3) {
              playWeddingFanfare();
              if (ringtossStatusEl) ringtossStatusEl.textContent = `🏆 GRAND CHAMPION!! 3/3 RINGS! You won a ${won} Stuffy!`;
              addPopup(95, 4.2, -56, "🏆 3/3 CHAMPION!!", 4);
              showToast(`🏆 3/3 Ring Toss Champion! You won a ${won} Stuffy!`);
            } else {
              playBabyFanfare();
              if (ringtossStatusEl) ringtossStatusEl.textContent = `🎉 YOU WIN!! (${ringToss.score}/3 landed) You won a ${won} Stuffy!`;
              addPopup(95, 4.0, -56, "🎯 WINNER!! 🧸", 3);
              showToast(`🎯 You landed ${ringToss.score}/3 rings and won a ${won} Stuffy!`);
            }
          }
        }
      }
    }

    // Update sparkles
    for (let i = ringToss.sparkles.length - 1; i >= 0; i--) {
      const sp = ringToss.sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 180 * dt;
      sp.life -= dt;
      if (sp.life <= 0) ringToss.sparkles.splice(i, 1);
    }

    // Draw Carnival Tent Backdrop
    const w = ringtossCanvas.width;
    const h = ringtossCanvas.height;
    rtCtx.clearRect(0, 0, w, h);
    for (let sx = 0; sx < w; sx += 46) {
      rtCtx.fillStyle = (Math.floor(sx / 46) % 2 === 0) ? "#fee2e2" : "#ffffff";
      rtCtx.fillRect(sx, 0, 46, 175);
    }
    // Red carnival awning scallops
    rtCtx.fillStyle = "#dc2626";
    rtCtx.fillRect(0, 0, w, 24);
    for (let sx = 18; sx < w; sx += 36) {
      rtCtx.beginPath();
      rtCtx.arc(sx, 24, 18, 0, Math.PI);
      rtCtx.fill();
    }
    // Wooden carnival table
    rtCtx.fillStyle = "#b45309";
    rtCtx.fillRect(0, 168, w, 26);
    rtCtx.fillStyle = "#92400e";
    rtCtx.fillRect(0, 194, w, h - 194);

    // Draw 4 Colorful Carnival Bottles!
    ringToss.bottles.forEach((b) => {
      // Bottle shadow
      rtCtx.fillStyle = "rgba(0,0,0,0.2)";
      rtCtx.beginPath();
      rtCtx.ellipse(b.x, 176, 19, 6, 0, 0, Math.PI * 2);
      rtCtx.fill();
      // Bottle body
      rtCtx.fillStyle = b.color;
      rtCtx.beginPath();
      rtCtx.roundRect(b.x - 16, 126, 32, 48, 8);
      rtCtx.fill();
      rtCtx.strokeStyle = "#ffffff";
      rtCtx.lineWidth = 2.5;
      rtCtx.stroke();
      // Bottle neck
      rtCtx.fillStyle = b.color;
      rtCtx.beginPath();
      rtCtx.roundRect(b.x - 8, 96, 16, 34, 5);
      rtCtx.fill();
      rtCtx.stroke();
      // Bottle cap
      rtCtx.fillStyle = "#fef08a";
      rtCtx.fillRect(b.x - 9, 92, 18, 7);
      // Stacked rings that have landed around this bottle!
      for (let r = 0; r < b.rings; r++) {
        rtCtx.strokeStyle = "#facc15";
        rtCtx.lineWidth = 5;
        rtCtx.beginPath();
        rtCtx.ellipse(b.x, 125 - r * 7, 20, 7, 0, 0, Math.PI * 2);
        rtCtx.stroke();
      }
    });

    // Draw Aiming Ring (when ready to throw)
    if (!ringToss.flying && ringToss.ringsLeft > 0) {
      // Subtle aim guide arrow
      rtCtx.fillStyle = "rgba(234, 88, 12, 0.35)";
      rtCtx.fillRect(ringToss.aimX - 2, 182, 4, 42);
      rtCtx.strokeStyle = "#f97316";
      rtCtx.lineWidth = 7;
      rtCtx.beginPath();
      rtCtx.ellipse(ringToss.aimX, 232, 28, 11, 0, 0, Math.PI * 2);
      rtCtx.stroke();
      rtCtx.strokeStyle = "#fef08a";
      rtCtx.lineWidth = 2.5;
      rtCtx.stroke();
    }

    // Draw Flying Ring!
    if (ringToss.flying) {
      const f = ringToss.flying;
      const t = Math.min(1, f.t);
      const rx = f.t <= 1
        ? f.x
        : (f.hitBottle ? f.hitBottle.x : f.x + f.missDir * (f.t - 1) * 140);
      const arcY = 232 - t * 114 - Math.sin(t * Math.PI) * 68;
      const ry = f.t <= 1
        ? arcY
        : (f.hitBottle ? 124 : 120 + (f.t - 1) * 180);
      const scale = 1 - t * 0.28;
      rtCtx.strokeStyle = f.hitBottle && f.t >= 1 ? "#facc15" : "#f97316";
      rtCtx.lineWidth = 6 * scale;
      rtCtx.beginPath();
      rtCtx.ellipse(rx, ry, 28 * scale, 10 * scale, 0, 0, Math.PI * 2);
      rtCtx.stroke();
    }

    // Draw Sparkles
    ringToss.sparkles.forEach((sp) => {
      rtCtx.globalAlpha = Math.max(0, sp.life);
      rtCtx.fillStyle = sp.color;
      rtCtx.beginPath();
      rtCtx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
      rtCtx.fill();
    });
    rtCtx.globalAlpha = 1;
  }

  if (btnRingtossThrow) btnRingtossThrow.addEventListener("click", throwCarnivalRing);
  if (ringtossCanvas) ringtossCanvas.addEventListener("click", throwCarnivalRing);
  if (btnRingtossAgain) btnRingtossAgain.addEventListener("click", resetRingToss);

  function doFunAction(slideChoice = 0) {
    ensureAudio();
    const p = state.player;
    if (["carousel", "train", "ferris", "trampoline", "swings", "coaster", "castle", "bumper", "pirate", "droptower", "teacups", "rockets", "splashpark"].includes(p.activity)) {
      if (!canExitCurrentRide()) {
        showToast("🔒 Hold on! Wait until the ride stops to get off!");
        return;
      }
      p.activity = null;
      p.y = 0;
      p.pitch = 0;
      p.x = Math.min(110, Math.max(-36, p.x));
      p.z = Math.min(16, Math.max(-84, p.z));
      playHappySound();
      updateActionDock();
      return;
    }
    const f = state.nearestFun;
    if (!f) return;
    if (f.id === "carousel") {
      if (!state.carouselStopped) { showToast("⏳ Wait for the Merry-Go-Round to stop!"); return; }
      openCarouselPicker();
      return;
    } else if (f.id === "ferris") {
      if (!state.ferrisAtBottom) { showToast("⏳ Wait for a gondola to reach the bottom!"); return; }
      p.activity = "ferris";
      state.ferrisStopTimer = 0;
      state.ferrisAtBottom = false;
      state.ferrisCooldown = 3.0;
      playWeddingFanfare();
      addPopup(f.x, 12.0, f.z, "🎡 SO HIGH!", 1);
      showToast("🎡 Riding the Giant Ferris Wheel!");
    } else if (f.id === "coaster") {
      if (!state.coasterAtStation) { showToast("⏳ Wait for the Roller Coaster train to arrive!"); return; }
      p.activity = "coaster";
      state.coasterStopTimer = 0;
      state.coasterAtStation = false;
      state.coasterCooldown = 5.0;
      playWeddingFanfare();
      addPopup(f.x, 8.0, f.z, "🎢 WHEEE!!", 2);
      showToast("🎢 Hold on tight!! Riding the Mega Roller Coaster!");
    } else if (f.id === "waterslide") {
      // Climb up the wooden staircase first, then zoom down the chosen water slide!
      p.activity = "waterslide_climb";
      p.slideProgress = 0;
      p.waterSlideChoice = slideChoice;
      playHappySound();
      addPopup(58.4, 3.5, -17.5, "🪜 Climbing Stairs!", 1);
      showToast(slideChoice === 0 ? "🌊 Climbing the stairs to the Blue Water Slide!" : "🧡 Climbing the stairs to the Yellow Water Slide!");
    } else if (f.id === "trampoline") {
      p.activity = "trampoline";
      playBabyFanfare();
      addPopup(f.x, 3.6, f.z, "🤸 BOING!", 2);
      showToast("🤸 Boing! Boing! Bouncing super high!");
    } else if (f.id === "castle") {
      p.activity = "castle";
      playBabyFanfare();
      addPopup(f.x, 4.2, f.z, "🏰 BOUNCY!", 2);
      showToast("🏰 Jumping inside the Giant Bouncy Castle!");
    } else if (f.id === "bumper") {
      p.activity = "bumper";
      playWeddingFanfare();
      addPopup(f.x, 3.4, f.z, "🚗 BUMP!!", 2);
      showToast("🚗 Driving a Bumper Car in the Arena!");
    } else if (f.id === "pirate") {
      if (!state.pirateStopped) { showToast("⏳ Wait for the Pirate Ship to stop!"); return; }
      p.activity = "pirate";
      state.piratePhase = 3.8;
      state.pirateStopped = false;
      playWeddingFanfare();
      addPopup(f.x, 6.0, f.z, "🏴‍☠️ AHOY!!", 2);
      showToast("🏴‍☠️ Swinging high on the Pirate Ship!");
    } else if (f.id === "droptower") {
      if (!state.dropAtBottom) { showToast("⏳ Wait for the Drop Tower to come down!"); return; }
      p.activity = "droptower";
      state.dropCycle = 3.2;
      state.dropAtBottom = false;
      playWeddingFanfare();
      addPopup(f.x, 8.0, f.z, "🗼 GOING UP!!", 2);
      showToast("🗼 Climbing to the top of the Mega Drop Tower!");
    } else if (f.id === "teacups") {
      p.activity = "teacups";
      playBabyFanfare();
      addPopup(f.x, 3.4, f.z, "☕ SPIN!!", 2);
      showToast("☕ Spinning around in the Giant Teacups!");
    } else if (f.id === "cottoncandy") {
      p.hasCottonCandy = true;
      playHappySound();
      addPopup(p.x, 3.4, p.z, "🍭 SWEET!", 3);
      showToast("🍭 Fluffy pink Cotton Candy!");
    } else if (f.id === "rockets") {
      if (!state.rocketsStopped) { showToast("⏳ Wait for the Space Rockets to land!"); return; }
      p.activity = "rockets";
      state.rocketsCycle = 4.0;
      state.rocketsStopped = false;
      playWeddingFanfare();
      addPopup(f.x, 6.0, f.z, "🛸 BLAST OFF!!", 2);
      showToast("🛸 Flying high in the Space Rocket Spinner!");
    } else if (f.id === "splashpark") {
      p.activity = "splashpark";
      playBabyFanfare();
      addPopup(f.x, 3.8, f.z, "🌈💦 SPLASH!!", 5);
      showToast("🌈 You're IN the Rainbow Splash Park! Splish splash!");
    } else if (f.id === "carnival") {
      openRingTossGame();
      return;
    } else if (f.id === "pretzels") {
      if (slideChoice === 1) {
        p.hasShake = true;
        p.hasPretzel = false;
        playHappySound();
        addPopup(p.x, 3.4, p.z, "🥤 YUMMY SHAKE!", 3);
        showToast("🥤 You got a cold Strawberry Milkshake!");
      } else {
        p.hasPretzel = true;
        p.hasShake = false;
        playHappySound();
        addPopup(p.x, 3.4, p.z, "🥨 YUMMY PRETZEL!", 3);
        showToast("🥨 You got a warm golden Pretzel!");
      }
    } else if (f.id === "swings") {
      if (!state.swingsStopped) { showToast("⏳ Wait for the Flying Swings to stop!"); return; }
      p.activity = "swings";
      state.swingsCycle = 4.2;
      state.swingsStopped = false;
      playWeddingFanfare();
      addPopup(f.x, 5.2, f.z, "🚀 FLYING!", 1);
      showToast("🚀 Wheee! Flying on the Swings!");
    } else if (f.id === "stuffies") {
      const stuffyPool = ["giraffe", "highlandcow", "panda", "penguin", "lion", "gorilla"];
      const nextIdx = (stuffyPool.indexOf(p.stuffySpecies) + 1) % stuffyPool.length;
      p.stuffySpecies = stuffyPool[nextIdx];
      playHappySound();
      addPopup(p.x, 3.4, p.z, "🧸 CUTE!", 3);
      showToast(`🧸 You got a cute ${p.stuffySpecies} Stuffy!`);
    } else if (f.id === "popcorn") {
      p.hasPopcorn = true;
      playHappySound();
      addPopup(p.x, 3.2, p.z, "🍿 YUM!", 4);
      showToast("🍿 You got a giant bucket of Zoo Popcorn!");
    } else if (f.id === "slide") {
      p.activity = "slide";
      p.slideProgress = 0;
      playBabyFanfare();
      addPopup(f.x, 3.8, f.z, "🛝 WHEEE!", 1);
    } else if (f.id === "balloons") {
      const cols = [[0.96, 0.24, 0.3], [0.22, 0.66, 0.98], [0.98, 0.84, 0.18], [0.76, 0.32, 0.96]];
      p.balloonColor = cols[Math.floor(Math.random() * cols.length)];
      playHappySound();
      addPopup(p.x, 3.5, p.z, "🎈", 4);
      showToast("🎈 You got a floating Balloon!");
    } else if (f.id === "icecream") {
      p.hasIceCream = true;
      playHappySound();
      addPopup(p.x, 3.2, p.z, "🍦 YUM!", 2);
      showToast("🍦 Yummy Ice Cream Cone!");
    } else if (f.id === "fountain") {
      playHappySound();
      addPopup(f.x, 3.2, f.z, "💦", 6);
      addPopup(f.x, 3.6, f.z, "✨", 4);
      showToast("⛲ Splash! Make a wish!");
    } else if (f.id === "train") {
      if (!state.trainAtStation) { showToast("⏳ Wait for the Zoo Train to stop at the station!"); return; }
      p.activity = "train";
      state.trainStopTimer = 0;
      state.trainAtStation = false;
      state.trainCooldown = 6;
      playBabyFanfare();
      addPopup(p.x, 3.5, p.z, "🚂 CHOO CHOO!", 1);
      showToast("🚂 All aboard! Riding the Zoo Express Train!");
    }
    updateActionDock();
  }

  // Feeding & Giving Love: ONLY works when INSIDE the pen, and gives NO money (only happiness & baby growth)!
  function careForPen(type) {
    const sp = state.insideSpecies;
    if (!sp || !sp.boyOwned) return;
    ensureAudio();
    const penAnimals = state.animals.filter((a) => a.speciesId === sp.id);
    playHappySound();

    penAnimals.forEach((a) => {
      a.bounce = 1.0;
      addPopup(a.x, a.y + 3.0 * a.growth + 0.8, a.z, type === "feed" ? sp.food : "💖", 3);

      if (a.role === "baby" && a.growth < 1.0) {
        const boost = type === "feed" ? 0.14 : 0.08;
        a.growth = Math.min(1.0, a.growth + boost);
        if (a.growth >= 1.0 && !a.grownUp) {
          a.grownUp = true;
          playGrowSound();
          addPopup(a.x, a.y + 3.8, a.z, "🌟 ALL GROWN UP!", 1);
          showToast(`🌟 Your Baby ${sp.name} grew all the way BIG!!`);
        } else {
          addPopup(a.x, a.y + 2.8 * a.growth + 1.0, a.z, "⬆️ Growing!", 1);
        }
      }
    });
  }

  // ========================
  // Input Handling
  // ========================
  btnStartGame.addEventListener("click", () => {
    ensureAudio();
    playHappySound();
    state.started = true;
    welcomeOverlay.classList.add("hidden");
    showToast("🚪 Walk through the BIG Hogle Zoo Entrance!");
  });

  btnBook.addEventListener("click", () => {
    ensureAudio();
    renderZooBook();
    bookModal.classList.remove("hidden");
  });

  btnOpenBookFromPen.addEventListener("click", () => {
    ensureAudio();
    renderZooBook();
    bookModal.classList.remove("hidden");
  });

  btnFeed.addEventListener("click", () => careForPen("feed"));
  btnPet.addEventListener("click", () => careForPen("pet"));
  btnFunAction.addEventListener("click", () => doFunAction(0));
  btnFunAction2.addEventListener("click", () => doFunAction(1));

  btnSound.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    if (soundEnabled) {
      ensureAudio();
      playCoinSound();
    }
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.getAttribute("data-close")).classList.add("hidden");
    });
  });

  window.addEventListener("keydown", (e) => {
    state.keys[e.key.toLowerCase()] = true;
    if (e.key === " " && ringToss.open) {
      e.preventDefault();
      throwCarnivalRing();
      return;
    }
    if (e.key === " " && state.insideSpecies && state.insideSpecies.boyOwned) {
      e.preventDefault();
      careForPen("feed");
    }
  });
  window.addEventListener("keyup", (e) => {
    state.keys[e.key.toLowerCase()] = false;
  });

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.getAttribute("data-dir");
    const setDir = (val) => { state.dpad[dir] = val; };
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); ensureAudio(); setDir(true); });
    btn.addEventListener("pointerup", () => setDir(false));
    btn.addEventListener("pointerleave", () => setDir(false));
    btn.addEventListener("pointercancel", () => setDir(false));
  });

  let dragging = false;
  let lastX = 0, lastY = 0;
  glCanvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    state.camYaw -= dx * 0.007;
    state.camPitch = Math.max(0.14, Math.min(0.85, state.camPitch + dy * 0.005));
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    glCanvas.width = Math.floor(window.innerWidth * dpr);
    glCanvas.height = Math.floor(window.innerHeight * dpr);
    overlayCanvas.width = window.innerWidth;
    overlayCanvas.height = window.innerHeight;
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  }
  window.addEventListener("resize", resize);
  resize();

  // ========================
  // 3D People (Front Eyes & 6 Hairstyles!)
  // ========================
  function drawPersonHair(headMat, hairStyle, hairCol) {
    if (hairStyle === "short") {
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.28, 0), 0.62, 0.16, 0.62), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.1, -0.26), 0.6, 0.42, 0.14), hairCol);
    } else if (hairStyle === "spiky") {
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.26, 0), 0.6, 0.16, 0.6), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, -0.16, 0.42, 0.08), 0.16, 0.22, 0.16), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0.04, 0.46, -0.02), 0.18, 0.26, 0.18), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0.18, 0.4, 0.08), 0.16, 0.2, 0.16), hairCol);
    } else if (hairStyle === "long") {
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.28, -0.02), 0.64, 0.16, 0.64), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0, -0.12, -0.28), 0.66, 0.86, 0.18), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, -0.32, -0.04, -0.04), 0.14, 0.62, 0.42), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0.32, -0.04, -0.04), 0.14, 0.62, 0.42), hairCol);
    } else if (hairStyle === "pigtails") {
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.28, 0), 0.62, 0.16, 0.62), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, -0.44, 0.2, -0.05), 0.28, 0.32, 0.28), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0.44, 0.2, -0.05), 0.28, 0.32, 0.28), hairCol);
    } else if (hairStyle === "curly") {
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.34, -0.04), 0.84, 0.44, 0.82), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.14, -0.34), 0.72, 0.42, 0.24), hairCol);
    } else if (hairStyle === "ponytail") {
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.28, 0), 0.62, 0.16, 0.62), hairCol);
      drawBox(mat4Scale(mat4Translate(headMat, 0, 0.04, -0.42), 0.26, 0.56, 0.26), hairCol);
    }
  }

  const SEATED_ACTIVITIES = ["carousel", "ferris", "coaster", "train", "swings", "bumper", "pirate", "droptower", "teacups", "rockets"];

  function drawZookeeper(p) {
    let base = mat4Translate(mat4Identity(), p.x, p.y, p.z);
    if (p.pitch) base = mat4RotateX(base, p.pitch);
    base = mat4RotateY(base, p.yaw);
    const isSeated = SEATED_ACTIVITIES.includes(p.activity);
    const swing = !isSeated && p.moving ? Math.sin(p.walkPhase) * 0.5 : 0;
    const bob = !isSeated && p.moving ? Math.abs(Math.sin(p.walkPhase)) * 0.12 : (isSeated ? -0.32 : 0);

    const legCol = [0.68, 0.56, 0.36];
    if (isSeated) {
      // Realistic SEATED pose: thighs forward, shins bent down over the seat!
      drawBox(mat4Scale(mat4Translate(base, -0.22, 0.52, 0.24), 0.28, 0.26, 0.58), legCol);
      drawBox(mat4Scale(mat4Translate(base, 0.22, 0.52, 0.24), 0.28, 0.26, 0.58), legCol);
      drawBox(mat4Scale(mat4Translate(base, -0.22, 0.26, 0.48), 0.26, 0.52, 0.26), legCol);
      drawBox(mat4Scale(mat4Translate(base, 0.22, 0.26, 0.48), 0.26, 0.52, 0.26), legCol);
    } else {
      let lLeg = mat4Translate(base, -0.22, 0.45, 0);
      lLeg = mat4RotateX(lLeg, swing);
      drawBox(mat4Scale(lLeg, 0.28, 0.9, 0.28), legCol);

      let rLeg = mat4Translate(base, 0.22, 0.45, 0);
      rLeg = mat4RotateX(rLeg, -swing);
      drawBox(mat4Scale(rLeg, 0.28, 0.9, 0.28), legCol);
    }

    drawBox(mat4Scale(mat4Translate(base, 0, 1.3 + bob, 0), 0.78, 0.92, 0.45), [0.16, 0.65, 0.28]);
    drawBowTie(base, "boy", 0, 1.62 + bob, 0.26, 0.65);

    const skin = [0.98, 0.82, 0.66];
    let lArm = mat4Translate(base, -0.54, 1.3 + bob, 0);
    lArm = mat4RotateX(lArm, -swing);
    drawBox(mat4Scale(lArm, 0.24, 0.8, 0.24), skin);

    let rArm = mat4Translate(base, 0.54, 1.3 + bob, 0);
    rArm = mat4RotateX(rArm, swing);
    drawBox(mat4Scale(rArm, 0.24, 0.8, 0.24), skin);

    const headMat = mat4Translate(base, 0, 2.08 + bob, 0);
    drawBox(mat4Scale(headMat, 0.64, 0.64, 0.64), skin);
    drawEyes(headMat, 0.15, 0.06, 0.33, 0.13);
    drawBox(mat4Scale(mat4Translate(headMat, 0, -0.14, 0.33), 0.22, 0.06, 0.04), [0.65, 0.25, 0.25]);
    drawBox(mat4Scale(mat4Translate(headMat, 0, 0.14, -0.28), 0.66, 0.36, 0.14), [0.36, 0.22, 0.1]);

    drawBox(mat4Scale(mat4Translate(headMat, 0, 0.34, 0), 0.98, 0.12, 0.98), [0.76, 0.6, 0.35]);
    drawBox(mat4Scale(mat4Translate(headMat, 0, 0.5, 0), 0.64, 0.28, 0.64), [0.72, 0.56, 0.31]);

    // Held Floating 3D Balloon!
    if (p.balloonColor) {
      const floatY = 2.9 + Math.sin(state.time * 4) * 0.16;
      drawBox(mat4Scale(mat4Translate(base, 0.62, 2.05, 0.12), 0.04, 1.3, 0.04), [0.95, 0.95, 0.95]);
      drawBox(mat4Scale(mat4Translate(base, 0.62, floatY, 0.12), 0.48, 0.58, 0.48), p.balloonColor);
    }
    // Held 3D Ice Cream Cone!
    if (p.hasIceCream) {
      drawBox(mat4Scale(mat4Translate(base, -0.58, 1.32 + bob, 0.28), 0.16, 0.3, 0.16), [0.86, 0.64, 0.34]);
      drawBox(mat4Scale(mat4Translate(base, -0.58, 1.54 + bob, 0.28), 0.24, 0.22, 0.24), [0.98, 0.56, 0.76]);
    }
    // Held VISIBLE 3D Striped Popcorn Bucket overflowing with golden-white Popcorn!
    if (p.hasPopcorn) {
      const pm = mat4Translate(base, 0.56, 1.32 + bob, 0.34);
      drawBox(mat4Scale(pm, 0.34, 0.42, 0.34), [0.94, 0.18, 0.2]);
      drawBox(mat4Scale(mat4Translate(pm, 0, 0, 0.01), 0.12, 0.43, 0.36), [0.99, 0.99, 0.99]);
      // Fluffy overflowing 3D popcorn puffs on top!
      drawBox(mat4Scale(mat4Translate(pm, -0.09, 0.26, 0.04), 0.16, 0.16, 0.16), [0.99, 0.93, 0.56]);
      drawBox(mat4Scale(mat4Translate(pm, 0.09, 0.28, -0.04), 0.17, 0.17, 0.17), [1.0, 0.96, 0.72]);
      drawBox(mat4Scale(mat4Translate(pm, 0, 0.32, 0.02), 0.16, 0.16, 0.16), [0.99, 0.9, 0.46]);
    }
    // Held Fluffy 3D Pink Cotton Candy!
    if (p.hasCottonCandy) {
      drawCyl(mat4Scale(mat4Translate(base, -0.56, 1.45 + bob, 0.28), 0.05, 0.55, 0.05), [0.98, 0.98, 0.98]);
      drawSphere(mat4Scale(mat4Translate(base, -0.56, 1.88 + bob, 0.28), 0.44, 0.52, 0.44), [1.0, 0.62, 0.84]);
    }
    // Held Warm 3D Golden Twisted Pretzel!
    if (p.hasPretzel) {
      const prm = mat4Translate(base, 0.56, 1.38 + bob, 0.34);
      drawSphere(mat4Scale(mat4Translate(prm, -0.1, 0.06, 0), 0.24, 0.22, 0.1), [0.82, 0.52, 0.18]);
      drawSphere(mat4Scale(mat4Translate(prm, 0.1, 0.06, 0), 0.24, 0.22, 0.1), [0.82, 0.52, 0.18]);
      drawSphere(mat4Scale(mat4Translate(prm, 0, -0.06, 0.02), 0.22, 0.18, 0.1), [0.76, 0.46, 0.15]);
      // Little white salt crystals!
      drawBox(mat4Scale(mat4Translate(prm, -0.08, 0.08, 0.06), 0.05, 0.05, 0.04), [1.0, 1.0, 1.0]);
      drawBox(mat4Scale(mat4Translate(prm, 0.09, 0.06, 0.06), 0.05, 0.05, 0.04), [1.0, 1.0, 1.0]);
    }
    // Held Cold 3D Strawberry Milkshake with Whipped Cream & Straw!
    if (p.hasShake) {
      const shm = mat4Translate(base, 0.56, 1.34 + bob, 0.34);
      drawCyl(mat4Scale(shm, 0.28, 0.46, 0.28), [0.98, 0.56, 0.74]);
      drawSphere(mat4Scale(mat4Translate(shm, 0, 0.26, 0), 0.3, 0.22, 0.3), [0.99, 0.99, 0.99]);
      drawCyl(mat4Scale(mat4Translate(shm, 0.04, 0.42, 0), 0.04, 0.34, 0.04), [0.94, 0.22, 0.26]);
    }
    // Held Cute 3D Plush Stuffy!
    if (p.stuffySpecies) {
      drawAnimal3D({
        speciesId: p.stuffySpecies,
        role: "baby",
        growth: 0.24,
        realScale: 1.0,
        isBird: false,
        x: p.x + Math.sin(p.yaw) * 0.55 + Math.cos(p.yaw) * 0.42,
        y: p.y + 1.15 + bob,
        z: p.z + Math.cos(p.yaw) * 0.55 - Math.sin(p.yaw) * 0.42,
        yaw: p.yaw,
        walkPhase: 0,
        bounce: 0
      });
    }
  }

  function drawVisitor3D(v) {
    const sc = v.isKid ? 0.66 : 1.0;
    let base = mat4Translate(mat4Identity(), v.x, v.y || 0, v.z);
    if (v.pitch) base = mat4RotateX(base, v.pitch);
    base = mat4RotateY(base, v.yaw);
    base = mat4Scale(base, sc, sc, sc);
    const isSeated = Boolean(v.sitting);
    const swing = !isSeated && v.moving ? Math.sin(v.walkPhase) * 0.35 : 0;
    const seatDrop = isSeated ? -0.32 : 0;

    if (isSeated) {
      // Realistic SEATED pose for Moms on benches and Kids on rides!
      drawBox(mat4Scale(mat4Translate(base, -0.16, 0.52, 0.22), 0.22, 0.22, 0.54), [0.22, 0.32, 0.58]);
      drawBox(mat4Scale(mat4Translate(base, 0.16, 0.52, 0.22), 0.22, 0.22, 0.54), [0.22, 0.32, 0.58]);
      drawBox(mat4Scale(mat4Translate(base, -0.16, 0.26, 0.44), 0.2, 0.48, 0.22), [0.22, 0.32, 0.58]);
      drawBox(mat4Scale(mat4Translate(base, 0.16, 0.26, 0.44), 0.2, 0.48, 0.22), [0.22, 0.32, 0.58]);
    } else {
      let lLeg = mat4Translate(base, -0.16, 0.45, 0);
      lLeg = mat4RotateX(lLeg, swing);
      drawBox(mat4Scale(lLeg, 0.22, 0.9, 0.24), [0.22, 0.32, 0.58]);
      let rLeg = mat4Translate(base, 0.16, 0.45, 0);
      rLeg = mat4RotateX(rLeg, -swing);
      drawBox(mat4Scale(rLeg, 0.22, 0.9, 0.24), [0.22, 0.32, 0.58]);
    }

    drawBox(mat4Scale(mat4Translate(base, 0, 1.25 + seatDrop, 0), 0.66, 0.82, 0.4), v.shirt);
    drawBowTie(base, v.bowRole, 0, 1.54 + seatDrop, 0.23, 0.55);
    // When Mom is sitting & watching her Kid at the Fun Zone, she waves her arms up cheering!
    const cheerWave = v.watchingRide ? -Math.PI * 0.78 + Math.sin(state.time * 9 + v.x) * 0.35 : 0;
    let lArmV = mat4Translate(base, -0.44, 1.25 + seatDrop, 0);
    if (v.watchingRide) lArmV = mat4RotateX(lArmV, cheerWave);
    drawBox(mat4Scale(lArmV, 0.2, 0.72, 0.2), v.skin);
    let rArmV = mat4Translate(base, 0.44, 1.25 + seatDrop, 0);
    if (v.watchingRide) rArmV = mat4RotateX(rArmV, cheerWave);
    drawBox(mat4Scale(rArmV, 0.2, 0.72, 0.2), v.skin);

    const headMat = mat4Translate(base, 0, 1.95 + seatDrop, 0);
    drawBox(mat4Scale(headMat, 0.56, 0.56, 0.56), v.skin);
    drawEyes(headMat, 0.14, 0.05, 0.29, 0.12);
    drawBox(mat4Scale(mat4Translate(headMat, 0, -0.12, 0.29), 0.18, 0.05, 0.04), [0.65, 0.25, 0.25]);
    drawPersonHair(headMat, v.hairStyle, v.hairColor);

    if (v.balloonColor) {
      const floatY = 2.8 + Math.sin(state.time * 4 + v.x) * 0.15;
      drawBox(mat4Scale(mat4Translate(base, 0.5, 2.0, 0.1), 0.04, 1.2, 0.04), [0.95, 0.95, 0.95]);
      drawBox(mat4Scale(mat4Translate(base, 0.5, floatY, 0.1), 0.46, 0.54, 0.46), v.balloonColor);
    }
    if (v.hasIceCream) {
      drawBox(mat4Scale(mat4Translate(base, -0.48, 1.25, 0.24), 0.15, 0.26, 0.15), [0.86, 0.64, 0.34]);
      drawBox(mat4Scale(mat4Translate(base, -0.48, 1.44, 0.24), 0.22, 0.2, 0.22), [0.98, 0.6, 0.78]);
    }
    if (v.hasPopcorn) {
      const pm = mat4Translate(base, 0.48, 1.25, 0.28);
      drawBox(mat4Scale(pm, 0.3, 0.38, 0.3), [0.94, 0.18, 0.2]);
      drawBox(mat4Scale(mat4Translate(pm, 0, 0, 0.01), 0.1, 0.39, 0.32), [0.99, 0.99, 0.99]);
      drawBox(mat4Scale(mat4Translate(pm, -0.07, 0.23, 0.03), 0.14, 0.14, 0.14), [0.99, 0.93, 0.56]);
      drawBox(mat4Scale(mat4Translate(pm, 0.07, 0.25, -0.03), 0.15, 0.15, 0.15), [1.0, 0.96, 0.72]);
    }
    if (v.hasCottonCandy) {
      drawCyl(mat4Scale(mat4Translate(base, -0.48, 1.38, 0.26), 0.05, 0.5, 0.05), [0.98, 0.98, 0.98]);
      drawSphere(mat4Scale(mat4Translate(base, -0.48, 1.75, 0.26), 0.4, 0.46, 0.4), [1.0, 0.62, 0.84]);
    }
    if (v.stuffySpecies) {
      drawAnimal3D({
        speciesId: v.stuffySpecies,
        role: "baby",
        growth: 0.2 * sc,
        realScale: 1.0,
        isBird: false,
        x: v.x + Math.sin(v.yaw) * 0.42 * sc + Math.cos(v.yaw) * 0.32 * sc,
        y: (v.y || 0) + 1.05 * sc,
        z: v.z + Math.cos(v.yaw) * 0.42 * sc - Math.sin(v.yaw) * 0.32 * sc,
        yaw: v.yaw,
        walkPhase: 0,
        bounce: 0
      });
    }
  }

  // ========================
  // 20 Realistic & Cute 3D Animals (Front-Facing Eyes + Bow Ties on Body!)
  // ========================
  function getAnimalBase(a) {
    const jump = a.isBird ? 0 : Math.sin(Math.min(1, a.bounce) * Math.PI) * 0.55;
    const s = a.growth * a.realScale;
    let base = mat4Translate(mat4Identity(), a.x, a.y + jump, a.z);
    base = mat4RotateY(base, a.yaw);
    base = mat4Scale(base, s, s, s);
    return base;
  }

  function drawGiraffe3D(a) {
    const base = getAnimalBase(a);
    const coat = [0.92, 0.76, 0.34];
    const belly = [0.96, 0.9, 0.68];
    const spot = [0.46, 0.26, 0.1];
    const hoof = [0.2, 0.14, 0.1];
    const swing = Math.sin(a.walkPhase) * 0.26;

    [[-0.36, 0.72], [0.36, 0.72], [-0.36, -0.72], [0.36, -0.72]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.92, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.19, 1.84, 0.19), coat);
      drawSphere(mat4Scale(mat4Translate(lm, 0, -0.1, 0), 0.23, 0.22, 0.23), coat); // Knee joint
      drawCyl(mat4Scale(mat4Translate(lm, 0, -0.88, 0), 0.22, 0.18, 0.22), hoof);
    });

    // Organic rounded torso + sloped shoulders + belly + rounded spots
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.98, 0), 1.12, 1.02, 2.02), coat);
    drawSphere(mat4Scale(mat4Translate(base, 0, 2.18, 0.56), 0.95, 0.85, 0.95), coat);
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.62, 0), 0.88, 0.36, 1.68), belly);
    [[0.52, 2.08, 0.32], [0.5, 1.84, -0.35], [-0.52, 2.04, -0.2], [-0.5, 1.86, 0.4], [0.46, 2.18, -0.02], [-0.46, 2.18, 0.12]].forEach(([sx, sy, sz]) => {
      drawSphere(mat4Scale(mat4Translate(base, sx, sy, sz), 0.18, 0.3, 0.34), spot);
    });

    // Long slender cylindrical neck + spots + mane ridge
    let neck = mat4Translate(base, 0, 3.45, 0.76);
    neck = mat4RotateX(neck, 0.15);
    drawCyl(mat4Scale(neck, 0.38, 2.4, 0.4), coat);
    drawSphere(mat4Scale(mat4Translate(neck, 0.17, 0.42, 0.04), 0.14, 0.28, 0.24), spot);
    drawSphere(mat4Scale(mat4Translate(neck, -0.17, -0.18, 0.04), 0.14, 0.28, 0.24), spot);
    drawBox(mat4Scale(mat4Translate(neck, 0, 0, -0.22), 0.08, 2.15, 0.14), spot);

    // Sculpted giraffe head, tapered muzzle, ears, ossicones & smooth eyes
    const head = mat4Translate(base, 0, 4.65, 1.02);
    drawSphere(mat4Scale(head, 0.56, 0.52, 0.82), coat);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.08, 0.46), 0.38, 0.32, 0.46), [0.88, 0.75, 0.54]);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.05, 0.68), 0.22, 0.14, 0.1), [0.32, 0.22, 0.16]);
    drawEyes(head, 0.18, 0.1, 0.36, 0.14);
    drawSphere(mat4Scale(mat4Translate(head, 0.34, 0.18, -0.14), 0.28, 0.12, 0.16), coat);
    drawSphere(mat4Scale(mat4Translate(head, -0.34, 0.18, -0.14), 0.28, 0.12, 0.16), coat);
    drawCyl(mat4Scale(mat4Translate(head, 0.13, 0.36, -0.06), 0.07, 0.3, 0.07), coat);
    drawCyl(mat4Scale(mat4Translate(head, -0.13, 0.36, -0.06), 0.07, 0.3, 0.07), coat);
    drawSphere(mat4Scale(mat4Translate(head, 0.13, 0.52, -0.06), 0.11, 0.11, 0.11), spot);
    drawSphere(mat4Scale(mat4Translate(head, -0.13, 0.52, -0.06), 0.11, 0.11, 0.11), spot);
    drawCyl(mat4Scale(mat4Translate(base, 0, 1.65, -1.04), 0.08, 0.75, 0.08), coat);
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.24, -1.06), 0.18, 0.24, 0.18), spot);
    drawBowTie(base, a.role, 0, 2.25, 0.98, 0.92);
  }

  function drawHighlandCow3D(a) {
    const base = getAnimalBase(a);
    const ginger = [0.74, 0.36, 0.15];
    const shaggyDark = [0.58, 0.27, 0.1];
    const snoutCol = [0.88, 0.68, 0.54];
    const hornCol = [0.92, 0.88, 0.76];
    const hoof = [0.2, 0.15, 0.12];
    const swing = Math.sin(a.walkPhase) * 0.24;

    [[-0.46, 0.64], [0.46, 0.64], [-0.46, -0.64], [0.46, -0.64]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.48, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.3, 0.96, 0.3), shaggyDark);
      drawCyl(mat4Scale(mat4Translate(lm, 0, -0.44, 0), 0.32, 0.16, 0.32), hoof);
    });

    // Plush rounded shaggy Highland Cow barrel body & fur layers
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.26, 0), 1.44, 1.14, 2.15), ginger);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.92, 0), 1.48, 0.56, 1.92), shaggyDark);
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.54, 0.42), 1.28, 0.78, 1.15), ginger);

    const head = mat4Translate(base, 0, 1.52, 1.24);
    drawSphere(mat4Scale(head, 0.96, 0.9, 0.92), ginger);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.16, 0.44), 0.62, 0.42, 0.4), snoutCol);
    drawSphere(mat4Scale(mat4Translate(head, -0.14, -0.12, 0.62), 0.1, 0.08, 0.08), [0.3, 0.18, 0.14]);
    drawSphere(mat4Scale(mat4Translate(head, 0.14, -0.12, 0.62), 0.1, 0.08, 0.08), [0.3, 0.18, 0.14]);
    drawEyes(head, 0.24, 0.08, 0.42, 0.16);
    // Shaggy Highland bangs & floppy ears
    drawSphere(mat4Scale(mat4Translate(head, 0, 0.36, 0.32), 0.96, 0.38, 0.42), shaggyDark);
    drawSphere(mat4Scale(mat4Translate(head, -0.56, 0.14, -0.05), 0.34, 0.16, 0.22), shaggyDark);
    drawSphere(mat4Scale(mat4Translate(head, 0.56, 0.14, -0.05), 0.34, 0.16, 0.22), shaggyDark);
    // Curved cylindrical Highland horns!
    let hL = mat4RotateZ(mat4Translate(head, -0.64, 0.38, -0.02), Math.PI / 2 - 0.25);
    drawCyl(mat4Scale(hL, 0.14, 0.62, 0.14), hornCol);
    drawCyl(mat4Scale(mat4Translate(head, -0.94, 0.66, 0.04), 0.11, 0.48, 0.11), hornCol);
    let hR = mat4RotateZ(mat4Translate(head, 0.64, 0.38, -0.02), -Math.PI / 2 + 0.25);
    drawCyl(mat4Scale(hR, 0.14, 0.62, 0.14), hornCol);
    drawCyl(mat4Scale(mat4Translate(head, 0.94, 0.66, 0.04), 0.11, 0.48, 0.11), hornCol);
    drawCyl(mat4Scale(mat4Translate(base, 0, 1.15, -1.1), 0.12, 0.68, 0.12), shaggyDark);
    drawBowTie(base, a.role, 0, 1.0, 1.08, 0.95);
  }

  function drawGorilla3D(a) {
    const base = getAnimalBase(a);
    const charcoal = [0.17, 0.17, 0.19];
    const silver = [0.58, 0.6, 0.65];
    const face = [0.27, 0.25, 0.26];
    const swing = Math.sin(a.walkPhase) * 0.25;

    [[-0.44, -0.35], [0.44, -0.35]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.45, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.44, 0.9, 0.44), charcoal);
      drawSphere(mat4Scale(mat4Translate(lm, 0, -0.4, 0.08), 0.44, 0.22, 0.5), face);
    });
    [[-0.86, 0.54], [0.86, 0.54]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.72, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? -swing : swing);
      drawCyl(mat4Scale(lm, 0.48, 1.44, 0.48), charcoal);
      drawSphere(mat4Scale(mat4Translate(lm, 0, 0.66, 0), 0.56, 0.52, 0.52), charcoal); // Muscular shoulders
      drawSphere(mat4Scale(mat4Translate(lm, 0, -0.68, 0.06), 0.46, 0.26, 0.48), face);
    });
    // Massive muscular rounded chest & silverback saddle
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.4, 0.08), 1.82, 1.56, 1.72), charcoal);
    if (a.role === "boy") {
      drawSphere(mat4Scale(mat4Translate(base, 0, 1.48, -0.56), 1.58, 1.15, 0.68), silver);
    }
    const head = mat4Translate(base, 0, 2.28, 0.62);
    drawSphere(mat4Scale(head, 0.9, 0.92, 0.9), charcoal);
    drawSphere(mat4Scale(mat4Translate(head, 0, 0.36, -0.06), 0.56, 0.38, 0.56), charcoal); // Gorilla sagittal crest
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.08, 0.36), 0.66, 0.58, 0.38), face);
    drawEyes(head, 0.19, 0.08, 0.48, 0.16);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.16, 0.54), 0.28, 0.16, 0.14), [0.15, 0.14, 0.15]);
    drawBowTie(base, a.role, 0, 1.64, 0.94, 1.1);
  }

  function drawLion3D(a) {
    const base = getAnimalBase(a);
    const gold = [0.87, 0.65, 0.28];
    const belly = [0.95, 0.86, 0.64];
    const mane = [0.44, 0.22, 0.08];
    const swing = Math.sin(a.walkPhase) * 0.25;

    [[-0.4, 0.62], [0.4, 0.62], [-0.4, -0.62], [0.4, -0.62]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.48, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.28, 0.96, 0.28), gold);
      drawSphere(mat4Scale(mat4Translate(lm, 0, -0.44, 0.08), 0.34, 0.18, 0.38), belly);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.18, 0), 1.18, 0.96, 1.98), gold);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.84, 0), 0.94, 0.32, 1.56), belly);
    if (a.role === "boy") {
      drawSphere(mat4Scale(mat4Translate(base, 0, 1.48, 0.86), 1.44, 1.44, 0.96), mane);
    }
    const head = mat4Translate(base, 0, 1.48, 1.1);
    drawSphere(mat4Scale(head, 0.86, 0.82, 0.88), gold);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.1, 0.38), 0.48, 0.36, 0.38), belly);
    drawSphere(mat4Scale(mat4Translate(head, -0.34, 0.38, -0.05), 0.24, 0.24, 0.14), gold);
    drawSphere(mat4Scale(mat4Translate(head, 0.34, 0.38, -0.05), 0.24, 0.24, 0.14), gold);
    drawEyes(head, 0.21, 0.12, 0.39, 0.16);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.04, 0.56), 0.2, 0.14, 0.12), [0.28, 0.14, 0.1]);
    drawCyl(mat4Scale(mat4Translate(base, 0, 1.12, -1.08), 0.1, 0.72, 0.1), gold);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.74, -1.1), 0.26, 0.3, 0.26), mane);
    drawBowTie(base, a.role, 0, 0.95, 1.04, 0.9);
  }

  function drawZebra3D(a) {
    const base = getAnimalBase(a);
    const white = [0.95, 0.95, 0.96];
    const black = [0.12, 0.12, 0.14];
    const swing = Math.sin(a.walkPhase) * 0.28;

    [[-0.36, 0.66], [0.36, 0.66], [-0.36, -0.66], [0.36, -0.66]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.64, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.22, 1.28, 0.22), white);
      drawCyl(mat4Scale(mat4Translate(lm, 0, -0.58, 0), 0.25, 0.18, 0.25), black);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.44, 0), 1.06, 0.94, 1.98), white);
    [-0.55, -0.18, 0.18, 0.55].forEach((sz) => {
      drawCyl(mat4Scale(mat4Translate(base, 0, 1.46, sz), 1.06, 0.68, 0.16), black);
    });
    let neck = mat4RotateX(mat4Translate(base, 0, 2.08, 0.74), 0.22);
    drawCyl(mat4Scale(neck, 0.44, 0.98, 0.46), white);
    drawBox(mat4Scale(mat4Translate(neck, 0, 0.05, -0.26), 0.12, 0.92, 0.14), black);
    const head = mat4Translate(base, 0, 2.52, 1.04);
    drawSphere(mat4Scale(head, 0.54, 0.5, 0.88), white);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.06, 0.42), 0.38, 0.32, 0.28), black);
    drawSphere(mat4Scale(mat4Translate(head, -0.22, 0.32, -0.12), 0.12, 0.26, 0.12), white);
    drawSphere(mat4Scale(mat4Translate(head, 0.22, 0.32, -0.12), 0.12, 0.26, 0.12), white);
    drawEyes(head, 0.17, 0.1, 0.38, 0.14);
    drawBowTie(base, a.role, 0, 1.72, 1.02, 0.85);
  }

  function drawTiger3D(a) {
    const base = getAnimalBase(a);
    const orange = [0.91, 0.47, 0.14];
    const black = [0.12, 0.12, 0.14];
    const white = [0.96, 0.96, 0.96];
    const swing = Math.sin(a.walkPhase) * 0.25;

    [[-0.42, 0.62], [0.42, 0.62], [-0.42, -0.62], [0.42, -0.62]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.48, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.28, 0.96, 0.28), orange);
      drawSphere(mat4Scale(mat4Translate(lm, 0, -0.44, 0.08), 0.34, 0.18, 0.36), white);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.18, 0), 1.18, 0.94, 2.02), orange);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.84, 0), 0.94, 0.32, 1.62), white);
    [-0.5, -0.12, 0.26, 0.6].forEach((sz) => {
      drawCyl(mat4Scale(mat4Translate(base, 0, 1.24, sz), 1.18, 0.54, 0.14), black);
    });
    const head = mat4Translate(base, 0, 1.48, 1.1);
    drawSphere(mat4Scale(head, 0.88, 0.82, 0.88), orange);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.1, 0.38), 0.56, 0.36, 0.32), white);
    drawSphere(mat4Scale(mat4Translate(head, -0.34, 0.38, -0.05), 0.22, 0.22, 0.14), orange);
    drawSphere(mat4Scale(mat4Translate(head, 0.34, 0.38, -0.05), 0.22, 0.22, 0.14), orange);
    drawEyes(head, 0.21, 0.12, 0.39, 0.16);
    drawCyl(mat4Scale(mat4Translate(base, 0, 1.12, -1.1), 0.12, 0.78, 0.12), orange);
    drawBowTie(base, a.role, 0, 0.96, 1.04, 0.9);
  }

  function drawElephant3D(a) {
    const base = getAnimalBase(a);
    const gray = [0.56, 0.59, 0.63];
    const earCol = [0.5, 0.53, 0.58];
    const tusk = [0.96, 0.94, 0.86];
    const swing = Math.sin(a.walkPhase) * 0.2;

    [[-0.6, 0.74], [0.6, 0.74], [-0.6, -0.74], [0.6, -0.74]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.62, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.48, 1.24, 0.48), gray);
      drawCyl(mat4Scale(mat4Translate(lm, 0, -0.58, 0.04), 0.52, 0.14, 0.52), [0.46, 0.48, 0.52]);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.68, 0), 1.92, 1.58, 2.38), gray);
    const head = mat4Translate(base, 0, 1.9, 1.28);
    drawSphere(mat4Scale(head, 1.32, 1.24, 1.18), gray);
    drawEyes(head, 0.34, 0.18, 0.52, 0.2);
    // Big rounded sculpted elephant ears
    drawSphere(mat4Scale(mat4Translate(head, 0.86, 0.05, -0.14), 0.24, 1.15, 0.98), earCol);
    drawSphere(mat4Scale(mat4Translate(head, -0.86, 0.05, -0.14), 0.24, 1.15, 0.98), earCol);
    // Smooth curved ivory tusks
    let tL = mat4RotateX(mat4Translate(head, -0.34, -0.28, 0.66), Math.PI / 2 - 0.28);
    drawCyl(mat4Scale(tL, 0.13, 0.62, 0.13), tusk);
    let tR = mat4RotateX(mat4Translate(head, 0.34, -0.28, 0.66), Math.PI / 2 - 0.28);
    drawCyl(mat4Scale(tR, 0.13, 0.62, 0.13), tusk);
    // Multi-segment curved cylindrical trunk!
    drawCyl(mat4Scale(mat4RotateX(mat4Translate(head, 0, -0.32, 0.62), 0.25), 0.34, 0.72, 0.34), gray);
    drawCyl(mat4Scale(mat4RotateX(mat4Translate(head, 0, -0.92, 0.72), -0.15), 0.24, 0.68, 0.24), gray);
    drawBowTie(base, a.role, 0, 1.2, 1.34, 1.15);
  }

  function drawPenguin3D(a) {
    let base = getAnimalBase(a);
    base = mat4RotateZ(base, Math.sin(a.walkPhase) * 0.14);
    const black = [0.13, 0.15, 0.2];
    const white = [0.97, 0.98, 1.0];
    const orange = [0.96, 0.54, 0.12];

    drawSphere(mat4Scale(mat4Translate(base, -0.22, 0.08, 0.14), 0.28, 0.14, 0.42), orange);
    drawSphere(mat4Scale(mat4Translate(base, 0.22, 0.08, 0.14), 0.28, 0.14, 0.42), orange);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.84, 0), 0.92, 1.44, 0.8), black);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.78, 0.24), 0.68, 1.14, 0.48), white);
    const head = mat4Translate(base, 0, 1.66, 0.05);
    drawSphere(mat4Scale(head, 0.7, 0.66, 0.68), black);
    drawEyes(head, 0.18, 0.08, 0.3, 0.15);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.07, 0.42), 0.22, 0.15, 0.38), orange);
    drawSphere(mat4Scale(mat4RotateZ(mat4Translate(base, 0.52, 0.9, 0), -0.22), 0.18, 0.78, 0.34), black);
    drawSphere(mat4Scale(mat4RotateZ(mat4Translate(base, -0.52, 0.9, 0), 0.22), 0.18, 0.78, 0.34), black);
    drawBowTie(base, a.role, 0, 1.28, 0.42, 0.85);
  }

  function drawMonkey3D(a) {
    const base = getAnimalBase(a);
    const brown = [0.5, 0.3, 0.15];
    const tan = [0.88, 0.72, 0.52];
    const swing = Math.sin(a.walkPhase) * 0.32;

    [[-0.26, 0.14], [0.26, 0.14]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.38, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.22, 0.76, 0.22), brown);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.05, 0), 0.82, 0.94, 0.68), brown);
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.02, 0.24), 0.54, 0.66, 0.28), tan);
    drawCyl(mat4Scale(mat4Translate(base, -0.5, 1.0, 0.08), 0.18, 0.78, 0.18), brown);
    drawCyl(mat4Scale(mat4Translate(base, 0.5, 1.0, 0.08), 0.18, 0.78, 0.18), brown);
    drawCyl(mat4Scale(mat4RotateX(mat4Translate(base, 0, 0.95, -0.52), Math.PI / 2), 0.12, 0.65, 0.12), brown);
    drawCyl(mat4Scale(mat4Translate(base, 0, 1.32, -0.78), 0.12, 0.68, 0.12), brown);

    const head = mat4Translate(base, 0, 1.78, 0.06);
    drawSphere(mat4Scale(head, 0.72, 0.68, 0.68), brown);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.06, 0.26), 0.52, 0.44, 0.26), tan);
    drawSphere(mat4Scale(mat4Translate(head, -0.42, 0.04, 0), 0.26, 0.28, 0.14), tan);
    drawSphere(mat4Scale(mat4Translate(head, 0.42, 0.04, 0), 0.26, 0.28, 0.14), tan);
    drawEyes(head, 0.15, 0.08, 0.34, 0.14);
    drawBowTie(base, a.role, 0, 1.4, 0.36, 0.8);
  }

  function drawPolarBear3D(a) {
    const base = getAnimalBase(a);
    const white = [0.95, 0.97, 0.99];
    const swing = Math.sin(a.walkPhase) * 0.22;

    [[-0.5, 0.68], [0.5, 0.68], [-0.5, -0.68], [0.5, -0.68]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.52, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.42, 1.04, 0.42), white);
      drawSphere(mat4Scale(mat4Translate(lm, 0, -0.46, 0.08), 0.46, 0.2, 0.5), white);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.38, 0), 1.54, 1.24, 2.2), white);
    const head = mat4Translate(base, 0, 1.66, 1.2);
    drawSphere(mat4Scale(head, 0.94, 0.88, 1.02), white);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.1, 0.46), 0.48, 0.36, 0.42), white);
    drawSphere(mat4Scale(mat4Translate(head, -0.35, 0.42, -0.1), 0.26, 0.26, 0.18), white);
    drawSphere(mat4Scale(mat4Translate(head, 0.35, 0.42, -0.1), 0.26, 0.26, 0.18), white);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.06, 0.66), 0.22, 0.16, 0.14), [0.12, 0.12, 0.14]);
    drawEyes(head, 0.22, 0.14, 0.45, 0.16);
    drawBowTie(base, a.role, 0, 1.12, 1.12, 0.95);
  }

  function drawPanda3D(a) {
    const base = getAnimalBase(a);
    const white = [0.96, 0.96, 0.96];
    const black = [0.12, 0.12, 0.14];
    const swing = Math.sin(a.walkPhase) * 0.22;

    [[-0.44, 0.56], [0.44, 0.56], [-0.44, -0.56], [0.44, -0.56]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.45, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.38, 0.9, 0.38), black);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.2, 0), 1.44, 1.16, 1.88), white);
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.24, 0.44), 1.46, 1.18, 0.68), black);
    const head = mat4Translate(base, 0, 1.58, 1.04);
    drawSphere(mat4Scale(head, 0.98, 0.92, 0.92), white);
    drawSphere(mat4Scale(mat4Translate(head, -0.38, 0.44, 0), 0.3, 0.3, 0.2), black);
    drawSphere(mat4Scale(mat4Translate(head, 0.38, 0.44, 0), 0.3, 0.3, 0.2), black);
    drawSphere(mat4Scale(mat4Translate(head, -0.22, 0.1, 0.4), 0.28, 0.24, 0.14), black);
    drawSphere(mat4Scale(mat4Translate(head, 0.22, 0.1, 0.4), 0.28, 0.24, 0.14), black);
    drawEyes(head, 0.22, 0.1, 0.45, 0.13);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.1, 0.46), 0.22, 0.14, 0.14), black);
    drawBowTie(base, a.role, 0, 1.08, 0.96, 0.9);
  }

  function drawFlamingo3D(a) {
    const base = getAnimalBase(a);
    const pink = [0.98, 0.52, 0.68];
    const darkPink = [0.88, 0.36, 0.54];
    const swing = Math.sin(a.walkPhase) * 0.25;

    [[-0.16, 0], [0.16, 0]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.68, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.1, 1.36, 0.1), darkPink);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.48, 0), 0.78, 0.68, 1.18), pink);
    drawCyl(mat4Scale(mat4Translate(base, 0, 2.32, 0.38), 0.18, 1.24, 0.18), pink);
    const head = mat4Translate(base, 0, 2.95, 0.48);
    drawSphere(mat4Scale(head, 0.44, 0.4, 0.48), pink);
    drawEyes(head, 0.14, 0.06, 0.22, 0.12);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.08, 0.34), 0.16, 0.18, 0.34), [0.16, 0.16, 0.18]);
    drawBowTie(base, a.role, 0, 1.56, 0.58, 0.72);
  }

  function drawCrocodile3D(a) {
    const base = getAnimalBase(a);
    const green = [0.24, 0.54, 0.24];
    const dark = [0.16, 0.38, 0.16];
    const swing = Math.sin(a.walkPhase) * 0.25;

    [[-0.55, 0.7], [0.55, 0.7], [-0.55, -0.7], [0.55, -0.7]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.22, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.3, 0.44, 0.3), dark);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.48, 0), 1.12, 0.58, 2.45), green);
    [-1.4, -0.8, -0.2, 0.4].forEach((rz) => {
      drawSphere(mat4Scale(mat4Translate(base, 0, 0.78, rz), 0.32, 0.22, 0.32), dark);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.42, -1.72), 0.62, 0.38, 1.48), green);
    const head = mat4Translate(base, 0, 0.56, 1.52);
    drawSphere(mat4Scale(head, 0.86, 0.48, 1.32), green);
    drawEyes(head, 0.24, 0.14, 0.54, 0.16);
    drawBowTie(base, a.role, 0, 0.52, 1.12, 0.8);
  }

  function drawHippo3D(a) {
    const base = getAnimalBase(a);
    const hippoCol = [0.54, 0.46, 0.54];
    const swing = Math.sin(a.walkPhase) * 0.2;

    [[-0.58, 0.7], [0.58, 0.7], [-0.58, -0.7], [0.58, -0.7]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.42, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.48, 0.84, 0.48), hippoCol);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.24, 0), 1.84, 1.38, 2.38), hippoCol);
    const head = mat4Translate(base, 0, 1.38, 1.38);
    drawSphere(mat4Scale(head, 1.28, 1.02, 1.32), hippoCol);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.1, 0.48), 1.12, 0.72, 0.68), [0.6, 0.5, 0.58]);
    drawSphere(mat4Scale(mat4Translate(head, -0.42, 0.48, -0.2), 0.22, 0.22, 0.16), hippoCol);
    drawSphere(mat4Scale(mat4Translate(head, 0.42, 0.48, -0.2), 0.22, 0.22, 0.16), hippoCol);
    drawEyes(head, 0.34, 0.24, 0.56, 0.18);
    drawBowTie(base, a.role, 0, 0.88, 1.22, 1.05);
  }

  function drawKangaroo3D(a) {
    const base = getAnimalBase(a);
    const tan = [0.76, 0.52, 0.3];
    const belly = [0.92, 0.82, 0.66];
    const hop = Math.abs(Math.sin(a.walkPhase)) * 0.35;

    const bodyBase = mat4Translate(base, 0, hop, 0);
    drawSphere(mat4Scale(mat4Translate(bodyBase, -0.34, 0.12, 0.2), 0.24, 0.2, 0.76), tan);
    drawSphere(mat4Scale(mat4Translate(bodyBase, 0.34, 0.12, 0.2), 0.24, 0.2, 0.76), tan);
    drawSphere(mat4Scale(mat4Translate(bodyBase, -0.34, 0.58, -0.05), 0.36, 0.88, 0.48), tan);
    drawSphere(mat4Scale(mat4Translate(bodyBase, 0.34, 0.58, -0.05), 0.36, 0.88, 0.48), tan);
    drawSphere(mat4Scale(mat4Translate(bodyBase, 0, 1.25, 0.08), 0.94, 1.24, 0.96), tan);
    drawSphere(mat4Scale(mat4Translate(bodyBase, 0, 1.12, 0.42), 0.64, 0.72, 0.26), belly);
    drawCyl(mat4Scale(mat4RotateX(mat4Translate(bodyBase, 0, 0.55, -0.86), Math.PI / 2 - 0.15), 0.28, 1.55, 0.28), tan);
    const head = mat4Translate(bodyBase, 0, 2.08, 0.38);
    drawSphere(mat4Scale(head, 0.56, 0.54, 0.78), tan);
    drawSphere(mat4Scale(mat4Translate(head, -0.18, 0.46, -0.08), 0.16, 0.48, 0.14), tan);
    drawSphere(mat4Scale(mat4Translate(head, 0.18, 0.46, -0.08), 0.16, 0.48, 0.14), tan);
    drawEyes(head, 0.16, 0.08, 0.35, 0.14);
    drawBowTie(bodyBase, a.role, 0, 1.62, 0.56, 0.8);
  }

  function drawRhino3D(a) {
    const base = getAnimalBase(a);
    const gray = [0.48, 0.5, 0.52];
    const horn = [0.88, 0.86, 0.78];
    const swing = Math.sin(a.walkPhase) * 0.2;

    [[-0.56, 0.74], [0.56, 0.74], [-0.56, -0.74], [0.56, -0.74]].forEach(([lx, lz], idx) => {
      let lm = mat4Translate(base, lx, 0.48, lz);
      lm = mat4RotateX(lm, idx % 2 === 0 ? swing : -swing);
      drawCyl(mat4Scale(lm, 0.46, 0.96, 0.46), gray);
    });
    drawSphere(mat4Scale(mat4Translate(base, 0, 1.32, 0), 1.72, 1.32, 2.42), gray);
    const head = mat4Translate(base, 0, 1.42, 1.44);
    drawSphere(mat4Scale(head, 1.08, 0.96, 1.34), gray);
    drawEyes(head, 0.3, 0.18, 0.56, 0.17);
    drawCyl(mat4Scale(mat4RotateX(mat4Translate(head, 0, 0.38, 0.52), 0.22), 0.22, 0.66, 0.22), horn);
    drawCyl(mat4Scale(mat4Translate(head, 0, 0.24, 0.18), 0.18, 0.36, 0.18), horn);
    drawBowTie(base, a.role, 0, 0.92, 1.26, 1.0);
  }

  function drawBird3D(a, bodyCol, wingCol, chestCol, beakCol, beakLen = 0.36, earTufts = false, whiteHead = false) {
    const base = getAnimalBase(a);
    const flap = Math.sin(a.walkPhase * 2.8) * 0.65;

    drawSphere(mat4Scale(mat4Translate(base, 0, 0.52, 0), 0.72, 0.78, 1.02), bodyCol);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.46, 0.3), 0.52, 0.6, 0.38), chestCol);
    drawSphere(mat4Scale(mat4Translate(base, 0, 0.42, -0.68), 0.4, 0.14, 0.72), wingCol);

    let lWing = mat4Translate(base, -0.4, 0.62, 0);
    lWing = mat4RotateZ(lWing, flap);
    drawSphere(mat4Scale(mat4Translate(lWing, -0.36, 0, 0), 0.82, 0.12, 0.58), wingCol);

    let rWing = mat4Translate(base, 0.4, 0.62, 0);
    rWing = mat4RotateZ(rWing, -flap);
    drawSphere(mat4Scale(mat4Translate(rWing, 0.36, 0, 0), 0.82, 0.12, 0.58), wingCol);

    const head = mat4Translate(base, 0, 1.06, 0.24);
    drawSphere(mat4Scale(head, 0.6, 0.56, 0.6), whiteHead ? [0.97, 0.97, 0.98] : bodyCol);
    drawEyes(head, 0.17, 0.08, 0.27, 0.16);
    drawSphere(mat4Scale(mat4Translate(head, 0, -0.06, 0.3 + beakLen * 0.42), 0.22, 0.2, beakLen + 0.12), beakCol);
    if (earTufts) {
      drawSphere(mat4Scale(mat4Translate(head, -0.22, 0.32, 0), 0.14, 0.24, 0.14), wingCol);
      drawSphere(mat4Scale(mat4Translate(head, 0.22, 0.32, 0), 0.14, 0.24, 0.14), wingCol);
    }
    drawBowTie(base, a.role, 0, 0.74, 0.5, 0.72);
  }

  function drawAnimal3D(a) {
    switch (a.speciesId) {
      case "giraffe": drawGiraffe3D(a); break;
      case "highlandcow": drawHighlandCow3D(a); break;
      case "gorilla": drawGorilla3D(a); break;
      case "lion": drawLion3D(a); break;
      case "zebra": drawZebra3D(a); break;
      case "tiger": drawTiger3D(a); break;
      case "elephant": drawElephant3D(a); break;
      case "penguin": drawPenguin3D(a); break;
      case "monkey": drawMonkey3D(a); break;
      case "polarbear": drawPolarBear3D(a); break;
      case "panda": drawPanda3D(a); break;
      case "flamingo": drawFlamingo3D(a); break;
      case "crocodile": drawCrocodile3D(a); break;
      case "hippo": drawHippo3D(a); break;
      case "kangaroo": drawKangaroo3D(a); break;
      case "rhino": drawRhino3D(a); break;
      case "parrot":
        drawBird3D(a, [0.9, 0.18, 0.18], [0.16, 0.52, 0.92], [0.98, 0.84, 0.16], [0.95, 0.72, 0.16], 0.32, false, false);
        break;
      case "owl":
        drawBird3D(a, [0.58, 0.42, 0.28], [0.42, 0.28, 0.18], [0.92, 0.86, 0.76], [0.92, 0.68, 0.18], 0.24, true, false);
        break;
      case "toucan":
        drawBird3D(a, [0.14, 0.14, 0.16], [0.18, 0.18, 0.22], [0.98, 0.94, 0.26], [0.98, 0.54, 0.12], 0.62, false, false);
        break;
      case "eagle":
        drawBird3D(a, [0.36, 0.24, 0.14], [0.28, 0.18, 0.1], [0.36, 0.24, 0.14], [0.98, 0.78, 0.16], 0.34, false, true);
        break;
    }
  }

  // ========================
  // HUGE Realistic 🎪 FUN PARK (Boardwalk, Roller Coaster, Water Slides, Ferris Wheel, Carousel, Popcorn!)
  // ========================
  function getCoasterPoint(t) {
    const ang = t * Math.PI * 2;
    const rx = 7.2, rz = 13.5;
    const x = 62 + Math.cos(ang) * rx;
    const z = -42 + Math.sin(ang) * rz;
    // Realistic giant climb hill + thrilling fast drop + camelback second hill!
    const y = 2.0 + Math.pow(Math.max(0, Math.sin(ang)), 1.5) * 10.0 + Math.pow(Math.max(0, -Math.sin(ang)), 1.6) * 5.2;
    const angNext = (t + 0.008) * Math.PI * 2;
    const nx = 62 + Math.cos(angNext) * rx;
    const nz = -42 + Math.sin(angNext) * rz;
    const yaw = Math.atan2(nx - x, nz - z);
    return { x, y, z, yaw };
  }

  function drawFunAttractions() {
    // HUGE Realistic Paved Boardwalk Plaza Floor with curb trim & streetlamps!
    drawWorldBox(FUN_ZONE.x, 0.04, FUN_ZONE.z, FUN_ZONE.w, 0.08, FUN_ZONE.d, [0.82, 0.8, 0.76]);
    drawWorldBox(FUN_ZONE.x, 0.07, FUN_ZONE.z, FUN_ZONE.w - 1.6, 0.06, FUN_ZONE.d - 1.6, [0.88, 0.86, 0.82]);
    // Realistic park streetlamps along the boardwalk
    [-6, -20, -34, -48, -62].forEach((lz) => {
      drawWorldBox(36.8, 2.2, lz, 0.22, 4.4, 0.22, [0.22, 0.24, 0.28]);
      drawWorldBox(36.8, 4.5, lz, 0.6, 0.6, 0.6, [1.0, 0.94, 0.65]);
      drawWorldBox(86.5, 2.2, lz, 0.22, 4.4, 0.22, [0.22, 0.24, 0.28]);
      drawWorldBox(86.5, 4.5, lz, 0.6, 0.6, 0.6, [1.0, 0.94, 0.65]);
    });
    // Dedicated 3D Wooden Spectator Benches where Moms SIT and watch their Kids!
    Object.values(MOM_BENCHES).forEach((b) => {
      let bm = mat4RotateY(mat4Translate(mat4Identity(), b.x, 0, b.z), b.yaw);
      drawBox(mat4Scale(mat4Translate(bm, 0, 0.5, 0), 2.4, 0.16, 0.78), [0.62, 0.38, 0.16]);       // Seat slats
      drawBox(mat4Scale(mat4Translate(bm, 0, 0.92, -0.34), 2.4, 0.66, 0.14), [0.56, 0.34, 0.14]); // Backrest
      drawBox(mat4Scale(mat4Translate(bm, -1.0, 0.25, 0), 0.16, 0.5, 0.68), [0.24, 0.26, 0.3]);   // Left leg
      drawBox(mat4Scale(mat4Translate(bm, 1.0, 0.25, 0), 0.16, 0.5, 0.68), [0.24, 0.26, 0.3]);    // Right leg
      drawBox(mat4Scale(mat4Translate(bm, -1.16, 0.68, 0), 0.12, 0.12, 0.72), [0.24, 0.26, 0.3]); // Left armrest
      drawBox(mat4Scale(mat4Translate(bm, 1.16, 0.68, 0), 0.12, 0.12, 0.72), [0.24, 0.26, 0.3]);  // Right armrest
    });
    // Colorful Fun Park Entrance Archway facing the zoo (x = 35.2, z = -16.5)
    drawWorldBox(35.2, 2.5, -19.5, 0.7, 5.0, 0.7, [0.96, 0.34, 0.56]);
    drawWorldBox(35.2, 2.5, -13.5, 0.7, 5.0, 0.7, [0.22, 0.68, 0.98]);
    drawWorldBox(35.2, 5.1, -16.5, 0.9, 1.0, 7.2, [1.0, 0.82, 0.18]);

    // 1. REALISTIC 3D MERRY-GO-ROUND / ANIMAL CAROUSEL (x = 41, z = -9)
    const cx = 41, cz = -9;
    // Stepped wooden deck + brass perimeter trim
    drawWorldBox(cx, 0.16, cz, 6.4, 0.32, 6.4, [0.58, 0.38, 0.2]);
    drawWorldBox(cx, 0.36, cz, 5.8, 0.16, 5.8, [0.92, 0.78, 0.36]);
    // Ornate mirrored center column
    drawWorldBox(cx, 2.35, cz, 0.9, 4.0, 0.9, [0.96, 0.84, 0.42]);
    drawWorldBox(cx, 2.35, cz, 1.0, 2.8, 1.0, [0.85, 0.92, 0.98]);
    // Striped red & white scalloped canopy + warm marquee bulbs + golden finial spire!
    drawWorldBox(cx, 4.55, cz, 6.6, 0.48, 6.6, [0.86, 0.18, 0.22], state.carouselAngle);
    drawWorldBox(cx, 5.05, cz, 4.8, 0.55, 4.8, [0.98, 0.96, 0.92], state.carouselAngle);
    drawWorldBox(cx, 5.55, cz, 2.8, 0.55, 2.8, [0.86, 0.18, 0.22], state.carouselAngle);
    drawWorldBox(cx, 6.1, cz, 0.65, 0.85, 0.65, [1.0, 0.82, 0.18], state.carouselAngle);
    for (let b = 0; b < 8; b++) {
      const ba = state.carouselAngle + (b * Math.PI) / 4;
      drawWorldBox(cx + Math.cos(ba) * 3.1, 4.4, cz + Math.sin(ba) * 3.1, 0.22, 0.22, 0.22, [1.0, 0.95, 0.6]);
    }
    const carouselAnimals = [state.player.carouselAnimal || "giraffe", "lion", "zebra", "elephant"];
    for (let i = 0; i < 4; i++) {
      const ang = state.carouselAngle + (i * Math.PI) / 2;
      const hx = cx + Math.cos(ang) * 2.2;
      const hz = cz + Math.sin(ang) * 2.2;
      const bob = state.carouselStopped ? 0 : Math.sin(state.time * 3.5 + i) * 0.22;
      drawWorldBox(hx, 2.35, hz, 0.12, 4.0, 0.12, [0.98, 0.84, 0.24]);
      drawAnimal3D({
        speciesId: carouselAnimals[i],
        role: i % 2 === 0 ? "boy" : "girl",
        growth: 0.48,
        realScale: 1.0,
        isBird: false,
        x: hx,
        y: 0.85 + bob,
        z: hz,
        yaw: -ang,
        walkPhase: 0,
        bounce: 0
      });
    }

    // 2. REALISTIC GIANT 3D FERRIS WHEEL (x = 50, z = -30, double-rim steel wheel + loading platform!)
    const wx = 50, wy = 8.4, wz = -30, wRad = 6.2;
    // Raised wooden loading platform at the bottom with safety railings
    drawWorldBox(wx, 0.35, wz, 4.8, 0.7, 5.2, [0.58, 0.4, 0.22]);
    drawWorldBox(wx - 2.3, 1.0, wz, 0.16, 0.8, 5.2, [0.3, 0.34, 0.4]);
    // Cross-braced steel A-frame support towers on both sides
    [-1.6, 1.6].forEach((ox) => {
      let legF = mat4Translate(mat4Identity(), wx + ox, 4.3, wz + 2.0);
      legF = mat4RotateX(legF, -0.22);
      drawBox(mat4Scale(legF, 0.46, 9.0, 0.46), [0.85, 0.2, 0.26]);
      let legB = mat4Translate(mat4Identity(), wx + ox, 4.3, wz - 2.0);
      legB = mat4RotateX(legB, 0.22);
      drawBox(mat4Scale(legB, 0.46, 9.0, 0.46), [0.85, 0.2, 0.26]);
      drawWorldBox(wx + ox, 4.2, wz, 0.24, 0.24, 3.8, [0.78, 0.8, 0.84]);
    });
    drawWorldBox(wx, wy, wz, 4.0, 0.75, 0.75, [1.0, 0.82, 0.18]);
    const gondolaCols = [
      [0.98, 0.36, 0.42], [0.24, 0.68, 0.98], [0.98, 0.78, 0.18], [0.58, 0.38, 0.96],
      [0.24, 0.8, 0.52], [0.98, 0.52, 0.22], [0.96, 0.42, 0.74], [0.22, 0.78, 0.88]
    ];
    for (let i = 0; i < 8; i++) {
      const ang = state.ferrisAngle + (i * Math.PI) / 4;
      const gy = wy + Math.sin(ang) * wRad;
      const gz = wz + Math.cos(ang) * wRad;
      // Dual front & back spokes + outer rim segments
      [-0.85, 0.85].forEach((ox) => {
        let spk = mat4Translate(mat4Identity(), wx + ox, wy + Math.sin(ang) * (wRad * 0.5), wz + Math.cos(ang) * (wRad * 0.5));
        spk = mat4RotateX(spk, -ang);
        drawBox(mat4Scale(spk, 0.16, 0.16, wRad), [0.96, 0.96, 0.98]);
      });
      const nextAng = state.ferrisAngle + ((i + 1) * Math.PI) / 4;
      const ny = wy + Math.sin(nextAng) * wRad;
      const nz = wz + Math.cos(nextAng) * wRad;
      [-0.85, 0.85].forEach((ox) => {
        let rim = mat4Translate(mat4Identity(), wx + ox, (gy + ny) * 0.5, (gz + nz) * 0.5);
        rim = mat4RotateX(rim, -Math.atan2(ny - gy, nz - gz));
        drawBox(mat4Scale(rim, 0.16, 0.18, 4.8), [0.96, 0.82, 0.24]);
      });
      // Realistic hanging gondola with bench, side bars, and canopy roof!
      drawWorldBox(wx, gy - 0.65, gz, 1.9, 0.85, 1.5, gondolaCols[i]);
      drawWorldBox(wx, gy + 0.42, gz, 2.0, 0.16, 1.6, [0.98, 0.98, 0.98]);
      drawWorldBox(wx - 0.85, gy - 0.1, gz, 0.1, 1.0, 0.1, [0.3, 0.34, 0.4]);
      drawWorldBox(wx + 0.85, gy - 0.1, gz, 0.1, 1.0, 0.1, [0.3, 0.34, 0.4]);
    }

    // 3. Giant 3D Bouncy Trampoline (x = 50, z = -9)
    const tx = 50, tz = -9;
    drawWorldBox(tx, 0.45, tz, 4.4, 0.35, 4.4, [0.16, 0.52, 0.95]);
    drawWorldBox(tx, 0.55, tz, 3.6, 0.22, 3.6, [0.14, 0.16, 0.22]);
    [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]].forEach(([lx, lz]) => {
      drawWorldBox(tx + lx, 0.22, tz + lz, 0.24, 0.44, 0.24, [0.98, 0.82, 0.16]);
    });

    // 4. Giant 3D Playground Slide (x = 41, z = -22)
    const sx = 41, sz = -22;
    drawWorldBox(sx - 1.2, 1.5, sz, 1.4, 3.0, 1.4, [0.96, 0.76, 0.18]);
    drawWorldBox(sx - 1.2, 3.2, sz, 1.8, 0.5, 1.8, [0.92, 0.26, 0.28]);
    let slideMat = mat4Translate(mat4Identity(), sx + 0.8, 1.35, sz);
    slideMat = mat4RotateZ(slideMat, -0.62);
    drawBox(mat4Scale(slideMat, 3.4, 0.2, 1.1), [0.2, 0.68, 0.96]);

    // 5. Floating 3D Balloon Stand (x = 39, z = -16)
    const bx = 39, bz = -16;
    drawWorldBox(bx, 0.65, bz, 1.6, 1.3, 1.2, [0.96, 0.58, 0.16]);
    const bCols = [[0.96, 0.24, 0.3], [0.22, 0.66, 0.98], [0.98, 0.84, 0.18], [0.76, 0.32, 0.96]];
    bCols.forEach((col, i) => {
      const floatY = 2.6 + Math.sin(state.time * 3 + i) * 0.2;
      drawWorldBox(bx - 0.6 + i * 0.4, floatY, bz, 0.48, 0.58, 0.48, col);
      drawWorldBox(bx - 0.6 + i * 0.4, 1.9, bz, 0.05, 1.2, 0.05, [0.96, 0.96, 0.96]);
    });

    // 6. Ice Cream Stand (x = 49, z = -16)
    const ix = 49, iz = -16;
    drawWorldBox(ix, 0.65, iz, 1.8, 1.2, 1.2, [0.98, 0.94, 0.96]);
    drawWorldBox(ix, 2.3, iz, 2.4, 0.38, 1.6, [0.96, 0.42, 0.68]);
    drawWorldBox(ix, 1.5, iz, 0.16, 1.4, 0.16, [0.9, 0.9, 0.9]);

    // 7. Realistic Popcorn Machine Stand with VISIBLE popping 3D popcorn kernels! (x = 49, z = -21.5)
    const px = 49, pz = -21.5;
    drawWorldBox(px, 0.65, pz, 1.8, 1.2, 1.3, [0.9, 0.18, 0.2]);
    drawWorldBox(px, 0.65, pz + 0.66, 0.55, 1.2, 0.04, [0.99, 0.99, 0.99]);
    // Glass case + golden popcorn pile + jumping popping kernels!
    drawWorldBox(px, 1.42, pz, 1.35, 0.36, 0.95, [0.99, 0.93, 0.54]);
    for (let k = 0; k < 6; k++) {
      const kx = px - 0.45 + (k % 3) * 0.45;
      const kz = pz - 0.2 + Math.floor(k / 3) * 0.4;
      const ky = 1.65 + Math.abs(Math.sin(state.time * 8 + k * 1.4)) * 0.65;
      drawWorldBox(kx, ky, kz, 0.2, 0.2, 0.2, [1.0, 0.96, 0.66]);
    }
    drawWorldBox(px, 2.5, pz, 2.0, 0.35, 1.5, [0.9, 0.18, 0.2]);
    drawWorldBox(px - 0.8, 1.8, pz - 0.55, 0.1, 1.3, 0.1, [0.96, 0.84, 0.22]);
    drawWorldBox(px + 0.8, 1.8, pz - 0.55, 0.1, 1.3, 0.1, [0.96, 0.84, 0.22]);
    drawWorldBox(px - 0.8, 1.8, pz + 0.55, 0.1, 1.3, 0.1, [0.96, 0.84, 0.22]);
    drawWorldBox(px + 0.8, 1.8, pz + 0.55, 0.1, 1.3, 0.1, [0.96, 0.84, 0.22]);

    // 11. 🎢 REALISTIC MEGA 3D ROLLER COASTER (dual steel rails, loading station & realistic cars!)
    // Roller Coaster Boarding Station at (x = 69.2, z = -42)
    drawWorldBox(69.2, 0.9, -42, 4.4, 1.8, 7.0, [0.56, 0.38, 0.2]);
    drawWorldBox(69.2, 4.4, -42, 4.8, 0.4, 7.4, [0.86, 0.2, 0.24]);
    [[-2.0, -3.2], [2.0, -3.2], [-2.0, 3.2], [2.0, 3.2]].forEach(([px2, pz2]) => {
      drawWorldBox(69.2 + px2, 2.9, -42 + pz2, 0.26, 3.0, 0.26, [0.32, 0.36, 0.42]);
    });
    const coasterSegments = 38;
    for (let i = 0; i < coasterSegments; i++) {
      const t1 = i / coasterSegments;
      const t2 = (i + 1) / coasterSegments;
      const p1 = getCoasterPoint(t1);
      const p2 = getCoasterPoint(t2);
      const mx = (p1.x + p2.x) * 0.5;
      const my = (p1.y + p2.y) * 0.5;
      const mz = (p1.z + p2.z) * 0.5;
      const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y, p2.z - p1.z);
      const yaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);
      const nx = Math.cos(yaw) * 0.55;
      const nz = -Math.sin(yaw) * 0.55;
      // Dual parallel steel rails + cross-tie spine
      drawWorldBox(mx - nx, my, mz - nz, 0.18, 0.22, segLen + 0.18, [0.88, 0.2, 0.22], yaw);
      drawWorldBox(mx + nx, my, mz + nz, 0.18, 0.22, segLen + 0.18, [0.88, 0.2, 0.22], yaw);
      drawWorldBox(mx, my - 0.14, mz, 1.3, 0.14, 0.26, [0.28, 0.32, 0.38], yaw);
      if (i % 3 === 0) {
        drawWorldBox(p1.x, p1.y * 0.5, p1.z, 0.4, p1.y, 0.4, [0.34, 0.38, 0.44]);
      }
    }
    const cCars = [0, -0.024, -0.048];
    const cCols = [[0.98, 0.78, 0.14], [0.22, 0.68, 0.98], [0.96, 0.34, 0.58]];
    cCars.forEach((off, idx) => {
      const cp = getCoasterPoint((state.coasterProgress + off + 1) % 1);
      drawWorldBox(cp.x, cp.y + 0.52, cp.z, 1.38, 0.65, 2.2, cCols[idx], cp.yaw);
      // Realistic seat backs & safety lap bar
      drawWorldBox(cp.x, cp.y + 0.95, cp.z, 1.24, 0.42, 0.3, [0.18, 0.18, 0.22], cp.yaw);
    });

    // 12. 🌊 REALISTIC GIANT 3D WATER SLIDES & TILED SPLASH POOL (x = 62, z = -12)!
    drawWorldBox(62, 0.22, -6.5, 9.8, 0.44, 8.8, [0.88, 0.9, 0.94]);
    drawWorldBox(62, 0.36, -6.5, 8.6, 0.24, 7.6, [0.14, 0.74, 0.98]);
    // Water Slide Tower with realistic stepped staircase & top safety railings!
    drawWorldBox(62, 3.7, -18, 5.2, 7.4, 3.6, [0.64, 0.48, 0.32]);
    drawWorldBox(62, 7.55, -18, 5.8, 0.32, 4.2, [0.2, 0.64, 0.96]);
    drawWorldBox(62, 8.3, -20.0, 5.8, 0.16, 0.16, [0.96, 0.96, 0.98]);
    for (let st = 0; st < 8; st++) {
      drawWorldBox(58.4, 0.5 + st * 0.9, -15.5 - st * 0.5, 1.4, 0.26, 0.6, [0.76, 0.58, 0.36]);
    }
    // Dual U-shaped half-pipe water flumes (with raised side walls + flowing water channel!)
    for (let s = 0; s < 10; s++) {
      const f = s / 9;
      const sz2 = -16.5 + f * 9.0;
      const sy2 = 7.2 - f * 6.4;
      const wave = Math.sin(f * Math.PI) * 1.1;
      [60.2 - wave, 63.8 + wave].forEach((sx2, idx) => {
        const flumeCol = idx === 0 ? [0.12, 0.78, 0.86] : [0.96, 0.58, 0.14];
        drawWorldBox(sx2, sy2, sz2, 1.65, 0.22, 1.38, flumeCol);
        drawWorldBox(sx2 - 0.78, sy2 + 0.32, sz2, 0.16, 0.55, 1.38, flumeCol);
        drawWorldBox(sx2 + 0.78, sy2 + 0.32, sz2, 0.16, 0.55, 1.38, flumeCol);
        drawWorldBox(sx2, sy2 + 0.14, sz2, 1.32, 0.1, 1.38, [0.58, 0.94, 1.0]);
      });
    }
    for (let d = 0; d < 5; d++) {
      const dy = 0.7 + Math.abs(Math.sin(state.time * 6 + d * 1.3)) * 1.1;
      drawWorldBox(59.8 + d * 1.1, dy, -7.2, 0.32, 0.32, 0.32, [0.78, 0.96, 1.0]);
    }

    // 8. 🧸 STUFFY GIFT SHOP Stand with cute plushies on display (x = 39, z = -27.5)!
    const stx = 39, stz = -27.5;
    drawWorldBox(stx, 0.65, stz, 2.6, 1.2, 1.5, [0.68, 0.36, 0.92]);
    drawWorldBox(stx, 2.6, stz, 3.0, 0.4, 1.9, [0.98, 0.82, 0.22]);
    drawWorldBox(stx - 1.1, 1.6, stz, 0.16, 2.0, 0.16, [0.96, 0.96, 0.96]);
    drawWorldBox(stx + 1.1, 1.6, stz, 0.16, 2.0, 0.16, [0.96, 0.96, 0.96]);
    ["giraffe", "panda", "penguin"].forEach((sid, idx) => {
      drawAnimal3D({
        speciesId: sid, role: "baby", growth: 0.24, realScale: 1.0, isBird: false,
        x: stx - 0.75 + idx * 0.75, y: 1.28, z: stz, yaw: 0, walkPhase: 0, bounce: 0
      });
    });

    // 9. Sparkling 3D Splash Fountain (x = 41, z = -34)
    const fx = 41, fz = -34;
    drawWorldBox(fx, 0.35, fz, 4.2, 0.7, 4.2, [0.82, 0.84, 0.88]);
    drawWorldBox(fx, 0.65, fz, 3.4, 0.25, 3.4, [0.22, 0.74, 0.98]);
    drawWorldBox(fx, 1.4, fz, 0.7, 1.6, 0.7, [0.84, 0.86, 0.9]);
    for (let i = 0; i < 4; i++) {
      const dropY = 2.1 + Math.abs(Math.sin(state.time * 5 + i * 1.5)) * 1.1;
      const ang = i * (Math.PI / 2) + state.time;
      drawWorldBox(fx + Math.cos(ang) * 0.55, dropY, fz + Math.sin(ang) * 0.55, 0.28, 0.28, 0.28, [0.58, 0.9, 1.0]);
    }

    // 10. 🚀 REALISTIC Wave Swinger / Flying Swings Ride (x = 50, z = -43)
    const swx = 50, swz = -43;
    const swingOut = state.swingsStopped ? 2.1 : 3.0;
    const chairY = state.swingsStopped ? 1.35 : 2.75;
    drawWorldBox(swx, 0.18, swz, 5.6, 0.36, 5.6, [0.58, 0.38, 0.2]);
    drawWorldBox(swx, 2.75, swz, 0.82, 5.2, 0.82, [0.22, 0.62, 0.94]);
    drawWorldBox(swx, 5.5, swz, 5.0, 0.55, 5.0, [0.96, 0.52, 0.16], state.swingsAngle);
    drawWorldBox(swx, 6.0, swz, 3.0, 0.5, 3.0, [0.98, 0.96, 0.92], state.swingsAngle);
    for (let i = 0; i < 6; i++) {
      const ang = state.swingsAngle + (i * Math.PI) / 3;
      const sx2 = swx + Math.cos(ang) * swingOut;
      const sz2 = swz + Math.sin(ang) * swingOut;
      drawWorldBox(sx2, chairY, sz2, 0.7, 0.22, 0.7, [0.98, 0.84, 0.18], -ang);
      drawWorldBox((swx + sx2) * 0.5, (5.3 + chairY) * 0.5, (swz + sz2) * 0.5, 0.07, 5.3 - chairY, 0.07, [0.85, 0.88, 0.92]);
    }

    // 13. 🏰 GIANT 3D BOUNCY CASTLE filling the back-left Fun Zone (x = 42, z = -50)!
    const bcx = 42, bcz = -50;
    drawWorldBox(bcx, 0.45, bcz, 8.2, 0.9, 8.2, [0.96, 0.78, 0.18]); // Bouncy cushion floor
    drawWorldBox(bcx, 2.0, bcz - 3.8, 8.2, 2.6, 0.7, [0.2, 0.62, 0.96]); // Back wall
    drawWorldBox(bcx - 3.8, 2.0, bcz, 0.7, 2.6, 8.2, [0.94, 0.28, 0.42]); // Left wall
    drawWorldBox(bcx + 3.8, 2.0, bcz, 0.7, 2.6, 8.2, [0.94, 0.28, 0.42]); // Right wall
    // Front wall with arched entrance opening
    drawWorldBox(bcx - 2.6, 2.0, bcz + 3.8, 2.8, 2.6, 0.7, [0.62, 0.34, 0.94]);
    drawWorldBox(bcx + 2.6, 2.0, bcz + 3.8, 2.8, 2.6, 0.7, [0.62, 0.34, 0.94]);
    drawWorldBox(bcx, 3.1, bcz + 3.8, 3.0, 0.9, 0.7, [0.96, 0.78, 0.18]);
    // 4 Tall Castle Turret Towers with colorful spire flags!
    [[-3.8, -3.8], [3.8, -3.8], [-3.8, 3.8], [3.8, 3.8]].forEach(([tx2, tz2], idx) => {
      const tCol = idx % 2 === 0 ? [0.2, 0.62, 0.96] : [0.62, 0.34, 0.94];
      drawWorldBox(bcx + tx2, 2.7, bcz + tz2, 1.5, 4.6, 1.5, tCol);
      drawWorldBox(bcx + tx2, 5.4, bcz + tz2, 1.1, 1.0, 1.1, [0.96, 0.28, 0.34]);
      drawWorldBox(bcx + tx2, 6.2, bcz + tz2, 0.15, 0.9, 0.15, [0.98, 0.86, 0.22]);
    });

    // 14. 🚗 BUMPER CARS ARENA filling the back-right Fun Zone (x = 57, z = -60)!
    const bmx = 57, bmz = -60;
    drawWorldBox(bmx, 0.14, bmz, 12.4, 0.28, 8.6, [0.24, 0.26, 0.32]); // Smooth metal arena floor
    // Bright bumper railing walls around arena
    drawWorldBox(bmx, 0.65, bmz - 4.2, 12.4, 0.8, 0.4, [0.96, 0.3, 0.34]);
    drawWorldBox(bmx, 0.65, bmz + 4.2, 12.4, 0.8, 0.4, [0.96, 0.3, 0.34]);
    drawWorldBox(bmx - 6.1, 0.65, bmz, 0.4, 0.8, 8.6, [0.24, 0.68, 0.98]);
    drawWorldBox(bmx + 6.1, 0.65, bmz, 0.4, 0.8, 8.6, [0.24, 0.68, 0.98]);
    // Overhead Bumper Car Pavilion Roof & Pillars
    [[-5.8, -3.9], [5.8, -3.9], [-5.8, 3.9], [5.8, 3.9]].forEach(([px2, pz2]) => {
      drawWorldBox(bmx + px2, 2.4, bmz + pz2, 0.32, 4.4, 0.32, [0.85, 0.88, 0.92]);
    });
    drawWorldBox(bmx, 4.7, bmz, 12.8, 0.4, 9.0, [0.22, 0.32, 0.68]);
    drawWorldBox(bmx, 4.95, bmz, 11.6, 0.2, 7.8, [0.98, 0.82, 0.18]);
    // 4 Colorful 3D Bumper Cars zooming & spinning inside the Arena!
    const bumperCols = [[0.96, 0.22, 0.28], [0.2, 0.72, 0.98], [0.98, 0.82, 0.18], [0.26, 0.82, 0.46]];
    for (let c = 0; c < 4; c++) {
      const ang = state.time * (1.2 + c * 0.2) + c * 1.6;
      const carX = bmx + Math.cos(ang) * (3.6 - c * 0.4);
      const carZ = bmz + Math.sin(ang * 1.2) * (2.4 - c * 0.2);
      drawWorldBox(carX, 0.48, carZ, 1.5, 0.32, 2.0, [0.14, 0.14, 0.18], -ang); // Rubber bumper ring
      drawWorldBox(carX, 0.82, carZ, 1.25, 0.48, 1.65, bumperCols[c], -ang);    // Colorful car body
      drawWorldBox(carX, 2.6, carZ, 0.08, 3.8, 0.08, [0.82, 0.85, 0.9]);        // Power pole to ceiling!
    }

    // 15. 🏴‍☠️ SWINGING PIRATE SHIP (x = 77, z = -16)!
    const psx = 77, psz = -16, pivotY = 10.2;
    const shipSwing = state.pirateStopped ? 0 : Math.sin(state.piratePhase * 1.45) * 0.88;
    // Tall steel A-frame support towers
    [-2.4, 2.4].forEach((ox) => {
      let l1 = mat4RotateX(mat4Translate(mat4Identity(), psx + ox, 5.2, psz + 2.2), -0.2);
      drawBox(mat4Scale(l1, 0.44, 10.6, 0.44), [0.32, 0.36, 0.42]);
      let l2 = mat4RotateX(mat4Translate(mat4Identity(), psx + ox, 5.2, psz - 2.2), 0.2);
      drawBox(mat4Scale(l2, 0.44, 10.6, 0.44), [0.32, 0.36, 0.42]);
    });
    drawWorldBox(psx, pivotY, psz, 5.6, 0.6, 0.6, [0.96, 0.78, 0.18]);
    // Swinging ship arm + wooden hull + mast + white sail + red flag!
    let shipPivot = mat4RotateX(mat4Translate(mat4Identity(), psx, pivotY, psz), shipSwing);
    drawBox(mat4Scale(mat4Translate(shipPivot, -1.6, -4.0, 0), 0.22, 8.0, 0.22), [0.76, 0.78, 0.82]);
    drawBox(mat4Scale(mat4Translate(shipPivot, 1.6, -4.0, 0), 0.22, 8.0, 0.22), [0.76, 0.78, 0.82]);
    drawBox(mat4Scale(mat4Translate(shipPivot, 0, -7.8, 0), 2.8, 1.5, 8.4), [0.48, 0.26, 0.12]);
    drawBox(mat4Scale(mat4Translate(shipPivot, 0, -7.0, 4.3), 2.2, 1.3, 1.4), [0.62, 0.36, 0.16]);
    drawBox(mat4Scale(mat4Translate(shipPivot, 0, -7.0, -4.3), 2.2, 1.3, 1.4), [0.62, 0.36, 0.16]);
    // Wooden benches & golden safety lap bars INSIDE the Pirate Ship so riders stay locked in!
    [-1.8, 0, 1.8].forEach((sz) => {
      drawBox(mat4Scale(mat4Translate(shipPivot, 0, -6.95, sz), 2.2, 0.22, 0.72), [0.76, 0.52, 0.26]);
      drawBox(mat4Scale(mat4Translate(shipPivot, 0, -6.42, sz + 0.34), 2.1, 0.12, 0.12), [0.96, 0.82, 0.2]);
    });
    drawCyl(mat4Scale(mat4Translate(shipPivot, 0, -4.8, 0), 0.22, 5.6, 0.22), [0.54, 0.34, 0.16]);
    drawBox(mat4Scale(mat4Translate(shipPivot, 0, -4.4, 0.22), 2.4, 2.6, 0.14), [0.98, 0.97, 0.94]);
    drawBox(mat4Scale(mat4Translate(shipPivot, 0, -2.0, 0.4), 0.9, 0.55, 0.12), [0.9, 0.16, 0.18]);

    // 16. 🗼 MEGA 18-UNIT DROP TOWER (x = 80, z = -38)!
    const dtx = 80, dtz = -38;
    drawWorldBox(dtx, 0.25, dtz, 5.6, 0.5, 5.6, [0.54, 0.38, 0.22]);
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), dtx, 9.2, dtz), 1.35, 18.0, 1.35), [0.88, 0.22, 0.24]);
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), dtx, 18.6, dtz), 2.2, 1.4, 2.2), [1.0, 0.82, 0.16]);
    // Moving circular seat ring!
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), dtx, state.dropHeight, dtz), 4.0, 0.75, 4.0), [0.2, 0.64, 0.98]);
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), dtx, state.dropHeight + 0.55, dtz), 3.6, 0.45, 3.6), [0.98, 0.82, 0.16]);

    // 17. ☕ SPINNING TEACUPS RIDE (x = 77, z = -56)!
    const tcx = 77, tcz = -56;
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), tcx, 0.22, tcz), 9.2, 0.44, 9.2), [0.98, 0.86, 0.92]);
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), tcx, 1.4, tcz), 1.6, 2.2, 1.6), [0.98, 0.78, 0.18]); // Center Teapot!
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), tcx, 2.5, tcz), 1.7, 0.7, 1.7), [0.96, 0.34, 0.58]);
    const cupCols = [[0.98, 0.42, 0.68], [0.22, 0.78, 0.88], [0.98, 0.82, 0.18], [0.64, 0.38, 0.96]];
    for (let c = 0; c < 4; c++) {
      const ang = state.teacupAngle + (c * Math.PI) / 2;
      const cupX = tcx + Math.cos(ang) * 2.9;
      const cupZ = tcz + Math.sin(ang) * 2.9;
      drawCyl(mat4Scale(mat4Translate(mat4Identity(), cupX, 0.9, cupZ), 1.9, 1.1, 1.9), cupCols[c]);
      drawCyl(mat4Scale(mat4Translate(mat4Identity(), cupX, 0.46, cupZ), 2.3, 0.16, 2.3), [0.98, 0.98, 0.99]);
    }

    // 18. 🍭 COTTON CANDY & CARNIVAL GAMES BOOTH (x = 74, z = -68)!
    const ccx = 74, ccz = -68;
    drawWorldBox(ccx, 0.65, ccz, 3.6, 1.3, 1.8, [0.96, 0.38, 0.66]);
    drawWorldBox(ccx, 2.9, ccz, 4.0, 0.45, 2.2, [0.99, 0.96, 0.98]);
    drawWorldBox(ccx - 1.6, 1.7, ccz, 0.18, 2.2, 0.18, [0.98, 0.82, 0.2]);
    drawWorldBox(ccx + 1.6, 1.7, ccz, 0.18, 2.2, 0.18, [0.98, 0.82, 0.2]);
    // Fluffy pink & blue 3D cotton candy clouds on display!
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), ccx - 0.8, 1.75, ccz), 0.55, 0.65, 0.55), [1.0, 0.62, 0.84]);
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), ccx, 1.8, ccz), 0.55, 0.65, 0.55), [0.56, 0.84, 1.0]);
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), ccx + 0.8, 1.75, ccz), 0.55, 0.65, 0.55), [1.0, 0.72, 0.88]);

    // 19. 🛸 SPACE ROCKET SPINNER (x = 95, z = -18)!
    const rkx = 95, rkz = -18;
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), rkx, 0.24, rkz), 9.6, 0.48, 9.6), [0.22, 0.28, 0.48]);
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), rkx, 3.6, rkz), 1.6, 6.8, 1.6), [0.88, 0.9, 0.94]);
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), rkx, 7.2, rkz), 2.0, 2.0, 2.0), [0.24, 0.68, 0.98]);
    const rocketCols = [[0.96, 0.24, 0.28], [0.22, 0.72, 0.98], [0.98, 0.82, 0.18], [0.64, 0.34, 0.96]];
    for (let r = 0; r < 4; r++) {
      const ang = state.rocketsAngle + (r * Math.PI) / 2;
      const lift = state.rocketsStopped ? 1.15 : 3.2 + Math.sin(state.time * 2.2 + r * 1.5) * 1.4;
      const rx = rkx + Math.cos(ang) * 3.8;
      const rz = rkz + Math.sin(ang) * 3.8;
      // Steel arm from center hub to rocket
      const midX = (rkx + rx) * 0.5, midY = (4.2 + lift) * 0.5, midZ = (rkz + rz) * 0.5;
      drawWorldBox(midX, midY, midZ, 3.8, 0.18, 0.18, [0.76, 0.8, 0.86], -ang);
      // 3D Rocket ship fuselage + nose cone + fins
      drawWorldBox(rx, lift, rz, 1.1, 0.85, 2.1, rocketCols[r], -ang);
      drawSphere(mat4Scale(mat4Translate(mat4Identity(), rx, lift + 0.1, rz), 0.75, 0.75, 0.75), [0.98, 0.98, 1.0]);
    }

    // 20. 🌈 RAINBOW SPLASH PARK POOL (x = 95, z = -38)!
    const spx = 95, spz = -38;
    drawWorldBox(spx, 0.2, spz, 10.4, 0.4, 10.4, [0.88, 0.92, 0.96]);
    drawWorldBox(spx, 0.32, spz, 9.2, 0.24, 9.2, [0.18, 0.78, 0.98]);
    // 3 Rainbow Water Arches over the pool!
    const archCols = [[0.98, 0.32, 0.42], [0.98, 0.82, 0.18], [0.22, 0.84, 0.56]];
    [-2.8, 0, 2.8].forEach((oz, idx) => {
      drawWorldBox(spx - 3.6, 1.8, spz + oz, 0.3, 3.2, 0.3, archCols[idx]);
      drawWorldBox(spx + 3.6, 1.8, spz + oz, 0.3, 3.2, 0.3, archCols[idx]);
      drawWorldBox(spx, 3.4, spz + oz, 7.5, 0.32, 0.32, archCols[idx]);
      // Sparkling falling water curtain
      const dropY = 1.8 + Math.sin(state.time * 6 + idx) * 0.3;
      drawWorldBox(spx, dropY, spz + oz, 6.4, 2.4, 0.08, [0.76, 0.95, 1.0]);
    });
    // Giant Cute Yellow Rubber Ducky floating in the Splash Park!
    const duckY = 0.65 + Math.sin(state.time * 3.0) * 0.08;
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), spx, duckY, spz), 1.4, 0.95, 1.7), [1.0, 0.88, 0.16]);
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), spx, duckY + 0.78, spz + 0.6), 0.78, 0.78, 0.78), [1.0, 0.88, 0.16]);
    drawWorldBox(spx, duckY + 0.72, spz + 1.12, 0.42, 0.18, 0.45, [0.98, 0.48, 0.12]);

    // 21. 🎯 RING TOSS CARNIVAL TENT (x = 95, z = -56)!
    const crx = 95, crz = -56;
    drawWorldBox(crx, 0.7, crz, 5.2, 1.4, 2.4, [0.92, 0.22, 0.26]);
    drawWorldBox(crx, 0.72, crz + 1.22, 4.8, 1.0, 0.1, [0.99, 0.97, 0.94]);
    drawWorldBox(crx - 2.3, 2.1, crz - 0.9, 0.22, 3.8, 0.22, [0.98, 0.84, 0.2]);
    drawWorldBox(crx + 2.3, 2.1, crz - 0.9, 0.22, 3.8, 0.22, [0.98, 0.84, 0.2]);
    drawWorldBox(crx - 2.3, 2.1, crz + 0.9, 0.22, 3.8, 0.22, [0.98, 0.84, 0.2]);
    drawWorldBox(crx + 2.3, 2.1, crz + 0.9, 0.22, 3.8, 0.22, [0.98, 0.84, 0.2]);
    drawWorldBox(crx, 4.1, crz, 5.8, 0.55, 3.2, [0.94, 0.2, 0.26]);
    drawWorldBox(crx, 4.55, crz, 4.0, 0.55, 2.2, [0.99, 0.98, 0.96]);
    // Colorful bottles & giant ring-toss target pegs on the counter
    [-1.4, -0.5, 0.5, 1.4].forEach((ox, bi) => {
      drawCyl(mat4Scale(mat4Translate(mat4Identity(), crx + ox, 1.72, crz), 0.28, 0.64, 0.28), archCols[bi % 3]);
    });

    // 22. 🥨 PRETZEL & MILKSHAKE STAND (x = 95, z = -70)!
    const pzx = 95, pzz = -70;
    drawWorldBox(pzx, 0.7, pzz, 4.2, 1.4, 2.0, [0.76, 0.46, 0.18]);
    drawWorldBox(pzx, 3.0, pzz, 4.8, 0.48, 2.6, [0.98, 0.76, 0.18]);
    drawWorldBox(pzx - 1.8, 1.8, pzz, 0.2, 2.4, 0.2, [0.54, 0.32, 0.12]);
    drawWorldBox(pzx + 1.8, 1.8, pzz, 0.2, 2.4, 0.2, [0.54, 0.32, 0.12]);
    // Giant golden 3D Pretzel sign + Milkshake cups!
    drawSphere(mat4Scale(mat4Translate(mat4Identity(), pzx, 3.85, pzz), 1.3, 1.0, 0.36), [0.82, 0.52, 0.18]);
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), pzx - 0.9, 1.7, pzz + 0.2), 0.36, 0.62, 0.36), [0.98, 0.62, 0.78]);
    drawCyl(mat4Scale(mat4Translate(mat4Identity(), pzx + 0.9, 1.7, pzz + 0.2), 0.36, 0.62, 0.36), [0.56, 0.36, 0.2]);

    // 7. Zoo Train Station Platform + Realistic Railroad Tracks (x = 44, z = 1.8)
    drawWorldBox(44, 0.2, 1.8, 6.4, 0.4, 2.4, [0.64, 0.42, 0.22]);
    drawWorldBox(44, 2.9, 1.8, 6.6, 0.35, 2.6, [0.88, 0.2, 0.24]);
    drawWorldBox(41.2, 1.5, 1.8, 0.25, 2.6, 0.25, [0.54, 0.34, 0.16]);
    drawWorldBox(46.8, 1.5, 1.8, 0.25, 2.6, 0.25, [0.54, 0.34, 0.16]);
    // Railroad steel rails & wooden crossties along the station straightaway!
    drawWorldBox(44, 0.06, 3.5, 18, 0.1, 0.14, [0.36, 0.38, 0.42]);
    drawWorldBox(44, 0.06, 4.9, 18, 0.1, 0.14, [0.36, 0.38, 0.42]);
    for (let tx2 = 36; tx2 <= 52; tx2 += 1.6) {
      drawWorldBox(tx2, 0.04, 4.2, 0.35, 0.08, 1.9, [0.46, 0.3, 0.16]);
    }

    // 8. REALISTIC CONNECTED 3D STEAM ZOO TRAIN (boiler, headlight, cowcatcher, wheels, benches & couplings!)
    const cars = [0, -0.013, -0.026];
    const carCols = [[0.86, 0.18, 0.2], [0.2, 0.58, 0.92], [0.96, 0.74, 0.16]];
    const pts = cars.map((off) => getTrainPoint(state.trainProgress + off));
    pts.forEach((pt, idx) => {
      // Main chassis & body
      drawWorldBox(pt.x, 0.6, pt.z, 1.9, 0.42, 3.2, [0.22, 0.22, 0.26], pt.yaw);
      if (idx === 0) {
        // Realistic Steam Locomotive: boiler, engineer cab, smokestack, brass bell & yellow headlight!
        drawWorldBox(pt.x, 1.25, pt.z, 1.45, 1.1, 2.8, [0.16, 0.16, 0.2], pt.yaw);
        drawWorldBox(pt.x, 1.55, pt.z, 1.85, 1.4, 1.2, carCols[0], pt.yaw);
        drawWorldBox(pt.x, 2.25, pt.z, 0.52, 0.85, 0.52, [0.14, 0.14, 0.16], pt.yaw);
      } else {
        // Realistic open-air passenger cars with roof canopy & wooden benches!
        drawWorldBox(pt.x, 1.1, pt.z, 1.85, 0.72, 3.0, carCols[idx], pt.yaw);
        drawWorldBox(pt.x, 2.25, pt.z, 1.95, 0.18, 3.1, [0.96, 0.94, 0.88], pt.yaw);
      }
      // Solid metal connector bar hooking Car idx to Car idx+1!
      if (idx < pts.length - 1) {
        const next = pts[idx + 1];
        const mx = (pt.x + next.x) * 0.5;
        const mz = (pt.z + next.z) * 0.5;
        const dist = Math.hypot(pt.x - next.x, pt.z - next.z);
        const linkYaw = Math.atan2(pt.x - next.x, pt.z - next.z);
        drawWorldBox(mx, 0.65, mz, 0.36, 0.22, Math.max(0.8, dist), [0.18, 0.18, 0.22], linkYaw);
      }
    });
  }

  function getTrainPoint(t) {
    const minX = -35.5, maxX = 89.5, minZ = -85.5, maxZ = 4.2;
    const w = maxX - minX, h = maxZ - minZ;
    const perim = 2 * (w + h);
    let d = (((t % 1) + 1) % 1) * perim;
    if (d < w) return { x: minX + d, z: minZ, yaw: Math.PI / 2 };
    d -= w;
    if (d < h) return { x: maxX, z: minZ + d, yaw: 0 };
    d -= h;
    if (d < w) return { x: maxX - d, z: maxZ, yaw: -Math.PI / 2 };
    d -= w;
    return { x: minX, z: maxZ - d, yaw: Math.PI };
  }

  function drawTree3D(x, z, scale = 1) {
    drawWorldBox(x, 1.3 * scale, z, 0.65 * scale, 2.6 * scale, 0.65 * scale, [0.48, 0.3, 0.14]);
    drawWorldBox(x, 3.1 * scale, z, 2.5 * scale, 1.8 * scale, 2.5 * scale, [0.18, 0.66, 0.24]);
    drawWorldBox(x, 4.2 * scale, z, 1.7 * scale, 1.2 * scale, 1.7 * scale, [0.24, 0.74, 0.28]);
  }

  function drawFencePen(sp) {
    const { x, z, w, d, ground, hasWater, tree, isCage } = sp.pen;
    drawWorldBox(x, 0.04, z, w, 0.08, d, ground);

    if (hasWater) {
      drawWorldBox(x + 2.2, 0.09, z - 2.0, 4.4, 0.06, 4.0, [0.22, 0.74, 0.97]);
    }

    if (tree === "acacia") {
      drawWorldBox(x - 3.6, 1.8, z - 3.6, 0.5, 3.6, 0.5, [0.5, 0.32, 0.14]);
      drawWorldBox(x - 3.6, 3.7, z - 3.6, 3.2, 0.9, 3.2, [0.28, 0.66, 0.24]);
    } else if (tree === "jungle" || tree === "meadow") {
      drawWorldBox(x - 3.6, 1.9, z - 3.6, 0.55, 3.8, 0.55, [0.44, 0.28, 0.12]);
      drawWorldBox(x - 3.6, 3.8, z - 3.6, 2.8, 1.5, 2.8, [0.18, 0.62, 0.22]);
    } else if (tree === "bamboo") {
      [-3.8, -3.1, -2.5].forEach((bx, idx) => {
        drawWorldBox(x + bx, 1.9 + idx * 0.25, z - 3.8, 0.24, 3.8 + idx * 0.5, 0.24, [0.28, 0.72, 0.26]);
      });
    } else if (tree === "perch") {
      drawWorldBox(x, 1.6, z, 0.32, 3.2, 0.32, [0.54, 0.35, 0.16]);
      drawWorldBox(x, 2.5, z, 4.2, 0.2, 0.2, [0.6, 0.4, 0.2]);
      drawWorldBox(x, 3.1, z, 0.2, 0.2, 4.2, [0.6, 0.4, 0.2]);
    }

    const hw = w / 2, hd = d / 2;

    if (isCage) {
      const barCol = [0.34, 0.38, 0.44];
      const frameCol = [0.24, 0.28, 0.34];
      const cageH = 6.2;

      [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([cx, cz]) => {
        drawWorldBox(x + cx, cageH / 2, z + cz, 0.28, cageH, 0.28, frameCol);
      });
      [0.2, cageH].forEach((ry) => {
        drawWorldBox(x, ry, z - hd, w, 0.22, 0.22, frameCol);
        drawWorldBox(x, ry, z + hd, w, 0.22, 0.22, frameCol);
        drawWorldBox(x - hw, ry, z, 0.22, 0.22, d, frameCol);
        drawWorldBox(x + hw, ry, z, 0.22, 0.22, d, frameCol);
      });
      for (let i = -hw + 1.2; i < hw; i += 1.2) {
        drawWorldBox(x + i, cageH / 2, z - hd, 0.09, cageH, 0.09, barCol);
        drawWorldBox(x + i, cageH / 2, z + hd, 0.09, cageH, 0.09, barCol);
      }
      for (let i = -hd + 1.2; i < hd; i += 1.2) {
        drawWorldBox(x - hw, cageH / 2, z + i, 0.09, cageH, 0.09, barCol);
        drawWorldBox(x + hw, cageH / 2, z + i, 0.09, cageH, 0.09, barCol);
      }
      for (let i = -hw + 1.5; i < hw; i += 1.5) {
        drawWorldBox(x + i, cageH, z, 0.09, 0.09, d, barCol);
      }
      for (let i = -hd + 1.5; i < hd; i += 1.5) {
        drawWorldBox(x, cageH, z + i, w, 0.09, 0.09, barCol);
      }
    } else {
      const wood = [0.62, 0.4, 0.18];
      const rail = [0.72, 0.48, 0.24];

      // Front fence has a neat little Zookeeper Gate opening in the center so you can walk inside!
      [0.55, 1.15].forEach((ry) => {
        drawWorldBox(x, ry, z - hd, w, 0.14, 0.14, rail);
        drawWorldBox(x - hw + 2.2, ry, z + hd, 4.4, 0.14, 0.14, rail);
        drawWorldBox(x + hw - 2.2, ry, z + hd, 4.4, 0.14, 0.14, rail);
        drawWorldBox(x - hw, ry, z, 0.14, 0.14, d, rail);
        drawWorldBox(x + hw, ry, z, 0.14, 0.14, d, rail);
      });

      for (let i = -hw; i <= hw; i += 3) {
        drawWorldBox(x + i, 0.75, z - hd, 0.26, 1.5, 0.26, wood);
        if (Math.abs(i) > 1.2) {
          drawWorldBox(x + i, 0.75, z + hd, 0.26, 1.5, 0.26, wood);
        }
      }
      for (let i = -hd + 3; i <= hd - 3; i += 3) {
        drawWorldBox(x - hw, 0.75, z + i, 0.26, 1.5, 0.26, wood);
        drawWorldBox(x + hw, 0.75, z + i, 0.26, 1.5, 0.26, wood);
      }
    }
  }

  function drawEntranceGate() {
    const stone = [0.76, 0.72, 0.66];
    const wood = [0.54, 0.32, 0.14];
    const gold = [1.0, 0.8, 0.18];

    [-5.5, 5.5].forEach((px) => {
      drawWorldBox(px, 0.7, 6.0, 1.9, 1.4, 1.9, stone);
      drawWorldBox(px, 4.1, 6.0, 1.3, 5.8, 1.3, wood);
      drawWorldBox(px, 7.2, 6.0, 1.7, 0.5, 1.7, gold);
    });

    drawWorldBox(0, 6.2, 6.0, 11.4, 3.1, 0.65, wood);
    drawWorldBox(-22.5, 1.1, 6.0, 32.0, 2.2, 0.7, stone);
    drawWorldBox(22.5, 1.1, 6.0, 32.0, 2.2, 0.7, stone);

    // Ticket Booth!
    drawWorldBox(8.6, 1.4, 8.6, 2.6, 2.8, 2.4, [0.95, 0.35, 0.32]);
    drawWorldBox(8.6, 3.0, 8.6, 3.2, 0.5, 3.0, [1.0, 0.94, 0.82]);
  }

  // ========================
  // Collision & Strict Walkway Pathing
  // (Zookeeper CAN enter pens to feed/love; Visitors NEVER enter pens!)
  // ========================
  function isInsidePen(x, z, sp, pad = 0) {
    const hw = sp.pen.w / 2 + pad;
    const hd = sp.pen.d / 2 + pad;
    return x > sp.pen.x - hw && x < sp.pen.x + hw && z > sp.pen.z - hd && z < sp.pen.z + hd;
  }

  function isInsideAnyPen(x, z, pad = 0.7) {
    return SPECIES.some((sp) => isInsidePen(x, z, sp, pad));
  }

  function isPlayerBlocked(x, z) {
    if (x < -38 || x > 114 || z < -88 || z > 19) return true;
    if (Math.abs(z - 6.0) < 0.9 && Math.abs(x) > 4.2) return true;
    return false;
  }

  function buildSafePathToFun(fromX, fromZ, funAttr) {
    const pts = [];
    if (fromX < 34) {
      if (Math.abs(fromX) > 2.0 && fromZ < 4.5) {
        pts.push({ x: 0, z: fromZ });
      }
      pts.push({ x: 0, z: -16.5 });
      pts.push({ x: 35.5, z: -16.5 });
    }
    pts.push({ x: funAttr.x, z: funAttr.z + 2.2 });
    return pts;
  }

  function buildSafePathToPen(fromX, fromZ, targetSp) {
    const roadZ = targetSp.pen.z + 8.5;
    const viewX = targetSp.pen.x + (Math.random() - 0.5) * 6;
    const pts = [];
    if (Math.abs(fromX) > 2.0 && fromZ < 4.5) {
      pts.push({ x: 0, z: fromZ });
    }
    pts.push({ x: 0, z: roadZ });
    pts.push({ x: viewX, z: roadZ });
    return pts;
  }

  function buildExitPath(fromX, fromZ) {
    const pts = [];
    // Always route cleanly via safe walkways to center avenue x=0, then straight through the entrance gate!
    // Never hits the front stone wall or any animal fence!
    if (fromX > 34) {
      pts.push({ x: 35.5, z: -16.5 });
      pts.push({ x: 0, z: -16.5 });
    } else if (Math.abs(fromX) > 2.0) {
      const safeRoads = [0.5, -16.5, -33.5, -50.5, -67.5, -84.5];
      let nearestRoad = safeRoads[0];
      let best = 999;
      safeRoads.forEach((rz) => {
        const d = Math.abs(fromZ - rz);
        if (d < best) { best = d; nearestRoad = rz; }
      });
      pts.push({ x: fromX, z: nearestRoad });
      pts.push({ x: 0, z: nearestRoad });
    }
    pts.push({ x: 0, z: 4.0 });
    pts.push({ x: 0, z: 8.5 });
    pts.push({ x: 0, z: 16.5 });
    return pts;
  }

  // ========================
  // Simulation Update
  // ========================
  function update(dt) {
    state.time += dt;

    // 1. Realistic Carousel Cycle (4s stopped for boarding/unloading, then 8s spin!)
    const prevCarouselStopped = state.carouselStopped;
    state.carouselCycle = (state.carouselCycle + dt) % 12.0;
    state.carouselStopped = state.carouselCycle < 4.0;
    if (!state.carouselStopped) state.carouselAngle += dt * 0.9;
    if ((prevCarouselStopped !== state.carouselStopped || (state.player.activity === "carousel" && btnFunAction.disabled === state.carouselStopped)) && (state.nearestFun?.id === "carousel" || state.player.activity === "carousel")) {
      updateActionDock();
    }

    // 2. Realistic Swings Cycle (4s stopped for boarding/unloading, then 8s spin!)
    const prevSwingsStopped = state.swingsStopped;
    state.swingsCycle = (state.swingsCycle + dt) % 12.0;
    state.swingsStopped = state.swingsCycle < 4.0;
    if (!state.swingsStopped) state.swingsAngle += dt * 1.35;
    if (prevSwingsStopped !== state.swingsStopped && (state.nearestFun?.id === "swings" || state.player.activity === "swings")) {
      updateActionDock();
    }

    // 3. Realistic Ferris Wheel (pauses whenever a gondola reaches the bottom platform!)
    if (state.ferrisCooldown > 0) state.ferrisCooldown = Math.max(0, state.ferrisCooldown - dt);
    const ferrisMod = ((state.ferrisAngle % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4);
    const gondolaAtBottom = ferrisMod < 0.08 || ferrisMod > Math.PI / 4 - 0.08;
    const prevFerrisBottom = state.ferrisAtBottom;
    if (state.ferrisStopTimer > 0) {
      state.ferrisStopTimer -= dt;
      if (state.nearestFun?.id === "ferris" && state.player.activity !== "ferris") {
        state.ferrisStopTimer = Math.max(state.ferrisStopTimer, 0.8);
      }
      state.ferrisAtBottom = true;
      if (state.ferrisStopTimer <= 0) {
        state.ferrisAtBottom = false;
        state.ferrisCooldown = 2.5;
      }
    } else if (gondolaAtBottom && state.ferrisCooldown <= 0) {
      state.ferrisStopTimer = 3.2;
      state.ferrisAtBottom = true;
    } else {
      state.ferrisAtBottom = false;
      state.ferrisAngle += dt * 0.42;
    }
    if ((prevFerrisBottom !== state.ferrisAtBottom || (state.player.activity === "ferris" && btnFunAction.disabled === state.ferrisAtBottom)) && (state.nearestFun?.id === "ferris" || state.player.activity === "ferris")) {
      updateActionDock();
    }

    // 4. Realistic Roller Coaster (stops at the boarding station t ≈ 0 for 4.5s for boarding/unloading!)
    if (state.coasterCooldown > 0) state.coasterCooldown = Math.max(0, state.coasterCooldown - dt);
    const prevCoasterStation = state.coasterAtStation;
    const coasterNearStation = state.coasterProgress < 0.025 || state.coasterProgress > 0.975;
    if (state.coasterStopTimer > 0) {
      state.coasterStopTimer -= dt;
      if (state.nearestFun?.id === "coaster" && state.player.activity !== "coaster") {
        state.coasterStopTimer = Math.max(state.coasterStopTimer, 1.0);
      }
      state.coasterAtStation = true;
      if (state.coasterStopTimer <= 0) {
        state.coasterAtStation = false;
        state.coasterCooldown = 5.0;
      }
    } else if (coasterNearStation && state.coasterCooldown <= 0) {
      state.coasterStopTimer = 4.5;
      state.coasterAtStation = true;
      addPopup(69.2, 4.2, -42, "🎢 Coaster Stopped!", 1);
    } else {
      state.coasterAtStation = false;
      state.coasterProgress = (state.coasterProgress + dt * 0.085) % 1;
    }
    if ((prevCoasterStation !== state.coasterAtStation || (state.player.activity === "coaster" && btnFunAction.disabled === state.coasterAtStation)) && (state.nearestFun?.id === "coaster" || state.player.activity === "coaster")) {
      updateActionDock();
    }

    // 5. Connected Zoo Train stops at the Train Station (x ≈ 44, z ≈ 4.2) for boarding & unloading!
    if (state.trainCooldown > 0) state.trainCooldown = Math.max(0, state.trainCooldown - dt);
    const enginePt = getTrainPoint(state.trainProgress);
    const nearStation = Math.abs(enginePt.x - 44) < 1.6 && Math.abs(enginePt.z - 4.2) < 1.2;
    const playerWaitingAtStation = state.nearestFun && state.nearestFun.id === "train" && state.player.activity !== "train";

    if (state.trainStopTimer > 0) {
      state.trainStopTimer -= dt;
      if (playerWaitingAtStation) state.trainStopTimer = Math.max(state.trainStopTimer, 1.0);
      state.trainAtStation = true;
      if (state.trainStopTimer <= 0) {
        state.trainAtStation = false;
        state.trainCooldown = 8.0;
        updateActionDock();
      }
    } else if (nearStation && state.trainCooldown <= 0) {
      state.trainStopTimer = 5.0;
      state.trainAtStation = true;
      playTone(440, 0.2, "triangle", 0.1, 0);
      playTone(554, 0.25, "triangle", 0.1, 0.18);
      addPopup(44, 3.6, 3.0, "🚂 Train Stopped!", 1);
      updateActionDock();
    } else {
      state.trainAtStation = false;
      state.trainProgress = (state.trainProgress + dt * 0.024) % 1;
    }

    // 6. Realistic Pirate Ship Cycle (3.5s docked for boarding/unloading, then 8.5s big swinging!)
    const prevPirateStopped = state.pirateStopped;
    state.piratePhase = (state.piratePhase + dt) % 12.0;
    state.pirateStopped = state.piratePhase < 3.5;
    if (prevPirateStopped !== state.pirateStopped && (state.nearestFun?.id === "pirate" || state.player.activity === "pirate")) {
      updateActionDock();
    }

    // 7. Realistic Mega Drop Tower Cycle (3s bottom boarding, 4s slow climb, 1s top suspense, 0.7s FAST DROP!)
    const prevDropBottom = state.dropAtBottom;
    state.dropCycle = (state.dropCycle + dt) % 9.2;
    if (state.dropCycle < 3.0) {
      state.dropHeight = 1.1;
      state.dropAtBottom = true;
    } else if (state.dropCycle < 7.2) {
      state.dropAtBottom = false;
      state.dropHeight = 1.1 + ((state.dropCycle - 3.0) / 4.2) * 15.2;
    } else if (state.dropCycle < 8.4) {
      state.dropAtBottom = false;
      state.dropHeight = 16.3;
    } else {
      state.dropAtBottom = false;
      const df = (state.dropCycle - 8.4) / 0.8;
      state.dropHeight = 16.3 - df * df * 15.2;
    }
    if (prevDropBottom !== state.dropAtBottom && (state.nearestFun?.id === "droptower" || state.player.activity === "droptower")) {
      updateActionDock();
    }

    // 8. Spinning Teacups rotation
    state.teacupAngle += dt * 1.3;

    // 9. Realistic Space Rocket Spinner Cycle (3.5s landed for boarding/unloading, then 8.5s high flight!)
    const prevRocketsStopped = state.rocketsStopped;
    state.rocketsCycle = (state.rocketsCycle + dt) % 12.0;
    state.rocketsStopped = state.rocketsCycle < 3.5;
    if (!state.rocketsStopped) state.rocketsAngle += dt * 1.15;
    if (prevRocketsStopped !== state.rocketsStopped && (state.nearestFun?.id === "rockets" || state.player.activity === "rockets")) {
      updateActionDock();
    }

    const p = state.player;
    let moveForward = 0;
    let moveRight = 0;

    if (state.keys["w"] || state.keys["arrowup"] || state.dpad.up) moveForward += 1;
    if (state.keys["s"] || state.keys["arrowdown"] || state.dpad.down) moveForward -= 1;
    if (state.keys["a"] || state.keys["arrowleft"] || state.dpad.left) moveRight -= 1;
    if (state.keys["d"] || state.keys["arrowright"] || state.dpad.right) moveRight += 1;

    if (moveForward !== 0 || moveRight !== 0) {
      // Can ONLY get off a ride when it is stopped at the station/loading platform!
      if (["carousel", "train", "ferris", "trampoline", "swings", "coaster", "castle", "bumper", "pirate", "droptower", "teacups", "rockets", "splashpark"].includes(p.activity)) {
        if (canExitCurrentRide()) {
          p.activity = null;
          p.y = 0;
          p.pitch = 0;
          updateActionDock();
        }
      }
      if (!p.activity) {
        const len = Math.hypot(moveForward, moveRight);
        moveForward /= len;
        moveRight /= len;

        const sinY = Math.sin(state.camYaw);
        const cosY = Math.cos(state.camYaw);
        const vx = (-sinY * moveForward + cosY * moveRight) * 13.0;
        const vz = (-cosY * moveForward - sinY * moveRight) * 13.0;

        const nx = p.x + vx * dt;
        const nz = p.z + vz * dt;
        if (!isPlayerBlocked(nx, p.z)) p.x = nx;
        if (!isPlayerBlocked(p.x, nz)) p.z = nz;

        p.yaw = Math.atan2(vx, vz);
        p.walkPhase += dt * 11;
        p.moving = true;
      }
    } else {
      p.moving = false;
    }

    // Active Player Fun Zone Rides!
    if (p.activity === "carousel") {
      const ang = state.carouselAngle;
      p.x = 41 + Math.cos(ang) * 2.2;
      p.z = -9 + Math.sin(ang) * 2.2;
      p.y = 1.65 + Math.sin(state.time * 3.5) * 0.22;
      p.yaw = -ang;
      p.moving = false;
    } else if (p.activity === "ferris") {
      const ang = state.ferrisAngle;
      p.x = 50;
      p.y = 8.2 + Math.sin(ang) * 6.2 - 0.65;
      p.z = -30 + Math.cos(ang) * 6.2;
      p.yaw = -Math.PI / 2;
      p.moving = false;
    } else if (p.activity === "coaster") {
      const cp = getCoasterPoint(state.coasterProgress);
      p.x = cp.x;
      p.y = cp.y + 0.8;
      p.z = cp.z;
      p.yaw = cp.yaw;
      p.moving = false;
    } else if (p.activity === "waterslide_climb") {
      // Climb step-by-step UP the wooden staircase on the side of the Water Slide Tower!
      p.slideProgress += dt * 0.6;
      const t = Math.min(1, p.slideProgress);
      p.x = 58.4 + t * (p.waterSlideChoice === 0 ? 1.8 : 5.4);
      p.z = -15.5 - t * 3.2;
      p.y = 0.5 + t * 7.1;
      p.yaw = Math.PI;
      p.walkPhase += dt * 12;
      p.moving = true;
      if (p.slideProgress >= 1) {
        p.activity = "waterslide";
        p.slideProgress = 0;
        playBabyFanfare();
        addPopup(p.x, 8.2, p.z, "🌊 WHEEE!", 2);
      }
    } else if (p.activity === "waterslide") {
      p.slideProgress += dt * 0.55;
      const t = Math.min(1, p.slideProgress);
      const wave = Math.sin(t * Math.PI) * 1.1;
      p.x = p.waterSlideChoice === 0 ? 60.2 - wave : 63.8 + wave;
      p.z = -16.5 + t * 9.5;
      p.y = 7.4 - t * 6.8;
      p.yaw = 0;
      p.moving = false;
      if (p.slideProgress >= 1) {
        p.activity = null;
        p.y = 0;
        addPopup(p.x, 2.4, p.z, "💦 SPLASH!!", 5);
        playHappySound();
        updateActionDock();
      }
    } else if (p.activity === "trampoline") {
      p.x = 50;
      p.z = -9;
      p.y = 0.65 + Math.abs(Math.sin(state.time * 5.2)) * 3.6;
      p.moving = false;
    } else if (p.activity === "castle") {
      p.x = 42 + Math.sin(state.time * 1.8) * 1.8;
      p.z = -50 + Math.cos(state.time * 1.5) * 1.8;
      p.y = 0.9 + Math.abs(Math.sin(state.time * 6.0)) * 2.8;
      p.moving = false;
    } else if (p.activity === "bumper") {
      const ang = state.time * 1.2;
      p.x = 57 + Math.cos(ang) * 3.6;
      p.z = -60 + Math.sin(ang * 1.2) * 2.4;
      p.y = 0.72;
      p.yaw = -ang;
      p.moving = false;
    } else if (p.activity === "pirate") {
      // 100% LOCKED & TILTED inside the center wooden bench of the Swinging Pirate Ship!
      const shipSwing = state.pirateStopped ? 0 : Math.sin(state.piratePhase * 1.45) * 0.88;
      const localY = -6.85;
      p.x = 77;
      p.y = 10.2 + localY * Math.cos(shipSwing);
      p.z = -16 + localY * Math.sin(shipSwing);
      p.yaw = 0;
      p.pitch = shipSwing;
      p.moving = false;
    } else if (p.activity === "rockets") {
      const ang = state.rocketsAngle;
      const lift = state.rocketsStopped ? 1.15 : 3.2 + Math.sin(state.time * 2.2) * 1.4;
      p.x = 95 + Math.cos(ang) * 3.8;
      p.z = -18 + Math.sin(ang) * 3.8;
      p.y = lift + 0.12;
      p.yaw = -ang;
      p.pitch = 0;
      p.moving = false;
    } else if (p.activity === "splashpark") {
      // Splashing right INSIDE the Rainbow Splash Park pool under the water arches!
      p.x = 95 + Math.sin(state.time * 1.9) * 2.8;
      p.z = -38 + Math.cos(state.time * 1.6) * 2.8;
      p.y = 0.42 + Math.abs(Math.sin(state.time * 5.8)) * 0.65;
      p.yaw = Math.atan2(Math.cos(state.time * 1.9) * 1.9, -Math.sin(state.time * 1.6) * 1.6);
      p.pitch = 0;
      p.walkPhase += dt * 11;
      p.moving = true;
      if (Math.random() < dt * 1.8) {
        addPopup(p.x, p.y + 1.8, p.z, "💦", 1);
      }
    } else if (p.activity === "droptower") {
      p.x = 80;
      p.y = state.dropHeight + 0.4;
      p.z = -38 + 1.6;
      p.yaw = 0;
      p.moving = false;
    } else if (p.activity === "teacups") {
      const ang = state.teacupAngle;
      p.x = 77 + Math.cos(ang) * 2.9;
      p.z = -56 + Math.sin(ang) * 2.9;
      p.y = 0.9;
      p.yaw = -ang * 2.5;
      p.moving = false;
    } else if (p.activity === "swings") {
      const ang = state.swingsAngle;
      const swingOut = state.swingsStopped ? 2.1 : 3.0;
      p.x = 50 + Math.cos(ang) * swingOut;
      p.z = -43 + Math.sin(ang) * swingOut;
      p.y = state.swingsStopped ? 1.4 : 2.8;
      p.yaw = -ang;
      p.moving = false;
    } else if (p.activity === "train") {
      const pt = getTrainPoint(state.trainProgress - 0.013);
      p.x = pt.x;
      p.z = pt.z;
      p.y = 1.45;
      p.yaw = pt.yaw;
      p.moving = false;
    } else if (p.activity === "slide") {
      p.slideProgress += dt * 0.95;
      const t = Math.min(1, p.slideProgress);
      p.x = 40.0 + t * 3.2;
      p.z = -22;
      p.y = (1 - t) * 2.7;
      p.yaw = Math.PI / 2;
      p.moving = false;
      if (p.slideProgress >= 1) {
        p.activity = null;
        p.y = 0;
        addPopup(p.x, 2.5, p.z, "🎉", 3);
        updateActionDock();
      }
    } else {
      p.y = 0;
      p.pitch = 0;
    }

    if (!state.enteredZoo && p.z < 5.0) {
      state.enteredZoo = true;
      playHappySound();
      showToast("🎉 Welcome inside Hogle Zoo! Open 📖 Zoo Book to buy a Giraffe!");
      updateHUD();
    }

    // Detect if Zookeeper is INSIDE a pen, near a pen, or near a Fun Zone attraction!
    const inside = SPECIES.find((sp) => isInsidePen(p.x, p.z, sp, -0.2)) || null;
    let nearest = null;
    let bestDist = 9.5;
    SPECIES.forEach((sp) => {
      const dist = Math.hypot(p.x - sp.pen.x, p.z - sp.pen.z);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = sp;
      }
    });
    let nearFun = null;
    let bestFunDist = 999;
    FUN_ATTRACTIONS.forEach((f) => {
      const d = Math.hypot(p.x - f.x, p.z - f.z);
      if (d < f.r && d < bestFunDist) {
        bestFunDist = d;
        nearFun = f;
      }
    });
    if (inside !== state.insideSpecies || nearest !== state.nearestSpecies || nearFun !== state.nearestFun) {
      state.insideSpecies = inside;
      state.nearestSpecies = nearest;
      state.nearestFun = nearFun;
      updateActionDock();
    }

    // Marriage & Baby Birth Timers
    SPECIES.forEach((sp) => {
      if (sp.weddingTimer > 0) {
        sp.weddingTimer -= dt;
        if (Math.random() < dt * 5) {
          addPopup(sp.pen.x, 3.6, sp.pen.z, Math.random() < 0.5 ? "💖" : "💍", 1);
        }
      }
      if (sp.married && sp.babyCount < 3) {
        sp.babyTimer -= dt;
        if (sp.babyTimer <= 0) {
          sp.babyCount += 1;
          sp.babyTimer = 26;
          const baby = spawnAnimal(sp, "baby");
          playBabyFanfare();
          showCelebration(`🍼 ${sp.emoji} 💛 ${sp.emoji} 🍼`, `A Baby ${sp.name} Was Born!!`);
          addPopup(baby.x, baby.y + 2.8, baby.z, "🍼", 5);
          addPopup(baby.x, baby.y + 3.2, baby.z, "⭐", 6);
          updateHUD();
          updateActionDock();
          renderZooBook();
        }
      }
    });

    // Update Animals + Natural Baby Growth
    state.animals.forEach((a) => {
      const sp = SPECIES.find((s) => s.id === a.speciesId);
      if (a.bounce > 0) a.bounce = Math.max(0, a.bounce - dt * 1.8);

      if (a.role === "baby" && a.growth < 1.0) {
        a.growth = Math.min(1.0, a.growth + dt * 0.012);
        if (a.growth >= 1.0 && !a.grownUp) {
          a.grownUp = true;
          playGrowSound();
          addPopup(a.x, a.y + 3.8, a.z, "🌟 ALL GROWN UP!", 1);
          showToast(`🌟 Your Baby ${sp.name} grew all the way BIG!!`);
        }
      }

      const dx = a.tx - a.x;
      const dy = a.ty - a.y;
      const dz = a.tz - a.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 0.3) {
        const speed = a.isBird ? 3.2 : a.role === "baby" ? 2.4 : 1.7;
        a.x += (dx / dist) * speed * dt;
        a.y += (dy / dist) * speed * dt;
        a.z += (dz / dist) * speed * dt;
        a.yaw = Math.atan2(dx, dz);
        a.walkPhase += dt * 7;
      } else {
        if (a.isBird) a.walkPhase += dt * 6;
        a.moveTimer -= dt;
        if (a.moveTimer <= 0 && sp.weddingTimer <= 0) {
          a.tx = sp.pen.x + (Math.random() - 0.5) * (sp.pen.w - 3.6);
          a.tz = sp.pen.z + (Math.random() - 0.5) * (sp.pen.d - 3.6);
          if (a.isBird) {
            a.ty = 1.8 + Math.random() * 2.8;
          }
          a.moveTimer = a.isBird ? 1.2 + Math.random() * 2.0 : 2 + Math.random() * 3;
        }
      }
    });

    // Visitor Arrivals & Ticket Sales (ONLY source of money!)
    const maxVisitors = getMaxVisitors();
    const ticketVisitorCount = state.visitors.filter((v) => !v.isFunZoneResident).length;
    if (maxVisitors > 0 && ticketVisitorCount < maxVisitors) {
      state.visitorSpawnTimer -= dt;
      if (state.visitorSpawnTimer <= 0) {
        // Faster arrivals as you get more animals!
        const appeal = getZooAppeal();
        state.visitorSpawnTimer = Math.max(1.2, 4.2 - appeal / 180);

        const shirts = [
          [0.95, 0.3, 0.35], [0.25, 0.65, 0.95], [0.98, 0.72, 0.15],
          [0.68, 0.35, 0.92], [0.2, 0.8, 0.55], [0.98, 0.45, 0.75]
        ];
        const hairStyles = ["short", "spiky", "long", "pigtails", "curly", "ponytail"];
        const hairColors = [
          [0.22, 0.14, 0.08], [0.92, 0.76, 0.28], [0.12, 0.12, 0.14],
          [0.78, 0.3, 0.12], [0.52, 0.34, 0.18], [0.82, 0.28, 0.68]
        ];
        const skins = [
          [0.98, 0.82, 0.66], [0.9, 0.7, 0.52], [0.68, 0.46, 0.3], [0.98, 0.86, 0.74]
        ];
        const ownedPens = SPECIES.filter((s) => s.boyOwned);
        const targetSp = ownedPens[Math.floor(Math.random() * ownedPens.length)];
        const idx = Math.floor(Math.random() * 100);

        // Visitor buys a Zoo Ticket at the Entrance!
        const ticket = getTicketPrice();
        state.coins += ticket;
        playCoinSound();
        addPopup(8.6, 3.6, 8.6, `🎟️ +${ticket} 🪙`, 1);

        const spawnMomAndKid = state.visitors.length % 2 === 0;
        const goFunFirst = spawnMomAndKid && state.visitors.length % 4 === 0;
        const funChoicesInit = FUN_ATTRACTIONS.filter((f) => f.id !== "train");
        const initFun = funChoicesInit[idx % funChoicesInit.length];
        const momHairStyles = ["long", "ponytail", "curly"];

        // Grown-up (or Mom bringing her Kid — only Moms with Kids go to the Fun Zone to watch their Kid play!)
        const parentVisitor = {
          x: (Math.random() - 0.5) * 1.8,
          y: 0,
          z: 15.5,
          waypoints: goFunFirst ? buildSafePathToFun(0, 15.5, initFun) : buildSafePathToPen(0, 15.5, targetSp),
          targetSp: goFunFirst ? null : targetSp,
          targetFun: goFunFirst ? initFun : null,
          watchingRide: null,
          watchingTimer: 0,
          activity: null,
          activityTimer: 0,
          horseSlot: (idx % 3) + 1,
          ferrisSlot: (idx % 7) + 1,
          isKid: false,
          hasKid: spawnMomAndKid,
          mom: null,
          balloonColor: null,
          hasIceCream: false,
          hasPopcorn: false,
          stuffySpecies: null,
          stopsLeft: 2,
          funStopsLeft: spawnMomAndKid ? 5 : 0, // Only Moms with Kids stay at the Fun Zone!
          leaving: false,
          yaw: Math.PI,
          walkPhase: 0,
          moving: true,
          bowRole: spawnMomAndKid ? "girl" : (idx % 2 === 0 ? "boy" : "girl"),
          shirt: shirts[idx % shirts.length],
          hairStyle: spawnMomAndKid ? momHairStyles[idx % momHairStyles.length] : hairStyles[idx % hairStyles.length],
          hairColor: hairColors[(idx * 2) % hairColors.length],
          skin: skins[idx % skins.length],
          viewTimer: 5.5 + Math.random() * 3.0
        };
        state.visitors.push(parentVisitor);

        // Every Kid ALWAYS comes with their Mom, who takes them to the animals & watches them play at the Fun Zone!
        if (spawnMomAndKid && state.visitors.length < maxVisitors + 4) {
          state.visitors.push({
            x: parentVisitor.x + 1.0,
            y: 0,
            z: 16.2,
            waypoints: [],
            targetSp: null,
            targetFun: null,
            watchingRide: null,
            watchingTimer: 0,
            activity: null,
            activityTimer: 0,
            horseSlot: ((idx + 1) % 3) + 1,
            ferrisSlot: ((idx + 1) % 7) + 1,
            isKid: true,
            hasKid: false,
            mom: parentVisitor,
            balloonColor: null,
            hasIceCream: false,
            hasPopcorn: false,
            stuffySpecies: null,
            stopsLeft: 0,
            funStopsLeft: 0,
            leaving: false,
            yaw: Math.PI,
            walkPhase: 0,
            moving: true,
            bowRole: (idx + 1) % 2 === 0 ? "boy" : "girl",
            shirt: shirts[(idx + 2) % shirts.length],
            hairStyle: hairStyles[(idx + 1) % hairStyles.length],
            hairColor: parentVisitor.hairColor,
            skin: parentVisitor.skin,
            viewTimer: 0
          });
        }
        updateHUD();
      }
    }

    function sendVisitorToNextFunOrExit(v) {
      if (v.hasKid && v.funStopsLeft > 0) {
        v.funStopsLeft -= 1;
        const funChoices = FUN_ATTRACTIONS.filter((f) => f.id !== "train");
        const pickFun = funChoices[Math.floor(Math.random() * funChoices.length)];
        v.targetSp = null;
        v.targetFun = pickFun;
        v.waypoints = buildSafePathToFun(v.x, v.z, pickFun);
      } else {
        v.leaving = true;
        v.waypoints = buildExitPath(v.x, v.z);
      }
    }

    // Move Visitors, Moms & Kids strictly on walkways (Grown-ups NEVER ride Fun Zone rides — they watch their Kids!)
    for (let i = state.visitors.length - 1; i >= 0; i--) {
      const v = state.visitors[i];

      // Kids ALWAYS stay with their Mom, and when Mom stops to watch a Fun Zone ride, the KID rides it!
      if (v.isKid && v.mom) {
        if (!state.visitors.includes(v.mom)) {
          state.visitors.splice(i, 1);
          updateHUD();
          continue;
        }
        const m = v.mom;
        if (m.balloonColor && !v.balloonColor) v.balloonColor = m.balloonColor;
        if (m.hasIceCream) v.hasIceCream = true;
        if (m.hasPopcorn) v.hasPopcorn = true;
        if (m.hasCottonCandy) v.hasCottonCandy = true;
        if (m.stuffySpecies && !v.stuffySpecies) v.stuffySpecies = m.stuffySpecies;

        const ride = m.watchingRide;
        // Kids CANNOT jump onto a moving ride — they must WAIT at the entrance until the ride stops!
        if (ride) {
          if (v.boardedRide !== ride) {
            if (isRideReadyForBoarding(ride)) {
              v.boardedRide = ride;
              v.waitingForRide = null;
            } else {
              v.boardedRide = null;
              v.waitingForRide = ride;
            }
          }
        } else {
          v.boardedRide = null;
          v.waitingForRide = null;
        }

        const activeRide = v.boardedRide;
        if (activeRide === "carousel") {
          const ang = state.carouselAngle + (v.horseSlot * Math.PI) / 2;
          v.x = 41 + Math.cos(ang) * 2.2;
          v.z = -9 + Math.sin(ang) * 2.2;
          v.y = 1.65 + Math.sin(state.time * 3.5 + v.horseSlot) * 0.22;
          v.yaw = -ang;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "ferris") {
          const ang = state.ferrisAngle + (m.ferrisSlot * Math.PI) / 4;
          v.x = 50;
          v.y = 8.4 + Math.sin(ang) * 6.2 - 0.65;
          v.z = -30 + Math.cos(ang) * 6.2;
          v.yaw = -Math.PI / 2;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "coaster") {
          const cp = getCoasterPoint((state.coasterProgress - 0.048 + 1) % 1);
          v.x = cp.x;
          v.y = cp.y + 0.72;
          v.z = cp.z;
          v.yaw = cp.yaw;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "waterslide") {
          const t = Math.min(1, 1 - m.watchingTimer / 2.2);
          const wave = Math.sin(t * Math.PI) * 1.1;
          v.x = 60.2 - wave;
          v.z = -16.5 + t * 9.5;
          v.y = 7.4 - t * 6.8;
          v.yaw = 0;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "slide") {
          const t = Math.min(1, 1 - m.watchingTimer / 1.8);
          v.x = 40.0 + t * 3.2;
          v.z = -22;
          v.y = (1 - t) * 2.7;
          v.yaw = Math.PI / 2;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "trampoline") {
          v.x = 50;
          v.z = -9;
          v.y = 0.65 + Math.abs(Math.sin(state.time * 5.2 + 1.2)) * 3.2;
          v.pitch = 0;
          v.sitting = false;
          v.moving = false;
        } else if (activeRide === "castle") {
          v.x = 42 + Math.sin(state.time * 2.2 + v.horseSlot) * 1.8;
          v.z = -50 + Math.cos(state.time * 2.0 + v.horseSlot) * 1.8;
          v.y = 0.9 + Math.abs(Math.sin(state.time * 6.2 + v.horseSlot)) * 2.4;
          v.pitch = 0;
          v.sitting = false;
          v.moving = false;
        } else if (activeRide === "bumper") {
          const ang = state.time * 1.4 + v.horseSlot * 1.6;
          v.x = 57 + Math.cos(ang) * 3.0;
          v.z = -60 + Math.sin(ang * 1.2) * 2.0;
          v.y = 0.72;
          v.yaw = -ang;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "pirate") {
          // 100% LOCKED & TILTED inside the front wooden bench of the Swinging Pirate Ship!
          const shipSwing = state.pirateStopped ? 0 : Math.sin(state.piratePhase * 1.45) * 0.88;
          const localY = -6.85;
          const localZ = 1.8;
          v.x = 77;
          v.y = 10.2 + localY * Math.cos(shipSwing) - localZ * Math.sin(shipSwing);
          v.z = -16 + localY * Math.sin(shipSwing) + localZ * Math.cos(shipSwing);
          v.yaw = 0;
          v.pitch = shipSwing;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "rockets") {
          const ang = state.rocketsAngle + (v.horseSlot * Math.PI) / 2;
          const lift = state.rocketsStopped ? 1.15 : 3.2 + Math.sin(state.time * 2.2 + v.horseSlot * 1.5) * 1.4;
          v.x = 95 + Math.cos(ang) * 3.8;
          v.z = -18 + Math.sin(ang) * 3.8;
          v.y = lift + 0.1;
          v.yaw = -ang;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "splashpark") {
          v.x = 95 + Math.sin(state.time * 1.8 + v.horseSlot) * 2.6;
          v.z = -38 + Math.cos(state.time * 1.6 + v.horseSlot) * 2.6;
          v.y = 0.45 + Math.abs(Math.sin(state.time * 5.0 + v.horseSlot)) * 0.5;
          v.pitch = 0;
          v.sitting = false;
          v.moving = true;
        } else if (activeRide === "droptower") {
          v.x = 80 - 1.5;
          v.y = state.dropHeight + 0.4;
          v.z = -38;
          v.yaw = -Math.PI / 2;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "teacups") {
          const ang = state.teacupAngle + (v.horseSlot * Math.PI) / 2;
          v.x = 77 + Math.cos(ang) * 2.9;
          v.z = -56 + Math.sin(ang) * 2.9;
          v.y = 0.9;
          v.yaw = -ang * 2.5;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else if (activeRide === "swings") {
          const ang = state.swingsAngle + (v.horseSlot * Math.PI) / 3;
          const swingOut = state.swingsStopped ? 2.1 : 3.0;
          v.x = 50 + Math.cos(ang) * swingOut;
          v.z = -43 + Math.sin(ang) * swingOut;
          v.y = state.swingsStopped ? 1.4 : 2.8;
          v.yaw = -ang;
          v.pitch = 0;
          v.sitting = true;
          v.moving = false;
        } else {
          // Walk right beside Mom (or wait patiently in front of Mom's bench until the ride stops!)
          v.pitch = 0;
          v.sitting = false;
          const tx = m.x + Math.sin(m.yaw) * 1.35 + (v.waitingForRide ? 0 : 0.8);
          const tz = m.z + Math.cos(m.yaw) * 1.35 + (v.waitingForRide ? 0 : 0.5);
          const dx = tx - v.x;
          const dz = tz - v.z;
          const dist = Math.hypot(dx, dz);
          v.y = 0;
          if (dist > 0.3) {
            const step = Math.min(dist, 4.4 * dt);
            const nx = v.x + (dx / dist) * step;
            const nz = v.z + (dz / dist) * step;
            if (!isInsideAnyPen(nx, nz, 0.7)) {
              v.x = nx;
              v.z = nz;
            }
            v.yaw = Math.atan2(dx, dz);
            v.walkPhase += dt * 9;
            v.moving = true;
          } else {
            v.yaw = m.yaw;
            v.moving = false;
          }
        }
        continue;
      }

      // Mom SITS on the spectator bench outside watching, clapping & snapping photos of her Kid on the Fun Zone ride!
      if (v.watchingRide) {
        const bench = MOM_BENCHES[v.watchingRide];
        if (bench) {
          v.x = bench.x;
          v.z = bench.z;
          v.yaw = bench.yaw;
          v.sitting = true;
          v.y = 0.08;
        } else {
          v.sitting = false;
          v.y = 0;
        }
        v.watchingTimer -= dt;
        v.moving = false;
        if (Math.random() < dt * 0.55) {
          const cheers = ["👏", "💖", "📸"];
          addPopup(v.x, 2.5, v.z, cheers[Math.floor(Math.random() * cheers.length)], 1);
        }
        // Only get up & leave once the timer is done AND the ride is stopped so her Kid can get off safely!
        if (v.watchingTimer <= 0 && isRideReadyForBoarding(v.watchingRide)) {
          v.watchingRide = null;
          v.sitting = false;
          v.y = 0;
          sendVisitorToNextFunOrExit(v);
        }
        continue;
      }

      if (v.waypoints.length > 0) {
        const wp = v.waypoints[0];
        const dx = wp.x - v.x;
        const dz = wp.z - v.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const step = Math.min(dist, 3.4 * dt);
          const nx = v.x + (dx / dist) * step;
          const nz = v.z + (dz / dist) * step;
          if (!isInsideAnyPen(nx, nz, 0.8)) {
            v.x = nx;
            v.z = nz;
          }
          v.yaw = Math.atan2(dx, dz);
          v.walkPhase += dt * 8;
          v.moving = true;
        } else {
          v.waypoints.shift();
        }
      } else if (v.leaving) {
        state.visitors.splice(i, 1);
        updateHUD();
      } else if (v.targetFun) {
        // Mom arrived at a Fun Zone attraction — she WATCHES while her Kid rides, or gets treats for her Kid!
        const f = v.targetFun;
        v.targetFun = null;
        v.yaw = Math.atan2(f.x - v.x, f.z - v.z);
        if (["carousel", "ferris", "coaster", "trampoline", "swings", "castle", "bumper", "pirate", "droptower", "teacups", "rockets", "splashpark"].includes(f.id)) {
          v.watchingRide = f.id;
          v.watchingTimer = 9.0;
        } else if (f.id === "carnival") {
          addPopup(v.x, 2.8, v.z, Math.random() < 0.45 ? "🎯 RINGED IT!" : "🎯 SO CLOSE!", 2);
          sendVisitorToNextFunOrExit(v);
        } else if (f.id === "pretzels") {
          addPopup(v.x, 2.6, v.z, "🥨", 1);
          sendVisitorToNextFunOrExit(v);
        } else if (f.id === "cottoncandy") {
          v.hasCottonCandy = true;
          addPopup(v.x, 2.6, v.z, "🍭", 1);
          sendVisitorToNextFunOrExit(v);
        } else if (f.id === "waterslide") {
          v.watchingRide = "waterslide";
          v.watchingTimer = 2.2;
        } else if (f.id === "slide") {
          v.watchingRide = "slide";
          v.watchingTimer = 1.8;
        } else if (f.id === "balloons") {
          const bCols = [[0.96, 0.24, 0.3], [0.22, 0.66, 0.98], [0.98, 0.84, 0.18], [0.76, 0.32, 0.96]];
          v.balloonColor = bCols[Math.floor(Math.random() * bCols.length)];
          addPopup(v.x, 2.6, v.z, "🎈", 1);
          sendVisitorToNextFunOrExit(v);
        } else if (f.id === "icecream") {
          v.hasIceCream = true;
          addPopup(v.x, 2.5, v.z, "🍦", 1);
          sendVisitorToNextFunOrExit(v);
        } else if (f.id === "popcorn") {
          v.hasPopcorn = true;
          addPopup(v.x, 2.5, v.z, "🍿", 1);
          sendVisitorToNextFunOrExit(v);
        } else if (f.id === "stuffies") {
          const pool = ["giraffe", "highlandcow", "panda", "penguin", "lion", "gorilla"];
          v.stuffySpecies = pool[Math.floor(Math.random() * pool.length)];
          addPopup(v.x, 2.6, v.z, "🧸", 1);
          sendVisitorToNextFunOrExit(v);
        } else {
          addPopup(f.x, 2.8, f.z, "💦", 2);
          sendVisitorToNextFunOrExit(v);
        }
      } else {
        v.moving = false;
        if (v.targetSp) {
          v.yaw = Math.atan2(v.targetSp.pen.x - v.x, v.targetSp.pen.z - v.z);
        }
        v.viewTimer -= dt;
        if (v.viewTimer <= 0) {
          addPopup(v.x, 2.5, v.z, "😊", 1);
          v.stopsLeft -= 1;
          const ownedPens = SPECIES.filter((s) => s.boyOwned);
          if (!v.hasKid && v.stopsLeft > 0 && ownedPens.length > 0) {
            // Grown-ups without kids visit more animal enclosures!
            const pick = ownedPens[Math.floor(Math.random() * ownedPens.length)];
            v.targetSp = pick;
            v.waypoints = buildSafePathToPen(v.x, v.z, pick);
            v.viewTimer = 5.0 + Math.random() * 2.5;
          } else {
            sendVisitorToNextFunOrExit(v);
          }
        }
      }
    }

    state.clouds.forEach((cl) => {
      cl.x += cl.speed * dt;
      if (cl.x > 68) cl.x = -68;
    });

    for (let i = state.floatingPopups.length - 1; i >= 0; i--) {
      const fp = state.floatingPopups[i];
      fp.y += fp.vy * dt;
      fp.life -= dt;
      if (fp.life <= 0) state.floatingPopups.splice(i, 1);
    }
  }

  // ========================
  // Main 3D Render Pass
  // ========================
  function render() {
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.52, 0.83, 0.99, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const aspect = glCanvas.width / Math.max(1, glCanvas.height);
    const proj = mat4Perspective((55 * Math.PI) / 180, aspect, 0.2, 220);

    const p = state.player;
    const camX = p.x + Math.sin(state.camYaw) * Math.cos(state.camPitch) * state.camDist;
    const camY = p.y + 2.2 + Math.sin(state.camPitch) * state.camDist;
    const camZ = p.z + Math.cos(state.camYaw) * Math.cos(state.camPitch) * state.camDist;

    const view = mat4LookAt([camX, camY, camZ], [p.x, p.y + 1.8, p.z - 1.2], [0, 1, 0]);
    const vp = mat4Mul(proj, view);

    beginColorPass(vp);

    // HUGE lush green 3D grass ground for all 20 Enclosures + GIANT Fun Zone!
    drawWorldBox(30, -0.5, -36, 280, 1.0, 240, [0.36, 0.76, 0.34]);

    // Wide stone walkways connecting all 5 rows and 4 columns!
    const pathCol = [0.89, 0.83, 0.69];
    drawWorldBox(0, 0.02, -33, 6.2, 0.06, 112, pathCol);      // Center avenue
    drawWorldBox(-18.5, 0.02, -41, 4.4, 0.06, 88, pathCol);  // Left avenue
    drawWorldBox(18.5, 0.02, -41, 4.4, 0.06, 88, pathCol);   // Right avenue
    drawWorldBox(0, 0.02, 0.5, 76, 0.06, 4.4, pathCol);      // Row 1 walkway -> connects to Fun Zone!
    drawWorldBox(0, 0.02, -16.5, 76, 0.06, 4.4, pathCol);    // Row 2 walkway -> connects to Fun Zone!
    drawWorldBox(0, 0.02, -33.5, 76, 0.06, 4.4, pathCol);    // Row 3 walkway -> connects to Fun Zone!
    drawWorldBox(0, 0.02, -50.5, 66, 0.06, 4.4, pathCol);    // Row 4 walkway
    drawWorldBox(0, 0.02, -67.5, 66, 0.06, 4.4, pathCol);    // Row 5 walkway
    drawWorldBox(0, 0.02, -84.5, 66, 0.06, 4.4, pathCol);    // Back walkway

    drawEntranceGate();
    drawFunAttractions();
    SPECIES.forEach((sp) => drawFencePen(sp));
    state.trees.forEach((t) => drawTree3D(t.x, t.z, t.scale));

    // Sun & Clouds
    drawWorldBox(32, 28, -92, 5.4, 5.4, 5.4, [1.0, 0.94, 0.35]);
    state.clouds.forEach((cl) => {
      drawWorldBox(cl.x, cl.y, cl.z, 5.2, 1.4, 2.8, [0.98, 0.99, 1.0]);
      drawWorldBox(cl.x + 1.2, cl.y + 0.8, cl.z, 3.0, 1.2, 2.2, [0.98, 0.99, 1.0]);
    });

    state.animals.forEach((a) => drawAnimal3D(a));
    state.visitors.forEach((v) => drawVisitor3D(v));
    drawZookeeper(p);

    drawEntranceSign(vp);

    // 2D Overlay for floating pen/cage signs & popups
    octx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    SPECIES.forEach((sp) => {
      const labelY = sp.pen.isCage ? 6.6 : 2.4;
      const pos = projectToScreen(vp, sp.pen.x, labelY, sp.pen.z + sp.pen.d / 2);
      if (!pos) return;
      const adults = (sp.boyOwned ? 1 : 0) + (sp.girlOwned ? 1 : 0);
      const label = `${sp.emoji} ${sp.name} (${adults}/2)`;
      octx.font = "900 14px 'Comic Sans MS', sans-serif";
      const tw = octx.measureText(label).width;
      octx.fillStyle = "rgba(255,255,255,0.88)";
      octx.beginPath();
      octx.roundRect(pos.x - tw / 2 - 9, pos.y - 13, tw + 18, 26, 13);
      octx.fill();
      octx.strokeStyle = sp.married ? "#ec4899" : sp.pen.isCage ? "#0284c7" : "#f59e0b";
      octx.lineWidth = 2.5;
      octx.stroke();
      octx.fillStyle = "#3d2c1d";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(label, pos.x, pos.y);
    });

    // Fun Zone Archway Sign + Attraction Labels!
    const fzPos = projectToScreen(vp, 35.2, 6.2, -16.5);
    if (fzPos) {
      const fzLabel = "🎪 FUN ZONE →";
      octx.font = "900 18px 'Comic Sans MS', sans-serif";
      const tw = octx.measureText(fzLabel).width;
      octx.fillStyle = "#fef08a";
      octx.beginPath();
      octx.roundRect(fzPos.x - tw / 2 - 12, fzPos.y - 16, tw + 24, 32, 16);
      octx.fill();
      octx.strokeStyle = "#ec4899";
      octx.lineWidth = 3;
      octx.stroke();
      octx.fillStyle = "#9d174d";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(fzLabel, fzPos.x, fzPos.y);
    }

    FUN_ATTRACTIONS.forEach((f) => {
      const pos = projectToScreen(vp, f.x, 4.0, f.z);
      if (!pos) return;
      const label = `${f.emoji} ${f.name}`;
      octx.font = "900 13px 'Comic Sans MS', sans-serif";
      const tw = octx.measureText(label).width;
      octx.fillStyle = "rgba(255,255,255,0.9)";
      octx.beginPath();
      octx.roundRect(pos.x - tw / 2 - 8, pos.y - 12, tw + 16, 24, 12);
      octx.fill();
      octx.strokeStyle = "#a855f7";
      octx.lineWidth = 2;
      octx.stroke();
      octx.fillStyle = "#581c87";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(label, pos.x, pos.y);
    });

    // Clear floating labels above Moms sitting on benches watching Kids & Kids waiting in line!
    state.visitors.forEach((v) => {
      if (v.watchingRide) {
        const pos = projectToScreen(vp, v.x, 2.7, v.z);
        if (!pos) return;
        const mLabel = "👩‍👧 Mom Sitting & Watching! 👏";
        octx.font = "900 13px 'Comic Sans MS', sans-serif";
        const tw = octx.measureText(mLabel).width;
        octx.fillStyle = "rgba(255, 241, 242, 0.94)";
        octx.beginPath();
        octx.roundRect(pos.x - tw / 2 - 8, pos.y - 12, tw + 16, 24, 12);
        octx.fill();
        octx.strokeStyle = "#ec4899";
        octx.lineWidth = 2;
        octx.stroke();
        octx.fillStyle = "#9d174d";
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillText(mLabel, pos.x, pos.y);
      } else if (v.waitingForRide) {
        const pos = projectToScreen(vp, v.x, 2.2, v.z);
        if (!pos) return;
        const wLabel = "⏳ Waiting for ride...";
        octx.font = "900 12px 'Comic Sans MS', sans-serif";
        const tw = octx.measureText(wLabel).width;
        octx.fillStyle = "rgba(254, 249, 195, 0.94)";
        octx.beginPath();
        octx.roundRect(pos.x - tw / 2 - 7, pos.y - 11, tw + 14, 22, 11);
        octx.fill();
        octx.strokeStyle = "#f59e0b";
        octx.lineWidth = 2;
        octx.stroke();
        octx.fillStyle = "#92400e";
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillText(wLabel, pos.x, pos.y);
      }
    });

    state.floatingPopups.forEach((fp) => {
      const pos = projectToScreen(vp, fp.x, fp.y, fp.z);
      if (!pos) return;
      octx.globalAlpha = Math.max(0, Math.min(1, fp.life));
      octx.font = "900 26px 'Comic Sans MS', sans-serif";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#ffffff";
      octx.strokeStyle = "#78350f";
      octx.lineWidth = 4;
      octx.strokeText(fp.text, pos.x, pos.y);
      octx.fillText(fp.text, pos.x, pos.y);
    });
    octx.globalAlpha = 1;
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (state.started) {
      update(dt);
    }
    updateAndDrawRingToss(dt);
    render();
    requestAnimationFrame(loop);
  }

  updateHUD();
  renderZooBook();
  window.__HOGLE_ZOO__ = { state, SPECIES, FUN_ATTRACTIONS, isInsideAnyPen, isInsidePen, getMaxVisitors, getZooAppeal, doFunAction };
  requestAnimationFrame(loop);
})();
