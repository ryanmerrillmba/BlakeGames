const { expect } = require('@playwright/test');
const manifest = require('../games.json');

const GAME_HOOKS = {
  'flop-and-dope': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('.character-card').first().click();
      await expect(page.locator('#start-game-btn')).toBeEnabled();
      await page.locator('#start-game-btn').click();
      await expect(page.locator('#gameplay-screen')).toHaveClass(/active/);
    },
  },
  '10-military-mills': {
    hasSplashScreen: false,
    enterGameplay: async (page) => {
      await expect(page.locator('#gameCanvas')).toBeVisible();
    },
  },
  'nut-throw-catch': {
    hasSplashScreen: false,
    enterGameplay: async (page) => {
      await expect(page.locator('#game')).toBeVisible();
      await expect(page.locator('#throw')).toBeEnabled();
    },
  },
  'spooky-time': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('[data-costume="witch"]').click();
      await page.locator('#startGame').click();
      await expect(page.locator('#costumes')).toBeHidden();
    },
  },
  'build-to-survive-apocalypse': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#message')).toBeHidden();
    },
  },
  'the-game': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#start-play-btn').click();
      await expect(page.locator('#start-overlay')).toBeHidden();
    },
  },
  'hogle-zoo': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#welcome-overlay')).toBeHidden();
    },
  },
  'vetkraft': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  'im-cold': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#play-btn').click();
      await expect(page.locator('#start-screen')).toBeHidden();
    },
  },
  'bye-bye': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  'world-animal-farm': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  'the-new-sea': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#start-btn').click();
      await expect(page.locator('#overlay')).toBeHidden();
    },
  },
  'the-force': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#play-btn').click();
      await expect(page.locator('#title-screen')).toBeHidden();
    },
  },
  'pirates-life': {
    hasSplashScreen: false,
    enterGameplay: async (page) => {
      await expect(page.locator('#game-container canvas').first()).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('#btn-fish')).toBeVisible();
    },
  },
  'we-ghost': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#play-btn').click();
      await expect(page.locator('#start-screen')).toBeHidden();
    },
  },
  'we-see-everything': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#boss-grid .boss-pick').first().click();
      await page.locator('#start-selected-btn').click();
      await expect(page.locator('#start-overlay')).toBeHidden();
    },
  },
  'golden-shark': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  'presto-egg-tycoon': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#startBtn').click();
      await expect(page.locator('#startOverlay')).not.toHaveClass(/visible/);
    },
  },
  'dragon-tube-fusion': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#btn-start-game').click();
      await expect(page.locator('#splash-overlay')).toBeHidden();
    },
  },
  'element-adventure': {
    hasSplashScreen: true,
    enterGameplay: async (page) => {
      await page.locator('#start-btn').click();
      await expect(page.locator('#overlay')).toBeHidden();
    },
  },
};

const ALL_GAMES = manifest.games;

const LOCAL_GAMES = ALL_GAMES.filter((g) => Boolean(g.localPath)).map((g) => ({
  ...g,
  path: g.localPath,
  hasSplashScreen: Boolean(GAME_HOOKS[g.id]?.hasSplashScreen),
  enterGameplay: GAME_HOOKS[g.id]?.enterGameplay || null,
}));

const EXTERNAL_GAMES = ALL_GAMES.filter((g) => !g.localPath);

module.exports = {
  manifest,
  ALL_GAMES,
  LOCAL_GAMES,
  EXTERNAL_GAMES,
  GAME_HOOKS,
};
