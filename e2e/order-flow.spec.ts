import { test, expect } from '@playwright/test';

test('end-to-end order flow', async ({ page }) => {
  // 1. Home page loads with products
  await page.goto('/');
  await expect(page.locator('.product-grid')).toBeVisible();
  const cards = page.locator('.product-card');
  await expect(cards).toHaveCount(10);

  // 2. Click first in-stock product (MacBook Air M1 - d01)
  await page.goto('/products/d01');
  await expect(page.locator('h1')).toContainText('MacBook Air M1');

  // 3. Set quantity to 2 and add to cart
  await page.locator('.qty-btn').nth(1).click(); // + button
  await expect(page.locator('.qty-value')).toHaveText('2');
  await page.locator('button:has-text("Thêm vào giỏ")').click();
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('2');

  // 4. Go to cart, verify item and change quantity to 1
  await page.goto('/cart');
  await expect(page.locator('.cart-name')).toContainText('MacBook Air M1');
  // Decrease quantity
  await page.locator('.qty-btn').first().click(); // − button
  await expect(page.locator('.qty-value')).toHaveText('1');
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');

  // 5. Proceed to checkout
  await page.locator('a:has-text("Đặt hàng")').click();
  await expect(page).toHaveURL('/checkout');

  // 6. Fill checkout form
  await page.fill('#customer_name', 'Nguyen Van Test');
  await page.fill('#customer_phone', '0901234567');
  await page.fill('#customer_email', 'test@example.com');
  await page.fill('#customer_address', '123 Test Street, Ho Chi Minh City');

  // 7. Submit order
  await page.locator('button:has-text("Xác nhận đặt hàng")').click();

  // 8. Confirmation page shows order code
  await expect(page).toHaveURL(/\/confirmation\//);
  await expect(page.locator('h1')).toContainText('Đặt hàng thành công');
  const orderCode = await page.locator('.order-code').textContent();
  expect(orderCode).toMatch(/^ORD-/);

  // 9. Cart should be empty now
  await expect(page.locator('[data-testid="cart-count"]')).not.toBeVisible();

  // 10. Order appears in admin
  await page.goto('/admin/orders');
  await expect(page.locator(`text=${orderCode}`)).toBeVisible();

  // 11. Verify stock decremented: d01 had stock=4, should be 3
  const res = await page.request.get('/api/products/d01');
  const product = await res.json();
  expect(product.stock).toBe(3);
});

test('sold-out product blocks purchase', async ({ page }) => {
  await page.goto('/products/d03'); // Dell XPS 13, stock=0
  await expect(page.locator('text=Hết hàng')).toBeVisible();
  await expect(page.locator('button:has-text("Thêm vào giỏ")')).not.toBeVisible();
});

test('search and filter work', async ({ page }) => {
  await page.goto('/');

  // Search by name
  await page.fill('.search-input', 'MacBook');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await expect(page.locator('.product-card-name')).toContainText('MacBook Air M1');

  // Clear search, filter by category
  await page.fill('.search-input', '');
  await page.selectOption('select:nth-of-type(1)', 'laptop');
  const laptopCards = page.locator('.product-card');
  await expect(laptopCards).toHaveCount(3); // d01, d02, d03
});
