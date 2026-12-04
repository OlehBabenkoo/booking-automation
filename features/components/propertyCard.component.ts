import { Locator, Page, test } from '@playwright/test';
import { AccommodationPage } from '../pages/accommodation.page';
import { BaseComponent } from './common/base.component';

export class PropertyCardComponent extends BaseComponent {
  private readonly seeAvailabilityButton = this.root.getByTestId('availability-cta-btn');
  private readonly propertyCardTitle = this.root.getByTestId('title');
  private readonly zolotiyLevPropertyCardTitle = this.propertyCardTitle.filter({
    hasText: 'Золотий Лев',
  });

  constructor(
    page: Page,
    private readonly isMobile: boolean,
  ) {
    super(page.getByTestId('property-card'));
  }

  async clickFirstPropertyCardTitle(): Promise<AccommodationPage> {
    return test.step('Click the first property card title', async () => {
      return this.openAccommodationFromTitle(this.propertyCardTitle.first());
    });
  }

  async clickZolotiyLevPropertyCardTitle(): Promise<AccommodationPage> {
    return test.step('Click the "Золотий Лев" property card title', async () => {
      return this.openAccommodationFromTitle(this.zolotiyLevPropertyCardTitle);
    });
  }

  // Desktop opens the property in a new tab, mobile in the same tab.
  private async openAccommodationFromTitle(title: Locator): Promise<AccommodationPage> {
    const page = this.root.page();

    if (this.isMobile) {
      await title.click();
      await page.waitForURL(/\/hotel\//, { waitUntil: 'domcontentloaded' });
      return new AccommodationPage(page, this.isMobile);
    }

    const popupPromise = page.waitForEvent('popup');
    await title.click();
    const newPage = await popupPromise;
    await newPage.waitForLoadState('domcontentloaded');
    return new AccommodationPage(newPage, this.isMobile);
  }
}
