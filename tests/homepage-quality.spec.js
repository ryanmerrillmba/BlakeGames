const { test, expect } = require('@playwright/test');
const { ALL_GAMES, LOCAL_GAMES, EXTERNAL_GAMES } = require('./game-registry');
const { blockThirdParties, captureBrowserErrors, filterNonFatalErrors } = require('./helpers');

test.describe('Homepage Quality Gate & Per-Game Smoke', () => {
  test('every homepage Play link matches games.json, external games are reachable, and all local games have registry hooks', async ({ page, request }) => {
    const homepageErrors = captureBrowserErrors(page);
    await blockThirdParties(page);
    const homepageResponse = await page.goto('/');
    expect(homepageResponse, 'homepage did not return a response').not.toBeNull();
    expect(homepageResponse.ok(), `homepage returned HTTP ${homepageResponse.status()}`).toBe(true);

    const cards = await page.locator('.game-card').evaluateAll((gameCards) =>
      gameCards.map((card) => {
        const link = card.querySelector('a.play-button');
        return {
          title: card.querySelector('h3')?.textContent?.trim(),
          href: link?.getAttribute('href'),
          fullHref: link?.href,
        };
      })
    );

    expect(cards).toHaveLength(ALL_GAMES.length);
    expect(cards.every((c) => c.title && c.href)).toBe(true);
    expect(cards.map((c) => c.href)).toEqual(ALL_GAMES.map((g) => g.href));
    expect(filterNonFatalErrors(homepageErrors), 'homepage emitted browser errors').toEqual([]);

    // Guardrail: every local game in games.json MUST have a test entry in tests/game-registry.js
    for (const game of LOCAL_GAMES) {
      expect(typeof game.enterGameplay, `Missing enterGameplay hook in tests/game-registry.js for ${game.id}`).toBe('function');
    }

    // Verify external GitHub Pages games respond without 5xx errors
    await Promise.all(
      EXTERNAL_GAMES.map(async (game) => {
        const response = await request.get(game.href, {
          failOnStatusCode: false,
          maxRedirects: 5,
        });
        expect(
          response.status(),
          `${game.title} (${game.href}) returned HTTP ${response.status()}`
        ).toBeLessThan(500);
      })
    );
  });

  for (const game of LOCAL_GAMES) {
    test(`${game.id}: loads cleanly, matches title, and enters gameplay without browser errors`, async ({ page }) => {
      const browserErrors = captureBrowserErrors(page);
      await blockThirdParties(page);

      const response = await page.goto(game.path, { waitUntil: 'domcontentloaded' });
      expect(response, `${game.title} returned no response`).not.toBeNull();
      expect(response.ok(), `${game.title} returned HTTP ${response.status()}`).toBe(true);
      await expect(page).toHaveTitle(new RegExp(game.titleRegex, 'i'));

      await game.enterGameplay(page);
      await expect(page.locator(game.surfaceSelector).first()).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(150);

      expect(filterNonFatalErrors(browserErrors), `${game.title} emitted browser errors`).toEqual([]);
    });
  }
});
