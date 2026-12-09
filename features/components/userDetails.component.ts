import { expect, Page, test } from '@playwright/test';
import { CHECKOUT_TRANSLATIONS, type Language } from '@utils/testData/languages';
import { BaseComponent } from './common/base.component';

export class UserDetailsComponent extends BaseComponent {
  private readonly heading = this.root.locator('#user-details-heading');

  constructor(page: Page) {
    super(page.getByTestId('user-details-container'));
  }

  async checkHeadingTranslation(language: Language): Promise<void> {
    await test.step(`Verify the user details heading is translated into ${language}`, async () => {
      await expect(this.heading).toHaveText(CHECKOUT_TRANSLATIONS[language].userDetailsHeading);
    });
  }
}
