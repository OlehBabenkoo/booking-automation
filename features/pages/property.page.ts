import { expect, Locator, Page, test } from '@playwright/test';
import { DesktopHeaderComponent, type HeaderComponent, MobileHeaderComponent } from '@features/components';
import type { Currency } from '@utils/testData/currencies';
import { pricePattern } from '@utils/prices';

export class PropertyPage {
  readonly header: HeaderComponent;
  private readonly availabilitySection: Locator;
  private readonly roomsTable: Locator;
  private readonly firstRoomQuantitySelect: Locator;
  private readonly firstRoomReserveButton: Locator;
  private readonly reserveButton: Locator;
  private readonly pricesConvertedNote = (code: string) =>
    this.page.getByText(`Prices converted to ${code}`).first();
  private readonly roomPrice = (symbol: string) => this.roomsTable.getByText(pricePattern(symbol)).first();

  constructor(
    public readonly page: Page,
    private readonly isMobile: boolean,
  ) {
    this.header = isMobile ? new MobileHeaderComponent(page) : new DesktopHeaderComponent(page);
    const roomCards = this.page.getByTestId('room-card');
    this.availabilitySection = isMobile ? roomCards.first() : this.page.locator('#availability_target');
    this.roomsTable = isMobile ? roomCards : this.page.locator('#hprt-table');
    this.firstRoomQuantitySelect = this.roomsTable.locator('select').first();
    this.firstRoomReserveButton = roomCards.first().getByTestId('reserve-button').first();
    this.reserveButton = isMobile
      ? this.page.getByTestId('next-step-button').filter({ visible: true })
      : this.page
          // "I'll reserve" (straight or curly apostrophe) or "Reserve", depending on the page version;
          // exact "Reserve" leaves out the "Reserve 1 room for £109" button at the top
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
      // The section content loads only when it scrolls into view
      await this.availabilitySection.scrollIntoViewIfNeeded();
      await expect(this.pricesConvertedNote(currency.code)).toBeVisible();
      await expect(this.roomPrice(currency.symbol)).toBeVisible();
    });
  }

  async selectFirstRoom(): Promise<void> {
    await test.step('Select 1 for the first room', async () => {
      if (this.isMobile) {
        await this.firstRoomReserveButton.click();
      } else {
        await this.firstRoomQuantitySelect.selectOption('1');
      }
    });
  }

  async reserve(): Promise<void> {
    await test.step(`Click "${this.isMobile ? 'Next step' : "I'll reserve"}"`, async () => {
      await this.reserveButton.first().click();
    });
  }
}
