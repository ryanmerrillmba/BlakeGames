const { test, expect } = require('@playwright/test');
const { blockThirdParties, captureBrowserErrors } = require('./helpers');

test.describe('New Aquarium', () => {
  test('homepage card, cover image, and GitHub Pages link are configured cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/');

    const card = page.locator('.game-card.new-aquarium');
    await expect(card).toBeVisible();
    await expect(card.locator('h3')).toHaveText('New Aquarium');
    const cover = card.locator('img.aquarium-cover');
    await expect(cover).toBeVisible();
    expect(await cover.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(card.locator('a.play-button')).toHaveAttribute('href', 'https://ryanmerrillmba.github.io/BlakeGames/new-aquarium/');
    expect([...errors]).toEqual([]);
  });
});

test.describe('VetKraft', () => {
  test('splash screen starts 3D world, HUD initializes, book modal and controls work without errors', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/vetkraft/index.html');

    await expect(page.locator('#splash-overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#level-display')).toHaveText('1');
    await expect(page.locator('#money-count')).toHaveText('0');
    await expect(page.locator('#wood-count')).toHaveText('0');

    // Open & navigate Animals / Enemies / Bosses book modal
    await page.locator('#btn-book').click();
    await expect(page.locator('#book-modal')).toBeVisible();
    const tabs = page.locator('.book-tab');
    const tabCount = await tabs.count();
    expect(tabCount).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < tabCount; i++) {
      await tabs.nth(i).click();
    }
    await page.locator('#book-close').click();
    await expect(page.locator('#book-modal')).toBeHidden();

    // Move & jump with keyboard
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');
    await page.keyboard.press('Space');
    await page.keyboard.press('KeyF');
    await page.waitForTimeout(200);

    expect([...errors]).toEqual([]);
  });
});

test.describe("I'm Cold", () => {
  test('start screen launches 3D winter world, hotbar, jump, and movement work without errors', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/im-cold/index.html');

    await expect(page.locator('#start-screen')).toBeVisible();
    await page.locator('#play-btn').click();
    await expect(page.locator('#start-screen')).toBeHidden();

    await expect(page.locator('#game-canvas')).toBeVisible();
    await expect(page.locator('#goal-title')).toContainText('Catch 3 fish');
    await expect(page.locator('#hotbar .slot')).toHaveCount(5);

    // Switch hotbar slots via keyboard and click
    await page.keyboard.press('Digit2');
    await expect(page.locator('#hotbar .slot[data-slot="2"]')).toHaveClass(/active/);
    await page.locator('#hotbar .slot[data-slot="1"]').click();
    await expect(page.locator('#hotbar .slot[data-slot="1"]')).toHaveClass(/active/);

    // Move & jump
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');
    await page.locator('#jump-btn').click();
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(200);

    expect([...errors]).toEqual([]);
  });
});

test.describe('Bye Bye 3D', () => {
  test('splash screen, 3D gallery, 10 audio assets, music toggle, and controls work cleanly', async ({ page, request }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/bye-bye/index.html');

    await expect(page.locator('#splash-overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();

    await expect(page.locator('#canvasWrap canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#sceneBadge')).toContainText('Bye Bye 3D');
    await expect(page.locator('#hpVal')).toHaveText('100 / 100');

    // Verify all 10 level music tracks exist and return HTTP 200
    const audioSrcs = await page.locator('audio[id^="level"]').evaluateAll((els) =>
      els.map((el) => el.getAttribute('src'))
    );
    expect(audioSrcs).toHaveLength(10);
    for (const src of audioSrcs) {
      const resp = await request.head(`/bye-bye/${src}`);
      expect(resp.ok(), `Missing audio track /bye-bye/${src} (HTTP ${resp.status()})`).toBe(true);
    }

    // Music toggle & gallery reset work cleanly
    await page.locator('#musicToggleBtn').click();
    await expect(page.locator('#musicToggleBtn')).toContainText('OFF');
    await page.locator('#musicToggleBtn').click();
    await expect(page.locator('#musicToggleBtn')).toContainText('ON');

    // Movement, jump, action & gallery reset
    await page.keyboard.down('w');
    await page.waitForTimeout(250);
    await page.keyboard.up('w');
    await page.keyboard.press('Space');
    await page.keyboard.press('e');
    await page.locator('#resetBtn').click();
    await page.waitForTimeout(200);

    // Single-track BGM invariant
    const playingCount = await page.evaluate(() =>
      Array.from(document.querySelectorAll('audio')).filter((a) => !a.paused && !a.ended && a.volume > 0).length
    );
    expect(playingCount).toBeLessThanOrEqual(1);
    expect([...errors]).toEqual([]);
  });
});

test.describe('World Animal Farm 3D', () => {
  test('splash screen, 3D farm, planting wheat, modals, and camera controls work without errors', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/world-animal-farm/index.html');

    await expect(page.locator('#splash-overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();

    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#money-count')).toContainText('$');

    // Open & close Food Machine, Sell Stand, and World Animals modals
    await page.locator('#open-machine-btn').click();
    await expect(page.locator('#machine-modal')).toBeVisible();
    expect(await page.locator('#machine-list .item-card').count()).toBeGreaterThan(0);
    await page.locator('#machine-modal .close-btn').click();
    await expect(page.locator('#machine-modal')).toBeHidden();

    await page.locator('#open-sell-btn').click();
    await expect(page.locator('#sell-modal')).toBeVisible();
    await page.locator('#sell-modal .close-btn').click();
    await expect(page.locator('#sell-modal')).toBeHidden();

    await page.locator('#open-animals-btn').click();
    await expect(page.locator('#animals-modal')).toBeVisible();
    expect(await page.locator('#animals-list .item-card').count()).toBeGreaterThanOrEqual(20);
    await page.locator('#animals-modal .close-btn').click();
    await expect(page.locator('#animals-modal')).toBeHidden();

    // Plant wheat via Space key & test camera + sound controls
    await page.keyboard.press('Space');
    await page.locator('#cam-left').click();
    await page.locator('#cam-right').click();
    await page.locator('#cam-zoom-in').click();
    await page.locator('#cam-zoom-out').click();
    await page.locator('#sound-btn').click();
    await page.keyboard.down('w');
    await page.waitForTimeout(200);
    await page.keyboard.up('w');

    expect([...errors]).toEqual([]);
  });
});

test.describe('The New Sea', () => {
  test('splash screen, 6 levels, character portraits, audio assets, and 3D gameplay work cleanly', async ({ page, request }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/the-new-sea/index.html');

    await expect(page.locator('#overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await expect(page.locator('#level-picker .lvl-btn')).toHaveCount(6);
    await expect(page.locator('#char-picker .char-card')).toHaveCount(6);

    // Every character portrait loads cleanly
    const imgLoaded = await page.locator('#char-picker img').evaluateAll((imgs) =>
      imgs.every((img) => img.complete && img.naturalWidth > 0)
    );
    expect(imgLoaded).toBe(true);

    // Verify all 3 M4A audio assets exist
    for (const m4a of ['eat_song.m4a', 'go_away.m4a', 'oh.m4a']) {
      const resp = await request.head(`/the-new-sea/${m4a}`);
      expect(resp.ok(), `Missing /the-new-sea/${m4a}`).toBe(true);
    }

    // Switch levels on splash screen, then start Level 1
    await page.locator('#btn-lvl2').click();
    await expect(page.locator('#start-btn')).toContainText('LEVEL 2');
    await page.locator('#btn-lvl1').click();
    await page.locator('#pick-diver').click();
    await page.locator('#start-btn').click();
    await expect(page.locator('#overlay')).toBeHidden();

    await expect(page.locator('#canvas-container canvas').first()).toBeVisible({ timeout: 20_000 });
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');
    await page.keyboard.press('Space');

    // Switch button re-opens the level/character overlay
    await page.locator('#switch-btn').click();
    await expect(page.locator('#overlay')).toBeVisible();
    expect([...errors]).toEqual([]);
  });
});

test.describe('The Force', () => {
  test('title screen, 3D Blue Castle, unit recruitment, gate/time/2P controls, and movement work cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/the-force/index.html');

    await expect(page.locator('#title-screen')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#play-btn').click();
    await expect(page.locator('#title-screen')).toBeHidden();
    await expect(page.locator('#hud')).toBeVisible();

    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#gold-count')).toHaveText('50');
    await expect(page.locator('#shop-bar .unit-btn')).toHaveCount(10);

    // Buy a Fighter (costs 25 gold -> 25 remaining, 1 unit on team)
    await page.locator('#shop-bar .unit-btn[data-unit="fighter"]').click();
    await expect(page.locator('#gold-count')).toHaveText('25');
    await expect(page.locator('#army-count')).toHaveText('1');

    // Toggle Gate, Time of Day, and Battle Wave
    await page.locator('#btn-gate').click();
    await page.locator('#btn-time').click();
    await page.locator('#btn-raid').click();

    // Movement, jump, and mine key
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');
    await page.keyboard.press('Space');
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(200);

    expect([...errors]).toEqual([]);
  });
});

test.describe("Pirate's Life 3D", () => {
  test('3D pirate ship canvas, HUD, fishing, sword slash, walk-deck toggle, and sailing controls work cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/pirates-life/index.html');

    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#hull-pill')).toContainText('100%');
    await expect(page.locator('#voyage-label')).toContainText('Voyage:');

    // Test interactive ship & deck buttons
    await page.locator('#btn-fish').click();
    await page.locator('#btn-slash').click();
    await page.locator('#btn-spin').click();
    await expect(page.locator('#mode-badge')).toContainText(/WALKING|DECK|CAPTAIN|SAILING/i);
    await page.locator('#btn-spin').click();

    // Test keyboard sailing, fishing & powers
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(200);
    await page.keyboard.up('KeyW');
    await page.keyboard.press('KeyG');
    await page.keyboard.press('Digit1');
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(150);

    expect([...errors]).toEqual([]);
  });
});

test.describe('We Ghost! 3D', () => {
  test('start screen, 50-level picker, 3D haunted hotel, vacuum & movement work without errors', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/we-ghost/index.html');

    await expect(page.locator('#start-screen')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#play-btn').click();
    await expect(page.locator('#start-screen')).toBeHidden();
    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#level-label')).toContainText('Level 1');

    // Open & close 50-level picker
    await page.locator('#levels-btn').click();
    await expect(page.locator('#level-picker')).toBeVisible();
    expect(await page.locator('#level-grid button').count()).toBe(50);
    await page.locator('#close-picker-btn').click();
    await expect(page.locator('#level-picker')).toBeHidden();

    // Move & activate ghost vacuum
    await page.keyboard.down('KeyW');
    await page.keyboard.down('Space');
    await page.waitForTimeout(200);
    await page.keyboard.up('Space');
    await page.keyboard.up('KeyW');

    expect([...errors]).toEqual([]);
  });
});

test.describe('We See Everything 3D', () => {
  test('boss picker renders all 10 custom portraits and launches 3D wave/boss battle cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/we-see-everything/index.html');

    await expect(page.locator('#start-overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await expect(page.locator('#boss-grid .boss-pick')).toHaveCount(10);

    const imgsLoaded = await page.locator('#boss-grid img').evaluateAll((imgs) =>
      imgs.length >= 10 && imgs.every((img) => img.complete && img.naturalWidth > 0)
    );
    expect(imgsLoaded).toBe(true);

    await page.locator('#boss-grid .boss-pick').first().click();
    await page.locator('#start-selected-btn').click();
    await expect(page.locator('#start-overlay')).toBeHidden();
    await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });

    await page.keyboard.down('KeyW');
    await page.keyboard.press('Space');
    await page.keyboard.press('ShiftLeft');
    await page.waitForTimeout(200);
    await page.keyboard.up('KeyW');

    expect([...errors]).toEqual([]);
  });
});

test.describe('Golden Shark 3D', () => {
  test('splash screen launches WebGL 3D submarine vs Golden Shark boss with bubble blaster & restart', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/golden-shark/index.html');

    await expect(page.locator('#splash-overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();
    await expect(page.locator('#glCanvas')).toBeVisible();
    await expect(page.locator('#bossHpText')).toContainText('120');

    await page.locator('#fireBtn').click();
    await page.keyboard.down('KeyW');
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    await page.keyboard.up('KeyW');
    await page.locator('#restartBtn').click();

    expect([...errors]).toEqual([]);
  });
});

test.describe('Presto! Easter Egg Tycoon', () => {
  test('start overlay launches 3D meadow, Magic Shop opens/closes, and jump/move work cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/presto-egg-tycoon/index.html');

    await expect(page.locator('#startOverlay')).toHaveClass(/visible/);
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#startBtn').click();
    await expect(page.locator('#startOverlay')).not.toHaveClass(/visible/);
    await expect(page.locator('#canvasHost canvas').first()).toBeVisible({ timeout: 20_000 });

    // Open & close Magic Shop
    await page.locator('#shopBtn').click();
    await expect(page.locator('#shopOverlay')).toHaveClass(/visible/);
    expect(await page.locator('#shopItems button').count()).toBeGreaterThan(0);
    await page.locator('#closeShopBtn').click();
    await expect(page.locator('#shopOverlay')).not.toHaveClass(/visible/);

    await page.keyboard.down('KeyW');
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    await page.keyboard.up('KeyW');

    expect([...errors]).toEqual([]);
  });
});

test.describe('Dragon Tube Fusion', () => {
  test('splash screen, dragon hatching, fusion combine, and 50-dragon encyclopedia work cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/dragon-tube-fusion/index.html');

    await expect(page.locator('#splash-overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await page.locator('#btn-start-game').click();
    await expect(page.locator('#splash-overlay')).toBeHidden();
    await expect(page.locator('#gameCanvas')).toBeVisible();

    // Hatch 2 eggs and trigger COMBINE!
    await page.locator('#hatchBtn').click();
    await page.locator('#hatchBtn').click();
    await page.locator('#combineBtn').click();

    // Open 50 Dragons encyclopedia
    await page.locator('#openBookBtn').click();
    await expect(page.locator('#bookModal')).toBeVisible();
    expect(await page.locator('#bookGrid > div').count()).toBe(50);
    await page.locator('#closeBookBtn').click();
    await expect(page.locator('#bookModal')).toBeHidden();

    expect([...errors]).toEqual([]);
  });
});

test.describe('3D Element Adventure', () => {
  test('splash screen, 10-element roadmap, 3D Water Island & Sea world, and bubble blast work cleanly', async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await blockThirdParties(page);
    await page.goto('/element-adventure/index.html');

    await expect(page.locator('#overlay')).toBeVisible();
    await expect(page.locator('.splash-back')).toHaveAttribute('href', '../');
    await expect(page.locator('#levels-grid .lvl-chip')).toHaveCount(10);
    await page.locator('#start-btn').click();
    await expect(page.locator('#overlay')).toBeHidden();

    await expect(page.locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#hearts-pill')).toContainText('❤️');

    await page.keyboard.down('KeyW');
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    await page.keyboard.up('KeyW');

    expect([...errors]).toEqual([]);
  });
});
