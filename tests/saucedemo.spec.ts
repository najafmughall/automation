import { test, expect, Page } from '@playwright/test';

/**
 * SauceDemo E2E suite (QA take-home, Part 3)
 *
 * Three scenarios:
 *   1. standard_user logs in and lands on the inventory page.
 *   2. locked_out_user sees the expected error message.
 *   3. Add one item, complete checkout, verify the confirmation and that the
 *      cart is empty afterwards.
 *
 * This file is self-contained on purpose so it is trivial to run (the task
 * says "up to three files, we will run the code"). In a real repo I would
 * split the selectors and actions into page objects. To show that structure
 * without breaking the single-file run, I keep the locators grouped in one
 * place at the top and small helper functions below, which is the same idea
 * as a page object minus the extra files. There are page-object versions of
 * these in the pages/ folder if you want to see how I would lay it out.
 */

const PASSWORD = 'secret_sauce';

// Stable data-test attributes exposed by SauceDemo. Grouping them here keeps
// the tests readable and means a UI id change is a one-line fix.
const sel = {
  username: '[data-test="username"]',
  password: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
  loginError: '[data-test="error"]',
  inventoryList: '[data-test="inventory-list"]',
  cartBadge: '[data-test="shopping-cart-badge"]',
  cartLink: '[data-test="shopping-cart-link"]',
  addBackpack: '[data-test="add-to-cart-sauce-labs-backpack"]',
  cartItem: '[data-test="inventory-item"]',
  checkout: '[data-test="checkout"]',
  firstName: '[data-test="firstName"]',
  lastName: '[data-test="lastName"]',
  postalCode: '[data-test="postalCode"]',
  continue: '[data-test="continue"]',
  finish: '[data-test="finish"]',
  completeHeader: '[data-test="complete-header"]',
};

/** Log in with the given user and land wherever the app sends us. */
async function login(page: Page, username: string): Promise<void> {
  await page.goto('/');
  await page.fill(sel.username, username);
  await page.fill(sel.password, PASSWORD);
  await page.click(sel.loginButton);
}

test.describe('SauceDemo end to end', () => {
  test('Scenario 1: standard_user logs in and lands on the inventory page', async ({ page }) => {
    await login(page, 'standard_user');

    // Landing check: URL is the inventory page and the product list is visible.
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    await expect(page.locator(sel.inventoryList)).toBeVisible();
  });

  test('Scenario 2: locked_out_user sees the expected error message', async ({ page }) => {
    await login(page, 'locked_out_user');

    // This is the assertion that actually protects us: the exact locked-out
    // message. If the app silently let the user through, or showed a different
    // error, this fails.
    const error = page.locator(sel.loginError);
    await expect(error).toBeVisible();
    await expect(error).toHaveText('Epic sadface: Sorry, this user has been locked out.');

    // Positive check that we are still on the login page (base URL), not just
    // "not on inventory". Asserting the login button is still present is a real
    // guard; a bare not.toHaveURL would pass for free since a failed login
    // never navigates in the first place.
    await expect(page.locator(sel.loginButton)).toBeVisible();
    await expect(page).toHaveURL(/https:\/\/www\.saucedemo\.com\/?$/);
  });

  test('Scenario 3: add one item, checkout, confirm order, and cart is empty afterwards', async ({ page }) => {
    await login(page, 'standard_user');
    await expect(page).toHaveURL(/.*\/inventory\.html/);

    // Add a single item and confirm the cart badge shows exactly one.
    await page.click(sel.addBackpack);
    await expect(page.locator(sel.cartBadge)).toHaveText('1');

    // Go to the cart and confirm the one item is there before checking out.
    await page.click(sel.cartLink);
    await expect(page).toHaveURL(/.*\/cart\.html/);
    await expect(page.locator(sel.cartItem)).toHaveCount(1);

    // Checkout: fill the buyer details, continue, then finish.
    await page.click(sel.checkout);
    await page.fill(sel.firstName, 'Najaf');
    await page.fill(sel.lastName, 'Ali');
    await page.fill(sel.postalCode, 'LT-01100');
    await page.click(sel.continue);
    await page.click(sel.finish);

    // Confirmation.
    await expect(page).toHaveURL(/.*\/checkout-complete\.html/);
    await expect(page.locator(sel.completeHeader)).toHaveText('Thank you for your order!');

    // Cart is empty afterwards: the badge is gone entirely.
    await expect(page.locator(sel.cartBadge)).toHaveCount(0);

    // Belt and suspenders: open the cart and confirm there are no line items.
    await page.click(sel.cartLink);
    await expect(page).toHaveURL(/.*\/cart\.html/);
    await expect(page.locator(sel.cartItem)).toHaveCount(0);
  });
});
