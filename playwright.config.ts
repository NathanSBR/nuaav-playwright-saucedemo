import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE } from './src/data/users';

const isCI = !!process.env.CI;

/**
 * Playwright configuration for the SauceDemo suite.
 * Timeout choices are explained in README.md ("Timeouts").
 */
export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',

  // Every test gets its own browser context, so tests can run in parallel
  // inside a file as well as across files.
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,

  // Per-test budget (Playwright default, made explicit). The slowest flow is the
  // performance_glitch_user login (~5 s artificial delay), which fits comfortably.
  timeout: 30_000,
  expect: {
    // Default web-first assertion timeout; SauceDemo is a static SPA, so
    // anything slower than this outside the glitch user is a real problem.
    timeout: 5_000,
  },

  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],

  use: {
    baseURL: 'https://www.saucedemo.com',
    // SauceDemo exposes stable `data-test` attributes, so getByTestId() maps to them.
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
    // Playwright's default is "no limit", which lets a stuck click burn the whole
    // 30 s test budget and hides the real cause. Bounded values fail faster and clearer.
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects: [
    {
      // Logs in once as standard_user and writes the session to STORAGE_STATE.
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
  ],
});
