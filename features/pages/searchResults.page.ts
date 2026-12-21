import { expect, Locator, Page, test } from '@playwright/test';
import { waitForInteractive } from '@utils/helpers/browser';
import { pricePattern } from '@utils/prices';
import { PropertyPage } from './property.page';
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
  private readonly firstPropertyTitle: Locator;
  private readonly firstPropertyPrices: Locator;
  private readonly budgetFilterTitle: Locator;
  // The filter shows its range like "£9 – £90+", split across elements, so the smallest block holding both is used
  private readonly budgetFilterRange = (symbol: string) =>
    this.page
      .locator('div', { has: this.budgetFilterTitle })
      .filter({ hasText: pricePattern(symbol) })
      .last();
  private readonly filtersButton: Locator;
  private readonly filtersModal: Locator;
  private readonly closeFiltersButton: Locator;

  constructor(
    public readonly page: Page,
    private readonly isMobile: boolean,
  ) {
    this.heading = this.page.getByRole('heading', { level: 1 });
    this.propertyCards = this.page.getByTestId('property-card');
    this.searchSummary = this.page.getByTestId('sb-minified');
    this.firstPropertyTitle = this.propertyCards.first().getByTestId('title');
    this.firstPropertyPrices = this.propertyCards.first().getByTestId('price-and-discounted-price');
    this.budgetFilterTitle = this.page.getByText('Your budget (per night)', { exact: true });
    this.filtersButton = this.page.getByTestId('filters-cta:filters-cta');
    this.filtersModal = this.page.getByTestId('filters-modal');
    this.closeFiltersButton = this.filtersModal.getByTestId('filters-modal-close');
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

  public async checkPricesShownIn(symbol: string): Promise<void> {
    await test.step(`Verify prices in the results are shown in ${symbol}`, async () => {
      // Both prices of a discounted card are checked
      await expect(this.firstPropertyPrices.first()).toBeVisible();
      for (const price of await this.firstPropertyPrices.all()) {
        await expect(price).toHaveText(pricePattern(symbol));
      }
    });
  }

  public async checkBudgetFilterShownIn(symbol: string): Promise<void> {
    await test.step(`Verify the "Your budget (per night)" filter is shown in ${symbol}`, async () => {
      await expect(this.budgetFilterTitle).toBeVisible();
      await expect(this.budgetFilterRange(symbol)).toBeVisible();
    });
  }

  public async openFilters(): Promise<void> {
    await test.step('Click "See all filters"', async () => {
      // A click before the results are hydrated is ignored
      await waitForInteractive(this.filtersButton);
      await this.filtersButton.click();
    });
  }

  public async verifyFiltersOpened(): Promise<void> {
    await test.step('Verify the filters are opened', async () => {
      await expect(this.filtersModal).toBeVisible();
    });
  }

  public async closeFilters(): Promise<void> {
    await test.step('Close the filters', async () => {
      await this.closeFiltersButton.click();
    });
  }

  public async verifyFiltersClosed(): Promise<void> {
    await test.step('Verify the filters are closed', async () => {
      await expect(this.filtersModal).toBeHidden();
    });
  }

  // Opens in a new tab (desktop, iOS Safari) or in the same tab (Android Chrome); the losing wait is ignored
  public async openFirstProperty(): Promise<PropertyPage> {
    return test.step('Click the name of the first property in the results', async () => {
      const newTab = this.page
        .context()
        .waitForEvent('page')
        .catch(() => undefined);
      const sameTab = this.page.waitForURL(/\/hotel\//).then(
        () => this.page,
        () => undefined,
      );

      await this.firstPropertyTitle.click();
      const propertyTab = (await Promise.race([newTab, sameTab])) ?? this.page;
      await propertyTab.waitForLoadState('load');

      return new PropertyPage(propertyTab, this.isMobile);
    });
  }
}
