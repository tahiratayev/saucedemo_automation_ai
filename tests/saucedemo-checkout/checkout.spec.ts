import { test, expect } from '@playwright/test';

const APP_URL = 'https://www.saucedemo.com';
const CREDENTIALS = {
  username: 'standard_user',
  password: 'secret_sauce',
};

const checkoutFixture = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '90210',
};

async function login(page) {
  await page.goto(APP_URL);
  await expect(page).toHaveURL(APP_URL);
  await page.fill('#user-name', CREDENTIALS.username);
  await page.fill('#password', CREDENTIALS.password);
  await page.click('#login-button');
  await expect(page).toHaveURL(/inventory.html/);
}

async function addFirstItemToCart(page) {
  const firstProduct = page.locator('.inventory_item').first();
  await expect(firstProduct).toBeVisible();
  await firstProduct.getByRole('button', { name: 'Add to cart' }).click();
}

async function openCart(page) {
  await page.click('.shopping_cart_link');
  await expect(page).toHaveURL(/cart.html/);
}

async function startCheckout(page) {
  await page.click('#checkout');
  await expect(page).toHaveURL(/checkout-step-one.html/);
}

async function fillCheckoutInformation(page, firstName, lastName, postalCode) {
  await page.fill('#first-name', firstName);
  await page.fill('#last-name', lastName);
  await page.fill('#postal-code', postalCode);
}

async function continueCheckout(page) {
  await page.click('#continue');
}

async function verifyOrderOverview(page) {
  await expect(page).toHaveURL(/checkout-step-two.html/);
  await expect(page.locator('.summary_info')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Finish' })).toBeVisible();
  await expect(page.locator('.cart_item')).toHaveCount(1);
  await expect(page.locator('.summary_subtotal_label')).toContainText('Item total');
  await expect(page.locator('.summary_tax_label')).toContainText('Tax');
  await expect(page.locator('.summary_total_label')).toContainText('Total');
}

async function completeCheckout(page) {
  await page.click('#finish');
  await expect(page).toHaveURL(/checkout-complete.html/);
}

async function verifyOrderConfirmation(page) {
  await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  await expect(page.locator('.complete-text')).toContainText('Your order has been dispatched');
  await expect(page.getByRole('button', { name: 'Back Home' })).toBeVisible();
}

async function returnHome(page) {
  await page.click('#back-to-products');
  await expect(page).toHaveURL(/inventory.html/);
}

async function verifyCartEmpty(page) {
  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
  await openCart(page);
  await expect(page.locator('.cart_item')).toHaveCount(0);
}

async function getErrorText(page) {
  return page.locator('[data-test="error"]').textContent();
}

async function cancelCheckout(page) {
  await page.click('#cancel');
  await expect(page).toHaveURL(/cart.html/);
}

async function cancelOverview(page) {
  await page.click('#cancel');
  await expect(page).toHaveURL(/inventory.html/);
}

async function expectCartItemDetails(page) {
  const item = page.locator('.cart_item').first();
  await expect(item.locator('.inventory_item_name')).toBeVisible();
  await expect(item.locator('.inventory_item_desc')).toBeVisible();
  await expect(item.locator('.inventory_item_price')).toBeVisible();
  await expect(item.locator('.cart_quantity')).toHaveText('1');
}

async function goToCartFromProducts(page) {
  await page.click('.shopping_cart_link');
  await expect(page).toHaveURL(/cart.html/);
}

async function ensureCartHasItems(page) {
  await login(page);
  await addFirstItemToCart(page);
  await openCart(page);
}

test.describe('SauceDemo checkout workflow', () => {
  test('happy path completes checkout successfully', async ({ page }) => {
    await login(page);
    await addFirstItemToCart(page);
    await openCart(page);

    await expectCartItemDetails(page);
    await expect(page.locator('.cart_footer')).toContainText('Checkout');

    await startCheckout(page);
    await fillCheckoutInformation(page, checkoutFixture.firstName, checkoutFixture.lastName, checkoutFixture.postalCode);
    await continueCheckout(page);

    await verifyOrderOverview(page);
    await completeCheckout(page);
    await verifyOrderConfirmation(page);
    await returnHome(page);
    await verifyCartEmpty(page);
  });

  test('checkout information form requires each mandatory field', async ({ page }) => {
    await ensureCartHasItems(page);
    await startCheckout(page);

    await fillCheckoutInformation(page, '', checkoutFixture.lastName, checkoutFixture.postalCode);
    await continueCheckout(page);
    await expect(page.locator('[data-test="error"]')).toContainText('First Name is required');

    await fillCheckoutInformation(page, checkoutFixture.firstName, '', checkoutFixture.postalCode);
    await continueCheckout(page);
    await expect(page.locator('[data-test="error"]')).toContainText('Last Name is required');

    await fillCheckoutInformation(page, checkoutFixture.firstName, checkoutFixture.lastName, '');
    await continueCheckout(page);
    await expect(page.locator('[data-test="error"]')).toContainText('Postal Code is required');
  });

  test('checkout flow allows cancel from checkout information and overview pages', async ({ page }) => {
    await ensureCartHasItems(page);
    await startCheckout(page);

    await cancelCheckout(page);
    await expect(page.locator('.cart_item')).toHaveCount(1);

    await startCheckout(page);
    await fillCheckoutInformation(page, checkoutFixture.firstName, checkoutFixture.lastName, checkoutFixture.postalCode);
    await continueCheckout(page);
    await verifyOrderOverview(page);

    await cancelOverview(page);
    await expect(page.locator('.shopping_cart_badge')).toBeVisible();
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(1);
  });

  test('order confirmation clears the cart after checkout', async ({ page }) => {
    await login(page);
    await addFirstItemToCart(page);
    await openCart(page);
    await startCheckout(page);
    await fillCheckoutInformation(page, checkoutFixture.firstName, checkoutFixture.lastName, checkoutFixture.postalCode);
    await continueCheckout(page);
    await completeCheckout(page);
    await returnHome(page);
    await verifyCartEmpty(page);
  });

  test('checkout accepts non-empty special-character fields and reports system behavior', async ({ page }) => {
    await ensureCartHasItems(page);
    await startCheckout(page);
    await fillCheckoutInformation(page, '@Invalid', 'User#', '12345');
    await continueCheckout(page);

    // SauceDemo does not validate special characters beyond required field checks.
    await verifyOrderOverview(page);
  });
});
