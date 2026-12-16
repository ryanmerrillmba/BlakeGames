const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

async function blockThirdParties(page) {
  await page.route(/googletagmanager|sentry-cdn|\.ingest\.us\.sentry\.io/, (route) => route.fulfill({ status: 204, body: '' }));
}

test.describe('Hogle Zoo 3D', () => {
  test('starts at the big 3D entrance with 0 animals, 50 coins, and 16 enclosures including Highland Cow and barred bird cages', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/hogle-zoo/index.html');

    await expect(page.locator('#welcome-overlay')).toBeVisible();
    await expect(page.locator('#btn-start-game')).toBeVisible();
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#welcome-overlay')).toBeHidden();
    await expect(page.locator('#zoo-canvas')).toBeVisible();

    await expect(page.locator('#coin-count')).toHaveText('50');
    await expect(page.locator('#animal-count')).toHaveText('0');

    const snapshot = await page.evaluate(() => {
      const api = window.__HOGLE_ZOO__;
      return {
        speciesCount: api.SPECIES.length,
        firstId: api.SPECIES[0].id,
        firstMaxAdults: api.SPECIES[0].maxAdults,
        hasHighlandCow: api.SPECIES.some((s) => s.id === 'highlandcow'),
        birdCages: api.SPECIES.filter((s) => s.pen.isCage).map((s) => s.id),
        playerZ: api.state.player.z,
        enteredZoo: api.state.enteredZoo,
      };
    });

    expect(snapshot.speciesCount).toBe(16);
    expect(snapshot.firstId).toBe('giraffe');
    expect(snapshot.firstMaxAdults).toBe(2);
    expect(snapshot.hasHighlandCow).toBe(true);
    expect(snapshot.birdCages).toEqual(['parrot', 'owl', 'toucan']);
    expect(snapshot.playerZ).toBeGreaterThan(6);
    expect(snapshot.enteredZoo).toBe(false);

    // Walk forward through the big entrance into the zoo
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(1000);
    await page.keyboard.up('ArrowUp');

    const entered = await page.evaluate(() => window.__HOGLE_ZOO__.state.enteredZoo);
    expect(entered).toBe(true);
    expect([...errors]).toEqual([]);
  });

  test('buys Boy Giraffe then Girl Giraffe, triggers marriage, spawns a growing baby, and keeps visitors outside enclosures', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/hogle-zoo/index.html');

    await page.locator('#btn-start-game').click();

    // Open Zoo Book and buy Boy Giraffe (40 coins -> 10 coins remaining)
    await page.locator('#btn-book').click();
    await expect(page.locator('#book-modal')).toBeVisible();
    await expect(page.locator('.animal-card').first()).toContainText('Giraffe');
    await expect(page.locator('.animal-card').first()).toContainText('0 / 2');

    await page.getByRole('button', { name: /Buy Boy Giraffe/ }).click();
    await expect(page.locator('#book-modal')).toBeHidden();
    await expect(page.locator('#coin-count')).toHaveText('10');
    await expect(page.locator('#animal-count')).toHaveText('1');

    // Move player next to Giraffe Pen and feed/pet to earn enough for Girl Giraffe (60 coins)
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = -10;
      state.player.z = 0.5;
    });
    await expect(page.locator('#action-dock')).toBeVisible();

    for (let i = 0; i < 5; i++) {
      await page.locator('#btn-feed').click();
    }
    await expect(page.locator('#coin-count')).toHaveText('60');

    // Buy Girl Giraffe -> Marriage triggers immediately!
    await page.locator('#btn-book').click();
    await page.getByRole('button', { name: /Buy Girl Giraffe/ }).click();

    const married = await page.evaluate(() => window.__HOGLE_ZOO__.SPECIES[0].married);
    expect(married).toBe(true);
    await expect(page.locator('#celebration-banner')).toBeVisible();
    await expect(page.locator('#celebration-text')).toContainText('Married');

    // Fast-forward baby birth timer slightly and confirm Baby Giraffe spawns & grows when fed
    await page.evaluate(() => {
      window.__HOGLE_ZOO__.SPECIES[0].babyTimer = 0.05;
    });
    await expect.poll(async () => {
      return page.evaluate(() => window.__HOGLE_ZOO__.SPECIES[0].babyCount);
    }, { timeout: 5000 }).toBe(1);

    const growthBefore = await page.evaluate(() => {
      const baby = window.__HOGLE_ZOO__.state.animals.find((a) => a.role === 'baby');
      return baby ? baby.growth : 0;
    });
    await page.locator('#btn-feed').click();
    const growthAfter = await page.evaluate(() => {
      const baby = window.__HOGLE_ZOO__.state.animals.find((a) => a.role === 'baby');
      return baby ? baby.growth : 0;
    });
    expect(growthAfter).toBeGreaterThan(growthBefore);

    // Wait briefly so visitors spawn & walk, and assert NO visitor ever enters any enclosure
    await page.waitForTimeout(3500);
    const visitorCheck = await page.evaluate(() => {
      const { state, isInsideAnyPen } = window.__HOGLE_ZOO__;
      const insideCount = state.visitors.filter((v) => isInsideAnyPen(v.x, v.z, 0.2)).length;
      return { total: state.visitors.length, insideCount };
    });
    expect(visitorCheck.total).toBeGreaterThan(0);
    expect(visitorCheck.insideCount).toBe(0);
    expect([...errors]).toEqual([]);
  });
});
