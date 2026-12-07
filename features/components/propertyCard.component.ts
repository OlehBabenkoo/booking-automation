import { Locator, Page, test } from '@playwright/test';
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
      return this.openAccommodationFromTitle(this.propertyCardTitle.first());
    });
  }

  async clickPropertyCardTitleWithName(name: string): Promise<AccommodationPage> {
    return test.step(`Click the "${name}" property card title`, async () => {
      // Fallback to the heading: one mobile layout seems to have no "title" test id (nests the heading in the link)
      const title = this.propertyCardTitle
        .filter({ hasText: name })
        .or(this.root.page().getByRole('heading', { name }))
        .first();
      return this.openAccommodationFromTitle(title);
    });
  }

  // Depending on the browser, the property opens in a new tab (desktop, iOS Safari) or in the same tab (Android Chrome),
  // so whichever happens first is used.
  private async openAccommodationFromTitle(title: Locator): Promise<AccommodationPage> {
    const page = this.root.page();
    const accommodationTab = Promise.race([
      page.waitForEvent('popup'),
      page.waitForURL(/\/hotel\//).then(() => page),
    ]);

    await title.click({ timeout: 15_000 });
    const tab = await accommodationTab;
    await tab.waitForURL(/\/hotel\//, { waitUntil: 'domcontentloaded' });
    return new AccommodationPage(tab, this.isMobile);
  }
}
