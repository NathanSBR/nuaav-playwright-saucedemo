import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import type { Username } from '../data/users';

type PageObjects = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

type Helpers = {
  /**
   * Logs in through the UI as any account. Use in specs that opt out of the
   * shared standard_user session (`test.use({ storageState: NO_AUTH })`).
   */
  loginAs: (username: Username) => Promise<void>;
  /** Uncaught page errors (JS exceptions) collected during the test. */
  pageErrors: Error[];
};

export const test = base.extend<PageObjects & Helpers>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  loginAs: async ({ loginPage, inventoryPage }, use) => {
    await use(async (username) => {
      await loginPage.goto();
      await loginPage.login(username);
      await inventoryPage.expectOnPage();
    });
  },

  // Auto fixture: every test records JS exceptions and, if any happened,
  // attaches them to the HTML report. It never fails a test by itself —
  // several SauceDemo users throw on purpose.
  pageErrors: [
    async ({ page }, use, testInfo) => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      await use(errors);
      if (errors.length > 0) {
        await testInfo.attach('page-errors', {
          body: errors.map((e) => `${e.name}: ${e.message}`).join('\n'),
          contentType: 'text/plain',
        });
      }
    },
    { auto: true },
  ],
});

export { expect };
