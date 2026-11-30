import { test, expect } from '../src/fixtures/test';
import { NO_AUTH, USERS } from '../src/data/users';
import { PRODUCTS } from '../src/data/products';
import { SORT_OPTIONS } from '../src/pages/InventoryPage';

/**
 * problem_user ships with deliberate defects. These tests *characterise* them:
 * they pass while the known bugs exist and fail loudly if the behaviour changes,
 * which is what you want from a regression suite around a known-broken account.
 */
test.describe('problem_user (visual / data edge cases)', () => {
  test.use({ storageState: NO_AUTH });

  test.beforeEach(async ({ loginAs }) => {
    await loginAs(USERS.problem);
  });

  test('every product shows the same broken placeholder image', async ({ inventoryPage }) => {
    const sources = await inventoryPage.itemImages.evaluateAll((imgs) =>
      imgs.map((img) => img.getAttribute('src') ?? ''),
    );

    expect(sources).toHaveLength(Object.keys(PRODUCTS).length);
    expect(new Set(sources).size).toBe(1);
    expect(sources[0]).toMatch(/sl-404/);
  });

  test('sorting has no effect', async ({ inventoryPage }) => {
    const before = await inventoryPage.getNames();

    await inventoryPage.sortBy(SORT_OPTIONS.nameDesc);

    expect(await inventoryPage.getNames()).toEqual(before);
  });

  test('some products silently fail to be added to the cart', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name); // even id -> works
    await inventoryPage.addToCart(PRODUCTS.boltTShirt.name); // odd id -> ignored by the app

    expect(await inventoryPage.cartItemIdsInStorage()).toEqual([PRODUCTS.backpack.id]);
    await inventoryPage.header.expectCartCount(1);
    await expect(inventoryPage.addToCartButton(PRODUCTS.boltTShirt.name)).toBeVisible();
  });

  test('typing a last name overwrites the first name field', async ({ checkoutInfoPage }) => {
    await checkoutInfoPage.goto();
    await checkoutInfoPage.submit({ firstName: 'Ada', lastName: 'Lovelace', postalCode: '110111' });

    await expect(checkoutInfoPage.firstNameInput).toHaveValue('Lovelace');
    await expect(checkoutInfoPage.lastNameInput).toHaveValue('');
    await checkoutInfoPage.expectError('Last Name is required');
  });
});
