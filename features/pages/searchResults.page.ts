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

  constructor(
    public readonly page: Page,
    private readonly isMobile: boolean,
  ) {
    this.heading = this.page.getByRole('heading', { level: 1 });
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
    await expect(this.page.url()).toContain(expectedUrl);
  }

  public async verifyHeading(value: RegExp): Promise<void> {
    // Mobile SRP has no h1 with the results count
    if (this.isMobile) return;
    await test.step(`Verify heading matches ${value}`, async () => {
      await expect(this.heading).toHaveText(value);
    });
  }
}
