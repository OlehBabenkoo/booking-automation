import { expect, Page, test } from '@playwright/test';
import { BaseSearchResultsPage } from './baseSearchResults.page';

export class SearchResultsMobilePage extends BaseSearchResultsPage {
  protected readonly propertyCards = this.page.locator(
    'xpath=//*[@data-testid="banner-autoextension"]/preceding-sibling::*[@data-testid="property-card"]',
  );

  constructor(page: Page) {
    super(page, true);
  }

  private async getPropertyCard(name: string) {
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

  public async verifyPropertyStayInfo(
    property: string,
    { nights, adults, children = 0 }: { nights: number; adults: number; children?: number },
  ): Promise<void> {
    const expected = [
      `${adults} ${adults === 1 ? 'adult' : 'adults'}`,
      ...(children > 0 ? [`${children} ${children === 1 ? 'child' : 'children'}`] : []),
      `${nights} ${nights === 1 ? 'night' : 'nights'}`,
    ].join(', ');

    await test.step(`Verify "${property}" stay info is "${expected}"`, async () => {
      const { stayInfo } = await this.getPropertyCard(property);

      await expect.soft(stayInfo).toContainText(`Price for ${expected}`);
    });
  }
}
