import { test, expect } from '@playwright/test';

test.describe('order flow', () => {
  test('place an order end to end', async ({ page }) => {
    // Reset DB before test
    const { execSync } = require('child_process');
    execSync('uv run python backend/seed.py', { cwd: process.cwd() });

    // Go to home page
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Refurbished');

    // Should show products
    await expect(page.locator('a[href^="/products/"]').first()).toBeVisible();

    // Click first in-stock product (MacBook Air M1 - stock 4)
    await page.goto('/products/d01');
    await expect(page.locator('h1')).toContainText('MacBook');

    // Add to cart
    await page.click('button:has-text("Add to cart")');
    await expect(page.locator('button:has-text("Added to cart")')).toBeVisible();

    // Go to cart
    await page.goto('/cart');
    await expect(page.locator('h1')).toContainText('Cart');
    await expect(page.locator('text=MacBook')).toBeVisible();

    // Go to checkout
    await page.click('button:has-text("Checkout")');
    await expect(page.locator('h1')).toContainText('Checkout');

    // Fill form
    await page.fill('input[type="text"]', 'Test User');
    await page.fill('input[type="tel"]', '0901234567');
    await page.fill('input[type="email"]', 'test@example.com');
    // Address is 4th input
    const inputs = page.locator('input');
    await inputs.nth(3).fill('123 Test Street');

    // Place order
    await page.click('button:has-text("Place order")');

    // Confirmation
    await expect(page).toHaveURL('/confirmation');
    await expect(page.locator('text=Order placed')).toBeVisible();
    await expect(page.locator('text=ORD-')).toBeVisible();
  });
});
