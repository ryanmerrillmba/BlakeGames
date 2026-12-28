const { test, expect } = require('@playwright/test');

for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
  test(`10 Military Mills touch movement does not fire (${viewport.width}x${viewport.height})`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.route(/googletagmanager|sentry-cdn|\.ingest\.us\.sentry\.io/, route => route.fulfill({ status: 204, body: '' }));
    await page.goto('/10-military-mills/');
    const tapVirtual = async (x, y) => {
      const box = await page.locator('#gameCanvas').boundingBox();
      await page.touchscreen.tap(box.x + box.width * x / 900, box.y + box.height * y / 600);
    };
    await tapVirtual(450, 300);
    await expect.poll(() => page.evaluate(() => currentState)).toBe('HERO_SELECT');
    await tapVirtual(100, 150);
    await expect.poll(() => page.evaluate(() => currentState)).toBe('WORLD_SELECT');
    await tapVirtual(100, 150);
    await expect.poll(() => page.evaluate(() => currentState)).toBe('PLAYING');
    const session = await context.newCDPSession(page);
    const x = Math.round(viewport.width * 0.3);
    const y = Math.round(viewport.height * 0.6);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 45, y, id: 1 }] });
    expect(await page.evaluate(() => ({ firing: mouse.down, right: keys.d }))).toEqual({ firing: false, right: true });
    const fire = await page.locator('[data-touch-control="btn-fire"]').boundingBox();
    const firePoint = { x: Math.round(fire.x + fire.width / 2), y: Math.round(fire.y + fire.height / 2), id: 2 };
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + 45, y, id: 1 }, firePoint] });
    await expect.poll(() => page.evaluate(() => mouse.down)).toBe(true);
    // Lifting the movement finger must not release the separate fire finger.
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: x + 45, y, id: 1 }] });
    expect(await page.evaluate(() => ({ firing: mouse.down, right: !!keys.d }))).toEqual({ firing: true, right: false });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => mouse.down)).toBe(false);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [firePoint] });
    await expect.poll(() => page.evaluate(() => mouse.down)).toBe(true);
    await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => mouse.down)).toBe(false);
    await page.locator('#blake-touch-toggle').tap();
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 3 }] });
    await expect.poll(() => page.evaluate(() => mouse.down)).toBe(true);
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => mouse.down)).toBe(false);
    await context.close();
  });
}
