import { VerificationCodeForm } from '@features/components';
import { expect, type Page, test } from '@playwright/test';
import { BasePage } from './base.page.js';

export class SecuritySettingsPage extends BasePage {
  private readonly passkeysRow = this.page.locator('[data-test-id="mysettings-row-security_passkeys"]');
  private readonly editPasskeysButton = this.passkeysRow.locator('[data-test-id="mysettings-btn-edit"]');
  private readonly addPasskeyButton = this.passkeysRow.getByRole('button', { name: 'Add a new Passkey' });
  private readonly setUpPasskeysButton = this.page
    .getByRole('dialog', { name: 'Easily sign in with biometrics' })
    .getByRole('button', { name: 'Set up Passkeys' });
  private readonly verificationDialog = new VerificationCodeForm(
    this.page.getByRole('dialog', { name: 'Enter verification code' }),
  );

  constructor(page: Page, isMobile: boolean) {
    super(page, 'https://account.booking.com/mysettings/security?lang=en-gb', isMobile);
  }

  override async open(): Promise<void> {
    await test.step('Open Security settings page', async () => {
      await super.open();
      await expect(this.passkeysRow).toBeVisible();
    });
  }

  async startAddingPasskey(): Promise<void> {
    await test.step('Start adding a passkey', async () => {
      await this.editPasskeysButton.click();
      await this.setUpPasskeysButton.or(this.addPasskeyButton).click();
    });
  }

  async confirmEnrollmentWithCode(code: string): Promise<void> {
    await test.step(`Confirm passkey enrollment with code "${code}"`, async () => {
      await this.verificationDialog.enterCode(code);
      await expect(this.verificationDialog.rootEl).toBeHidden();
    });
  }
}
