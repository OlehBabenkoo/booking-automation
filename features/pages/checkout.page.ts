import { expect, Locator, Page, test } from '@playwright/test';
import { DesktopHeaderComponent, type HeaderComponent, MobileHeaderComponent } from '@features/components';
import { pricePattern } from '@utils/prices';
import type { Guest } from '@utils/testData/guest';

type CheckoutStep = 'Your details' | 'Finish booking';

export class CheckoutPage {
  readonly header: HeaderComponent;
  private readonly currentStep: Locator;
  private readonly priceSummaryTitle: Locator;
  private readonly totalLabel: Locator;
  // Booking splits the label and the price across elements, so the smallest block holding both is used
  private readonly totalPrice = (symbol: string) =>
    this.page
      .locator('div', { has: this.totalLabel })
      .filter({ hasText: pricePattern(symbol) })
      .last();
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

  constructor(
    public readonly page: Page,
    private readonly isMobile: boolean,
  ) {
    this.header = isMobile ? new MobileHeaderComponent(page) : new DesktopHeaderComponent(page);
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
    this.nextButton = this.page.getByRole('button', { name: /Next: Final details|To final step/ });
    this.dialog = this.page.getByRole('dialog');
    // After "Next" Booking may show an email-code pop-up (sometimes inside an iframe), closed with its skip link
    const skipText = /^(Not now|Skip members-only price)$/;
    this.skipPopupLinks = [
      this.page.getByText(skipText),
      this.dialog.locator('iframe').contentFrame().getByText(skipText),
    ];
    // Never clicked: no real booking is made
    this.completeBookingButton = this.page.getByRole('button').filter({ hasText: 'Complete booking' });
  }

  // The mobile checkout calls the "Your details" step "Guest details"
  private stepMarker(step: CheckoutStep): Locator {
    if (step === 'Finish booking') {
      return this.completeBookingButton;
    }
    return this.currentStep.filter({ hasText: this.isMobile ? 'Guest details' : step });
  }

  async verifyOpened(): Promise<void> {
    await test.step('Verify the checkout page is opened', async () => {
      // The checkout opens on secure.booking.com and often takes longer than the default 5 s
      await expect(this.page).toHaveURL(/\/book\.html/, { timeout: 30_000 });
    });
  }

  async checkStep(step: CheckoutStep): Promise<void> {
    await test.step(`Verify the checkout is on the "${step}" step`, async () => {
      await expect(this.stepMarker(step)).toBeVisible();
    });
  }

  async checkTotalShownIn(symbol: string): Promise<void> {
    await test.step(`Verify the total in "Your price summary" is shown in ${symbol}`, async () => {
      await expect(this.priceSummaryTitle).toBeVisible();
      await expect(this.totalPrice(symbol)).toBeVisible();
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
    await test.step(`Click "${this.isMobile ? 'To final step' : 'Next: Final details'}"`, async () => {
      let popupSkipped = false;

      await this.nextButton.click();
      await expect(async () => {
        // After the skip Booking sometimes stays on "Your details", so "Next" is clicked again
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

  // Booking presets the country code from the visitor's location (US +1 on CI), so it is always selected
  private async selectPhoneDialCode(dialCode: string): Promise<void> {
    await test.step(`Select the "${dialCode}" phone country code`, async () => {
      const option = this.dialCodeOption(dialCode);
      const value = await option.getAttribute('value');
      await this.dialCodeSelect.selectOption(value ?? (await option.innerText()));
      await expect(this.selectedDialCode).toContainText(dialCode);
    });
  }
}
