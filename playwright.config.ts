import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the SauceDemo E2E suite.
 *
 * I keep the config small and readable. baseURL lets the tests use relative
 * paths, retries plus trace-on-first-retry give me a debuggable artifact when
 * something flakes, and the HTML reporter is what I would wire into CI.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },

  // Fail the build if someone leaves a test.only in the code.
  forbidOnly: !!process.env.CI,

  // One retry locally, two in CI. SauceDemo is stable, this is a safety net.
  retries: process.env.CI ? 2 : 1,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      // Uses Playwright's own bundled Chromium, which is exactly what
      // `npx playwright install chromium` downloads. I deliberately do NOT set
      // channel: 'chromium' here: that would ask for Google's separately
      // distributed Chromium build, which many CI images do not have, and it
      // would fail with "Chromium distribution 'chromium' is not found". The
      // bundled browser is the portable choice for "we will run the code".
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
