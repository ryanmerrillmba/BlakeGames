const { test, expect } = require('@playwright/test');
const { captureBrowserErrors } = require('./browser-error-capture');

const localInteractions = {
  '/flop-and-dope/index.html': async (page) => {
    await page.locator('.character-card').first().click();
    const startButton = page.locator('#start-game-btn');
    await expect(startButton).toBeEnabled();
    await startButton.click();
    await expect(page.locator('#gameplay-screen')).toHaveClass(/active/);
  },
  '/10-military-mills/index.html': async (page) => {
    const canvas = page.locator('#gameCanvas');
    await expect(canvas).toBeVisible();
    await canvas.click({ position: { x: 450, y: 300 } });
    await canvas.click({ position: { x: 90, y: 135 } });
    await page.keyboard.press('d');
  },
  '/nut-throw-catch/index.html': async (page) => {
    await expect(page.locator('#game')).toBeVisible();
    await expect(page.locator('#throw')).toBeEnabled();
    await expect(page.locator('#nutGuideBtn')).toBeVisible();
    await page.locator('#nutGuideBtn').click();
    await expect(page.locator('#nutGuide')).toBeVisible();
    await page.locator('#throw').click();
  },
  '/spooky-time/index.html': async (page) => {
    await page.locator('[data-costume="witch"]').click();
    await page.locator('#startGame').click();
    await expect(page.locator('#costumes')).toBeHidden();
  },
  '/build-to-survive-apocalypse/index.html': async (page) => {
    await expect(page.locator('#game')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#message')).toBeHidden();
  },
  '/the-game/index.html': async (page) => {
    await expect(page.locator('#start-play-btn')).toBeVisible();
    await page.locator('#start-play-btn').click();
    await expect(page.locator('#start-overlay')).toBeHidden();
    await expect(page.locator('canvas').first()).toBeVisible({ timeout: 20_000 });
  },
  '/hogle-zoo/index.html': async (page) => {
    await expect(page.locator('#btn-start-game')).toBeVisible();
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#welcome-overlay')).toBeHidden();
    await expect(page.locator('#zoo-canvas')).toBeVisible();
    await page.locator('#btn-book').click();
    await expect(page.locator('#book-modal')).toBeVisible();
  },
  '/vetkraft/index.html': async (page) => {
    await expect(page.locator('#btn-start-game')).toBeVisible();
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();
    await expect(page.locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    await page.locator('#btn-book').click();
    await expect(page.locator('#book-modal')).toBeVisible();
  },
  '/im-cold/index.html': async (page) => {
    await expect(page.locator('#play-btn')).toBeVisible();
    await page.locator('#play-btn').click();
    await expect(page.locator('#start-screen')).toBeHidden();
    await expect(page.locator('#game-canvas')).toBeVisible();
  },
  '/bye-bye/index.html': async (page) => {
    await expect(page.locator('#btn-start-game')).toBeVisible();
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();
    await expect(page.locator('#canvasWrap canvas').first()).toBeVisible({ timeout: 20_000 });
  },
  '/world-animal-farm/index.html': async (page) => {
    await expect(page.locator('#btn-start-game')).toBeVisible();
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();
    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
    await page.locator('#open-animals-btn').click();
    await expect(page.locator('#animals-modal')).toBeVisible();
  },
  '/the-new-sea/index.html': async (page) => {
    await expect(page.locator('#start-btn')).toBeVisible();
    await page.locator('#start-btn').click();
    await expect(page.locator('#overlay')).toBeHidden();
    await expect(page.locator('#canvas-container canvas').first()).toBeVisible({ timeout: 20_000 });
  },
  '/the-force/index.html': async (page) => {
    await expect(page.locator('#play-btn')).toBeVisible();
    await page.locator('#play-btn').click();
    await expect(page.locator('#title-screen')).toBeHidden();
    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
  },
  '/pirates-life/index.html': async (page) => {
    await expect(page.locator('#btn-horn')).toBeVisible();
    await page.locator('#btn-horn').click();
    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
  },
};

test('every homepage Play link is publicly reachable and each local game starts without browser errors', async ({ page, request }) => {
  test.setTimeout(120_000);
  const failures = [];
  const homepageErrors = captureBrowserErrors(page);
  const homepageResponse = await page.goto('/');
  expect(homepageResponse, 'homepage did not return a response').not.toBeNull();
  expect(homepageResponse.ok(), `homepage returned HTTP ${homepageResponse.status()}`).toBe(true);

  const cards = await page.locator('.game-card').evaluateAll((gameCards) => gameCards.map((card) => {
    const link = card.querySelector('a.play-button');
    return {
      title: card.querySelector('h3')?.textContent?.trim(),
      href: link?.href,
    };
  }));

  expect(cards, 'every homepage game card needs one Play link').toHaveLength(await page.locator('.game-card').count());
  expect(cards).not.toHaveLength(0);
  expect(cards.every((card) => card.title && card.href), 'every Play link needs a game title and destination').toBe(true);
  expect([...homepageErrors], 'homepage emitted browser errors').toEqual([]);

  for (const card of cards) {
    const destination = new URL(card.href);
    const isLocal = destination.origin === new URL(page.url()).origin;

    if (!isLocal) {
      const response = await request.get(destination.href, {
        failOnStatusCode: false,
        maxRedirects: 5,
      });
      // External games can be hosted behind their own authentication or access
      // controls. The local hub can verify the destination is a valid URL, but
      // it cannot make a third-party deployment publicly accessible.
      if (response.status() >= 500) {
        failures.push(`${card.title} Play link must be publicly reachable without authentication; ${response.url()} returned HTTP ${response.status()}`);
      }
      continue;
    }

    const browserErrors = captureBrowserErrors(page);
    let response;
    try {
      response = await page.goto(destination.href, { waitUntil: 'domcontentloaded' });
    } catch (error) {
      failures.push(`${card.title} could not be opened: ${error.message}`);
      continue;
    }
    if (!response || !response.ok()) {
      failures.push(`${card.title} returned ${response ? `HTTP ${response.status()}` : 'no response'}`);
      continue;
    }

    const interaction = localInteractions[destination.pathname];
    if (!interaction) {
      failures.push(`${card.title} has no quality-gate interaction`);
      continue;
    }

    try {
      await interaction(page);
    } catch (error) {
      failures.push(`${card.title} did not start/respond to its minimal interaction: ${error.message}`);
    }
    await page.waitForTimeout(300);
    failures.push(...[...browserErrors].map((error) => `${card.title} emitted ${error}`));
  }

  expect(failures).toEqual([]);
});
