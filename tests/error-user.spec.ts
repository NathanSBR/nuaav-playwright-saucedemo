import { test, expect } from '../src/fixtures/test';
import { NO_AUTH, USERS } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';
import { SORT_OPTIONS } from '../src/pages/InventoryPage';

/**
 * error_user throws JavaScript errors in several flows. As with problem_user,
 * these tests pin down the current broken behaviour so that a change (fix or
 * new breakage) is noticed. JS exceptions are captured by the `pageErrors`
 * auto-fixture and attached to the HTML report.
 *
 * Oracle choice: the app writes the cart to localStorage synchronously inside
 * its click handlers, and navigation is a synchronous history.push(). So right
 * after a click resolves, storage and URL are final — asserting on them avoids
 * "negative assertions pass instantly" false positives.
 */
test.describe('error_user (error handling)', () => {
  test.use({ storageState: NO_AUTH });

  test.beforeEach(async ({ loginAs }) => {
    await loginAs(USERS.error);
  });

  test('sorting shows a browser alert and leaves the order unchanged', async ({ page, inventoryPage }) => {
    const before = await inventoryPage.getNames();
    let alertMessage = '';
    page.once('dialog', async (dialog) => {
      alertMessage = dialog.message();
      await dialog.accept();
    });

    await inventoryPage.sortBy(SORT_OPTIONS.nameDesc);

    await expect.poll(() => alertMessage).toContain('Sorting is broken');
    expect(await inventoryPage.getNames()).toEqual(before);
  });

  test('adding some products fails without user feedback', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name); // even id -> works
    await inventoryPage.addToCart(PRODUCTS.boltTShirt.name); // odd id -> app throws

    expect(await inventoryPage.cartItemIdsInStorage()).toEqual([PRODUCTS.backpack.id]);
    await inventoryPage.header.expectCartCount(1);
    await expect(inventoryPage.addToCartButton(PRODUCTS.boltTShirt.name)).toBeVisible();
  });

  test('checkout: last name cannot be typed and the order cannot be finished', async ({
    page,
    inventoryPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await checkoutInfoPage.goto();

    await checkoutInfoPage.fill({ firstName: 'Ada', lastName: 'Lovelace', postalCode: '110111' });
    await expect(checkoutInfoPage.lastNameInput).toHaveValue('');

    // The app lets this user continue without a last name.
    await checkoutInfoPage.continueButton.click();
    await checkoutOverviewPage.expectOnPage();

    await checkoutOverviewPage.finish();

    // Finish throws before navigating, so the user is stuck and the cart is not cleared.
    await expect(page).toHaveURL(/checkout-step-two\.html$/);
    await expect(checkoutCompletePage.completeHeader).toBeHidden();
    expect(await checkoutOverviewPage.cartItemIdsInStorage()).toEqual([PRODUCTS.backpack.id]);
  });
});
