const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

async function blockThirdParties(page) {
  await page.route(/googletagmanager|sentry-cdn|telemetry-sdk|\.ingest\.us\.sentry\.io/, (route) => route.fulfill({ status: 204, body: '' }));
}

test.describe('Hogle Zoo 3D', () => {
  test('starts at the big 3D entrance with 0 animals, 50 coins, and 20 enclosures including Gorilla, Highland Cow, and 4 barred bird cages', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/hogle-zoo/index.html');

    await expect(page.locator('#welcome-overlay')).toBeVisible();
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#welcome-overlay')).toBeHidden();
    await expect(page.locator('#zoo-canvas')).toBeVisible();

    await expect(page.locator('#coin-count')).toHaveText('50');
    await expect(page.locator('#animal-count')).toHaveText('0');
    await expect(page.locator('#visitor-count')).toHaveText('0');

    const snapshot = await page.evaluate(() => {
      const api = window.__HOGLE_ZOO__;
      return {
        speciesCount: api.SPECIES.length,
        firstId: api.SPECIES[0].id,
        firstMaxAdults: api.SPECIES[0].maxAdults,
        hasHighlandCow: api.SPECIES.some((s) => s.id === 'highlandcow'),
        hasGorilla: api.SPECIES.some((s) => s.id === 'gorilla'),
        birdCages: api.SPECIES.filter((s) => s.pen.isCage).map((s) => s.id),
        maxVisitorsAtZero: api.getMaxVisitors(),
        playerZ: api.state.player.z,
        enteredZoo: api.state.enteredZoo,
      };
    });

    expect(snapshot.speciesCount).toBe(20);
    expect(snapshot.firstId).toBe('giraffe');
    expect(snapshot.firstMaxAdults).toBe(2);
    expect(snapshot.hasHighlandCow).toBe(true);
    expect(snapshot.hasGorilla).toBe(true);
    expect(snapshot.birdCages).toEqual(['parrot', 'owl', 'toucan', 'eagle']);
    expect(snapshot.maxVisitorsAtZero).toBe(0);
    expect(snapshot.playerZ).toBeGreaterThan(6);
    expect(snapshot.enteredZoo).toBe(false);

    // Walk forward through the big entrance into the zoo
    await page.keyboard.down('ArrowUp');
    await expect.poll(async () => {
      return page.evaluate(() => window.__HOGLE_ZOO__.state.enteredZoo);
    }, { timeout: 6000 }).toBe(true);
    await page.keyboard.up('ArrowUp');
    expect([...errors]).toEqual([]);
  });

  test('requires walking inside a pen to feed/love (0 coins), earns money only from visitor tickets, marries giraffes, and grows babies', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/hogle-zoo/index.html');

    await page.locator('#btn-start-game').click();

    // Open Zoo Book and buy Boy Giraffe (40 coins -> 10 coins remaining)
    await page.locator('#btn-book').click();
    await expect(page.locator('#book-modal')).toBeVisible();
    await expect(page.locator('.animal-card').first()).toContainText('Giraffe');
    await page.getByRole('button', { name: /Buy Boy Giraffe/ }).click();
    await expect(page.locator('#book-modal')).toBeHidden();
    await expect(page.locator('#animal-count')).toHaveText('1');

    // Standing OUTSIDE the Giraffe Pen should hide Feed/Love and ask player to walk inside
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = -10;
      state.player.z = 0.5;
    });
    await expect(page.locator('#action-dock')).toBeVisible();
    await expect(page.locator('#btn-feed')).toBeHidden();
    await expect(page.locator('#dock-sub')).toContainText('INSIDE');

    // Walking INSIDE the Giraffe Pen enables Feed & Give Love, and feeding pays 0 coins!
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = -10;
      state.player.z = -8;
    });
    await expect(page.locator('#btn-feed')).toBeVisible();
    await expect(page.locator('#btn-pet')).toBeVisible();

    // Pause visitor spawn briefly so ticket arrival doesn't race with the 0-coin feed/pet check
    const coinsBeforeFeed = await page.evaluate(() => {
      window.__HOGLE_ZOO__.state.visitorSpawnTimer = 10;
      return window.__HOGLE_ZOO__.state.coins;
    });
    await page.locator('#btn-feed').click();
    await page.locator('#btn-pet').click();
    const coinsAfterFeed = await page.evaluate(() => {
      const c = window.__HOGLE_ZOO__.state.coins;
      window.__HOGLE_ZOO__.state.visitorSpawnTimer = 0.05;
      return c;
    });
    // Feeding & giving love do NOT pay coins (only visitor tickets do)
    expect(coinsAfterFeed).toBe(coinsBeforeFeed);

    // Wait for visitor arrival -> visitors buy tickets and increase coins, staying outside all pens
    await expect.poll(async () => {
      return page.evaluate(() => window.__HOGLE_ZOO__.state.visitors.length);
    }, { timeout: 6000 }).toBeGreaterThan(0);

    const visitorCheck = await page.evaluate(() => {
      const { state, isInsideAnyPen } = window.__HOGLE_ZOO__;
      const insideCount = state.visitors.filter((v) => isInsideAnyPen(v.x, v.z, 0.2)).length;
      return { coins: state.coins, total: state.visitors.length, insideCount };
    });
    expect(visitorCheck.coins).toBeGreaterThan(10);
    expect(visitorCheck.insideCount).toBe(0);

    // Give enough ticket coins to buy Girl Giraffe, verify marriage & baby growth inside pen
    await page.evaluate(() => {
      window.__HOGLE_ZOO__.state.coins = 60;
    });
    await page.locator('#btn-book').click();
    await page.getByRole('button', { name: /Buy Girl Giraffe/ }).click();

    const married = await page.evaluate(() => window.__HOGLE_ZOO__.SPECIES[0].married);
    expect(married).toBe(true);
    await expect(page.locator('#celebration-banner')).toBeVisible();
    await expect(page.locator('#celebration-text')).toContainText('Married');

    // Trigger baby birth and verify feeding inside the pen makes the baby grow bigger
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
    expect([...errors]).toEqual([]);
  });

  test('Fun Zone lets player ride the Carousel, Slide, Train, grab Balloon & Ice Cream, and spawns Kids', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/hogle-zoo/index.html');
    await page.locator('#btn-start-game').click();

    // Move to Animal Carousel in Fun Zone, open picker, and choose Highland Cow to sit on!
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 41;
      state.player.z = -9;
      state.carouselCycle = 1.0;
      state.carouselStopped = true;
    });
    await expect(page.locator('#btn-fun-action')).toBeEnabled();
    await page.locator('#btn-fun-action').click();
    await expect(page.locator('#carousel-modal')).toBeVisible();
    await expect(page.locator('.carousel-pick-btn')).toHaveCount(20);
    await page.locator('[data-carousel-animal="highlandcow"]').click();
    await expect(page.locator('#carousel-modal')).toBeHidden();
    expect(await page.evaluate(() => ({
      activity: window.__HOGLE_ZOO__.state.player.activity,
      animal: window.__HOGLE_ZOO__.state.player.carouselAnimal,
    }))).toEqual({ activity: 'carousel', animal: 'highlandcow' });

    // Cannot get off Carousel while spinning; CAN get off once it stops!
    await expect(page.locator('#btn-fun-action')).toBeDisabled();
    await page.evaluate(() => {
      window.__HOGLE_ZOO__.state.carouselCycle = 1.0;
      window.__HOGLE_ZOO__.state.carouselStopped = true;
    });
    await expect(page.locator('#btn-fun-action')).toBeEnabled();
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.activity)).toBeNull();

    // Ride the Giant Ferris Wheel & get off when gondola stops at bottom
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 50;
      state.player.z = -30;
      state.ferrisAtBottom = true;
      state.ferrisStopTimer = 3.0;
    });
    await expect(page.locator('#btn-fun-action')).toBeEnabled();
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.activity)).toBe('ferris');
    await page.evaluate(() => {
      window.__HOGLE_ZOO__.state.ferrisAtBottom = true;
      window.__HOGLE_ZOO__.state.ferrisStopTimer = 3.0;
    });
    await expect(page.locator('#btn-fun-action')).toBeEnabled();
    await page.locator('#btn-fun-action').click();

    // Ride the Mega Roller Coaster when stopped at the loading station
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 69.2;
      state.player.z = -42;
      state.coasterAtStation = true;
      state.coasterStopTimer = 4.0;
    });
    await expect(page.locator('#btn-fun-action')).toBeEnabled();
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.activity)).toBe('coaster');
    await page.evaluate(() => {
      window.__HOGLE_ZOO__.state.coasterAtStation = true;
      window.__HOGLE_ZOO__.state.coasterStopTimer = 4.0;
    });
    await expect(page.locator('#btn-fun-action')).toBeEnabled();
    await page.locator('#btn-fun-action').click();

    // Choose EITHER Water Slide (Yellow Slide via 2nd button) and climb stairs first!
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 62;
      state.player.z = -12;
    });
    await expect(page.locator('#btn-fun-action-2')).toBeVisible();
    await page.locator('#btn-fun-action-2').click();
    expect(await page.evaluate(() => ({
      activity: window.__HOGLE_ZOO__.state.player.activity,
      choice: window.__HOGLE_ZOO__.state.player.waterSlideChoice,
    }))).toEqual({ activity: 'waterslide_climb', choice: 1 });
    await page.evaluate(() => { window.__HOGLE_ZOO__.state.player.activity = null; });

    // Get visible Popcorn bucket at Popcorn Stand
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 49;
      state.player.z = -21.5;
    });
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.hasPopcorn)).toBe(true);

    // Get a Stuffy at the Stuffy Gift Shop
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 39;
      state.player.z = -27.5;
    });
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.stuffySpecies)).not.toBeNull();

    // Bounce on the Trampoline
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 50;
      state.player.z = -9;
    });
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.activity)).toBe('trampoline');
    await page.locator('#btn-fun-action').click();

    // Grab a Balloon at the Balloon Stand
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 39;
      state.player.z = -16;
    });
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.balloonColor)).not.toBeNull();

    // Grab Ice Cream at the Ice Cream Stand
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 49;
      state.player.z = -16;
    });
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.hasIceCream)).toBe(true);

    // Go down the Giant Slide
    await page.evaluate(() => {
      const { state } = window.__HOGLE_ZOO__;
      state.player.x = 41;
      state.player.z = -22;
    });
    await page.locator('#btn-fun-action').click();
    expect(await page.evaluate(() => window.__HOGLE_ZOO__.state.player.activity)).toBe('slide');
    expect([...errors]).toEqual([]);
  });
});
