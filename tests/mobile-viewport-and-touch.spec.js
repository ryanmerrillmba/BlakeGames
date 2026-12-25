const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

const MOBILE_VIEWPORTS = [
  { name: 'iPhone Portrait', width: 390, height: 844 },
  { name: 'iPhone Landscape', width: 844, height: 390 },
];

const ALL_LOCAL_GAMES = [
  {
    id: 'flop-and-dope',
    path: '/flop-and-dope/index.html',
    hasTouchControls: true,
    surfaceSelector: '#gameCanvas',
    enterGameplay: async (page) => {
      await page.locator('.character-card').first().click();
      await page.locator('#start-game-btn').click();
      await expect(page.locator('#gameplay-screen')).toHaveClass(/active/);
    },
  },
  {
    id: '10-military-mills',
    path: '/10-military-mills/index.html',
    hasTouchControls: true,
    surfaceSelector: '#gameCanvas',
    enterGameplay: async (page) => {
      await expect(page.locator('#gameCanvas')).toBeVisible();
    },
  },
  {
    id: 'nut-throw-catch',
    path: '/nut-throw-catch/index.html',
    hasTouchControls: true,
    surfaceSelector: '#game',
    enterGameplay: async (page) => {
      await expect(page.locator('#game')).toBeVisible();
    },
  },
  {
    id: 'spooky-time',
    path: '/spooky-time/index.html',
    hasTouchControls: true,
    surfaceSelector: '#game',
    enterGameplay: async (page) => {
      await page.locator('[data-costume="witch"]').click();
      await page.locator('#startGame').click();
      await expect(page.locator('#costumes')).toBeHidden();
    },
  },
  {
    id: 'build-to-survive-apocalypse',
    path: '/build-to-survive-apocalypse/index.html',
    hasTouchControls: true,
    surfaceSelector: '#game',
    enterGameplay: async (page) => {
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#message')).toBeHidden();
    },
  },
  {
    id: 'the-game',
    path: '/the-game/index.html',
    hasTouchControls: true,
    surfaceSelector: 'canvas:not(#minimap)',
    enterGameplay: async (page) => {
      await page.locator('#start-play-btn').click();
      await expect(page.locator('#start-overlay')).toBeHidden();
    },
  },
  {
    id: 'hogle-zoo',
    path: '/hogle-zoo/index.html',
    hasTouchControls: true,
    surfaceSelector: '#zoo-canvas',
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#welcome-overlay')).toBeHidden();
    },
  },
  {
    id: 'vetkraft',
    path: '/vetkraft/index.html',
    hasTouchControls: true,
    surfaceSelector: 'canvas',
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  {
    id: 'im-cold',
    path: '/im-cold/index.html',
    hasTouchControls: true,
    surfaceSelector: '#game-canvas',
    enterGameplay: async (page) => {
      await page.locator('#play-btn').click();
      await expect(page.locator('#start-screen')).toBeHidden();
    },
  },
  {
    id: 'bye-bye',
    path: '/bye-bye/index.html',
    hasTouchControls: true,
    surfaceSelector: '#canvasWrap canvas',
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  {
    id: 'world-animal-farm',
    path: '/world-animal-farm/index.html',
    hasTouchControls: true,
    surfaceSelector: '#game-container canvas',
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  {
    id: 'the-new-sea',
    path: '/the-new-sea/index.html',
    hasTouchControls: true,
    surfaceSelector: '#canvas-container canvas',
    enterGameplay: async (page) => {
      await page.locator('#start-btn').click();
      await expect(page.locator('#overlay')).toBeHidden();
    },
  },
  {
    id: 'the-force',
    path: '/the-force/index.html',
    hasTouchControls: true,
    surfaceSelector: '#game-container canvas',
    enterGameplay: async (page) => {
      await page.locator('#play-btn').click();
      await expect(page.locator('#title-screen')).toBeHidden();
    },
  },
];

async function collectButtonCollisions(page) {
  return page.evaluate(() => {
    const isVis = (el) => {
      let cur = el;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const s = window.getComputedStyle(cur);
        if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false;
        cur = cur.parentElement;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      if (r.right <= 0 || r.bottom <= 0 || r.left >= window.innerWidth || r.top >= window.innerHeight) return false;
      return true;
    };
    const intersects = (a, b) =>
      !(a.right <= b.left + 2 || a.left >= b.right - 2 || a.bottom <= b.top + 2 || a.top >= b.bottom - 2);
    const labelOf = (el) =>
      el.id || el.getAttribute('data-touch-control') || el.textContent.trim().slice(0, 24) || el.tagName;

    const allBtns = Array.from(document.querySelectorAll('button, a[href], [role="button"]')).filter(isVis);
    const collisions = [];
    const outOfBounds = [];

    for (let i = 0; i < allBtns.length; i++) {
      const a = allBtns[i];
      const ra = a.getBoundingClientRect();
      if (ra.left < -2 || ra.top < -2 || ra.right > window.innerWidth + 2 || ra.bottom > window.innerHeight + 2) {
        outOfBounds.push(`${labelOf(a)} (${Math.round(ra.left)},${Math.round(ra.top)}-${Math.round(ra.right)},${Math.round(ra.bottom)})`);
      }
      for (let j = i + 1; j < allBtns.length; j++) {
        const b = allBtns[j];
        if (a.contains(b) || b.contains(a)) continue;
        const rb = b.getBoundingClientRect();
        if (intersects(ra, rb)) {
          collisions.push(`${labelOf(a)} <-> ${labelOf(b)}`);
        }
      }
    }
    return { collisions, outOfBounds };
  });
}

test.describe('Mobile Full-Screen Resolution, Floating Joystick & Zero Button Collisions', () => {
  for (const game of ALL_LOCAL_GAMES) {
    test(`${game.id}: fills touchscreen in portrait & landscape with floating joystick and zero button collisions`, async ({ browser }) => {
      test.setTimeout(45_000);
      const context = await browser.newContext({
        viewport: { width: MOBILE_VIEWPORTS[0].width, height: MOBILE_VIEWPORTS[0].height },
        hasTouch: true,
        isMobile: true,
      });
      const page = await context.newPage();
      const errors = captureBrowserErrors(page);
      await page.route(/googletagmanager|sentry-cdn|\.ingest\.us\.sentry\.io/, (route) =>
        route.fulfill({ status: 204, body: '' })
      );

      try {
        await page.goto(game.path, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(200);

        // 1. Mobile viewport meta tag present
        const vpMeta = await page.locator('meta[name="viewport"]').first().getAttribute('content');
        expect(vpMeta || '', `${game.id} missing viewport-fit=cover`).toContain('viewport-fit=cover');

        // 2. Enter active gameplay once, then test both Portrait and Landscape orientations (like rotating a phone!)
        await game.enterGameplay(page);

        for (let idx = 0; idx < MOBILE_VIEWPORTS.length; idx++) {
          const vp = MOBILE_VIEWPORTS[idx];
          if (idx > 0) {
            await page.setViewportSize({ width: vp.width, height: vp.height });
          }
          await page.waitForTimeout(180);
          await page.evaluate(() => window.BlakeTouchControls?.reposition?.());
          await page.waitForTimeout(80);

          // 3. Playable surface fills the mobile screen (NOT teeny tiny!)
          const surface = page.locator(game.surfaceSelector).first();
          await expect(surface).toBeVisible({ timeout: 20_000 });
          const box = await surface.boundingBox();
          expect(box, `${game.id} (${vp.name}) surface missing bounding box`).not.toBeNull();
          const widthRatio = box.width / vp.width;
          const heightRatio = box.height / vp.height;
          expect(widthRatio, `${game.id} (${vp.name}) width too small: ${Math.round(box.width)}/${vp.width}`).toBeGreaterThanOrEqual(0.9);
          expect(heightRatio, `${game.id} (${vp.name}) height too small: ${Math.round(box.height)}/${vp.height}`).toBeGreaterThanOrEqual(0.65);

          // 4. Zero horizontal page overflow
          const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflowX, `${game.id} (${vp.name}) has horizontal overflow (${overflowX}px)`).toBeLessThanOrEqual(2);

          // 5. No locked fixed joystick or D-pad visible, and floating joystick activates at multiple screen positions
          if (game.hasTouchControls) {
            await expect(page.locator('.btc-joy-zone')).toHaveCount(0);
            for (const lockedSel of ['#dpad', '#walk-pad']) {
              const loc = page.locator(lockedSel);
              if (await loc.count() > 0) {
                await expect(loc, `${game.id} (${vp.name}) still shows locked ${lockedSel}`).toBeHidden();
              }
            }

            // Touch two distinct spots to verify joystick is NOT locked to one location
            const p1 = { x: Math.round(vp.width * 0.28), y: Math.round(vp.height * 0.42) };
            const p2 = { x: Math.round(vp.width * 0.55), y: Math.round(vp.height * 0.62) };
            const floatCheck = await page.evaluate(({ a, b }) => {
              const testSpot = (pt, pid) => {
                document.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid, clientX: pt.x, clientY: pt.y, bubbles: true }));
                const origin = window.BlakeTouchControls.getJoyOrigin();
                document.dispatchEvent(new PointerEvent('pointermove', { pointerId: pid, clientX: pt.x + 36, clientY: pt.y, bubbles: true }));
                const during = window.BlakeTouchControls.getActiveKeys();
                document.dispatchEvent(new PointerEvent('pointerup', { pointerId: pid, clientX: pt.x + 36, clientY: pt.y, bubbles: true }));
                const after = window.BlakeTouchControls.getActiveKeys();
                return { origin, during, after };
              };
              return { first: testSpot(a, 101), second: testSpot(b, 102) };
            }, { a: p1, b: p2 });

            expect(floatCheck.first.origin).toEqual(p1);
            expect(floatCheck.first.during.length).toBeGreaterThan(0);
            expect(floatCheck.first.after).toEqual([]);
            expect(floatCheck.second.origin).toEqual(p2);
            expect(floatCheck.second.during.length).toBeGreaterThan(0);
            expect(floatCheck.second.after).toEqual([]);
          }

          // 6. Zero button collisions (both touch-vs-game AND game-vs-game) & all visible buttons inside viewport
          const { collisions, outOfBounds } = await collectButtonCollisions(page);
          expect(collisions, `${game.id} (${vp.name}) button collisions: ${collisions.join('; ')}`).toEqual([]);
          expect(outOfBounds, `${game.id} (${vp.name}) out-of-bounds buttons: ${outOfBounds.join('; ')}`).toEqual([]);
        }

        const filteredErrors = [...errors].filter((e) => !/ERR_ABORTED/i.test(e));
        expect(filteredErrors, `${game.id} errors: ${filteredErrors.join('\n')}`).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
});
