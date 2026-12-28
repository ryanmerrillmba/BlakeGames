const { test, expect } = require('@playwright/test');
const { LOCAL_GAMES } = require('./game-registry');
const { blockThirdParties, captureBrowserErrors, filterNonFatalErrors } = require('./helpers');

// Deterministic PRNG so fuzz runs are 100% reproducible in CI
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FUZZ_TARGETS = [
  { id: 'homepage', path: '/' },
  ...LOCAL_GAMES.map((g) => ({ id: g.id, path: g.path })),
];

const FUZZ_KEYS = [
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'w', 'a', 's', 'd', 'q', 'e', 'g', ' ', 'Enter', 'Escape', '1', '2', '3',
];

const VIEWPORTS = [
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
];

test.describe('Randomized Input & Resize Fuzzing', () => {
  for (let idx = 0; idx < FUZZ_TARGETS.length; idx++) {
    const target = FUZZ_TARGETS[idx];
    test(`fuzz ${target.id}: rapid keys, random clicks, and viewport resizes emit zero browser errors`, async ({ browser }) => {
      const rand = mulberry32(20261128 + idx * 997);
      const vp = VIEWPORTS[Math.floor(rand() * VIEWPORTS.length)];
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();
      const errors = captureBrowserErrors(page);
      await blockThirdParties(page);

      try {
        const res = await page.goto(target.path, { waitUntil: 'domcontentloaded' });
        expect(res && res.ok(), `${target.path} failed to load`).toBe(true);
        await page.waitForTimeout(120);

        for (let k = 0; k < 16; k++) {
          const key = FUZZ_KEYS[Math.floor(rand() * FUZZ_KEYS.length)];
          await page.keyboard.press(key).catch(() => {});
        }

        for (let c = 0; c < 4; c++) {
          const x = Math.floor(20 + rand() * (vp.width - 40));
          const y = Math.floor(20 + rand() * (vp.height - 40));
          await page.mouse.click(x, y).catch(() => {});
        }

        await page.setViewportSize(vp.width < 600 ? { width: 1280, height: 720 } : { width: 390, height: 844 });
        await page.waitForTimeout(120);

        expect(filterNonFatalErrors(errors), `${target.id} fuzz errors`).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
});
