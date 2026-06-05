import type { Page } from '@playwright/test';

export class BrowsePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  async searchFor(term: string) {
    await this.page.getByPlaceholder('Search listings...').fill(term);
  }

  async selectCategory(category: string) {
    await this.page.getByRole('combobox').selectOption(category);
  }

  get listingCards() {
    return this.page.locator('[role="button"]').filter({ has: this.page.locator('h3') });
  }
}
