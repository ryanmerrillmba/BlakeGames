const { test, expect } = require('@playwright/test');
const manifest = require('../games.json');

const localGames = manifest.games
  .filter((g) => g.localPath)
  .map((g) => [g.localPath.replace(/index\.html$/, ''), g.titleRegex]);

async function blockThirdParties(page) {
  await page.route(/googletagmanager|sentry-cdn|telemetry-sdk|\.ingest\.us\.sentry\.io/, (route) => route.fulfill({ status: 204, body: '' }));
}

test('landing page exposes all games from games.json, PWA manifest, OG preview, and category filters', async ({ page, request }) => {
  await blockThirdParties(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Available games' })).toBeVisible();
  await expect(page.getByText(`Last updated ${manifest.lastUpdated}`)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pick a game and start playing.' })).toBeVisible();
  await expect(page.getByText("Welcome to Blake's Arcade. Each game has its own world, characters, and challenges.")).toBeVisible();
  await expect(page.locator('.creator-pill')).toContainText('Age 6');
  await expect(page.locator('.game-card')).toHaveCount(manifest.games.length);
  await expect(page.locator('.coming-soon')).toHaveCount(0);
  await expect(page.getByText(/Next game\s*loading/i)).toHaveCount(0);
  await expect(page.locator('.plus')).toHaveCount(0);
  await expect(page.locator('.game-card h3')).toHaveText(manifest.games.map((g) => g.title));
  for (const g of manifest.games) {
    await expect(page.locator(`a[href="${g.href}"]`)).toBeVisible();
  }

  // Verify PWA manifest, app icons, service worker, and Open Graph preview card
  expect((await request.get('/manifest.webmanifest')).ok()).toBe(true);
  expect((await request.get('/sw.js')).ok()).toBe(true);
  expect((await request.head('/icons/icon-192.png')).ok()).toBe(true);
  expect((await request.head('/icons/icon-512.png')).ok()).toBe(true);
  expect((await request.head('/icons/apple-touch-icon.png')).ok()).toBe(true);
  expect((await request.head('/icons/og-card.png')).ok()).toBe(true);
  expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toContain('og-card.png');

  // Verify category filter pills filter cards cleanly and restore All
  await page.locator('.filter-pill[data-filter="2player"]').click();
  await expect(page.locator('.game-card:not(.is-filtered-out)')).toHaveCount(1);
  await page.locator('.filter-pill[data-filter="3d"]').click();
  const threeDCount = manifest.games.filter((g) => g.categories.includes('3d')).length;
  await expect(page.locator('.game-card:not(.is-filtered-out)')).toHaveCount(threeDCount);
  await page.locator('.filter-pill[data-filter="all"]').click();
  await expect(page.locator('.game-card:not(.is-filtered-out)')).toHaveCount(manifest.games.length);
});

for (const [path, title] of localGames) {
  test(`${title} loads without uncaught page errors`, async ({ page }) => {
    const failures = [];
    page.on('pageerror', (error) => failures.push(error.message));
    await blockThirdParties(page);
    await page.goto(path);
    await expect(page).toHaveTitle(new RegExp(title, 'i'));
    if (path === '/flop-and-dope/') {
      await expect(page.locator('#character-select-screen')).toHaveClass(/active/);
    } else if (path === '/nut-throw-catch/') {
      await expect(page.locator('#game')).toBeVisible();
      await expect(page.locator('#throw')).toBeEnabled();
      await expect(page.locator('#nutGuideBtn')).toBeVisible();
      await page.locator('#nutGuideBtn').click();
      await expect(page.locator('#nutGuide')).toBeVisible();
      await expect(page.getByText('Yellow', { exact: true })).toBeVisible();
      await expect(page.getByText('Blue', { exact: true })).toBeVisible();
    } else {
      await expect(page.locator('canvas').first()).toBeVisible();
    }
    await page.waitForTimeout(300);
    expect(failures).toEqual([]);
  });
}

test('Flop & Dope reaches gameplay after hero selection without missing-image draw errors', async ({ page }) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await blockThirdParties(page);
  await page.goto('/flop-and-dope/');
  await page.locator('.character-card').first().click();
  await page.locator('#start-game-btn').click();
  await expect(page.locator('#gameplay-screen')).toHaveClass(/active/);
  await page.waitForTimeout(500);
  expect(failures).toEqual([]);
});

test('Flop & Dope shows the Nippin dungeon guide without retired characters', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/flop-and-dope/');

  await expect(page.locator('.character-card')).toHaveCount(5);
  await expect(page.locator('.character-card h3').filter({ hasText: 'Electro' })).toHaveCount(0);

  await page.locator('#tab-guide').click();
  await expect(page.locator('.guide-card h3')).toHaveText([
    'Nippin King (First Boss)',
    'Nippins',
    'Poster (Second Boss)',
    'Shine the Shine',
    'Secret Boss',
    'Galler Lord (Boss)',
    'Mada (Boss)',
    'Blood Shark',
    'Dragon Wing',
    'Star Shell Bug (Boss)',
    'Gray Pond',
    'Shark Fin Hazard',
    'Dungeon Emperor (Final Boss)',
  ]);
  await expect(page.getByText('Matera', { exact: true })).toHaveCount(0);
  await expect(page.locator('.guide-card h3').filter({ hasText: 'Worm' })).toHaveCount(0);
  await expect(page.locator('img[src*="nippins.png"]')).toBeVisible();
  await expect(page.locator('img[src*="nippin-king.png"]')).toBeVisible();
  await expect(page.locator('img[src*="matera.png"]')).toBeVisible();
  await expect(page.locator('img[src*="shine-the-shine.png"]')).toBeVisible();
  await expect(page.locator('img[src*="galler-lord.png"]')).toBeVisible();
  await expect(page.locator('img[src*="secret-boss.png"]')).toBeVisible();
});

test('Flop & Dope reaches the reordered Nippin and boss levels without browser errors', async ({ page }) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await blockThirdParties(page);
  await page.goto('/flop-and-dope/');
  await page.locator('.character-card').first().click();
  await page.locator('.level-select-btn[data-level="3"]').click();
  await page.locator('#start-game-btn').click();
  await expect(page.locator('#gameplay-screen')).toHaveClass(/active/);
  await page.waitForTimeout(800);
  for (const level of ['4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34']) {
    await page.locator('#hud-level-select').selectOption(level);
    await page.waitForTimeout(120);
  }
  expect(failures).toEqual([]);
});

test('Flop & Dope replaces Spark Ball with Shine the Shine and exposes the optional Secret Boss', async ({ page }) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await blockThirdParties(page);
  await page.goto('/flop-and-dope/');
  await expect(page.locator('.level-select-btn[data-level="28"]')).toHaveText('Level 28: Shine the Shine ✨');
  await page.locator('#tab-guide').click();
  await expect(page.getByText(/fully metal ground robot with dazzling lights/)).toBeVisible();
  await expect(page.getByText(/visible giant iron robot with a giant iron axe/)).toBeVisible();
  await expect(page.locator('img[src*="secret-boss.png"]')).toBeVisible();
  await page.locator('#tab-play').click();
  await expect(page.getByRole('button', { name: /Secret Boss/ })).toBeVisible();
  await page.locator('.character-card').first().click();
  await page.getByRole('button', { name: /Secret Boss/ }).click();
  await page.locator('#start-game-btn').click();
  await expect(page.locator('#gameplay-screen')).toHaveClass(/active/);
  await expect(page.locator('#hud-level-select')).toHaveValue('99');
  await page.waitForTimeout(500);
  expect(failures).toEqual([]);
});

test('Nut Throw Catch drops the yellow and blue Bear nuts in their special levels', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/nut-throw-catch/');
  await page.locator('#levelsBtn').click();
  await page.getByRole('button', { name: /Bear Level 2/ }).click();
  await expect.poll(() => page.locator('.nut.yellow').count(), { timeout: 5_000 }).toBeGreaterThan(0);
  await page.locator('#levelsBtn').click();
  await page.getByRole('button', { name: /Bear Level 3/ }).click();
  await expect.poll(() => page.locator('.nut.blue').count(), { timeout: 5_000 }).toBeGreaterThan(0);
});

test('Nut Throw Catch includes the locked Lion boss progression and appearance choice', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/nut-throw-catch/');
  await expect(page.locator('#lion')).toBeAttached();
  await expect(page.locator('#lion .lion-arm')).toHaveCount(2);
  await expect(page.locator('#lion .lion-leg')).toHaveCount(2);
  await expect(page.locator('#lion .lion-tail')).toBeAttached();
  await expect(page.locator('#lion .lion-tail-tip')).toBeAttached();
  const lionFace = page.locator('#lion .lion-head');
  await expect(lionFace).toHaveCSS('background-color', 'rgb(211, 154, 85)');
  const greenCheek = await lionFace.evaluate((element) => getComputedStyle(element, '::before').backgroundColor);
  expect(greenCheek).toBe('rgb(145, 179, 107)');
  const levelManeColors = await page.evaluate(() => Array.from({ length: 9 }, (_, index) => {
    game.className = `lion-stage1 lion-sage lion-level${index + 1}`;
    return getComputedStyle(document.querySelector('#lion .lion-mane')).backgroundColor;
  }));
  expect(new Set(levelManeColors).size).toBe(9);
  await expect(page.locator('#lionChoice')).toBeAttached();
  await expect(page.locator('[data-lion-look]')).toHaveCount(3);
  await page.locator('#levelsBtn').click();
  await expect(page.getByText('Defeat the Bird to unlock the Lion.')).toBeVisible();
});

test('10 Military Mills progresses from title through a hero selection into gameplay', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/10-military-mills/');
  const canvas = page.locator('#gameCanvas');
  await canvas.click({ position: { x: 450, y: 300 } });
  await canvas.click({ position: { x: 90, y: 135 } });
  await page.keyboard.press('d');
  await page.waitForTimeout(300);
  await expect(canvas).toBeVisible();
});

test('Spooky Time starts after costume selection', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/spooky-time/');
  await page.locator('[data-costume="witch"]').click();
  await page.locator('#startGame').click();
  await expect(page.locator('#costumes')).toBeHidden();
});

test('Build to Survive starts from a user control', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/build-to-survive-apocalypse/');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#message')).toBeHidden();
});

test('telemetry remains inactive before consent-like interaction and records game start after it', async ({ page }) => {
  await blockThirdParties(page);
  await page.goto('/spooky-time/');
  expect(await page.evaluate(() => window.BlakeTelemetry.config.measurementId)).toBe('G-HERDRBQDXN');
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  const events = [];
  await page.evaluate(() => window.addEventListener('blakegames:telemetry', (event) => window.__testEvents = (window.__testEvents || []).concat(event.detail.name)));
  await page.locator('#startGame').click();
  events.push(...await page.evaluate(() => window.__testEvents));
  expect(events).toEqual(expect.arrayContaining(['game_start']));
});

test('telemetry initializes GA and Sentry with the configured DSN and captures a controlled event', async ({ page }) => {
  await page.route(/googletagmanager/, (route) => route.fulfill({ status: 204, body: '' }));
  await page.route(/telemetry-sdk|sentry-cdn/, (route) => route.fulfill({
    contentType: 'application/javascript',
    body: `window.__sentryCalls=[];window.Sentry={init:c=>window.__sentryInit=c,addBreadcrumb:c=>window.__sentryCalls.push(['breadcrumb',c]),captureMessage:(...c)=>window.__sentryCalls.push(['message',c]),captureException:(...c)=>window.__sentryCalls.push(['exception',c])};`,
  }));
  await page.goto('/?sentry-test');
  await page.locator('body').click({ position: { x: 10, y: 10 } });
  await expect.poll(() => page.evaluate(() => window.__sentryInit?.dsn)).toContain('ingest.us.sentry.io');
  expect(await page.evaluate(() => window.BlakeTelemetry.config.measurementId)).toBe('G-HERDRBQDXN');
  expect(await page.evaluate(() => window.__sentryInit.environment)).toBe('development');
  expect(await page.evaluate(() => window.BlakeTelemetry.resolveEnvironment('blakegames.pages.dev'))).toBe('production');
  expect(await page.evaluate(() => window.BlakeTelemetry.resolveEnvironment('ryanmerrillmba.github.io'))).toBe('production');
  expect(await page.evaluate(() => window.BlakeTelemetry.resolveEnvironment('dev.blakegames.pages.dev'))).toBe('development');
  expect(await page.evaluate(() => window.__sentryInit.release)).toMatch(/^blakegames@2026\./);
  expect(await page.evaluate(() => window.__sentryCalls.some(([type]) => type === 'message'))).toBe(true);
});
