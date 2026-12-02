import { expect, Locator, Page, test } from '@playwright/test';
import { DesktopHeaderComponent } from '@features/components';
import { blockWithPrice } from '@utils/prices';
import type { Guest } from '@utils/testData/guest';

type CheckoutStep = 'Your details';

/** Checkout (book.html). Opened from the property page; desktop layout only for now. */
export class CheckoutPage {
  readonly header: DesktopHeaderComponent;
  private readonly currentStep: Locator;
  private readonly priceSummaryTitle: Locator;
  private readonly phoneNumberInput: Locator;

  constructor(public readonly page: Page) {
    this.header = new DesktopHeaderComponent(page);
    this.currentStep = this.page.locator('[aria-current="step"]');
    this.priceSummaryTitle = this.page.getByText('Your price summary', { exact: true });
    this.phoneNumberInput = this.page.getByRole('textbox', { name: /^Phone number/ });
  }

  async checkStep(step: CheckoutStep): Promise<void> {
    await test.step(`Verify the checkout is on the "${step}" step`, async () => {
      await expect(this.page).toHaveURL(/\/book\.html/);
      await expect(this.currentStep).toContainText(step);
    });
  }

  async checkTotalShownIn(symbol: string): Promise<void> {
    await test.step(`Verify the total in "Your price summary" is shown in ${symbol}`, async () => {
      await expect(this.priceSummaryTitle).toBeVisible();
      // The total is the "Price" line (e.g. "Price £97.96"), not "Original price" or the discount lines
      const totalLine = blockWithPrice(this.page, this.page.getByText('Price', { exact: true }), symbol);
      await expect(totalLine).toBeVisible();
    });
  }

  async fillGuestDetails(guest: Guest): Promise<void> {
    await test.step('Fill in the guest details', async () => {
      await this.page.getByLabel(/^First name/).fill(guest.firstName);
      await this.page.getByLabel(/^Last name/).fill(guest.lastName);
      await this.page.getByLabel(/^Email address/).fill(guest.email);
      await this.selectPhoneDialCode(guest.phone.dialCode);
      await this.phoneNumberInput.fill(guest.phone.number);
    });
  }

  /**
   * The country code ("UA +380") is a separate dropdown next to the phone field. Booking presets it from the
   * visitor's location (e.g. US +1 on CI runners), so it is chosen explicitly.
   */
  private async selectPhoneDialCode(dialCode: string): Promise<void> {
    const dialCodeSelect = this.page
      .locator('div', { has: this.phoneNumberInput })
      .filter({ has: this.page.locator('select') })
      .last()
      .locator('select');
    const option = dialCodeSelect.locator('option', { hasText: dialCode }).first();

    // Always selected, even when the dropdown already shows this code
    await test.step(`Select the "${dialCode}" phone country code`, async () => {
      const value = await option.getAttribute('value');
      await dialCodeSelect.selectOption(value ?? (await option.innerText()));
      await expect(dialCodeSelect.locator('option:checked')).toContainText(dialCode);
    });
  }
}
