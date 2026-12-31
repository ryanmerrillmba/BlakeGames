import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  timeout: 75_000,
  // 2 workers + fullyParallel gives fast parallel execution without CPU-bound
  // SwiftShader WebGL contention across multiple simultaneous Three.js 3D worlds.
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      args: ['--mute-audio', '--enable-unsafe-swiftshader'],
    },
  },
  webServer: {
    command: 'node scripts/static-server.mjs',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
