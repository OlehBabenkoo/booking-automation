import { expect, Locator, Page, test } from '@playwright/test';
import type { TestDate } from '@utils/dates';
import type { Occupancy } from '@utils/testData/search';

type SearchParams = {
  destinationText: string;
  checkIn: TestDate;
  checkOut: TestDate;
  occupancy: Occupancy;
};

export class SearchResultsPage {
  private readonly heading: Locator;
  private readonly propertyCards: Locator;
  private readonly searchSummary: Locator;

  constructor(public readonly page: Page) {
    this.heading = this.page.getByRole('heading', { level: 1 });
    this.propertyCards = this.page.getByTestId('property-card');
    this.searchSummary = this.page.getByTestId('sb-minified');
  }

  public async open(
    { destinationText, checkIn, checkOut, occupancy }: SearchParams,
    language = 'en-gb',
  ): Promise<void> {
    // dest_id/dest_type are not passed on purpose: with dest_type=city Booking often redirects to the /city/ landing page
    const params = new URLSearchParams({
      ss: destinationText,
      checkin: checkIn.iso,
      checkout: checkOut.iso,
      group_adults: String(occupancy.adults),
      group_children: String(occupancy.children),
      no_rooms: String(occupancy.rooms),
    });

    await test.step(`Open Search Results page for "${destinationText}"`, async () => {
      await this.page.goto(`/searchresults.${language}.html?${params}`);
      await this.verifyOpened();
    });
  }

  public async verifyOpened(): Promise<void> {
    await test.step('Verify Search Results page is opened', async () => {
      await expect(this.page).toHaveURL(/\/searchresults\./);
    });
  }

  async checkUrl(expectedUrl: string): Promise<void> {
    await test.step(`Verify Search Results page URL contains "${expectedUrl}"`, async () => {
      // Called right after a click that navigates: page.url() alone is read once, before a slow (WebKit) navigation ends
      await expect.poll(() => this.page.url()).toContain(expectedUrl);
    });
  }

  public async verifyHeading(value: RegExp): Promise<void> {
    await test.step(`Verify heading matches ${value}`, async () => {
      await expect(this.heading).toHaveText(value);
    });
  }

  public async verifyPropertyCardsVisible(): Promise<void> {
    await test.step('Verify property cards are visible', async () => {
      await expect(this.propertyCards.first()).toBeVisible();
    });
  }

  public async verifySearchSummary(value: RegExp): Promise<void> {
    await test.step(`Verify search summary matches ${value}`, async () => {
      await expect(this.searchSummary).toHaveText(value);
    });
  }

  public async verifySearchParams(expected: Record<string, string>): Promise<void> {
    await test.step('Verify search parameters in the URL', async () => {
      const params = new URL(this.page.url()).searchParams;
      const actual = Object.fromEntries(Object.keys(expected).map((name) => [name, params.get(name)]));

      expect(actual).toEqual(expected);
    });
  }
}
