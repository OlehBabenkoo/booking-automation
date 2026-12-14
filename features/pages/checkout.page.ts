import { expect, Locator, Page, test } from '@playwright/test';
import { DesktopHeaderComponent } from '@features/components';
import { blockWithPrice } from '@utils/prices';
import type { Guest } from '@utils/testData/guest';

type CheckoutStep = 'Your details' | 'Finish booking';

/** Checkout (book.html). Opened from the property page; desktop layout only for now. */
export class CheckoutPage {
  readonly header: DesktopHeaderComponent;
  private readonly currentStep: Locator;
  private readonly priceSummaryTitle: Locator;
  private readonly totalLabel: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly phoneNumberInput: Locator;
  private readonly dialCodeSelect: Locator;
  private readonly selectedDialCode: Locator;
  private readonly nextButton: Locator;
  private readonly dialog: Locator;
  private readonly skipPopupLinks: Locator[];
  private readonly completeBookingButton: Locator;

  constructor(public readonly page: Page) {
    this.header = new DesktopHeaderComponent(page);
    this.currentStep = this.page.locator('[aria-current="step"]');
    this.priceSummaryTitle = this.page.getByText('Your price summary', { exact: true });
    // The total line is "Total £110.92", or "Price £97.96" when the summary also lists "Original price"
    // and discounts. Other lines ("Original price", "Price information") do not match the exact label.
    this.totalLabel = this.page.getByText(/^(Total|Price)$/);
    this.firstNameInput = this.page.getByLabel(/^First name/);
    this.lastNameInput = this.page.getByLabel(/^Last name/);
    this.emailInput = this.page.getByLabel(/^Email address/);
    this.phoneNumberInput = this.page.getByRole('textbox', { name: /^Phone number/ });
    // The country code ("UA +380") is a separate dropdown in the same block as the phone field
    this.dialCodeSelect = this.page
      .locator('div', { has: this.phoneNumberInput })
      .filter({ has: this.page.locator('select') })
      .last()
      .locator('select');
    this.selectedDialCode = this.dialCodeSelect.locator('option:checked');
    this.nextButton = this.page.getByRole('button', { name: /Next: Final details/ });
    this.dialog = this.page.getByRole('dialog');
    // After "Next" Booking may show one of two pop-ups offering a code sent to the email:
    // "Verify your email address" with "Not now", or "Save instantly with the members-only price"
    // with "Skip members-only price". Either is closed with its own skip link. The pop-up content
    // may be inside an iframe, so the link is searched both on the page and in the dialog's frame.
    const skipText = /^(Not now|Skip members-only price)$/;
    this.skipPopupLinks = [
      this.page.getByText(skipText),
      this.dialog.locator('iframe').contentFrame().getByText(skipText),
    ];
    // Matched by its visible text: the accessible name also picks up the hidden "Loading" spinner label.
    // Only checked for visibility, never clicked
    this.completeBookingButton = this.page.getByRole('button').filter({ hasText: 'Complete booking' });
  }

  /**
   * "Your details" is marked as the current step (aria-current). The "Finish booking" page has no such mark,
   * so it is recognised by its "Complete booking" button.
   */
  private stepMarker(step: CheckoutStep): Locator {
    return step === 'Finish booking'
      ? this.completeBookingButton
      : this.currentStep.filter({ hasText: step });
  }

  async checkStep(step: CheckoutStep): Promise<void> {
    await test.step(`Verify the checkout is on the "${step}" step`, async () => {
      await expect(this.page).toHaveURL(/\/book\.html/);
      await expect(this.stepMarker(step)).toBeVisible();
    });
  }

  async checkTotalShownIn(symbol: string): Promise<void> {
    await test.step(`Verify the total in "Your price summary" is shown in ${symbol}`, async () => {
      await expect(this.priceSummaryTitle).toBeVisible();
      await expect(blockWithPrice(this.page, this.totalLabel, symbol)).toBeVisible();
    });
  }

  async fillGuestDetails(guest: Guest): Promise<void> {
    await test.step('Fill in the guest details', async () => {
      await this.firstNameInput.fill(guest.firstName);
      await this.lastNameInput.fill(guest.lastName);
      await this.emailInput.fill(guest.email);
      await this.selectPhoneDialCode(guest.phone.dialCode);
      await this.phoneNumberInput.fill(guest.phone.number);
    });
  }

  async goToFinalDetails(): Promise<void> {
    await test.step('Click "Next: Final details"', async () => {
      let popupSkipped = false;

      await this.nextButton.click();
      await expect(async () => {
        // After the skip Booking sometimes goes on to "Finish booking" by itself and sometimes stays on
        // "Your details". "Next" is clicked again only on a later try, once the pop-up is gone and the page
        // has not moved on, and with a short timeout, so a click on a page that is navigating away cannot hang.
        if (popupSkipped && !(await this.dialog.isVisible()) && (await this.nextButton.isVisible())) {
          await this.nextButton.click({ timeout: 5_000 });
        }
        for (const skipLink of this.skipPopupLinks) {
          if (await skipLink.first().isVisible()) {
            await skipLink.first().click({ timeout: 5_000 });
            popupSkipped = true;
          }
        }
        await expect(this.completeBookingButton).toBeVisible({ timeout: 5_000 });
      }).toPass({ timeout: 45_000 });
    });
  }

  private readonly dialCodeOption = (dialCode: string) =>
    this.dialCodeSelect.locator('option', { hasText: dialCode }).first();

  /**
   * Booking presets the country code from the visitor's location (e.g. US +1 on CI runners),
   * so it is always chosen explicitly, even when the dropdown already shows this code.
   */
  private async selectPhoneDialCode(dialCode: string): Promise<void> {
    await test.step(`Select the "${dialCode}" phone country code`, async () => {
      const option = this.dialCodeOption(dialCode);
      const value = await option.getAttribute('value');
      await this.dialCodeSelect.selectOption(value ?? (await option.innerText()));
      await expect(this.selectedDialCode).toContainText(dialCode);
    });
  }
}
