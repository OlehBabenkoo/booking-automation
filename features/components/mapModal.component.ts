import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class MapModalComponent extends BaseComponent {
  private readonly informationWindowTitle = this.root.getByTestId(/^(header-)?title$/);
  // The marker's full name also has the availability and price, e.g. "Property marker: <name>, available for 262 zł total"
  private readonly mapPropertyMarker = (propertyName: string) =>
    this.root.getByRole('link', { name: `Property marker: ${propertyName}` });
  private readonly closeMapButton = this.root.getByRole('button', { name: 'Close map' });
  constructor(page: Page) {
    super(page.getByTestId('map-overlay-container'));
  }

  async checkMapIsShown(): Promise<void> {
    await test.step('Check map with property units is shown', async () => {
      await expect(this.root).toBeVisible();
    });
  }

  async checkMapIsNotShown(): Promise<void> {
    await test.step('Check map with property units is not shown', async () => {
      await expect(this.root).toBeHidden();
    });
  }

  async checkInformationWindowTitle(propertyName: string): Promise<void> {
    await test.step(`Check the information window title is "${propertyName}"`, async () => {
      // The info window container has different test ids across layouts and page variants, so the window is checked by its title
      // The map loads slowly in WebKit on CI, and the info window appears only after the map is loaded
      await expect(this.informationWindowTitle).toBeVisible({ timeout: 15_000 });
      await expect(this.informationWindowTitle).toHaveText(propertyName);
    });
  }

  async checkPropertyIsShownOnMap(propertyName: string): Promise<void> {
    await test.step(`Check the "${propertyName}" marker is shown on the map`, async () => {
      await expect(this.mapPropertyMarker(propertyName)).toBeVisible();
    });
  }

  async clickCloseMapButton(): Promise<void> {
    await test.step('Click the Close Map button', async () => {
      await this.closeMapButton.click();
    });
  }
}
