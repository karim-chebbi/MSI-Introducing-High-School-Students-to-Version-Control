import { test, expect } from '@playwright/test';
import { BrowsePage } from '../pages/BrowsePage';

test.describe('Browse Listings', () => {
  test('home page loads', async ({ page }) => {
    const browsePage = new BrowsePage(page);
    await browsePage.goto();
    await expect(page.getByText('Rescue Surplus Food')).toBeVisible();
  });

  test('search input is functional', async ({ page }) => {
    const browsePage = new BrowsePage(page);
    await browsePage.goto();
    await expect(page.getByPlaceholder('Search listings...')).toBeVisible();
    await browsePage.searchFor('bread');
    // Verify search doesn't crash
    await expect(page.getByText('Rescue Surplus Food')).toBeVisible();
  });

  test('category filter is accessible', async ({ page }) => {
    const browsePage = new BrowsePage(page);
    await browsePage.goto();
    const select = page.getByRole('combobox');
    await expect(select).toBeVisible();
  });
});
