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
