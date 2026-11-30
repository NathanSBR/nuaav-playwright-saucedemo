import { test as setup, expect } from '../src/fixtures/test';
import { NO_AUTH, STORAGE_STATE, USERS } from '../src/data/users';

// Start from a clean context, otherwise the setup would try to load the file it is about to create.
setup.use({ storageState: NO_AUTH });

/**
 * Runs once per `npx playwright test` (the browser projects depend on it).
 * SauceDemo keeps the session in a `session-username` cookie (10-minute expiry)
 * and the cart in localStorage, both captured by storageState().
 */
setup('authenticate as standard_user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(USERS.standard);
  await inventoryPage.expectOnPage();
  await expect(inventoryPage.header.title).toHaveText('Products');

  await page.context().storageState({ path: STORAGE_STATE });
});
