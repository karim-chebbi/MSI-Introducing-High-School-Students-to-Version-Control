import type { Page } from '@playwright/test';

export class CreateListingPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/listings/new');
  }

  async fillForm(data: {
    title: string;
    description: string;
    category?: string;
    address: string;
    expiryDate: string;
  }) {
    await this.page.getByLabel(/title/i).fill(data.title);
    await this.page.locator('textarea').fill(data.description);
    if (data.category) {
      await this.page.getByLabel(/category/i).selectOption(data.category);
    }
    await this.page.getByLabel(/pickup address/i).fill(data.address);
    await this.page.getByLabel(/expiry date/i).fill(data.expiryDate);
  }

  async submit() {
    await this.page.getByRole('button', { name: /create listing/i }).click();
  }
}
