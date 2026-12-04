import { expect, Locator, Page, test } from '@playwright/test';
import { DesktopHeaderComponent } from '@features/components';
import type { Currency } from '@utils/testData/currencies';
import { pricePattern } from '@utils/prices';
import { CheckoutPage } from './checkout.page';

/** Property page. Opened in a new tab from the search results; desktop layout only for now. */
export class PropertyPage {
  readonly header: DesktopHeaderComponent;
  private readonly availabilitySection: Locator;
  private readonly roomsTable: Locator;
  private readonly reserveButton: Locator;

  constructor(public readonly page: Page) {
    this.header = new DesktopHeaderComponent(page);
    this.availabilitySection = this.page.locator('#availability_target');
    this.roomsTable = this.page.locator('#hprt-table');
    this.reserveButton = this.page
      // Booking labels the button "I'll reserve" (straight or curly apostrophe, with extra hidden text in its
      // accessible name) or just "Reserve", depending on the property page version.
      // Exact "Reserve" leaves out the "Reserve 1 room for £109" button at the top of the page.
      .getByRole('button', { name: /I['’]ll reserve|^Reserve$/ })
      .filter({ visible: true });
  }

  async verifyOpened(): Promise<void> {
    await test.step('Verify the property page is opened', async () => {
      await expect(this.page).toHaveURL(/\/hotel\//);
    });
  }

  async checkAvailabilityPricesIn(currency: Currency & { symbol: string }): Promise<void> {
    await test.step(`Verify the Availability section shows prices in ${currency.code}`, async () => {
      // The section is far down the page and its content loads when it scrolls into view.
      // #availability_target only marks where the section starts, so the texts are searched on the page.
      await this.availabilitySection.scrollIntoViewIfNeeded();
      await expect(this.page.getByText(`Prices converted to ${currency.code}`).first()).toBeVisible();
      await expect(this.roomsTable.getByText(pricePattern(currency.symbol)).first()).toBeVisible();
    });
  }

  async selectFirstRoom(quantity: number): Promise<void> {
    await test.step(`Select ${quantity} for the first room in the Availability table`, async () => {
      await this.roomsTable.locator('select').first().selectOption(String(quantity));
    });
  }

  async reserve(): Promise<CheckoutPage> {
    return test.step('Click "I\'ll reserve"', async () => {
      await this.reserveButton.first().click();
      // The checkout opens on secure.booking.com and often takes longer than the default 5 s
      await this.page.waitForURL(/\/book\.html/, { timeout: 30_000 });

      return new CheckoutPage(this.page);
    });
  }
}
