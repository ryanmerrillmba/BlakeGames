const { expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

const THIRD_PARTY_PATTERN = /googletagmanager|sentry-cdn|telemetry-sdk|\.ingest\.us\.sentry\.io|\/api\/report|unpkg\.com\/peerjs/;

async function blockThirdParties(page) {
  await page.route(THIRD_PARTY_PATTERN, (route) => route.fulfill({ status: 204, body: '' }));
}

function filterNonFatalErrors(errors) {
  return [...errors].filter((e) => !/ERR_ABORTED/i.test(e));
}

async function collectMobileLayoutIssues(page, { minPrimaryTouchSize = 24 } = {}) {
  return page.evaluate(({ minTouch }) => {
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
    const tinyTouchTargets = [];

    for (let i = 0; i < allBtns.length; i++) {
      const a = allBtns[i];
      const ra = a.getBoundingClientRect();
      if (ra.left < -2 || ra.top < -2 || ra.right > window.innerWidth + 2 || ra.bottom > window.innerHeight + 2) {
        outOfBounds.push(
          `${labelOf(a)} (${Math.round(ra.left)},${Math.round(ra.top)}-${Math.round(ra.right)},${Math.round(ra.bottom)} in ${window.innerWidth}x${window.innerHeight})`
        );
      }
      if (a.classList.contains('btc-btn') && (ra.width < minTouch || ra.height < minTouch)) {
        tinyTouchTargets.push(`${labelOf(a)} (${Math.round(ra.width)}x${Math.round(ra.height)})`);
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
    return { collisions, outOfBounds, tinyTouchTargets, visibleCount: allBtns.length };
  }, { minTouch: minPrimaryTouchSize });
}

async function waitForCleanMobileLayout(page, contextLabel) {
  await expect
    .poll(
      async () => {
        await page.evaluate(() => window.BlakeTouchControls?.reposition?.());
        return collectMobileLayoutIssues(page);
      },
      { timeout: 5_000, intervals: [80, 120, 200] }
    )
    .toMatchObject({ collisions: [], outOfBounds: [], tinyTouchTargets: [] });

  const finalCheck = await collectMobileLayoutIssues(page);
  expect(finalCheck.collisions, `${contextLabel} button collisions: ${finalCheck.collisions.join('; ')}`).toEqual([]);
  expect(finalCheck.outOfBounds, `${contextLabel} out-of-bounds buttons: ${finalCheck.outOfBounds.join('; ')}`).toEqual([]);
  expect(finalCheck.tinyTouchTargets, `${contextLabel} tiny touch targets: ${finalCheck.tinyTouchTargets.join('; ')}`).toEqual([]);
}

async function assertMobilePlaySurface(page, selector, vp, gameId) {
  const surface = page.locator(selector).first();
  await expect(surface, `${gameId} (${vp.name}) playable surface not visible`).toBeVisible({ timeout: 20_000 });
  const box = await surface.boundingBox();
  expect(box, `${gameId} (${vp.name}) surface missing bounding box`).not.toBeNull();
  const widthRatio = box.width / vp.width;
  const heightRatio = box.height / vp.height;
  expect(widthRatio, `${gameId} (${vp.name}) width too small: ${Math.round(box.width)}/${vp.width}`).toBeGreaterThanOrEqual(0.9);
  expect(heightRatio, `${gameId} (${vp.name}) height too small: ${Math.round(box.height)}/${vp.height}`).toBeGreaterThanOrEqual(0.65);

  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowX, `${gameId} (${vp.name}) has horizontal overflow (${overflowX}px)`).toBeLessThanOrEqual(2);
}

module.exports = {
  THIRD_PARTY_PATTERN,
  blockThirdParties,
  captureBrowserErrors,
  filterNonFatalErrors,
  collectMobileLayoutIssues,
  waitForCleanMobileLayout,
  assertMobilePlaySurface,
};
