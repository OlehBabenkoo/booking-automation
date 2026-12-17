import { expect, Page, test } from '@playwright/test';
import type { TestDate } from '@utils/dates';
import { type Language, SEARCHBOX_TRANSLATIONS } from '@utils/testData/languages';
import { SearchComponent } from './search';

export class DesktopSearchComponent extends SearchComponent {
  protected readonly destinationContainer = this.root.getByTestId('destination-container');
  protected readonly destinationInput = this.root.locator('#searchbox-horizontal-destination-input');
  private readonly destinationError = this.root.locator('#destination-error-message');
  protected readonly datesContainer = this.root.getByTestId('searchbox-dates-container');
  private readonly checkInDisplay = this.root.getByTestId('date-display-field-start');
  private readonly checkOutDisplay = this.root.getByTestId('date-display-field-end');
  // The first label is the "Select dates" title, the last one is the selected stay
  private readonly flexibleDatesValue = this.datesContainer.locator('[data-compressable="label"]').last();
  private readonly flexibleSelectDatesButton = this.page
    .getByTestId('searchbox-datepicker')
    .getByRole('button', { name: 'Select dates' }); // TODO: language-dependent locator, works only for English UI
  protected readonly occupancyContainer = this.root.locator('.b7c1d87e07'); //no other IDs or names
  protected readonly occupancyButton = this.root.getByTestId('occupancy-config');

  constructor(page: Page) {
    super(page.locator('form:has(#searchbox-horizontal-destination-input)'));
  }

  protected async checkDatesTranslation(language: Language): Promise<void> {
    await expect(this.datesContainer).toHaveText(SEARCHBOX_TRANSLATIONS[language].searchBoxDates);
  }

  protected override async checkDatesFieldShowsCheckInOnly(checkIn: TestDate): Promise<void> {
    await expect(this.checkInDisplay).toHaveText(checkIn.displayPattern);
    await expect(this.checkOutDisplay).toHaveText('Check-out date'); // TODO: language-dependent, works only for English UI
  }

  public async openDatePicker(): Promise<void> {
    await test.step('Open date picker', async () => {
      await this.datesContainer.click();
    });
  }

  public async confirmFlexibleDates(): Promise<void> {
    await test.step('Click "Select dates" button', async () => {
      await this.flexibleSelectDatesButton.click();
    });
  }

  public async verifyFlexibleDatesValue(value: string): Promise<void> {
    await test.step(`Verify dates field shows "${value}"`, async () => {
      await expect(this.flexibleDatesValue).toBeVisible();
      await expect(this.flexibleDatesValue).toHaveText(value);
    });
  }

  public async fillDestination(value: string): Promise<void> {
    await test.step(`Fill in "Destination" input with "${value}" value`, async () => {
      await this.destinationInput.fill(value);
    });
  }

  public async verifyDestinationError(message: string): Promise<void> {
    await test.step(`Verify "${message}" error is shown`, async () => {
      await expect(this.destinationError).toHaveText(message);
    });
  }

  public async verifyOccupancyFieldFocused(): Promise<void> {
    await test.step('Verify occupancy field is focused', async () => {
      await expect(this.occupancyButton).toBeFocused();
    });
  }

  public async verifyDatesValue(checkIn: TestDate, checkOut: TestDate): Promise<void> {
    await test.step(`Verify dates field shows "${checkIn.display} — ${checkOut.display}"`, async () => {
      await expect(this.checkInDisplay).toHaveText(checkIn.displayPattern);
      await expect(this.checkOutDisplay).toHaveText(checkOut.displayPattern);
    });
  }

  public async verifyOccupancyValue(value: string): Promise<void> {
    await test.step(`Verify occupancy field shows "${value}"`, async () => {
      await expect(this.occupancyButton).toHaveText(value);
    });
  }

  public async checkDestinationContainerPlaceholderText(language: Language): Promise<void> {
    await test.step(`Verify "Destination" placeholder for "${language}" language`, async () => {
      await expect(this.destinationInput).toHaveAttribute(
        'placeholder',
        SEARCHBOX_TRANSLATIONS[language].searchBoxDestinationPlaceholderText,
      );
    });
  }

  public async checkDestinationContainerTitle(expectedText: string): Promise<void> {
    await test.step(`Verify "Destination" container shows "${expectedText}"`, async () => {
      await expect(this.destinationContainer).toHaveText(expectedText);
    });
  }
}
