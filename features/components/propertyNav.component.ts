import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class PropertyNavComponent extends BaseComponent {
  private readonly guestReviewsTab = this.root.getByTestId('Property-Header-Nav-Tab-Trigger-reviews');

  constructor(page: Page) {
    super(page.getByTestId('header-nav-container'));
  }

  async clickGuestReviewsTab(): Promise<void> {
    await test.step('Click the Guest reviews tab in the property navigation', async () => {
      await this.guestReviewsTab.click();
    });
  }

  async checkGuestReviewsTabIsShownAndContainsNumberOfReviews(): Promise<void> {
    await test.step('Check the Guest reviews tab is displayed with the number of reviews.', async () => {
      await expect(this.guestReviewsTab).toBeVisible();
      await expect(this.guestReviewsTab).toHaveText(/\d+/);
    });
  }
}
