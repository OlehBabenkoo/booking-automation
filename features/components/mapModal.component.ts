import { expect, Page, test } from '@playwright/test';
import { getZvenyhorodkaSearch } from '@utils/testData/search';
import { BaseComponent } from './common/base.component';

export class MapModalComponent extends BaseComponent {
  private readonly informationWindowTitle = this.root.getByTestId(/^(header-)?title$/);
  private readonly mapPropertyMarker = this.root.getByRole('link', { name: 'Property marker: Золотий Лев' });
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

  async checkInformationWindowTitle(): Promise<void> {
    await test.step('Check the information window title matches the property name', async () => {
      // The info window container has different test ids across layouts and page variants, so the window is checked by its title
      await expect(this.informationWindowTitle).toBeVisible();
      await expect(this.informationWindowTitle).toHaveText(getZvenyhorodkaSearch().propertyName);
    });
  }

  async checkPropertyIsShownOnMap(): Promise<void> {
    await test.step('Check the property is highlighted', async () => {
      await expect(this.mapPropertyMarker).toBeVisible();
    });
  }

  async clickCloseMapButton(): Promise<void> {
    await test.step('Click the Close Map button', async () => {
      await this.closeMapButton.click();
    });
  }
}
