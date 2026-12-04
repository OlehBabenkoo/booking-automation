import { expect, Locator, Page, test } from '@playwright/test';
import { blockWithPrice, pricePattern } from '@utils/prices';
import { PropertyPage } from './property.page';

export class SearchResultsPage {
  private readonly heading: Locator;
  private readonly propertyCards: Locator;
  private readonly searchSummary: Locator;
  private readonly budgetFilterTitle: Locator;

  constructor(public readonly page: Page) {
    this.heading = this.page.getByRole('heading', { level: 1 });
    this.propertyCards = this.page.getByTestId('property-card');
    this.searchSummary = this.page.getByTestId('sb-minified');
    this.budgetFilterTitle = this.page.getByText('Your budget (per night)', { exact: true });
  }

  public async verifyOpened(): Promise<void> {
    await test.step('Verify Search Results page is opened', async () => {
      await expect(this.page).toHaveURL(/\/searchresults\./);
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

  public async checkPricesShownIn(symbol: string): Promise<void> {
    await test.step(`Verify prices in the results are shown in ${symbol}`, async () => {
      // A discounted card shows two prices (the old one crossed out and the new one); both are checked
      const prices = this.propertyCards.first().getByTestId('price-and-discounted-price');
      await expect(prices.first()).toBeVisible();
      for (const price of await prices.all()) {
        await expect(price).toHaveText(pricePattern(symbol));
      }
    });
  }

  public async checkBudgetFilterShownIn(symbol: string): Promise<void> {
    await test.step(`Verify the "Your budget (per night)" filter is shown in ${symbol}`, async () => {
      await expect(this.budgetFilterTitle).toBeVisible();
      // The filter shows its range like "£9 – £90+"
      await expect(blockWithPrice(this.page, this.budgetFilterTitle, symbol)).toBeVisible();
    });
  }

  /** The property page opens in a new tab. */
  public async openFirstProperty(): Promise<PropertyPage> {
    return test.step('Click the name of the first property in the results', async () => {
      const [propertyTab] = await Promise.all([
        this.page.context().waitForEvent('page'),
        this.propertyCards.first().getByTestId('title').click(),
      ]);
      await propertyTab.waitForLoadState('load');

      return new PropertyPage(propertyTab);
    });
  }
}
