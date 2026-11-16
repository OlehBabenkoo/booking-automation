import { Page, test } from '@playwright/test';
import { AccommodationPage } from '../pages/accommodation.page';
import { BaseComponent } from './common/base.component';

export class PropertyCardComponent extends BaseComponent {
  private readonly seeAvailabilityButton = this.root.getByTestId('availability-cta-btn');
  private readonly propertyCardTitle = this.root.getByTestId('title');

  constructor(
    page: Page,
    private readonly isMobile: boolean,
  ) {
    super(page.getByTestId('property-card'));
  }

  async clickFirstPropertyCardTitle(): Promise<AccommodationPage> {
    return test.step('Click the first property card title', async () => {
      const popupPromise = this.root.page().waitForEvent('popup');
      await this.propertyCardTitle.first().click();
      const newPage = await popupPromise;
      await newPage.waitForLoadState('domcontentloaded');
      return new AccommodationPage(newPage, this.isMobile);
    });
  }
}
