const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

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
  '/',
  '/flop-and-dope/index.html',
  '/10-military-mills/index.html',
  '/nut-throw-catch/index.html',
  '/spooky-time/index.html',
  '/build-to-survive-apocalypse/index.html',
  '/the-game/index.html',
  '/hogle-zoo/index.html',
  '/vetkraft/index.html',
  '/im-cold/index.html',
  '/bye-bye/index.html',
  '/world-animal-farm/index.html',
  '/the-new-sea/index.html',
  '/the-force/index.html',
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

test('fuzzing: randomized clicks, rapid keystrokes, and viewport resizes across all games emit zero browser errors', async ({ browser }) => {
  test.setTimeout(150_000);
  const rand = mulberry32(20261128);
  const failures = [];

  for (const path of FUZZ_TARGETS) {
    const vp = VIEWPORTS[Math.floor(rand() * VIEWPORTS.length)];
    const context = await browser.newContext({ viewport: vp });
    const page = await context.newPage();
    const errors = captureBrowserErrors(page);

    const res = await page.goto(path, { waitUntil: 'load' });
    if (!res || !res.ok()) {
      failures.push(`${path} returned ${res ? res.status() : 'no response'}`);
      await context.close();
      continue;
    }

    // Fire 18 rapid randomized keystrokes
    for (let k = 0; k < 18; k++) {
      const key = FUZZ_KEYS[Math.floor(rand() * FUZZ_KEYS.length)];
      await page.keyboard.press(key).catch(() => {});
    }

    // Click up to 4 random visible safe coordinates inside viewport
    for (let c = 0; c < 4; c++) {
      const x = Math.floor(20 + rand() * (vp.width - 40));
      const y = Math.floor(20 + rand() * (vp.height - 40));
      await page.mouse.click(x, y).catch(() => {});
    }

    // Resize viewport mid-session to catch layout/canvas resize crashes
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(150);

    for (const err of errors) {
      if (!err.includes('net::ERR_ABORTED')) {
        failures.push(`${path} fuzz error: ${err}`);
      }
    }
    await context.close();
  }

  expect(failures).toEqual([]);
});
