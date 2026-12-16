import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class ReviewsModalComponent extends BaseComponent {
  private readonly closeReviewsModalButton = this.root.locator('#reviews_sheet_close_button');

  constructor(page: Page, isMobile: boolean) {
    super(
      isMobile
        ? // On mobile the reviews open as a section of the page, not a dialog (so there is no Close button)
          page.locator('#reviews-tab-mobile')
        : // The modal is rendered outside the property navigation, and the page has other dialogs (e.g. gallery, cookie settings)
          page.getByRole('dialog').filter({ has: page.getByTestId('reviews-tab-score-header') }),
    );
  }

  async checkReviewsModalIsShown(): Promise<void> {
    await test.step('Check that the reviews modal is visible', async () => {
      await expect(this.root).toBeVisible();
    });
  }

  async checkReviewsModalIsHidden(): Promise<void> {
    await test.step('Check that the reviews modal is visible', async () => {
      await expect(this.root).toBeHidden();
    });
  }

  async clickCloseReviewsModalButton(): Promise<void> {
    await test.step('Click the Close button in the reviews modal', async () => {
      await this.closeReviewsModalButton.click();
    });
  }
}
