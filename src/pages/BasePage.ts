import { expect, type Page } from '@playwright/test';
import { HeaderComponent } from '../components/HeaderComponent';

/** Common behaviour for every SauceDemo page object. */
export abstract class BasePage {
  /** Path relative to baseURL, e.g. "/cart.html". */
  abstract readonly path: string;
  readonly header: HeaderComponent;

  constructor(protected readonly page: Page) {
    this.header = new HeaderComponent(page);
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  async expectOnPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(this.path)}(\\?.*)?$`));
  }

  /**
   * Item ids the app has persisted in localStorage. The app writes this key
   * synchronously inside its click handlers, so it is a reliable oracle for
   * "did the add/remove actually happen?" — independent of what the UI shows.
   */
  async cartItemIdsInStorage(): Promise<number[]> {
    const raw = await this.page.evaluate(() => window.localStorage.getItem('cart-contents'));
    return raw ? (JSON.parse(raw) as number[]) : [];
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
