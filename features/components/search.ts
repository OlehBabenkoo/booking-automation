import { expect, type Locator, test } from '@playwright/test';
import type { MonthOption, TestDate } from '@utils/dates';
import { waitForInteractive } from '@utils/helpers/browser';
import { type Language, SEARCHBOX_TRANSLATIONS } from '@utils/testData/languages';
import {
  type CustomStay,
  FLEXIBLE_DATES_TEXTS,
  formatOccupancy,
  type Occupancy,
  type StayLength,
} from '@utils/testData/search';
import { BaseComponent } from './common/base.component';

const OCCUPANCY_COUNTER_IDS = {
  adults: 'group_adults',
  children: 'group_children',
  rooms: 'no_rooms',
} satisfies Record<keyof Occupancy, string>;

type OccupancyCounter = keyof typeof OCCUPANCY_COUNTER_IDS;

export abstract class SearchComponent extends BaseComponent {
  protected abstract readonly destinationContainer: Locator;
  protected abstract readonly destinationInput: Locator;
  protected abstract readonly occupancyContainer: Locator;
  protected abstract readonly occupancyButton: Locator;
  protected abstract readonly datesContainer: Locator;

  private readonly suggestionsList = this.page.locator('#autocomplete-results');
  private readonly suggestion = (name: string, region: string) =>
    this.suggestionsList.getByRole('option', { name: `${name} ${region}`, exact: true });
  private readonly firstSuggestion = this.suggestionsList.getByRole('option').first();
  protected readonly datePicker = this.page.getByTestId('searchbox-datepicker-calendar');
  private readonly dateCell = (date: TestDate) => this.datePicker.locator(`[data-date="${date.iso}"]`);
  private readonly selectedDateCells = this.datePicker.locator('[data-date][aria-checked="true"]');
  private readonly monthTitle = (index: number) => this.datePicker.locator('h3').nth(index);
  private readonly previousMonthButton = this.datePicker.getByRole('button', { name: 'Previous month' }); // TODO: language-dependent locator, works only for English UI
  private readonly flexibleTab = this.page.getByRole('tab', { name: "I'm flexible" }); // TODO: language-dependent locator, works only for English UI
  private readonly flexibleDates = this.page.getByTestId('searchbox-datepicker-flexible-dates');
  private readonly stayTitle = this.flexibleDates.getByTestId('flexible-dates-days').locator('legend');
  private readonly stayOptions = this.flexibleDates.getByTestId('flexible-dates-day');
  private readonly stayOption = (stay: StayLength) =>
    this.stayOptions.filter({ has: this.page.getByText(stay, { exact: true }) });
  // The radio input is a 1x1 px hidden element, the label is what the user clicks
  private readonly stayOptionLabel = (stay: StayLength) => this.stayOption(stay).locator('label');
  private readonly stayOptionRadio = (stay: StayLength) => this.stayOption(stay).getByRole('radio');
  private readonly customStay = this.flexibleDates.getByTestId('flexible-dates-custom-days');
  private readonly nightsInput = this.customStay.locator('input[type="number"]');
  private readonly checkInDaySelect = this.customStay.locator('select');
  private readonly selectedCheckInDay = this.checkInDaySelect.locator('option:checked');
  private readonly monthsBlock = this.flexibleDates.getByTestId('flexible-dates-months');
  private readonly monthsTitle = this.monthsBlock.locator('#flex-dates-months-title-id');
  private readonly monthsHint = this.monthsBlock.locator('legend');
  private readonly monthItems = this.monthsBlock.getByTestId('flexible-dates-month');
  private readonly monthItem = (month: MonthOption) =>
    this.monthItems.filter({ hasText: month.short }).filter({ hasText: month.year });
  private readonly monthCheckbox = (month: MonthOption) => this.monthItem(month).locator('input');
  private readonly selectedMonths = this.monthItems.locator('input:checked');
  private readonly selectableMonths = this.monthItems.locator('input:not(:checked):not(:disabled)');
  private readonly occupancyPopup = this.page.getByTestId('occupancy-popup');
  private readonly occupancyDoneButton = this.occupancyPopup.getByRole('button', { name: 'Done' }); // TODO: language-dependent locator, works only for English UI
  private readonly counterInput = (counter: OccupancyCounter) =>
    this.occupancyPopup.locator(`#${OCCUPANCY_COUNTER_IDS[counter]}`);
  // "−" and "+" have no accessible names (aria-hidden), they are the first and last buttons next to the input
  private readonly counterButtons = (counter: OccupancyCounter) =>
    this.counterInput(counter).locator('xpath=..').locator('button');
  private readonly decreaseButton = (counter: OccupancyCounter) => this.counterButtons(counter).first();
  private readonly increaseButton = (counter: OccupancyCounter) => this.counterButtons(counter).last();
  private readonly childAgeFields = this.occupancyPopup.getByTestId('kids-ages-select');
  private readonly childAgeSelects = this.childAgeFields.locator('select');
  private readonly childAgeError = this.childAgeFields.getByRole('alert');
  protected readonly searchButton = this.root.locator('button[type="submit"]');

  /** The dates field differs between layouts: empty on desktop, pre-filled with today/tomorrow on mobile. */
  protected abstract checkDatesTranslation(language: Language): Promise<void>;

  abstract fillDestination(value: string): Promise<void>;
  abstract openDatePicker(): Promise<void>;
  abstract verifyDatesValue(checkIn: TestDate, checkOut: TestDate): Promise<void>;
  abstract verifyOccupancyValue(value: string): Promise<void>;
  /** Desktop confirms the "I'm flexible" tab with "Select dates", mobile with "Done". */
  abstract confirmFlexibleDates(): Promise<void>;
  abstract verifyFlexibleDatesValue(value: string): Promise<void>;

  protected async applyDates(): Promise<void> {}

  protected abstract checkDatesFieldShowsCheckInOnly(checkIn: TestDate): Promise<void>;

  protected destinationPlaceholder(language: Language): string {
    return SEARCHBOX_TRANSLATIONS[language].searchBoxDestinationPlaceholderText;
  }

  public async verifyDestinationValue(value: string): Promise<void> {
    await test.step(`Verify "Destination" input has "${value}" value`, async () => {
      await expect(this.destinationInput).toHaveValue(value);
    });
  }

  public async verifySuggestion(name: string, region: string): Promise<void> {
    await test.step(`Verify suggestion "${name} ${region}" is visible in the suggestions list`, async () => {
      await expect(this.suggestion(name, region)).toBeVisible();
    });
  }

  public async verifyFirstSuggestion(name: string, region: string): Promise<void> {
    await test.step(`Verify the first suggestion is "${name} ${region}"`, async () => {
      await expect(this.firstSuggestion).toHaveAccessibleName(`${name} ${region}`);
    });
  }

  public async selectSuggestion(name: string, region: string): Promise<void> {
    await test.step(`Select suggestion "${name} ${region}"`, async () => {
      await this.suggestion(name, region).click();
    });
  }

  public async verifySuggestionsClosed(): Promise<void> {
    await test.step('Verify suggestions list is closed', async () => {
      await expect(this.suggestionsList).toBeHidden();
    });
  }

  public async verifyDatePickerOpened(): Promise<void> {
    await test.step('Verify date picker is opened', async () => {
      await expect(this.datePicker).toBeVisible();
    });
  }

  public async selectDates(checkIn: TestDate, checkOut: TestDate): Promise<void> {
    await test.step(`Select "${checkIn.display}" - "${checkOut.display}" dates`, async () => {
      await this.dateCell(checkIn).click();
      await this.dateCell(checkOut).click();
      await this.applyDates();
    });
  }

  public async verifyDatePickerMonths(months: string[]): Promise<void> {
    await test.step(`Verify date picker starts with "${months.join('", "')}"`, async () => {
      for (const [index, month] of months.entries()) {
        await expect(this.monthTitle(index)).toHaveText(month);
      }
    });
  }

  public async verifyDatesDisabled(dates: TestDate[]): Promise<void> {
    await test.step(`Verify ${dates.length} past days are disabled`, async () => {
      for (const date of dates) {
        await expect(this.dateCell(date)).toHaveAttribute('aria-disabled', 'true');
      }
    });
  }

  public async verifyDateEnabled(date: TestDate): Promise<void> {
    await test.step(`Verify date "${date.display}" is enabled`, async () => {
      await expect(this.dateCell(date)).not.toHaveAttribute('aria-disabled', 'true');
    });
  }

  public async verifyPreviousMonthButtonShown(shown: boolean): Promise<void> {
    await test.step(`Verify "Previous month" button is ${shown ? '' : 'not '}shown`, async () => {
      await expect(this.previousMonthButton).toBeVisible({ visible: shown });
    });
  }

  public async clickDisabledDate(date: TestDate): Promise<void> {
    await test.step(`Click disabled date "${date.display}"`, async () => {
      // force: Playwright would wait for a disabled cell to become enabled; the test checks the click is ignored
      await this.dateCell(date).click({ force: true });
    });
  }

  public async clickDate(date: TestDate): Promise<void> {
    await test.step(`Click date "${date.display}"`, async () => {
      await this.dateCell(date).click();
    });
  }

  public async verifyDateNotSelected(date: TestDate): Promise<void> {
    await test.step(`Verify date "${date.display}" is not selected`, async () => {
      await expect(this.dateCell(date)).toHaveAttribute('aria-checked', 'false');
    });
  }

  public async verifyOnlyCheckInSelected(checkIn: TestDate): Promise<void> {
    await test.step(`Verify "${checkIn.display}" is selected as check-in date without check-out date`, async () => {
      await expect(this.dateCell(checkIn)).toHaveAttribute('aria-checked', 'true');
      await expect(this.selectedDateCells).toHaveCount(1);
      await this.checkDatesFieldShowsCheckInOnly(checkIn);
    });
  }

  public async getDatesFieldText(): Promise<string> {
    return (await this.datesContainer.textContent()) ?? '';
  }

  public async verifyDatesFieldText(value: string): Promise<void> {
    await test.step(`Verify dates field still shows "${value}"`, async () => {
      await expect(this.datesContainer).toHaveText(value);
    });
  }

  public async openFlexibleTab(): Promise<void> {
    await test.step('Open "I\'m flexible" tab', async () => {
      await this.flexibleTab.click();
    });
  }

  public async verifyFlexibleTabContent(): Promise<void> {
    await test.step('Verify "I\'m flexible" tab shows stay lengths and months', async () => {
      await expect(this.stayTitle).toHaveText(FLEXIBLE_DATES_TEXTS.stayTitle);
      await expect(this.stayOptions).toHaveText([...FLEXIBLE_DATES_TEXTS.stayOptions]);
      await expect(this.monthsTitle).toHaveText(FLEXIBLE_DATES_TEXTS.monthsTitle);
      await expect(this.monthsHint).toHaveText(FLEXIBLE_DATES_TEXTS.monthsHint);
    });
  }

  public async selectStayLength(stay: StayLength): Promise<void> {
    await test.step(`Select "${stay}" stay length`, async () => {
      await this.stayOptionLabel(stay).click();
    });
  }

  public async verifyStayLengthSelected(stay: StayLength): Promise<void> {
    await test.step(`Verify "${stay}" stay length is selected`, async () => {
      await expect(this.stayOptionRadio(stay)).toBeChecked();
    });
  }

  public async verifyCustomStayFields(): Promise<void> {
    await test.step('Verify number of nights (1 to 90) and check-in day fields are shown', async () => {
      await expect(this.nightsInput).toBeVisible();
      await expect(this.nightsInput).toHaveAttribute('min', '1');
      await expect(this.nightsInput).toHaveAttribute('max', '90');
      await expect(this.checkInDaySelect).toBeVisible();
    });
  }

  public async setCustomStay({ nights, checkInDay }: CustomStay): Promise<void> {
    await test.step(`Set ${nights} nights "${checkInDay}"`, async () => {
      await this.nightsInput.fill(String(nights));
      await this.checkInDaySelect.selectOption({ label: checkInDay });
    });
  }

  public async verifyCustomStay({ nights, checkInDay }: CustomStay): Promise<void> {
    await test.step(`Verify ${nights} nights "${checkInDay}" are set`, async () => {
      await expect(this.nightsInput).toHaveValue(String(nights));
      await expect(this.selectedCheckInDay).toHaveText(checkInDay);
    });
  }

  public async selectMonths(months: MonthOption[]): Promise<void> {
    await test.step(`Select months ${months.map(({ short }) => short).join(', ')}`, async () => {
      for (const month of months) {
        await this.monthItem(month).click();
      }
    });
  }

  public async verifyMonthsSelected(months: MonthOption[]): Promise<void> {
    await test.step(`Verify only months ${months.map(({ short }) => short).join(', ')} are selected`, async () => {
      for (const month of months) {
        await expect(this.monthCheckbox(month)).toBeChecked();
      }
      await expect(this.selectedMonths).toHaveCount(months.length);
    });
  }

  public async clickDisabledMonth(month: MonthOption): Promise<void> {
    await test.step(`Click disabled month "${month.short} ${month.year}"`, async () => {
      // force: Playwright would wait for a disabled month to become enabled; the test checks the click is ignored
      await this.monthItem(month).click({ force: true });
    });
  }

  public async verifyOtherMonthsDisabled(month: MonthOption): Promise<void> {
    await test.step(`Verify "${month.short} ${month.year}" and all other not selected months are disabled`, async () => {
      await expect(this.monthCheckbox(month)).toBeDisabled();
      await expect(this.selectableMonths).toHaveCount(0);
    });
  }

  public async setOccupancy(occupancy: Occupancy): Promise<void> {
    const { adults, children, rooms } = occupancy;

    await test.step(`Set occupancy to "${formatOccupancy(occupancy)}"`, async () => {
      await this.occupancyButton.click();
      await this.setOccupancyCounter('adults', adults);
      await this.setOccupancyCounter('children', children);
      await this.setOccupancyCounter('rooms', rooms);
      await this.occupancyDoneButton.click();
      await expect(this.occupancyPopup).toBeHidden();
    });
  }

  public async openOccupancy(): Promise<void> {
    await test.step('Open occupancy selector', async () => {
      // A click before React hydration is lost and the occupancy selector stays closed (flaky without this wait)
      await waitForInteractive(this.occupancyButton);
      await this.occupancyButton.click();
    });
  }

  public async confirmOccupancy(): Promise<void> {
    await test.step('Click "Done" in occupancy selector', async () => {
      await this.occupancyDoneButton.click();
    });
  }

  public async verifyOccupancyClosed(): Promise<void> {
    await test.step('Verify occupancy selector is closed', async () => {
      await expect(this.occupancyPopup).toBeHidden();
    });
  }

  public async setOccupancyCount(counter: OccupancyCounter, target: number): Promise<void> {
    await test.step(`Set ${counter} to ${target}`, async () => {
      await this.setOccupancyCounter(counter, target);
    });
  }

  public async verifyOccupancyCounts(occupancy: Occupancy): Promise<void> {
    await test.step(`Verify occupancy selector shows "${formatOccupancy(occupancy)}"`, async () => {
      await expect(this.occupancyPopup).toBeVisible();
      for (const [counter, value] of Object.entries(occupancy) as [OccupancyCounter, number][]) {
        await expect(this.counterInput(counter)).toHaveAttribute('aria-valuenow', String(value));
      }
    });
  }

  public async verifyDecreaseDisabled(counter: OccupancyCounter): Promise<void> {
    await test.step(`Verify "−" button for ${counter} is disabled`, async () => {
      await expect(this.decreaseButton(counter)).toBeDisabled();
    });
  }

  public async verifyIncreaseDisabled(counter: OccupancyCounter): Promise<void> {
    await test.step(`Verify "+" button for ${counter} is disabled`, async () => {
      await expect(this.increaseButton(counter)).toBeDisabled();
    });
  }

  public async verifyChildAgeFieldsCount(count: number): Promise<void> {
    await test.step(`Verify ${count} child age fields are shown`, async () => {
      await expect(this.childAgeFields).toHaveCount(count);
    });
  }

  public async verifyChildAgeOptions(options: string[]): Promise<void> {
    await test.step('Verify the age list of the first child', async () => {
      await expect(this.childAgeSelects.first().locator('option')).toHaveText(options);
    });
  }

  public async selectChildAges(ages: string[]): Promise<void> {
    await test.step(`Select child ages "${ages.join('", "')}"`, async () => {
      for (const [index, age] of ages.entries()) {
        await this.childAgeSelects.nth(index).selectOption({ label: age });
      }
    });
  }

  public async verifyChildAges(ages: string[]): Promise<void> {
    await test.step(`Verify child age fields show "${ages.join('", "')}"`, async () => {
      await expect(this.childAgeSelects.locator('option:checked')).toHaveText(ages);
    });
  }

  public async verifyChildAgeError(message: string): Promise<void> {
    await test.step(`Verify child age field is highlighted with "${message}" message`, async () => {
      await expect(this.childAgeSelects).toHaveAttribute('aria-invalid', 'true');
      await expect(this.childAgeError).toHaveText(message);
    });
  }

  public async verifyOccupancyDoneDisabled(): Promise<void> {
    await test.step('Verify "Done" button in occupancy selector is disabled', async () => {
      await expect(this.occupancyDoneButton).toBeDisabled();
    });
  }

  public async clickSearch(): Promise<void> {
    await test.step('Click "Search" button', async () => {
      await this.searchButton.click();
    });
  }

  public async verifySearchNotStarted(): Promise<void> {
    await test.step('Verify search is not started: Home page stays open', async () => {
      await expect(this.page).toHaveURL(/\/index\./);
    });
  }

  public async checkSearchButtonText(language: Language): Promise<void> {
    await test.step(`Verify "Search" button text for "${language}" language`, async () => {
      await expect(this.searchButton).toHaveText(SEARCHBOX_TRANSLATIONS[language].searchButtonText);
    });
  }

  public async checkSearchBoxTranslations(language: Language): Promise<void> {
    const texts = SEARCHBOX_TRANSLATIONS[language];

    await test.step(`Verify search form translations for "${language}" language`, async () => {
      const checks = [
        { locator: this.destinationContainer, expected: texts.searchBoxDestinationTitle },
        { locator: this.occupancyContainer, expected: texts.searchBoxOccupancyTitle },
        { locator: this.searchButton, expected: texts.searchButtonText },
      ];

      for (const { locator, expected } of checks) {
        await expect(locator).toHaveText(expected);
      }
      await this.checkDatesTranslation(language);
      await expect(this.destinationInput).toHaveAttribute(
        'placeholder',
        this.destinationPlaceholder(language),
      );
    });
  }

  private async setOccupancyCounter(counter: OccupancyCounter, target: number): Promise<void> {
    const input = this.counterInput(counter);
    let current = Number(await input.getAttribute('aria-valuenow'));

    while (current !== target) {
      const step = current < target ? 1 : -1;

      await (step > 0 ? this.increaseButton(counter) : this.decreaseButton(counter)).click();
      current += step;
      await expect(input).toHaveAttribute('aria-valuenow', String(current));
    }
  }
}
