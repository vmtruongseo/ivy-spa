import { test, expect } from '@playwright/test';

test('homepage has title and hero section', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/IVY Beauty & Spa/);

  // Check for Hero Slider
  const heroSlider = page.locator('section').first();
  await expect(heroSlider).toBeVisible();
});

test('navigation menu works', async ({ page }) => {
  await page.goto('/');

  // Check for Services link
  const servicesLink = page.getByRole('link', { name: 'Dịch Vụ', exact: true });
  await expect(servicesLink).toBeVisible();
});
