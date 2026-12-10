import { expect, Page, test, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { SearchParams } from './data/types';
import type { Language } from '@utils/testData/languages';

export abstract class BaseSearchResultsPage extends BasePage {
  protected abstract readonly propertyCards: Locator;

  private readonly searchSummary = this.page.getByTestId('sb-minified');
  protected readonly propertyCardByName = (name: string) =>
    this.propertyCards.filter({
      has: this.page.getByTestId('title').filter({ hasText: name }),
    });

  constructor(page: Page, isMobile: boolean) {
    super(page, '/searchresults.', isMobile);
  }

  protected abstract getPropertyCard(name: string): Promise<{
    root: Locator;
    location: Locator;
    stayInfo: Locator;
  }>;

  private buildUrl(params: SearchParams, language: Language): string {
    const query = new URLSearchParams({
      ss: params.destination,
      dest_id: String(params.destId),
      dest_type: params.destType,
      checkin: params.checkIn,
      checkout: params.checkOut,
      group_adults: String(params.adults),
      group_children: String(params.children),
      no_rooms: String(params.rooms),
      lang: language,
    });

    for (const age of params.childrenAges ?? []) {
      query.append('age', String(age));
    }

    return `${this.path}${language}.html?${query}`;
  }

  public async open(searchParams: SearchParams, language: Language = 'en-gb'): Promise<void> {
    await test.step('Open search results page', async () => {
      await this.openPage(this.buildUrl(searchParams, language));
    });
  }

  public async verifyOpened(): Promise<void> {
    await test.step('Verify Search Results page is opened', async () => {
      await expect(this.page).toHaveURL(/\/searchresults\./);
    });
  }

  public async verifyPropertyCardsVisible(): Promise<void> {
    await test.step('Verify property cards are visible', async () => {
      await expect(this.propertyCards.first()).toBeVisible();
    });
  }

  public async verifyPropertiesCardsCount(count: number): Promise<void> {
    await test.step(`Verify property cards count is "${count}"`, async () => {
      await expect(this.propertyCards).toHaveCount(count);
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

  public async verifyPropertyStayInfo(
    property: string,
    { nights, adults, children = 0 }: { nights: number; adults: number; children?: number },
  ): Promise<void> {
    const parts = [
      `${adults} ${adults === 1 ? 'adult' : 'adults'}`,
      ...(children > 0 ? [`${children} ${children === 1 ? 'child' : 'children'}`] : []),
      `${nights} ${nights === 1 ? 'night' : 'nights'}`,
    ];

    await test.step(`Verify "${property}" stay info contains: ${parts.join(', ')}`, async () => {
      const { stayInfo } = await this.getPropertyCard(property);

      for (const part of parts) {
        await expect.soft(stayInfo).toContainText(new RegExp(`\\b${part}\\b`));
      }
    });
  }
}
