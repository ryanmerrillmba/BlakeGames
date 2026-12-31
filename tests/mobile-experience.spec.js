const { test, expect } = require('@playwright/test');
const { LOCAL_GAMES, ALL_GAMES } = require('./game-registry');
const {
  blockThirdParties,
  captureBrowserErrors,
  filterNonFatalErrors,
  waitForCleanMobileLayout,
  assertMobilePlaySurface,
} = require('./helpers');

const MOBILE_ORIENTATIONS = [
  { name: 'iPhone Portrait', width: 390, height: 844 },
  { name: 'iPhone Landscape', width: 844, height: 390 },
];

const HOMEPAGE_DEVICES = [
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'iPhone Portrait', width: 390, height: 844 },
  { name: 'iPhone Landscape', width: 844, height: 390 },
];

test.describe('Mobile Experience: Homepage & Responsive Phone Layouts', () => {
  test('homepage fits cleanly across iPhone SE, iPhone Portrait, and iPhone Landscape with tappable cards & filters', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: HOMEPAGE_DEVICES[0].width, height: HOMEPAGE_DEVICES[0].height },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);

    try {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      const vpMeta = await page.locator('meta[name="viewport"]').first().getAttribute('content');
      expect(vpMeta || '').toContain('width=device-width');

      for (const vp of HOMEPAGE_DEVICES) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(60);

        const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflowX, `Homepage (${vp.name}) has horizontal overflow (${overflowX}px)`).toBeLessThanOrEqual(2);

        await expect(page.locator('.game-card')).toHaveCount(ALL_GAMES.length);

        const playBtnMetrics = await page.locator('.game-card a.play-button').evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return { w: r.width, h: r.height, left: r.left, right: r.right };
          })
        );
        for (const m of playBtnMetrics) {
          expect(m.h, `Homepage (${vp.name}) Play button too short (${m.h}px)`).toBeGreaterThanOrEqual(36);
          expect(m.left, `Homepage (${vp.name}) Play button clipped left`).toBeGreaterThanOrEqual(-1);
          expect(m.right, `Homepage (${vp.name}) Play button clipped right`).toBeLessThanOrEqual(vp.width + 2);
        }
      }

      // Filter pills tap cleanly on mobile
      await page.locator('.filter-pill[data-filter="3d"]').tap();
      const threeDCount = ALL_GAMES.filter((g) => g.categories.includes('3d')).length;
      await expect(page.locator('.game-card:not(.is-filtered-out)')).toHaveCount(threeDCount);
      await page.locator('.filter-pill[data-filter="all"]').tap();
      await expect(page.locator('.game-card:not(.is-filtered-out)')).toHaveCount(ALL_GAMES.length);

      expect(filterNonFatalErrors(errors)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

test.describe('Mobile Experience: Full-Screen, Touch-Anywhere Joystick, Multi-Touch & Zero Collisions', () => {
  for (const game of LOCAL_GAMES) {
    test(`${game.id}: iPhone portrait/landscape layout, floating joystick, multi-touch, fuzzing & audio`, async ({ browser }) => {
      test.setTimeout(90_000);
      const context = await browser.newContext({
        viewport: { width: MOBILE_ORIENTATIONS[0].width, height: MOBILE_ORIENTATIONS[0].height },
        hasTouch: true,
        isMobile: true,
      });
      const page = await context.newPage();
      const errors = captureBrowserErrors(page);
      await blockThirdParties(page);

      try {
        await page.goto(game.path, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(150);

        // 1. Mobile viewport meta tag
        const vpMeta = await page.locator('meta[name="viewport"]').first().getAttribute('content');
        expect(vpMeta || '', `${game.id} missing viewport-fit=cover`).toContain('viewport-fit=cover');

        // 2. Pre-gameplay Splash / Start Screen mobile check (Portrait)
        if (game.hasSplashScreen) {
          const splashOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(splashOverflow, `${game.id} splash screen overflows horizontally (${splashOverflow}px)`).toBeLessThanOrEqual(2);
        }

        // 3. Enter active gameplay once, then rotate across Portrait & Landscape
        expect(typeof game.enterGameplay, `${game.id} missing enterGameplay hook in game-registry.js`).toBe('function');
        await game.enterGameplay(page);

        for (let idx = 0; idx < MOBILE_ORIENTATIONS.length; idx++) {
          const vp = MOBILE_ORIENTATIONS[idx];
          if (idx > 0) {
            await page.setViewportSize({ width: vp.width, height: vp.height });
            await page.waitForTimeout(120);
          }

          // 4. Playable canvas fills the phone screen & zero horizontal overflow
          await assertMobilePlaySurface(page, game.surfaceSelector, vp, game.id);

          // 5. Universal Home + Bug Report buttons are always accessible on mobile
          await expect(page.locator('#blake-home-link'), `${game.id} (${vp.name}) missing Home button`).toBeVisible();
          await expect(page.locator('#blake-bug-btn'), `${game.id} (${vp.name}) missing Bug Report button`).toBeVisible();

          // 6. Zero button collisions, zero clipped buttons, and tappable touch buttons
          await waitForCleanMobileLayout(page, `${game.id} (${vp.name})`);

          // 7. Touch-anywhere floating joystick + real simultaneous multi-touch
          if (game.hasTouchControls) {
            const overlay = page.locator('#blake-touch-controls');
            await expect(overlay).toBeVisible();
            await expect(page.locator('.btc-joy-zone')).toHaveCount(0);
            for (const lockedSel of ['#dpad', '#walk-pad']) {
              const loc = page.locator(lockedSel);
              if ((await loc.count()) > 0) {
                await expect(loc, `${game.id} (${vp.name}) still shows locked ${lockedSel}`).toBeHidden();
              }
            }

            if (game.expectedTouchBtn) {
              const actionBtn = page.locator(`[data-touch-control="${game.expectedTouchBtn}"]`);
              await expect(actionBtn).toBeVisible();
              const btnBox = await actionBtn.boundingBox();
              expect(btnBox, `${game.id} (${vp.name}) action button missing box`).not.toBeNull();
              expect(btnBox.x + btnBox.width).toBeLessThanOrEqual(vp.width + 2);
            }

            // Touch two distinct screen coordinates to verify floating joystick is NOT locked
            const p1 = { x: Math.round(vp.width * 0.26), y: Math.round(vp.height * 0.44) };
            const p2 = { x: Math.round(vp.width * 0.54), y: Math.round(vp.height * 0.62) };
            const touchCheck = await page.evaluate(
              ({ a, b, actionSel }) => {
                const testSpot = (pt, pid) => {
                  const downKeys = [];
                  const upKeys = [];
                  const onDown = (e) => downKeys.push(e.code || e.key);
                  const onUp = (e) => upKeys.push(e.code || e.key);
                  window.addEventListener('keydown', onDown);
                  window.addEventListener('keyup', onUp);

                  document.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid, clientX: pt.x, clientY: pt.y, bubbles: true }));
                  const origin = window.BlakeTouchControls.getJoyOrigin();
                  document.dispatchEvent(new PointerEvent('pointermove', { pointerId: pid, clientX: pt.x + 38, clientY: pt.y, bubbles: true }));
                  const during = window.BlakeTouchControls.getActiveKeys();

                  // Simultaneous second finger pressing & releasing primary action button while steering
                  let duringMultiTouch = during;
                  const btn = actionSel ? document.querySelector(actionSel) : null;
                  if (btn) {
                    const br = btn.getBoundingClientRect();
                    btn.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid + 50, clientX: br.left + 8, clientY: br.top + 8, bubbles: true }));
                    duringMultiTouch = window.BlakeTouchControls.getActiveKeys();
                    btn.dispatchEvent(new PointerEvent('pointerup', { pointerId: pid + 50, clientX: br.left + 8, clientY: br.top + 8, bubbles: true }));
                  }

                  document.dispatchEvent(new PointerEvent('pointerup', { pointerId: pid, clientX: pt.x + 38, clientY: pt.y, bubbles: true }));
                  const after = window.BlakeTouchControls.getActiveKeys();

                  window.removeEventListener('keydown', onDown);
                  window.removeEventListener('keyup', onUp);
                  return { origin, during, duringMultiTouch, after, downCount: downKeys.length, upCount: upKeys.length };
                };
                return { first: testSpot(a, 101), second: testSpot(b, 102) };
              },
              { a: p1, b: p2, actionSel: game.expectedTouchBtn ? `[data-touch-control="${game.expectedTouchBtn}"]` : null }
            );

            expect(touchCheck.first.origin).toEqual(p1);
            expect(touchCheck.first.during.length).toBeGreaterThan(0);
            expect(touchCheck.first.duringMultiTouch.length).toBeGreaterThan(0);
            expect(touchCheck.first.downCount).toBeGreaterThan(0);
            expect(touchCheck.first.upCount).toBeGreaterThan(0);
            expect(touchCheck.first.after).toEqual([]);

            expect(touchCheck.second.origin).toEqual(p2);
            expect(touchCheck.second.during.length).toBeGreaterThan(0);
            expect(touchCheck.second.after).toEqual([]);
          }
        }

        // 8. Deterministic touch fuzzer + rapid pointercancel + rotate back to Portrait + toggle OFF/ON
        if (game.hasTouchControls && game.expectedTouchBtn) {
          await page.evaluate(({ gameId, btnSel }) => {
            let seed = 424242 + gameId.length;
            const rand = () => {
              seed = (seed * 1664525 + 1013904223) >>> 0;
              return seed / 0xffffffff;
            };
            const btn = document.querySelector(btnSel);
            for (let step = 0; step < 12; step++) {
              const ang = rand() * Math.PI * 2;
              const d = 12 + rand() * 44;
              const doCancel = rand() < 0.3;
              const cx = 40 + rand() * 220;
              const cy = 120 + rand() * 200;
              const pid = 200 + step * 2;
              document.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid, clientX: cx, clientY: cy, bubbles: true }));
              document.dispatchEvent(new PointerEvent('pointermove', { pointerId: pid, clientX: cx + Math.cos(ang) * d, clientY: cy + Math.sin(ang) * d, bubbles: true }));
              if (btn) {
                btn.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid + 1, clientX: 10, clientY: 10, bubbles: true }));
                btn.dispatchEvent(new PointerEvent(doCancel ? 'pointercancel' : 'pointerup', { pointerId: pid + 1, bubbles: true }));
              }
              document.dispatchEvent(new PointerEvent(doCancel ? 'pointercancel' : 'pointerup', { pointerId: pid, bubbles: true }));
            }
          }, { gameId: game.id, btnSel: `[data-touch-control="${game.expectedTouchBtn}"]` });

          // Rotate back to Portrait and verify touch toggle OFF -> ON leaves zero stuck keys
          await page.setViewportSize({ width: 390, height: 844 });
          await page.waitForTimeout(60);
          await page.locator('#blake-touch-toggle').click();
          await expect(page.locator('#blake-touch-controls')).toBeHidden();
          await page.locator('#blake-touch-toggle').click();
          await expect(page.locator('#blake-touch-controls')).toBeVisible();
          expect(await page.evaluate(() => window.BlakeTouchControls.getActiveKeys())).toEqual([]);
        }

        // 9. Single-Track Background Music Invariant: NEVER more than 1 BGM track playing simultaneously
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

        const filteredErrors = filterNonFatalErrors(errors);
        expect(filteredErrors, `${game.id} mobile errors: ${filteredErrors.join('\n')}`).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
});
