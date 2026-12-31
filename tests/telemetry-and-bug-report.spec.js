const { test, expect } = require('@playwright/test');

const SENTRY_MOCK_BODY = `
window.__sentryCalls = [];
window.Sentry = {
  init: (c) => { window.__sentryInit = c; },
  addBreadcrumb: (c) => window.__sentryCalls.push(['breadcrumb', c]),
  captureMessage: (...c) => window.__sentryCalls.push(['message', c]),
  captureException: (...c) => { window.__sentryCalls.push(['exception', c]); return 'evt-mock-1'; },
  captureFeedback: (...c) => window.__sentryCalls.push(['feedback', c]),
  flush: async () => true,
};
`;

test.describe('Sentry Telemetry, Boot Crash Capture & Player Bug Reporter', () => {
  test('resolves production vs development environments accurately and sets a real release tag', async ({ page }) => {
    await page.route(/googletagmanager|sentry-cdn|telemetry-sdk/, (route) => route.fulfill({ status: 204, body: '' }));
    await page.goto('/');

    const info = await page.evaluate(() => ({
      prodCloudflare: window.BlakeTelemetry.resolveEnvironment('blakegames.pages.dev'),
      prodGhPages: window.BlakeTelemetry.resolveEnvironment('ryanmerrillmba.github.io'),
      stagingSubdomain: window.BlakeTelemetry.resolveEnvironment('staging.blakegames.pages.dev'),
      devSubdomain: window.BlakeTelemetry.resolveEnvironment('dev.blakegames.pages.dev'),
      localhost: window.BlakeTelemetry.resolveEnvironment('127.0.0.1'),
      release: window.BlakeTelemetry.config.release,
      sdkUrl: window.BlakeTelemetry.config.sdkUrl,
      hasBarOnLanding: Boolean(document.getElementById('blake-arcade-bar')),
    }));

    expect(info.prodCloudflare).toBe('production');
    expect(info.prodGhPages).toBe('production');
    expect(info.stagingSubdomain).toBe('staging');
    expect(info.devSubdomain).toBe('development');
    expect(info.localhost).toBe('development');
    expect(info.release).not.toContain('@dev');
    expect(info.release).toMatch(/^blakegames@2026\./);
    expect(info.sdkUrl).toContain('/vendor/telemetry-sdk.min.js');
    expect(info.hasBarOnLanding).toBe(false);
  });

  test('eagerly initializes Sentry and reports startup/boot crashes even before any user interaction', async ({ page }) => {
    await page.route(/googletagmanager/, (route) => route.fulfill({ status: 204, body: '' }));
    await page.route(/telemetry-sdk|sentry-cdn/, (route) =>
      route.fulfill({ contentType: 'application/javascript', body: SENTRY_MOCK_BODY })
    );

    await page.goto('/spooky-time/index.html');

    // Trigger an unhandled rejection BEFORE any click/tap/keypress
    await page.evaluate(() => {
      Promise.reject(new Error('Simulated boot WebGL failure'));
    });

    await expect.poll(() => page.evaluate(() => Boolean(window.__sentryInit?.dsn))).toBe(true);
    await expect.poll(() =>
      page.evaluate(() =>
        (window.__sentryCalls || []).some(
          ([type, args]) => type === 'exception' && String(args[0]?.message || args[0]).includes('Simulated boot WebGL failure')
        )
      )
    ).toBe(true);
  });

  test('universal arcade bar mounts Home + Bug Report modal on game pages and submits structured report to Sentry', async ({ page }) => {
    await page.route(/googletagmanager/, (route) => route.fulfill({ status: 204, body: '' }));
    await page.route(/telemetry-sdk|sentry-cdn/, (route) =>
      route.fulfill({ contentType: 'application/javascript', body: SENTRY_MOCK_BODY })
    );

    await page.goto('/spooky-time/index.html');
    await expect(page.locator('#blake-arcade-bar')).toBeVisible();
    await expect(page.locator('#blake-home-link')).toHaveAttribute('href', '../');
    await expect(page.locator('#blake-bug-btn')).toBeVisible();

    await page.evaluate(() => {
      window.__bugEvents = [];
      window.addEventListener('blakegames:telemetry', (e) => window.__bugEvents.push(e.detail));
    });

    // Open bug modal, pick "Controls Broken", type a note, and submit
    await page.locator('#blake-bug-btn').click();
    await expect(page.locator('#blake-bug-modal')).toHaveClass(/open/);
    await page.locator('.blake-bug-cat[data-cat="controls"]').click();
    await page.locator('#blake-bug-note').fill('Jump button felt slow on my phone');
    await page.locator('#blake-bug-submit').click();

    await expect(page.locator('#blake-bug-status')).toContainText('Sent!');
    await expect.poll(() =>
      page.evaluate(() => (window.__sentryCalls || []).some(([type]) => type === 'feedback'))
    ).toBe(true);
    await expect.poll(() =>
      page.evaluate(() =>
        (window.__sentryCalls || []).some(
          ([type, args]) =>
            type === 'exception' &&
            String(args[0]?.message || args[0]).includes('[Controls Broken] in spooky-time') &&
            args[1]?.level === 'error' &&
            Array.isArray(args[1]?.fingerprint) &&
            args[1].fingerprint[0] === 'blakegames-player-report'
        )
      )
    ).toBe(true);

    const events = await page.evaluate(() => window.__bugEvents);
    expect(events.some((e) => e.name === 'bug_reported' && e.payload.category === 'controls')).toBe(true);
  });

  test('shows an honest warning instead of false success when Sentry SDK is blocked', async ({ page }) => {
    await page.route(/googletagmanager/, (route) => route.fulfill({ status: 204, body: '' }));
    await page.route(/telemetry-sdk|sentry-cdn/, (route) => route.abort('blockedbyclient'));

    await page.goto('/spooky-time/index.html');
    await page.locator('#blake-bug-btn').click();
    await page.locator('#blake-bug-note').fill('Blocked network check');
    await page.locator('#blake-bug-submit').click();

    await expect(page.locator('#blake-bug-status')).toContainText('Could not reach Sentry');
  });
});
