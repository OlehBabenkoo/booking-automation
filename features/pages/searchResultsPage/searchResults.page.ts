import { expect, Page, test } from '@playwright/test';
import { BaseSearchResultsPage } from './baseSearchResults.page';

export class SearchResultsPage extends BaseSearchResultsPage {
  private readonly resultsHeading = this.page.getByRole('heading', {
    level: 1,
    name: /^Search results/,
  });
  protected readonly propertyCards = this.page.locator(
    `xpath=//*[@data-testid="property-card"]
    [not(preceding::*[@data-testid="recovery-hub-banner-only" or @data-testid="banner-autoextension"])]`,
  );

  constructor(page: Page) {
    super(page, false);
  }

  private async getPropertyCard(name: string) {
    const root = this.propertyCardByName(name);

    return {
      root,
      location: root.getByTestId('address-link'),
      stayInfo: root.getByTestId('price-for-x-nights'),
    };
  }

  public async verifyResultsHeading(destination: string, resultsCount?: number): Promise<void> {
    const count = resultsCount === undefined ? '[\\d,]+' : String(resultsCount);
    const pattern = new RegExp(`^${destination}: ${count} properties found$`);

    await test.step(`Verify results heading displays: "${destination}: ${resultsCount ?? 'n'} properties found"`, async () => {
      await expect(this.resultsHeading).toHaveText(pattern);
    });
  }

  public async verifyPropertyLocation(property: string, location: string): Promise<void> {
    await test.step(`Verify "${property}" property location is "${location}"`, async () => {
      const card = await this.getPropertyCard(property);

      await expect.soft(card.location).toBeVisible();
      await expect.soft(card.location).toHaveText(location);
    });
  }

  public async verifyPropertyStayInfo(
    property: string,
    { nights, adults, children = 0 }: { nights: number; adults: number; children?: number },
  ): Promise<void> {
    const expected = [
      `${nights} ${nights === 1 ? 'night' : 'nights'}`,
      `${adults} ${adults === 1 ? 'adult' : 'adults'}`,
      ...(children > 0 ? [`${children} ${children === 1 ? 'child' : 'children'}`] : []),
    ].join(', ');

    await test.step(`Verify "${property}" stay info is "${expected}"`, async () => {
      const { stayInfo } = await this.getPropertyCard(property);

      await expect.soft(stayInfo).toContainText(expected);
    });
  }
}
