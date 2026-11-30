import { test, expect } from '../src/fixtures/test';
import { PRODUCTS } from '../src/data/products';

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('each test starts with an empty cart (isolation check)', async ({ inventoryPage }) => {
    await inventoryPage.header.expectCartCount(0);
    expect(await inventoryPage.cartItemIdsInStorage()).toEqual([]);
  });

  test('adding items updates the badge and toggles the button', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.header.expectCartCount(1);

    await inventoryPage.addToCart(PRODUCTS.bikeLight.name);
    await inventoryPage.header.expectCartCount(2);

    await expect(inventoryPage.removeButton(PRODUCTS.backpack.name)).toBeVisible();
    await expect(inventoryPage.removeButton(PRODUCTS.bikeLight.name)).toBeVisible();
    expect(await inventoryPage.cartItemIdsInStorage()).toEqual([PRODUCTS.backpack.id, PRODUCTS.bikeLight.id]);
  });

  test('removing an item from the product list decrements the badge', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.onesie.name);
    await inventoryPage.header.expectCartCount(2);

    await inventoryPage.removeFromCart(PRODUCTS.backpack.name);
    await inventoryPage.header.expectCartCount(1);

    await inventoryPage.removeFromCart(PRODUCTS.onesie.name);
    await inventoryPage.header.expectCartCount(0);
    await expect(inventoryPage.addToCartButton(PRODUCTS.onesie.name)).toBeVisible();
  });

  test('cart page lists the selected items and supports removal', async ({ inventoryPage, cartPage }) => {
    const selected = [PRODUCTS.fleeceJacket, PRODUCTS.redTShirt];
    await inventoryPage.addToCart(...selected.map((p) => p.name));

    await inventoryPage.header.openCart();
    await cartPage.expectOnPage();
    await expect(cartPage.itemNames).toHaveText(selected.map((p) => p.name));
    expect(await cartPage.getPrices()).toEqual(selected.map((p) => p.price));

    await cartPage.remove(PRODUCTS.fleeceJacket.name);
    await expect(cartPage.itemNames).toHaveText([PRODUCTS.redTShirt.name]);
    await cartPage.header.expectCartCount(1);

    await cartPage.continueShoppingButton.click();
    await inventoryPage.expectOnPage();
  });
});
