import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class RoomTableComponent extends BaseComponent {
  // Native <select>: options are rendered by the browser, so they are picked via selectOption, not clicked
  private readonly selectRoomDropdown = this.root.getByTestId('select-room-trigger');
  // No test id; js- class is Booking's own script hook and doesn't depend on the page language
  private readonly reserveButton = this.root.locator('button.js-reservation-button');

  constructor(page: Page) {
    super(page.locator('#hprt-form'));
  }

  async selectFirstRoom(count = 1): Promise<void> {
    await test.step(`Select ${count} room(s) of the first room type`, async () => {
      await this.selectRoomDropdown.first().selectOption({ value: String(count) });
      await expect(this.selectRoomDropdown.first()).toHaveValue(String(count));
    });
  }

  async clickFirstReserveButton(): Promise<void> {
    await test.step('Click the first "I\'ll reserve" button', async () => {
      await this.reserveButton.first().click();
    });
  }
}
