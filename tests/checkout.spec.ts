import { test, expect } from '../src/fixtures/test';
import { PRODUCTS, TAX_RATE } from '../src/data/products';
import { buildCustomer } from '../src/data/customers';

test.describe('Checkout', () => {
  const order = [PRODUCTS.backpack, PRODUCTS.bikeLight];

  test.beforeEach(async ({ inventoryPage, cartPage, checkoutInfoPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...order.map((p) => p.name));
    await inventoryPage.header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.expectOnPage();
  });

  test('completes an order end-to-end with correct totals', async ({
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
    inventoryPage,
  }) => {
    await checkoutInfoPage.submit(buildCustomer());

    await checkoutOverviewPage.expectOnPage();
    await expect(checkoutOverviewPage.itemNames).toHaveText(order.map((p) => p.name));

    const expectedSubtotal = order.reduce((sum, p) => sum + p.price, 0);
    const expectedTax = Math.round(expectedSubtotal * TAX_RATE * 100) / 100;
    const totals = await checkoutOverviewPage.getTotals();
    expect(totals.subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(totals.tax).toBeCloseTo(expectedTax, 2);
    expect(totals.total).toBeCloseTo(expectedSubtotal + expectedTax, 2);

    await checkoutOverviewPage.finish();

    await checkoutCompletePage.expectOnPage();
    await expect(checkoutCompletePage.completeHeader).toHaveText('Thank you for your order!');
    await checkoutCompletePage.header.expectCartCount(0);
    expect(await checkoutCompletePage.cartItemIdsInStorage()).toEqual([]);

    await checkoutCompletePage.backHomeButton.click();
    await inventoryPage.expectOnPage();
  });

  const missingFieldCases = [
    { field: 'firstName', error: 'First Name is required' },
    { field: 'lastName', error: 'Last Name is required' },
    { field: 'postalCode', error: 'Postal Code is required' },
  ] as const;

  for (const { field, error } of missingFieldCases) {
    test(`validation: blocks checkout when ${field} is missing`, async ({ checkoutInfoPage }) => {
      const customer = buildCustomer();
      await checkoutInfoPage.submit({ ...customer, [field]: undefined });

      await checkoutInfoPage.expectError(error);
      await checkoutInfoPage.expectOnPage();
    });
  }

  test('cancelling customer info returns to the cart with items intact', async ({ checkoutInfoPage, cartPage }) => {
    await checkoutInfoPage.cancelButton.click();

    await cartPage.expectOnPage();
    await expect(cartPage.items).toHaveCount(order.length);
  });
});
