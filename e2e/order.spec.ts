<<<<<<< HEAD
import { test, expect } from '@playwright/test';

test.describe('order flow', () => {
  test('place an order end to end', async ({ page }) => {
    // Go to home page
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Refurbished');

    // Should show products (10 from seed)
    const cards = page.locator('a[href^="/products/"]');
    await expect(cards.first()).toBeVisible({ timeout: 10000 });

    // Navigate directly to MacBook Air M1 (stock: 4, in-stock)
    await page.goto('/products/d01');
    await expect(page.locator('h1')).toContainText('MacBook', { timeout: 10000 });

    // Add to cart
    await page.click('button:has-text("Add to cart")');
    await expect(page.locator('button:has-text("Added to cart")')).toBeVisible({ timeout: 5000 });

    // Verify cart count in header
    await expect(page.locator('header')).toContainText('1');

    // Go to cart
    await page.goto('/cart');
    await expect(page.locator('h1')).toContainText('Cart');
    await expect(page.locator('text=MacBook')).toBeVisible();

    // Go to checkout
    await page.click('button:has-text("Checkout")');
    await expect(page.locator('h1')).toContainText('Checkout');

    // Fill form fields by label
    await page.locator('input').nth(0).fill('Nguyen Van A');
    await page.locator('input').nth(1).fill('0901234567');
    await page.locator('input').nth(2).fill('test@example.com');
    await page.locator('input').nth(3).fill('123 Nguyen Hue, Ho Chi Minh');

    // Place order
    await page.click('button[type="submit"]');

    // Confirmation page
    await expect(page).toHaveURL('/confirmation', { timeout: 15000 });
    await expect(page.locator('text=Order placed')).toBeVisible();
    await expect(page.locator('text=ORD-')).toBeVisible();
  });
});
=======
import { test, expect } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  // Seed before test
  const { execSync } = require('child_process')
  execSync('uv run python backend/seed.py', { env: { ...process.env, DB_PATH: 'backend/data/e2e_test.db' } })

  // Go to home page
  await page.goto('/')
  await page.waitForSelector('[data-testid^="product-card-"]')

  // Pick the first in-stock product
  const cards = page.locator('[data-testid^="product-card-"]')
  const count = await cards.count()
  let productId: string | null = null
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i)
    const soldOut = await card.locator('[data-testid^="product-soldout-"]').count()
    if (soldOut === 0) {
      const testId = await card.getAttribute('data-testid')
      productId = testId?.replace('product-card-', '') ?? null
      await card.click()
      break
    }
  }
  expect(productId).not.toBeNull()

  // Add to cart
  await page.waitForSelector('[data-testid="add-to-cart-btn"]')
  await page.click('[data-testid="add-to-cart-btn"]')

  // Should navigate to cart
  await page.waitForURL('**/cart')
  const cartCount = page.locator('[data-testid="cart-count"]')
  await expect(cartCount).toBeVisible()

  // Proceed to checkout
  await page.click('[data-testid="checkout-btn"]')
  await page.waitForURL('**/checkout')

  // Fill checkout form
  await page.fill('[data-testid="checkout-name"]', 'Nguyen Van Test')
  await page.fill('[data-testid="checkout-phone"]', '0901234567')
  await page.fill('[data-testid="checkout-email"]', 'test@example.com')
  await page.fill('[data-testid="checkout-address"]', '123 Test Street, Ho Chi Minh City')

  // Place order
  await page.click('[data-testid="place-order-btn"]')
  await page.waitForURL('**/confirmation')

  // Check confirmation page
  const orderCode = page.locator('[data-testid="order-code"]')
  await expect(orderCode).toBeVisible()
  const code = await orderCode.textContent()
  expect(code).toMatch(/^TO-\d{8}$/)

  const orderTotal = page.locator('[data-testid="order-total"]')
  await expect(orderTotal).toBeVisible()
  expect(await orderTotal.textContent()).toContain('₫')
})
>>>>>>> xuanan
