import { expect, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class VerificationCodeForm extends BaseComponent {
  private readonly codeInputs = this.root.getByRole('textbox', { name: /Enter verification code character/ });
  private readonly verifyButton = this.root.getByRole('button', { name: 'Verify email' });

  async enterCode(code: string): Promise<void> {
    await test.step(`Enter verification code "${code}"`, async () => {
      await expect(this.codeInputs).toHaveCount(code.length);
      for (const [index, char] of [...code].entries()) {
        await this.codeInputs.nth(index).fill(char);
      }
      await this.verifyButton.click();
    });
  }
}
