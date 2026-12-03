const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

const TOUCH_GAMES = [
  { id: 'the-game', path: '/the-game/index.html', expectedBtn: 'btn-action' },
  { id: 'flop-and-dope', path: '/flop-and-dope/index.html', expectedBtn: 'btn-jump' },
  { id: '10-military-mills', path: '/10-military-mills/index.html', expectedBtn: 'btn-fire' },
  { id: 'build-to-survive-apocalypse', path: '/build-to-survive-apocalypse/index.html', expectedBtn: 'btn-use' },
  { id: 'nut-throw-catch', path: '/nut-throw-catch/index.html', expectedBtn: 'btn-throw' },
  { id: 'spooky-time', path: '/spooky-time/index.html', expectedBtn: 'btn-action' },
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

        // 2. Touch controls overlay auto-mounts and is visible on iPhone touch viewport
        const overlay = page.locator('#blake-touch-controls');
        await expect(overlay).toBeVisible();
        const joy = page.locator('[data-touch-control="joystick"]');
        const actionBtn = page.locator(`[data-touch-control="${game.expectedBtn}"]`);
        await expect(joy).toBeVisible();
        await expect(actionBtn).toBeVisible();

        // Controls stay within iPhone viewport bounds
        const joyBox = await joy.boundingBox();
        const btnBox = await actionBtn.boundingBox();
        expect(joyBox).not.toBeNull();
        expect(btnBox).not.toBeNull();
        expect(joyBox.x).toBeGreaterThanOrEqual(0);
        expect(joyBox.x + joyBox.width).toBeLessThanOrEqual(392);
        expect(btnBox.x + btnBox.width).toBeLessThanOrEqual(392);

        // 3. E2E Joystick drag dispatches keydown and cleanly releases with zero stuck keys
        const joyResult = await page.evaluate(() => {
          const el = document.querySelector('[data-touch-control="joystick"]');
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const seenDown = [];
          const seenUp = [];
          const onDown = (e) => seenDown.push(e.code || e.key);
          const onUp = (e) => seenUp.push(e.code || e.key);
          window.addEventListener('keydown', onDown);
          window.addEventListener('keyup', onUp);

          el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, clientX: cx, clientY: cy, bubbles: true }));
          el.dispatchEvent(new PointerEvent('pointermove', { pointerId: 11, clientX: cx + 38, clientY: cy - 32, bubbles: true }));
          const activeDuring = window.BlakeTouchControls.getActiveKeys();
          el.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, clientX: cx + 38, clientY: cy - 32, bubbles: true }));
          const activeAfter = window.BlakeTouchControls.getActiveKeys();

          window.removeEventListener('keydown', onDown);
          window.removeEventListener('keyup', onUp);
          return { seenDown, seenUp, activeDuring, activeAfter };
        });
        expect(joyResult.seenDown.length).toBeGreaterThan(0);
        expect(joyResult.activeDuring.length).toBeGreaterThan(0);
        expect(joyResult.seenUp.length).toBeGreaterThan(0);
        expect(joyResult.activeAfter).toEqual([]);

        // 4. Touch Fuzzing: randomized joystick angles, simultaneous action presses, pointercancel & portrait/landscape flips
        let seed = 424242 + game.id.length;
        const rand = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 0xffffffff;
        };

        for (let step = 0; step < 18; step++) {
          const angle = rand() * Math.PI * 2;
          const dist = 10 + rand() * 44;
          const cancel = rand() < 0.3;
          await page.evaluate(({ ang, d, doCancel, btnSel }) => {
            const j = document.querySelector('[data-touch-control="joystick"]');
            const b = document.querySelector(btnSel);
            if (!j || !b) return;
            const r = j.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const pid = 50 + Math.floor(d);
            j.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid, clientX: cx, clientY: cy, bubbles: true }));
            j.dispatchEvent(new PointerEvent('pointermove', { pointerId: pid, clientX: cx + Math.cos(ang) * d, clientY: cy + Math.sin(ang) * d, bubbles: true }));
            b.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pid + 1, clientX: 10, clientY: 10, bubbles: true }));
            b.dispatchEvent(new PointerEvent(doCancel ? 'pointercancel' : 'pointerup', { pointerId: pid + 1, bubbles: true }));
            j.dispatchEvent(new PointerEvent(doCancel ? 'pointercancel' : 'pointerup', { pointerId: pid, bubbles: true }));
          }, { ang: angle, d: dist, doCancel: cancel, btnSel: `[data-touch-control="${game.expectedBtn}"]` });
        }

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
