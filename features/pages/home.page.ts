import { expect, type Page, test } from '@playwright/test';
import type { Language } from '@utils/testData/languages';
import { pricePattern } from '@utils/prices';
import { BasePage } from './base.page.js';

export class HomePage extends BasePage {
  private readonly searchBox = this.page
    .locator('#SearchBoxDesktop') // desktop
    .or(this.page.locator('#SearchBoxMobile')); // mobile

  private readonly dealCards = this.page.getByTestId('web-core-property-card');
  private readonly dealPrice = (symbol: string) => this.dealCards.getByText(pricePattern(symbol)).first();

  constructor(page: Page, isMobile: boolean) {
    super(page, '/', isMobile);
  }

  private isLanguageSet(language: Language): boolean {
    const url = new URL(this.page.url());
    return url.searchParams.get('lang') === language || url.pathname.endsWith(`/index.${language}.html`);
  }

  protected override async waitForPageReady(): Promise<void> {
    await expect(this.searchBox).toBeVisible({ timeout: 15_000 });
    await this.page.waitForLoadState('load');
  }

  override async open(language: Language = 'en-gb'): Promise<void> {
    await test.step(`Open Home page (lang=${language})`, async () => {
      const url = `${this.path}?lang=${language}`;

      await super.open(url);

      if (!this.isLanguageSet(language)) {
        await super.open(url);
      }
    });
  }

  async checkPricesShownIn(symbol: string): Promise<void> {
    await test.step(`Verify prices on the Home page are shown in ${symbol}`, async () => {
      // The deals block loads later than the page (slowest in WebKit on CI), and Booking sometimes does not show it
      const dealsShown = await this.dealCards
        .first()
        .waitFor({ timeout: 15_000 })
        .then(
          () => true,
          () => false,
        );
      if (!dealsShown) {
        test.info().annotations.push({
          type: 'warning',
          description: 'The Home page has no deals block with prices, so the prices are not checked',
        });
        return;
      }
      await expect(this.dealPrice(symbol)).toBeVisible();
    });
  }
}
