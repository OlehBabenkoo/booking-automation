import { expect, Page, test } from '@playwright/test';
import { DiscountOfferModal } from '@features/components';

export abstract class BasePage {
  protected readonly discountOfferModal: DiscountOfferModal;

  constructor(
    protected readonly page: Page,
    protected readonly path: string,
    protected readonly isMobile: boolean,
  ) {
    this.discountOfferModal = new DiscountOfferModal(page);
  }

  protected async waitForPageReady(): Promise<void> {}

  async open(url: string = this.path): Promise<void> {
    await this.page.goto(url);
    await this.waitForPageReady();

    // the discount modal is desktop-only
    if (!this.isMobile) {
      await this.discountOfferModal.ensureDismissed();
    }
  }

  async checkUrl(expectedUrl: string): Promise<void> {
    await test.step(`Verify page URL contains "${expectedUrl}"`, async () => {
      // Called right after a click that navigates: page.url() alone is read once, before a slow (WebKit) navigation ends
      await expect.poll(() => this.page.url()).toContain(expectedUrl);
    });
  }
}
