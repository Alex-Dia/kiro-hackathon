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
