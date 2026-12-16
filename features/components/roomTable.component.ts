import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class RoomTableComponent extends BaseComponent {
  private readonly selectRoomDropdown = this.root.getByTestId('select-room-trigger');
  // The text depends on the page variant ("I'll reserve" / "Reserve"), so it's matched loosely.
  // Clicked only on English pages; add to CHECKOUT_TRANSLATIONS if needed in other languages
  private readonly reserveButton = this.root.getByRole('button', { name: /reserve/i });
  private readonly tableHeader = this.root.getByRole('row').first();
  // Header texts differ by region (e.g. "Choose" / "Rooms number"), so columns are found by position
  private readonly propertyTypeColumn = this.tableHeader.getByRole('columnheader').first();
  private readonly todaysPriceColumn = this.tableHeader.getByRole('columnheader', { name: /price/i });
  private readonly roomsNumberColumn = this.tableHeader.getByRole('columnheader').last();
  private readonly propertyTypeCell = this.root.getByRole('rowheader').first();
  private readonly propertyTypeBedInfo = this.propertyTypeCell.locator('.hprt-roomtype-bed').first();
  private readonly propertyTypeFacilityTags = this.propertyTypeCell
    .locator('.hprt-facilities-facility')
    .filter({ visible: true });
  private readonly todaysPriceCell = this.root.locator('td.hprt-table-cell-price').first();
  private readonly todaysPriceValue = this.todaysPriceCell.locator('.bui-price-display__value');
  // The note depends on the region: "Includes taxes and charges" or e.g. "Excluded: 20 % VAT" (US), so it's found by text
  private readonly todaysPriceTaxesNote = this.todaysPriceCell.getByText(/tax|charges|VAT/i).first();
  private readonly reservationColumn = this.root.getByTestId('reservation-summary');
  private readonly reservationColumnReserveButton = this.reservationColumn
    .getByRole('button', { name: /reserve/i })
    .filter({ visible: true });
  private readonly reserveButtonNote = this.reservationColumn
    .locator('.hprt-booking-cta-ticker__list-item')
    .filter({ visible: true })
    .first();

  constructor(page: Page) {
    super(page.locator('#hprt-form'));
  }

  async selectFirstRoom(count = 1): Promise<void> {
    await test.step(`Select ${count} room(s) of the first room type`, async () => {
      await this.selectRoomDropdown.first().selectOption({ value: String(count) });
      await expect(this.selectRoomDropdown.first()).toHaveValue(String(count));
    });
  }

  async scrollDownToTheAvailabilityTable(): Promise<void> {
    await test.step('Scroll down till the Availability table', async () => {
      await this.root.scrollIntoViewIfNeeded();
    });
  }

  async clickFirstReserveButton(): Promise<void> {
    await test.step('Click the first "I\'ll reserve" button', async () => {
      await this.reserveButton.first().click();
    });
  }

  async checkIsScrolledTo(): Promise<void> {
    await test.step('The page scrolls down to the Availability section', async () => {
      await expect(this.root).toBeInViewport();
    });
  }

  async checkTableHeaderIsDisplayed(): Promise<void> {
    await test.step('Check table header is displayed', async () => {
      await expect(this.tableHeader).toBeVisible();
    });
  }

  async checkPropertyTypeColumnIsDisplayed(): Promise<void> {
    await test.step('Check property type column is displayed', async () => {
      await expect(this.propertyTypeColumn).toBeVisible();
    });
  }

  async checkTodaysPriceColumnIsDisplayed(): Promise<void> {
    await test.step('Check today`s price column is displayed', async () => {
      await expect(this.todaysPriceColumn).toBeVisible();
    });
  }

  async checkRoomsNumberColumnIsDisplayed(): Promise<void> {
    await test.step('Check room`s number column is displayed', async () => {
      await expect(this.roomsNumberColumn).toBeVisible();
    });
  }

  async checkPropertyTypeCellHasBedInfo(): Promise<void> {
    await test.step('Check property type cell contains bed information', async () => {
      await expect(this.propertyTypeBedInfo).toBeVisible();
      await expect(this.propertyTypeBedInfo).not.toBeEmpty();
    });
  }

  async checkPropertyTypeCellHasFacilityTags(): Promise<void> {
    await test.step('Check property type cell contains facility tags', async () => {
      await expect(this.propertyTypeFacilityTags.first()).toBeVisible();
    });
  }

  async checkTodaysPriceCellHasPrice(): Promise<void> {
    await test.step('Check today`s price cell contains the current price', async () => {
      await expect(this.todaysPriceValue).toBeVisible();
      await expect(this.todaysPriceValue).toHaveText(/\d/);
    });
  }

  async checkTodaysPriceCellHasTaxesNote(): Promise<void> {
    await test.step('Check today`s price cell contains the taxes and charges note', async () => {
      await expect(this.todaysPriceTaxesNote).toBeVisible();
      await expect(this.todaysPriceTaxesNote).not.toBeEmpty();
    });
  }

  async checkRoomsNumberDropdownIsDisplayed(): Promise<void> {
    await test.step('Check rooms number cell contains the quantity dropdown', async () => {
      await expect(this.selectRoomDropdown.first()).toBeVisible();
      await expect(this.selectRoomDropdown.first()).toHaveRole('combobox');
    });
  }

  async checkRoomsNumberDropdownHasDefaultValue(): Promise<void> {
    await test.step('Check rooms number dropdown has the default value "0"', async () => {
      await expect(this.selectRoomDropdown.first()).toHaveValue('0');
    });
  }

  async checkReserveButtonIsDisplayed(): Promise<void> {
    await test.step('Check the last column contains the Reserve button', async () => {
      await expect(this.reservationColumnReserveButton).toBeVisible();
    });
  }

  async checkReserveButtonHasNote(): Promise<void> {
    await test.step('Check the Reserve button has a note under it', async () => {
      await expect(this.reserveButtonNote).toBeVisible();
      await expect(this.reserveButtonNote).not.toBeEmpty();
    });
  }
}
