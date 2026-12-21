import { Locator, Page, test } from '@playwright/test';
import { AccommodationPage } from '../pages/accommodation.page';
import { BaseComponent } from './common/base.component';

export class PropertyCardComponent extends BaseComponent {
  private readonly seeAvailabilityButton = this.root.getByTestId('availability-cta-btn');
  private readonly propertyCardTitle = this.root.getByTestId('title');
  // Fallback to the heading: one mobile layout seems to have no "title" test id (nests the heading in the link)
  private readonly propertyCardTitleWithName = (name: string) =>
    this.propertyCardTitle
      .filter({ hasText: name })
      .or(this.root.page().getByRole('heading', { name }))
      .first();

  constructor(
    page: Page,
    private readonly isMobile: boolean,
  ) {
    super(page.getByTestId('property-card'));
  }

  async selectFirstPropertyCard(): Promise<AccommodationPage> {
    return test.step('Select the first property card', async () => {
      return this.clickAndOpenAccommodation(this.propertyCardTitle.first());
    });
  }

  async selectPropertyCard(name: string): Promise<AccommodationPage> {
    return test.step(`Select the "${name}" property card`, async () => {
      return this.clickAndOpenAccommodation(this.propertyCardTitleWithName(name));
    });
  }

  // Depending on the browser, the property opens in a new tab (desktop, iOS Safari) or in the same tab (Android Chrome),
  // so whichever happens first is used.
  private async clickAndOpenAccommodation(title: Locator): Promise<AccommodationPage> {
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
