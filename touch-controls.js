/* Shared iPhone & Touch-Screen Controls for BlakeGames
 * Provides an invisible touch-anywhere floating joystick + per-game action buttons
 * with iOS safe-area support, zero stuck-key guarantees, dynamic zero-overlap placement,
 * and toggle button.
 */
(function () {
  'use strict';

  if (window.__blakeTouchControlsInstalled) return;
  window.__blakeTouchControlsInstalled = true;

  var scriptEl = document.currentScript || document.querySelector('script[data-touch-game]');
  var gameId = (scriptEl && scriptEl.getAttribute('data-touch-game')) || 'default';

  var GAME_CONFIGS = {
    'the-game': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'action', label: 'ACT', key: 'e', code: 'KeyE', color: '#22c55e' },
        { id: 'attack', label: 'ATK', key: 'q', code: 'KeyQ', color: '#ef4444' },
        { id: 'door', label: 'DOOR', key: 'f', code: 'KeyF', color: '#3b82f6' },
        { id: 'follow', label: 'PET', key: 'g', code: 'KeyG', color: '#a855f7' }
      ]
    },
    'flop-and-dope': {
      joystick: { up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'] },
      buttons: [
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#22c55e', big: true }
      ]
    },
    '10-military-mills': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'fire', label: 'FIRE', pointerCanvas: true, color: '#ef4444', big: true },
        { id: 'special', label: 'SPEC', key: 'e', code: 'KeyE', color: '#f59e0b' }
      ]
    },
    'build-to-survive-apocalypse': {
      joystick: { up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'] },
      buttons: [
        { id: 'use', label: 'USE', key: ' ', code: 'Space', color: '#ef4444', big: true },
        { id: 'build', label: 'BUILD', key: 'b', code: 'KeyB', color: '#3b82f6' }
      ]
    },
    'nut-throw-catch': {
      joystick: { up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'] },
      buttons: [
        { id: 'throw', label: 'THROW', key: ' ', code: 'Space', color: '#f59e0b', big: true },
        { id: 'jump', label: 'JUMP', key: 'ArrowUp', code: 'ArrowUp', color: '#22c55e' }
      ]
    },
    'spooky-time': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'action', label: 'ACT', key: ' ', code: 'Space', color: '#a855f7', big: true }
      ]
    },
    'hogle-zoo': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'feed', label: 'FEED', key: ' ', code: 'Space', color: '#22c55e', big: true }
      ]
    },
    'vetkraft': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'action', label: 'ACT', key: 'f', code: 'KeyF', color: '#22c55e', big: true },
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#3b82f6' }
      ]
    },
    'im-cold': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'action', label: 'ACT', key: 'e', code: 'KeyE', color: '#22c55e', big: true },
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#0ea5e9' }
      ]
    },
    'bye-bye': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#3b82f6', big: true },
        { id: 'action', label: 'ACT', key: 'e', code: 'KeyE', color: '#f59e0b' },
        { id: 'clamber', label: 'CLMB', key: 'c', code: 'KeyC', color: '#22c55e' }
      ]
    },
    'world-animal-farm': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'farm', label: 'FARM', key: ' ', code: 'Space', color: '#22c55e', big: true }
      ]
    },
    'the-new-sea': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#0d9488', big: true },
        { id: 'form', label: 'FORM', key: 't', code: 'KeyT', color: '#a855f7' }
      ]
    },
    'the-force': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'mine', label: 'MINE', key: 'e', code: 'KeyE', color: '#f59e0b', big: true },
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#3b82f6' }
      ]
    },
    'pirates-life': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'action', label: 'AHOY', key: ' ', code: 'Space', color: '#f59e0b', big: true }
      ]
    },
    'we-ghost': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'vacuum', label: 'VACUUM', key: ' ', code: 'Space', color: '#14b8a6', big: true }
      ]
    },
    'we-see-everything': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'shoot', label: 'SHOOT', key: ' ', code: 'Space', color: '#10b981', big: true },
        { id: 'dash', label: 'DASH', key: 'Shift', code: 'ShiftLeft', color: '#6366f1' }
      ]
    },
    'golden-shark': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'fire', label: 'BUBBLE', key: ' ', code: 'Space', color: '#38bdf8', big: true },
        { id: 'up', label: 'UP', key: 'e', code: 'KeyE', color: '#f59e0b' }
      ]
    },
    'presto-egg-tycoon': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'jump', label: 'JUMP', key: ' ', code: 'Space', color: '#22c55e', big: true },
        { id: 'dash', label: 'DASH', key: 'Shift', code: 'ShiftLeft', color: '#a855f7' }
      ]
    },
    'element-adventure': {
      joystick: { up: ['w', 'KeyW'], down: ['s', 'KeyS'], left: ['a', 'KeyA'], right: ['d', 'KeyD'] },
      buttons: [
        { id: 'shoot', label: 'BLAST', key: ' ', code: 'Space', color: '#0ea5e9', big: true }
      ]
    },
    'default': {
      joystick: { up: ['ArrowUp', 'ArrowUp'], down: ['ArrowDown', 'ArrowDown'], left: ['ArrowLeft', 'ArrowLeft'], right: ['ArrowRight', 'ArrowRight'] },
      buttons: [
        { id: 'action', label: 'ACT', key: ' ', code: 'Space', color: '#22c55e', big: true }
      ]
    }
  };

  var cfg = GAME_CONFIGS[gameId] || GAME_CONFIGS['default'];
  var activeKeys = Object.create(null); // code -> { key, code, count }
  var joyPointerId = null;
  var joyOriginX = 0;
  var joyOriginY = 0;
  var JOY_MAX_R = 48;
  var joyDirs = { up: false, down: false, left: false, right: false };
  var canvasFirePointerId = null;

  function isTouchEnvironment() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    if (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) return true;
    if ('ontouchstart' in window) return true;
    return window.innerWidth <= 900;
  }

  function dispatchKey(type, key, code) {
    try {
      var ev = new KeyboardEvent(type, {
        key: key,
        code: code,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(ev);
    } catch (_) {
      // Ignore in restricted environments
    }
  }

  function pressKey(key, code) {
    if (!activeKeys[code]) {
      activeKeys[code] = { key: key, code: code, count: 0 };
    }
    activeKeys[code].count += 1;
    if (activeKeys[code].count === 1) {
      dispatchKey('keydown', key, code);
    }
  }

  function releaseKey(key, code) {
    var entry = activeKeys[code];
    if (!entry) return;
    entry.count = Math.max(0, entry.count - 1);
    if (entry.count === 0) {
      delete activeKeys[code];
      dispatchKey('keyup', entry.key, entry.code);
    }
  }

  function releaseAllKeys() {
    var codes = Object.keys(activeKeys);
    for (var i = 0; i < codes.length; i++) {
      var entry = activeKeys[codes[i]];
      delete activeKeys[codes[i]];
      dispatchKey('keyup', entry.key, entry.code);
    }
    joyPointerId = null;
    joyDirs.up = joyDirs.down = joyDirs.left = joyDirs.right = false;
    if (canvasFirePointerId !== null) {
      canvasFirePointerId = null;
      dispatchCanvasMouse('mouseup');
    }
  }

  function dispatchCanvasMouse(type) {
    var canvas = document.querySelector('canvas');
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    var ev = new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: r.left + r.width * 0.65,
      clientY: r.top + r.height * 0.5,
      button: 0,
      buttons: type === 'mousedown' ? 1 : 0
    });
    canvas.dispatchEvent(ev);
  }

  function injectStyles() {
    if (document.getElementById('blake-touch-controls-style')) return;
    var style = document.createElement('style');
    style.id = 'blake-touch-controls-style';
    style.textContent = [
      'html, body { -webkit-touch-callout: none; overscroll-behavior: none; }',
      'canvas { touch-action: none; }',
      'html.blake-touch-active #dpad, html.blake-touch-active #walk-pad { display: none !important; }',
      '#blake-touch-toggle {',
      '  position: fixed;',
      '  top: max(8px, env(safe-area-inset-top));',
      '  right: max(8px, env(safe-area-inset-right));',
      '  z-index: 2147483645;',
      '  padding: 5px 10px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(255,255,255,0.45);',
      '  background: rgba(15,23,42,0.82);',
      '  color: #f8fafc;',
      '  font: 700 11px/1 system-ui, -apple-system, sans-serif;',
      '  letter-spacing: 0.03em;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  -webkit-user-select: none; user-select: none;',
      '  backdrop-filter: blur(6px);',
      '  white-space: nowrap;',
      '}',
      '#blake-touch-controls {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 2147483644;',
      '  pointer-events: none;',
      '  -webkit-user-select: none; user-select: none;',
      '  -webkit-touch-callout: none;',
      '  display: none;',
      '}',
      '#blake-touch-controls.is-visible { display: block; }',
      '.btc-btn-cluster {',
      '  position: absolute;',
      '  right: max(14px, env(safe-area-inset-right));',
      '  bottom: max(14px, env(safe-area-inset-bottom));',
      '  display: grid;',
      '  grid-template-columns: repeat(2, auto);',
      '  gap: 8px;',
      '  align-items: end;',
      '  justify-items: end;',
      '  pointer-events: none;',
      '}',
      '.btc-btn-cluster.is-single { grid-template-columns: auto; }',
      '.btc-btn-cluster.is-row { display: flex; flex-direction: row; align-items: center; }',
      '.btc-btn {',
      '  width: 58px; height: 58px;',
      '  border-radius: 50%;',
      '  border: 2.5px solid rgba(255,255,255,0.75);',
      '  color: #ffffff;',
      '  font: 800 12px/1 system-ui, -apple-system, sans-serif;',
      '  letter-spacing: 0.04em;',
      '  display: flex; align-items: center; justify-content: center;',
      '  box-shadow: 0 6px 18px rgba(0,0,0,0.4);',
      '  pointer-events: auto;',
      '  touch-action: none;',
      '  opacity: 0.88;',
      '  padding: 0;',
      '  transition: transform 60ms ease, opacity 60ms ease;',
      '}',
      '.btc-btn.is-big { width: 68px; height: 68px; font-size: 13px; }',
      '.btc-btn.is-pressed { transform: scale(0.90); opacity: 1; }',
      '@media (max-width: 480px), (max-height: 440px) {',
      '  .btc-btn { width: 50px; height: 50px; font-size: 11px; }',
      '  .btc-btn.is-big { width: 58px; height: 58px; font-size: 12px; }',
      '  .btc-btn-cluster { gap: 6px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function mount() {
    if (!document.body) return;
    injectStyles();

    var root = document.createElement('div');
    root.id = 'blake-touch-controls';
    root.setAttribute('data-game', gameId);
    root.setAttribute('aria-label', 'Touch Controls');

    // Invisible "Touch Anywhere" Floating Joystick (NO visible joystick circle, never locked in one spot!)
    function isInteractiveTarget(target) {
      if (!target || !target.closest) return false;
      return Boolean(target.closest('button, a, input, select, textarea, label, [role="button"], .btc-btn, #blake-touch-toggle, #blake-arcade-bar, #blake-bug-modal, .slot'));
    }

    function setJoyDir(dir, on) {
      if (joyDirs[dir] === on) return;
      joyDirs[dir] = on;
      var pair = cfg.joystick[dir];
      if (!pair) return;
      if (on) pressKey(pair[0], pair[1]);
      else releaseKey(pair[0], pair[1]);
    }

    function updateJoyFromClient(clientX, clientY) {
      var dx = clientX - joyOriginX;
      var dy = clientY - joyOriginY;
      var dist = Math.hypot(dx, dy);
      if (dist > JOY_MAX_R && dist > 0) {
        dx = (dx / dist) * JOY_MAX_R;
        dy = (dy / dist) * JOY_MAX_R;
      }
      var nx = JOY_MAX_R > 0 ? dx / JOY_MAX_R : 0;
      var ny = JOY_MAX_R > 0 ? dy / JOY_MAX_R : 0;
      var dead = 0.24;
      setJoyDir('left', nx < -dead);
      setJoyDir('right', nx > dead);
      setJoyDir('up', ny < -dead);
      setJoyDir('down', ny > dead);
    }

    function resetJoy() {
      joyPointerId = null;
      setJoyDir('left', false);
      setJoyDir('right', false);
      setJoyDir('up', false);
      setJoyDir('down', false);
    }

    document.addEventListener('pointerdown', function (e) {
      if (!visible) return;
      if (joyPointerId !== null) return;
      if (isInteractiveTarget(e.target)) return;
      joyPointerId = e.pointerId;
      joyOriginX = e.clientX;
      joyOriginY = e.clientY;
    }, { passive: true });
    document.addEventListener('pointermove', function (e) {
      if (!visible || joyPointerId !== e.pointerId) return;
      updateJoyFromClient(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointerup', function (e) {
      if (joyPointerId !== e.pointerId) return;
      resetJoy();
    }, { passive: true });
    document.addEventListener('pointercancel', function (e) {
      if (joyPointerId !== e.pointerId) return;
      resetJoy();
    }, { passive: true });

    // Right action buttons
    var cluster = document.createElement('div');
    cluster.className = 'btc-btn-cluster' + (cfg.buttons.length === 1 ? ' is-single' : '');
    cfg.buttons.forEach(function (bcfg) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btc-btn' + (bcfg.big ? ' is-big' : '');
      btn.textContent = bcfg.label;
      btn.style.background = bcfg.color || '#22c55e';
      btn.setAttribute('data-touch-control', 'btn-' + bcfg.id);
      var activePtr = null;

      function down(e) {
        e.preventDefault();
        e.stopPropagation();
        if (activePtr !== null) return;
        activePtr = e.pointerId;
        if (btn.setPointerCapture) {
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        }
        btn.classList.add('is-pressed');
        if (bcfg.pointerCanvas) {
          canvasFirePointerId = e.pointerId;
          dispatchCanvasMouse('mousedown');
        } else {
          pressKey(bcfg.key, bcfg.code);
        }
      }

      function up(e) {
        if (activePtr !== null && e && e.pointerId !== undefined && e.pointerId !== activePtr) return;
        if (activePtr === null) return;
        activePtr = null;
        btn.classList.remove('is-pressed');
        if (bcfg.pointerCanvas) {
          if (canvasFirePointerId !== null) {
            canvasFirePointerId = null;
            dispatchCanvasMouse('mouseup');
          }
        } else {
          releaseKey(bcfg.key, bcfg.code);
        }
      }

      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('lostpointercapture', function () { up(); });
      cluster.appendChild(btn);
    });
    root.appendChild(cluster);

    // Toggle pill for desktop / testing / iPad users
    var toggleBtn = document.createElement('button');
    toggleBtn.id = 'blake-touch-toggle';
    toggleBtn.type = 'button';

    var visible = isTouchEnvironment();

    function rectsOverlap(a, b, pad) {
      var p = pad || 0;
      return !(a.right + p <= b.left || a.left - p >= b.right || a.bottom + p <= b.top || a.top - p >= b.bottom);
    }

    function isActuallyVisible(el) {
      var cur = el;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        var st = window.getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.05) return false;
        cur = cur.parentElement;
      }
      var r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= window.innerWidth || r.top >= window.innerHeight) return false;
      return true;
    }

    function getVisibleGameButtonRects() {
      var list = document.querySelectorAll('button, a[href], select, input:not([type="hidden"]), [role="button"], .slot');
      var rects = [];
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el === toggleBtn || el.closest('#blake-touch-controls') || el.closest('#blake-arcade-bar') || el.closest('#blake-bug-modal')) continue;
        if (!isActuallyVisible(el)) continue;
        rects.push(el.getBoundingClientRect());
      }
      return rects;
    }

    function applyStyleCandidate(el, cand) {
      el.style.top = cand.top !== undefined ? cand.top : 'auto';
      el.style.right = cand.right !== undefined ? cand.right : 'auto';
      el.style.bottom = cand.bottom !== undefined ? cand.bottom : 'auto';
      el.style.left = cand.left !== undefined ? cand.left : 'auto';
      el.style.transform = cand.transform !== undefined ? cand.transform : 'none';
    }

    function inViewport(r) {
      return r.top >= 0 && r.left >= 0 && r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1;
    }

    function hitsAny(r, obstacles, pad) {
      if (!inViewport(r)) return true;
      for (var i = 0; i < obstacles.length; i++) {
        if (rectsOverlap(r, obstacles[i], pad)) return true;
      }
      return false;
    }

    function avoidGameButtonOverlaps() {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var gameRects = getVisibleGameButtonRects();

      // Compact single-row layout on short landscape screens when multiple buttons exist
      cluster.classList.toggle('is-row', vh <= 430 && cfg.buttons.length >= 2 && cfg.buttons.length <= 3);

      // 1. Place toggleBtn in a slot that never overlaps any game button
      var toggleCandidates = [
        { top: 'max(8px, env(safe-area-inset-top))', right: 'max(8px, env(safe-area-inset-right))' },
        { top: 'max(8px, env(safe-area-inset-top))', left: '50%', transform: 'translateX(-50%)' },
        { bottom: 'max(10px, env(safe-area-inset-bottom))', left: 'max(10px, env(safe-area-inset-left))' },
        { top: 'max(8px, env(safe-area-inset-top))', left: 'max(8px, env(safe-area-inset-left))' },
        { bottom: 'max(10px, env(safe-area-inset-bottom))', left: '50%', transform: 'translateX(-50%)' },
        { top: '54px', right: 'max(8px, env(safe-area-inset-right))' },
        { top: '54px', left: 'max(8px, env(safe-area-inset-left))' },
        { bottom: '68px', left: 'max(10px, env(safe-area-inset-left))' },
        { bottom: '10px', right: 'max(8px, env(safe-area-inset-right))' }
      ];
      // Add fine vertical scan along left and right edges as fallback
      for (var ty = 12; ty <= vh - 40; ty += 36) {
        toggleCandidates.push({ top: ty + 'px', left: '8px' });
        toggleCandidates.push({ top: ty + 'px', right: '8px' });
      }
      var placedToggle = false;
      for (var t = 0; t < toggleCandidates.length; t++) {
        applyStyleCandidate(toggleBtn, toggleCandidates[t]);
        if (!hitsAny(toggleBtn.getBoundingClientRect(), gameRects, 3)) {
          placedToggle = true;
          break;
        }
      }
      if (!placedToggle) {
        applyStyleCandidate(toggleBtn, toggleCandidates[0]);
      }

      // 1b. Place shared #blake-arcade-bar (🏠 + 🐛) without overlapping game buttons or toggleBtn
      var arcadeBar = document.getElementById('blake-arcade-bar');
      var barRects = [];
      if (arcadeBar && isActuallyVisible(arcadeBar)) {
        var toggleRectNow = toggleBtn.getBoundingClientRect();
        var barObstacles = gameRects.concat([toggleRectNow]);
        var barCandidates = [
          { top: 'max(8px, env(safe-area-inset-top))', right: Math.ceil(vw - toggleRectNow.left + 6) + 'px' },
          { top: Math.ceil(toggleRectNow.bottom + 6) + 'px', right: 'max(8px, env(safe-area-inset-right))' },
          { top: 'max(8px, env(safe-area-inset-top))', left: '50%', transform: 'translateX(-50%)' },
          { bottom: 'max(10px, env(safe-area-inset-bottom))', left: 'max(8px, env(safe-area-inset-left))' },
          { bottom: 'max(10px, env(safe-area-inset-bottom))', left: '50%', transform: 'translateX(-50%)' },
          { top: 'max(8px, env(safe-area-inset-top))', left: 'max(8px, env(safe-area-inset-left))' }
        ];
        for (var by = 8; by <= vh - 36; by += 28) {
          barCandidates.push({ top: by + 'px', right: '8px' });
          barCandidates.push({ top: by + 'px', left: '8px' });
          barCandidates.push({ top: by + 'px', left: '50%', transform: 'translateX(-50%)' });
        }
        var placedBar = false;
        for (var b = 0; b < barCandidates.length; b++) {
          applyStyleCandidate(arcadeBar, barCandidates[b]);
          if (!hitsAny(arcadeBar.getBoundingClientRect(), barObstacles, 3)) {
            placedBar = true;
            break;
          }
        }
        if (!placedBar) {
          applyStyleCandidate(arcadeBar, barCandidates[0]);
        }
        barRects.push(arcadeBar.getBoundingClientRect());
      }

      if (!visible) return;

      // 2. Place action button cluster in a slot that never overlaps any game button, arcadeBar, or toggleBtn
      var obstacles = gameRects.concat([toggleBtn.getBoundingClientRect()], barRects);
      var defaultCluster = { right: 'max(14px, env(safe-area-inset-right))', bottom: 'max(14px, env(safe-area-inset-bottom))' };
      applyStyleCandidate(cluster, defaultCluster);

      function clusterHitsObstacle(pad) {
        var btns = cluster.querySelectorAll('.btc-btn');
        for (var i = 0; i < btns.length; i++) {
          var br = btns[i].getBoundingClientRect();
          if (hitsAny(br, obstacles, pad)) return true;
        }
        return false;
      }

      if (clusterHitsObstacle(3)) {
        var minObsTop = vh;
        var btnsNow = cluster.querySelectorAll('.btc-btn');
        for (var bi = 0; bi < btnsNow.length; bi++) {
          var brNow = btnsNow[bi].getBoundingClientRect();
          for (var oi = 0; oi < obstacles.length; oi++) {
            if (rectsOverlap(brNow, obstacles[oi], 4) && obstacles[oi].top < minObsTop) {
              minObsTop = obstacles[oi].top;
            }
          }
        }
        var liftBottom = Math.max(14, Math.ceil(vh - minObsTop + 10));
        var clusterCandidates = [
          { right: 'max(14px, env(safe-area-inset-right))', bottom: liftBottom + 'px' },
          { right: 'max(14px, env(safe-area-inset-right))', top: '50%', transform: 'translateY(-50%)' },
          { left: 'max(14px, env(safe-area-inset-left))', bottom: 'max(14px, env(safe-area-inset-bottom))' },
          { left: 'max(14px, env(safe-area-inset-left))', bottom: liftBottom + 'px' },
          { left: 'max(14px, env(safe-area-inset-left))', top: '50%', transform: 'translateY(-50%)' },
          { right: 'max(14px, env(safe-area-inset-right))', bottom: '120px' },
          { right: 'max(14px, env(safe-area-inset-right))', top: '76px' },
          { left: 'max(14px, env(safe-area-inset-left))', top: '76px' }
        ];
        // Grid scan fallback along edges and lower/middle bands
        for (var cy = vh - 76; cy >= 8; cy -= 32) {
          clusterCandidates.push({ top: cy + 'px', right: '10px' });
          clusterCandidates.push({ top: cy + 'px', left: '10px' });
        }
        for (var cx = vw - 80; cx >= 10; cx -= 44) {
          clusterCandidates.push({ left: cx + 'px', bottom: '10px' });
          clusterCandidates.push({ left: cx + 'px', top: '44px' });
        }

        var placed = false;
        for (var c = 0; c < clusterCandidates.length; c++) {
          applyStyleCandidate(cluster, clusterCandidates[c]);
          if (!clusterHitsObstacle(2)) {
            placed = true;
            break;
          }
        }
        if (!placed) {
          // Try switching to row layout and scanning again
          cluster.classList.add('is-row');
          for (var c2 = 0; c2 < clusterCandidates.length; c2++) {
            applyStyleCandidate(cluster, clusterCandidates[c2]);
            if (!clusterHitsObstacle(1)) {
              placed = true;
              break;
            }
          }
        }
      }
    }

    var repositionTimer = null;
    function scheduleReposition() {
      if (repositionTimer) return;
      repositionTimer = setTimeout(function () {
        repositionTimer = null;
        avoidGameButtonOverlaps();
      }, 60);
    }

    function applyVisibility() {
      root.classList.toggle('is-visible', visible);
      document.documentElement.classList.toggle('blake-touch-active', visible);
      toggleBtn.textContent = visible ? '🎮 Touch: ON' : '🎮 Touch: OFF';
      if (!visible) releaseAllKeys();
      avoidGameButtonOverlaps();
    }
    toggleBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      visible = !visible;
      applyVisibility();
    });

    document.body.appendChild(root);
    document.body.appendChild(toggleBtn);
    applyVisibility();
    window.addEventListener('resize', avoidGameButtonOverlaps);
    window.addEventListener('orientationchange', scheduleReposition);
    window.addEventListener('load', avoidGameButtonOverlaps);
    document.addEventListener('click', scheduleReposition, true);
    setTimeout(avoidGameButtonOverlaps, 120);
    setTimeout(avoidGameButtonOverlaps, 450);

    if (typeof MutationObserver !== 'undefined') {
      var observer = new MutationObserver(scheduleReposition);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class', 'hidden']
      });
    }

    window.addEventListener('blur', releaseAllKeys);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) releaseAllKeys();
    });

    // Expose clean API for automated E2E & fuzz testing
    window.BlakeTouchControls = {
      gameId: gameId,
      isVisible: function () { return visible; },
      setVisible: function (v) { visible = !!v; applyVisibility(); },
      reposition: avoidGameButtonOverlaps,
      getActiveKeys: function () { return Object.keys(activeKeys); },
      getJoyOrigin: function () { return joyPointerId !== null ? { x: joyOriginX, y: joyOriginY } : null; },
      releaseAll: releaseAllKeys
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
