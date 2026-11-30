import { VerificationCodeForm } from '@features/components';
import { expect, type Page, test } from '@playwright/test';
import { leftSignInPage } from '@utils/helpers/browser';
import { BasePage } from './base.page.js';

export class SignInPage extends BasePage {
  private readonly continueButton = this.page.getByRole('button', {
    name: 'Continue with email',
  });
  private readonly emailInput = this.page.getByRole('textbox', {
    name: 'Email address',
  });
  private readonly emailError = this.page.locator('#username-note');
  private readonly verificationCodeForm = new VerificationCodeForm(this.page.locator('body'));
  private readonly tooManyAttemptsAlert = this.page.getByRole('alert').filter({
    hasText: 'Too many attempts',
  });
  private readonly incorrectCodeAlert = this.page.getByRole('alert').filter({
    hasText: 'This code is incorrect',
  });
  private readonly requestNewCodeButton = this.page.getByRole('button', { name: 'Request new code' });

  constructor(page: Page, isMobile: boolean) {
    super(page, 'https://account.booking.com/sign-in?lang=en-gb', isMobile);
  }

  override async open(): Promise<void> {
    await test.step('Open Sign In page', async () => {
      await super.open();
      await expect(this.emailInput).toBeVisible();
    });
  }

  async signInWithPasskey(): Promise<void> {
    await test.step('Sign in with the passkey', async () => {
      await super.open();
      await this.page.waitForURL(leftSignInPage);
    });
  }

  async submitEmail(email: string): Promise<void> {
    await test.step(`Submit email "${email}"`, async () => {
      await this.emailInput.fill(email);
      await this.continueButton.click();
    });
  }

  async verifyEmailError(expectedText: string): Promise<void> {
    await test.step(`Verify email error "${expectedText}"`, async () => {
      await expect.soft(this.emailError).toHaveText(expectedText);
    });
  }

  async enterVerificationCode(code: string): Promise<void> {
    await this.verificationCodeForm.enterCode(code);
  }

  async verifyCodeRejected(): Promise<void> {
    await test.step('Verify the code is rejected', async () => {
      await expect(this.incorrectCodeAlert).toBeVisible();
    });
  }

  async requestNewCode(): Promise<void> {
    await test.step('Request a new verification code', async () => {
      await expect(this.requestNewCodeButton).toBeVisible({ timeout: 70_000 });
      await this.requestNewCodeButton.click();
    });
  }

  async verifySignInAccepted(): Promise<void> {
    await test.step('Verify Booking accepted the sign-in', async () => {
      try {
        await expect(this.page).toHaveURL(/auth_success=1/);
      } catch (error) {
        if (await this.tooManyAttemptsAlert.isVisible()) {
          throw new Error(
            'Booking rate-limited sign-in ("Too many attempts. Please try again later."). Wait 15–30 min and rerun.',
          );
        }
        throw error;
      }
    });
  }
}
