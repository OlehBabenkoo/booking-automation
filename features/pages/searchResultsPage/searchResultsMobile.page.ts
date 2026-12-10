import { expect, Page, test } from '@playwright/test';
import { BaseSearchResultsPage } from './baseSearchResults.page';

export class SearchResultsMobilePage extends BaseSearchResultsPage {
  protected readonly propertyCards = this.page.locator(
    'xpath=//*[@data-testid="banner-autoextension"]/preceding-sibling::*[@data-testid="property-card"]',
  );

  constructor(page: Page) {
    super(page, true);
  }

  protected async getPropertyCard(name: string) {
    const root = this.propertyCardByName(name);

    return {
      root,
      location: root.getByTestId('location'),
      stayInfo: root.getByTestId('price-for-x-nights'),
    };
  }

  public async verifyPropertyLocation(property: string, location: string): Promise<void> {
    await test.step(`Verify "${property}" property location is "${location}"`, async () => {
      const card = await this.getPropertyCard(property);

      await expect.soft(card.location).toBeVisible();
      await expect.soft(card.location).toContainText(location);
    });
  }
}
