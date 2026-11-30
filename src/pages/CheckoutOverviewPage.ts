import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from './InventoryPage';

export interface OrderTotals {
  subtotal: number;
  tax: number;
  total: number;
}

/** Checkout step two: order summary. */
export class CheckoutOverviewPage extends BasePage {
  readonly path = '/checkout-step-two.html';
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  async getTotals(): Promise<OrderTotals> {
    const [subtotal, tax, total] = await Promise.all(
      [this.subtotalLabel, this.taxLabel, this.totalLabel].map(async (l) => parsePrice(await l.innerText())),
    );
    return { subtotal, tax, total };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
