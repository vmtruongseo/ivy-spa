import { test, expect } from '@playwright/test';

test('homepage has title', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/IVY Beauty/);
});

test('booking modal opens', async ({ page }) => {
  await page.goto('/');

  // Click the booking button
  await page.getByRole('button', { name: /Đặt Lịch/i }).first().click();

  // Expect modal to be visible
  await expect(page.locator('#bookingModal')).toBeVisible();
});
