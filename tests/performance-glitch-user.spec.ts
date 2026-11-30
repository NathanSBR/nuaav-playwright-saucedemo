import { test, expect } from '../src/fixtures/test';
import { NO_AUTH, USERS } from '../src/data/users';

/**
 * Acceptable time from clicking "Login" to a usable inventory page.
 *
 * Why 10 s:
 * - SauceDemo blocks the main thread for ~5 s while rendering the inventory for
 *   this user (a deliberate glitch in the app source), so ~5 s is the expected floor.
 * - A 2x margin absorbs network latency to the public host, slower CI runners and
 *   Firefox start-up without hiding a real regression: if the delay doubles, we fail.
 * - The default 5 s expect timeout would make this test flaky by design, so the
 *   higher limit is applied only here, not globally.
 */
const ACCEPTABLE_LOGIN_TO_INVENTORY_MS = 10_000;

test.describe('performance_glitch_user', () => {
  test.use({ storageState: NO_AUTH });

  test(`inventory page loads within ${ACCEPTABLE_LOGIN_TO_INVENTORY_MS / 1000} s after login`, async ({
    page,
    loginPage,
    inventoryPage,
  }, testInfo) => {
    await loginPage.goto();

    const start = Date.now();
    await loginPage.login(USERS.performanceGlitch);

    await expect(page).toHaveURL(/inventory\.html$/, { timeout: ACCEPTABLE_LOGIN_TO_INVENTORY_MS });
    await expect(inventoryPage.items.first()).toBeVisible({
      timeout: Math.max(ACCEPTABLE_LOGIN_TO_INVENTORY_MS - (Date.now() - start), 0),
    });
    const elapsed = Date.now() - start;

    testInfo.annotations.push({ type: 'login-to-inventory-ms', description: String(elapsed) });
    expect(elapsed, `login took ${elapsed} ms`).toBeLessThan(ACCEPTABLE_LOGIN_TO_INVENTORY_MS);
    await expect(inventoryPage.items).toHaveCount(6);
  });
});
