import { Page, Locator, expect } from '@playwright/test';

/** Inventory (products) page: landing check, adding items, and cart access. */
export class InventoryPage {
  readonly page: Page;
  readonly list: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.list = page.locator('[data-test="inventory-list"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/.*\/inventory\.html/);
    await expect(this.list).toBeVisible();
  }

  async addItem(itemDataTestId: string): Promise<void> {
    await this.page.locator(`[data-test="add-to-cart-${itemDataTestId}"]`).click();
  }

  async expectCartCount(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.cartBadge).toHaveCount(0);
    } else {
      await expect(this.cartBadge).toHaveText(String(count));
    }
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }
}
