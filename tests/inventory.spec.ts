import { test, expect } from '../src/fixtures/test';
import { PRODUCTS } from '../src/data/products';
import { SORT_OPTIONS, type SortOption } from '../src/pages/InventoryPage';

test.describe('Product catalogue', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists every product with name, price and image', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(Object.keys(PRODUCTS).length);
    const expectedNames = Object.values(PRODUCTS).map((p) => p.name);
    expect((await inventoryPage.getNames()).sort()).toEqual([...expectedNames].sort());
    for (const img of await inventoryPage.itemImages.all()) {
      await expect(img).toHaveAttribute('src', /.+/);
    }
  });

  const byName = (a: string, b: string) => a.localeCompare(b);
  const sortCases: Array<{ option: SortOption; label: string; check: 'names' | 'prices'; desc: boolean }> = [
    { option: SORT_OPTIONS.nameAsc, label: 'name A to Z', check: 'names', desc: false },
    { option: SORT_OPTIONS.nameDesc, label: 'name Z to A', check: 'names', desc: true },
    { option: SORT_OPTIONS.priceAsc, label: 'price low to high', check: 'prices', desc: false },
    { option: SORT_OPTIONS.priceDesc, label: 'price high to low', check: 'prices', desc: true },
  ];

  for (const { option, label, check, desc } of sortCases) {
    test(`sorts by ${label}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);
      await expect(inventoryPage.sortSelect).toHaveValue(option);

      if (check === 'names') {
        const names = await inventoryPage.getNames();
        const expected = [...names].sort(byName);
        expect(names).toEqual(desc ? expected.reverse() : expected);
      } else {
        const prices = await inventoryPage.getPrices();
        const expected = [...prices].sort((a, b) => a - b);
        expect(prices).toEqual(desc ? expected.reverse() : expected);
      }
    });
  }

  test('opens the product detail page and returns to the list', async ({
    page,
    inventoryPage,
    productDetailPage,
  }) => {
    const product = PRODUCTS.backpack;

    await inventoryPage.openProduct(product.name);

    await expect(page).toHaveURL(new RegExp(`inventory-item\\.html\\?id=${product.id}$`));
    await expect(productDetailPage.name).toHaveText(product.name);
    await expect(productDetailPage.price).toHaveText(`$${product.price}`);
    await expect(productDetailPage.description).not.toBeEmpty();

    await productDetailPage.addToCartButton.click();
    await productDetailPage.header.expectCartCount(1);
    await expect(productDetailPage.removeButton).toBeVisible();

    await productDetailPage.backButton.click();
    await inventoryPage.expectOnPage();
    await expect(inventoryPage.removeButton(product.name)).toBeVisible();
  });
});
