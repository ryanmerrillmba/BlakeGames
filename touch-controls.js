/* Shared iPhone & Touch-Screen Controls for BlakeGames
 * Provides a responsive multi-touch virtual joystick + per-game action buttons
 * with iOS safe-area support, zero stuck-key guarantees, and toggle button.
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
      dispatchKey('keyup', key, code);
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
      '#blake-touch-toggle {',
      '  position: fixed;',
      '  top: max(10px, env(safe-area-inset-top));',
      '  right: max(10px, env(safe-area-inset-right));',
      '  z-index: 2147483645;',
      '  padding: 6px 11px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(255,255,255,0.45);',
      '  background: rgba(15,23,42,0.78);',
      '  color: #f8fafc;',
      '  font: 700 12px/1 system-ui, -apple-system, sans-serif;',
      '  letter-spacing: 0.03em;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  -webkit-user-select: none; user-select: none;',
      '  backdrop-filter: blur(6px);',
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
      '  right: max(16px, env(safe-area-inset-right));',
      '  bottom: max(18px, env(safe-area-inset-bottom));',
      '  display: grid;',
      '  grid-template-columns: repeat(2, auto);',
      '  gap: 10px;',
      '  align-items: end;',
      '  justify-items: end;',
      '  pointer-events: none;',
      '}',
      '.btc-btn {',
      '  width: 62px; height: 62px;',
      '  border-radius: 50%;',
      '  border: 2.5px solid rgba(255,255,255,0.75);',
      '  color: #ffffff;',
      '  font: 800 13px/1 system-ui, -apple-system, sans-serif;',
      '  letter-spacing: 0.04em;',
      '  display: flex; align-items: center; justify-content: center;',
      '  box-shadow: 0 6px 18px rgba(0,0,0,0.4);',
      '  pointer-events: auto;',
      '  touch-action: none;',
      '  opacity: 0.88;',
      '  transition: transform 60ms ease, opacity 60ms ease;',
      '}',
      '.btc-btn.is-big { width: 76px; height: 76px; font-size: 14px; }',
      '.btc-btn.is-pressed { transform: scale(0.90); opacity: 1; }',
      '@media (max-width: 480px) {',
      '  .btc-btn { width: 56px; height: 56px; font-size: 12px; }',
      '  .btc-btn.is-big { width: 68px; height: 68px; font-size: 13px; }',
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

    // Invisible "Touch Anywhere" Floating Joystick (NO visible joystick circle!)
    // Touching anywhere on the screen that is NOT a button/control sets that exact spot as the joystick center.
    function isInteractiveTarget(target) {
      if (!target || !target.closest) return false;
      return Boolean(target.closest('button, a, input, select, textarea, label, [role="button"], .btc-btn, #blake-touch-toggle'));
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
    cluster.className = 'btc-btn-cluster';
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

    function getVisibleGameButtonRects() {
      var list = document.querySelectorAll('button, a.back-btn, [role="button"]');
      var rects = [];
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el === toggleBtn || el.closest('#blake-touch-controls')) continue;
        var st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.05) continue;
        var r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) continue;
        if (r.right <= 0 || r.bottom <= 0 || r.left >= window.innerWidth || r.top >= window.innerHeight) continue;
        rects.push(r);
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

    function avoidGameButtonOverlaps() {
      var gameRects = getVisibleGameButtonRects();
      if (!gameRects.length) return;

      // 1. Place toggleBtn in a slot that never overlaps any game button
      var toggleCandidates = [
        { top: 'max(10px, env(safe-area-inset-top))', right: 'max(10px, env(safe-area-inset-right))' },
        { bottom: 'max(12px, env(safe-area-inset-bottom))', left: 'max(12px, env(safe-area-inset-left))' },
        { top: 'max(10px, env(safe-area-inset-top))', left: '50%', transform: 'translateX(-50%)' },
        { bottom: 'max(12px, env(safe-area-inset-bottom))', left: '50%', transform: 'translateX(-50%)' },
        { top: '76px', right: 'max(10px, env(safe-area-inset-right))' }
      ];
      for (var t = 0; t < toggleCandidates.length; t++) {
        applyStyleCandidate(toggleBtn, toggleCandidates[t]);
        var tr = toggleBtn.getBoundingClientRect();
        var hit = false;
        for (var g = 0; g < gameRects.length; g++) {
          if (rectsOverlap(tr, gameRects[g], 4)) { hit = true; break; }
        }
        if (!hit) break;
      }

      if (!visible) return;

      // 2. Place action button cluster in a slot that never overlaps any game button or toggleBtn
      var obstacles = gameRects.concat([toggleBtn.getBoundingClientRect()]);
      var defaultCluster = { right: 'max(16px, env(safe-area-inset-right))', bottom: 'max(18px, env(safe-area-inset-bottom))' };
      applyStyleCandidate(cluster, defaultCluster);

      function clusterHitsObstacle() {
        var btns = cluster.querySelectorAll('.btc-btn');
        for (var i = 0; i < btns.length; i++) {
          var br = btns[i].getBoundingClientRect();
          if (br.top < 0 || br.left < 0 || br.right > window.innerWidth || br.bottom > window.innerHeight) return true;
          for (var j = 0; j < obstacles.length; j++) {
            if (rectsOverlap(br, obstacles[j], 4)) return true;
          }
        }
        return false;
      }

      if (clusterHitsObstacle()) {
        // Compute highest overlapping obstacle top so we can try directly above it
        var minObsTop = window.innerHeight;
        var btnsNow = cluster.querySelectorAll('.btc-btn');
        for (var bi = 0; bi < btnsNow.length; bi++) {
          var brNow = btnsNow[bi].getBoundingClientRect();
          for (var oi = 0; oi < obstacles.length; oi++) {
            if (rectsOverlap(brNow, obstacles[oi], 4) && obstacles[oi].top < minObsTop) {
              minObsTop = obstacles[oi].top;
            }
          }
        }
        var liftBottom = Math.max(18, Math.ceil(window.innerHeight - minObsTop + 14));
        var clusterCandidates = [
          { right: 'max(16px, env(safe-area-inset-right))', bottom: liftBottom + 'px' },
          { right: 'max(16px, env(safe-area-inset-right))', top: '50%', transform: 'translateY(-50%)' },
          { left: 'max(16px, env(safe-area-inset-left))', bottom: 'max(18px, env(safe-area-inset-bottom))' },
          { right: 'max(16px, env(safe-area-inset-right))', bottom: '120px' },
          { right: 'max(16px, env(safe-area-inset-right))', top: '84px' }
        ];
        for (var c = 0; c < clusterCandidates.length; c++) {
          applyStyleCandidate(cluster, clusterCandidates[c]);
          if (!clusterHitsObstacle()) break;
        }
      }
    }

    function applyVisibility() {
      root.classList.toggle('is-visible', visible);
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
    window.addEventListener('load', avoidGameButtonOverlaps);
    setTimeout(avoidGameButtonOverlaps, 150);
    setTimeout(avoidGameButtonOverlaps, 600);

    window.addEventListener('blur', releaseAllKeys);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) releaseAllKeys();
    });

    // Expose clean API for automated E2E & fuzz testing
    window.BlakeTouchControls = {
      gameId: gameId,
      isVisible: function () { return visible; },
      setVisible: function (v) { visible = !!v; applyVisibility(); },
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
