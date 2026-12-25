const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

const TOUCH_GAMES = [
  { id: 'the-game', path: '/the-game/index.html', expectedBtn: 'btn-action' },
  { id: 'flop-and-dope', path: '/flop-and-dope/index.html', expectedBtn: 'btn-jump' },
  { id: '10-military-mills', path: '/10-military-mills/index.html', expectedBtn: 'btn-fire' },
  { id: 'build-to-survive-apocalypse', path: '/build-to-survive-apocalypse/index.html', expectedBtn: 'btn-use' },
  { id: 'nut-throw-catch', path: '/nut-throw-catch/index.html', expectedBtn: 'btn-throw' },
  { id: 'spooky-time', path: '/spooky-time/index.html', expectedBtn: 'btn-action' },
  { id: 'hogle-zoo', path: '/hogle-zoo/index.html', expectedBtn: 'btn-feed' },
  { id: 'vetkraft', path: '/vetkraft/index.html', expectedBtn: 'btn-action' },
  { id: 'im-cold', path: '/im-cold/index.html', expectedBtn: 'btn-action' },
  { id: 'bye-bye', path: '/bye-bye/index.html', expectedBtn: 'btn-jump' },
  { id: 'world-animal-farm', path: '/world-animal-farm/index.html', expectedBtn: 'btn-farm' },
  { id: 'the-new-sea', path: '/the-new-sea/index.html', expectedBtn: 'btn-jump' },
  { id: 'the-force', path: '/the-force/index.html', expectedBtn: 'btn-mine' },
];

test.describe('iPhone & Touch-Screen Controls E2E + Fuzzing', () => {
  for (const game of TOUCH_GAMES) {
    test(`${game.id}: iPhone touch controls render, respond, and survive touch fuzzing`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      });
      const page = await context.newPage();
      const capturedErrors = captureBrowserErrors(page);

      try {
        await page.goto(game.path, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(350);

        // 1. iPhone viewport meta check
        const viewportContent = await page.locator('meta[name="viewport"]').first().getAttribute('content');
        expect(viewportContent || '').toContain('viewport-fit=cover');

        // 2. Touch controls overlay auto-mounts with INVISIBLE touch-anywhere joystick (no visible joystick circle)
        const overlay = page.locator('#blake-touch-controls');
        await expect(overlay).toBeVisible();
        await expect(page.locator('.btc-joy-zone')).toHaveCount(0);
        const actionBtn = page.locator(`[data-touch-control="${game.expectedBtn}"]`);
        await expect(actionBtn).toBeVisible();

        // Controls stay within iPhone viewport bounds
        const btnBox = await actionBtn.boundingBox();
        expect(btnBox).not.toBeNull();
        expect(btnBox.x + btnBox.width).toBeLessThanOrEqual(392);

        // 2b. Zero overlap between touch controls (.btc-btn, #blake-touch-toggle) and any visible game button!
        const overlaps = await page.evaluate(() => {
          const isVis = (el) => {
            const s = window.getComputedStyle(el);
            if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          };
          const intersects = (a, b) => !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1);
          const touchEls = Array.from(document.querySelectorAll('.btc-btn, #blake-touch-toggle')).filter(isVis);
          const gameBtns = Array.from(document.querySelectorAll('button, a[href], [role="button"]')).filter((el) => {
            if (el.id === 'blake-touch-toggle' || el.classList.contains('btc-btn')) return false;
            return isVis(el);
          });
          const hits = [];
          for (const te of touchEls) {
            const tr = te.getBoundingClientRect();
            for (const gb of gameBtns) {
              const gr = gb.getBoundingClientRect();
              if (intersects(tr, gr)) {
                hits.push(`${te.id || te.textContent.trim()} overlaps ${gb.id || gb.textContent.trim()}`);
              }
            }
          }
          return hits;
        });
        expect(overlaps, `Touch controls overlapped game buttons in ${game.id}: ${overlaps.join(', ')}`).toEqual([]);

        // 3. E2E Invisible Touch-Anywhere Joystick: touching ANYWHERE on screen sets that spot as joystick center!
        const joyResult = await page.evaluate(() => {
          const cx = 140;
          const cy = 340;
          const seenDown = [];
          const seenUp = [];
          const onDown = (e) => seenDown.push(e.code || e.key);
          const onUp = (e) => seenUp.push(e.code || e.key);
          window.addEventListener('keydown', onDown);
          window.addEventListener('keyup', onUp);

          document.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, clientX: cx, clientY: cy, bubbles: true }));
          const origin = window.BlakeTouchControls.getJoyOrigin();
          document.dispatchEvent(new PointerEvent('pointermove', { pointerId: 11, clientX: cx + 38, clientY: cy - 32, bubbles: true }));
          const activeDuring = window.BlakeTouchControls.getActiveKeys();
          document.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, clientX: cx + 38, clientY: cy - 32, bubbles: true }));
          const activeAfter = window.BlakeTouchControls.getActiveKeys();

          window.removeEventListener('keydown', onDown);
          window.removeEventListener('keyup', onUp);
          return { origin, seenDown, seenUp, activeDuring, activeAfter };
        });
        expect(joyResult.origin).toEqual({ x: 140, y: 340 });
        expect(joyResult.seenDown.length).toBeGreaterThan(0);
        expect(joyResult.activeDuring.length).toBeGreaterThan(0);
        expect(joyResult.seenUp.length).toBeGreaterThan(0);
        expect(joyResult.activeAfter).toEqual([]);

        // 4. Touch Fuzzing: randomized touch-anywhere origins, angles, simultaneous action presses, pointercancel & portrait/landscape flips
        let seed = 424242 + game.id.length;
        const rand = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 0xffffffff;
        };

        for (let step = 0; step < 18; step++) {
          const angle = rand() * Math.PI * 2;
          const dist = 10 + rand() * 44;
          const cancel = rand() < 0.3;
          const ox = 40 + rand() * 180;
          const oy = 180 + rand() * 340;
          await page.evaluate(({ ang, d, doCancel, btnSel, cx, cy }) => {
            const b = document.querySelector(btnSel);
            if (!b) return;
            const pid = 50 + Math.floor(d);
            document.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid, clientX: cx, clientY: cy, bubbles: true }));
            document.dispatchEvent(new PointerEvent('pointermove', { pointerId: pid, clientX: cx + Math.cos(ang) * d, clientY: cy + Math.sin(ang) * d, bubbles: true }));
            b.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid + 1, clientX: 10, clientY: 10, bubbles: true }));
            b.dispatchEvent(new PointerEvent(doCancel ? 'pointercancel' : 'pointerup', { pointerId: pid + 1, bubbles: true }));
            document.dispatchEvent(new PointerEvent(doCancel ? 'pointercancel' : 'pointerup', { pointerId: pid, bubbles: true }));
          }, { ang: angle, d: dist, doCancel: cancel, btnSel: `[data-touch-control="${game.expectedBtn}"]`, cx: ox, cy: oy });
        }

        // 5. Single-Track Background Music Invariant: NEVER more than 1 background audio track playing simultaneously!
        const playingTracks = await page.evaluate(() => {
          const tracks = new Set(Array.from(document.querySelectorAll('audio')));
          if (Array.isArray(window.__blakeAudioTracks)) {
            window.__blakeAudioTracks.forEach((t) => { if (t) tracks.add(t); });
          }
          if (window.sounds && Array.isArray(window.sounds.allMusicTracks)) {
            window.sounds.playMainMusic();
            window.sounds.playBossMusic(false);
            window.sounds.playWorldTwoMusic();
            window.sounds.allMusicTracks.forEach((t) => { if (t) tracks.add(t); });
          }
          return Array.from(tracks).filter((a) => !a.paused && !a.ended && a.volume > 0).length;
        });
        expect(playingTracks, `Multiple background music tracks playing simultaneously in ${game.id}`).toBeLessThanOrEqual(1);

        // Rotate iPhone portrait -> landscape -> portrait
        await page.setViewportSize({ width: 844, height: 390 });
        await page.waitForTimeout(80);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(80);

        // Toggle Touch OFF -> ON and ensure zero stuck keys
        await page.locator('#blake-touch-toggle').click();
        await expect(overlay).toBeHidden();
        await page.locator('#blake-touch-toggle').click();
        await expect(overlay).toBeVisible();

        const remainingKeys = await page.evaluate(() => window.BlakeTouchControls.getActiveKeys());
        expect(remainingKeys).toEqual([]);

        const errors = [...capturedErrors].filter((e) => !/ERR_ABORTED/i.test(e));
        expect(errors, `Unexpected mobile touch errors in ${game.id}: ${errors.join('\n')}`).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
});
