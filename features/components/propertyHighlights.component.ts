import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class PropertyHighlightsComponent extends BaseComponent {
  private readonly propertyHighlightsCards = this.root.getByRole('listitem');
  constructor(page: Page) {
    super(page.getByTestId('PropertyHighlightList-wrapper'));
  }

  async scrollDownToThePropertyHighlightsComponent(): Promise<void> {
    await test.step('Scroll down to the Property highlights component', async () => {
      // The block can be re-rendered while the page loads ("Element is not attached to the DOM"), so retry the scroll
      await expect(async () => {
        await this.root.scrollIntoViewIfNeeded({ timeout: 5000 });
        await expect(this.root).toBeInViewport({ timeout: 2000 });
      }).toPass();
    });
  }

  async checkPropertyHighlightsComponentIsDisplayed(): Promise<void> {
    await test.step('Check property highlights component is displayed', async () => {
      await expect(this.root).toBeVisible();
    });
  }
  async checkPropertyHighlightsCardsAreDisplayed(): Promise<void> {
    await test.step('Check property highlights cards are displayed', async () => {
      await expect(this.propertyHighlightsCards.first()).toBeVisible();
    });
  }

  async checkPropertyHighlightsCardsHaveIcons(): Promise<void> {
    await test.step('Check property highlights cards have icons', async () => {
      await expect(this.propertyHighlightsCards.first()).toBeVisible();
      const cards = await this.propertyHighlightsCards.all();
      for (const card of cards) {
        await expect(card.locator('svg').first()).toBeVisible();
      }
    });
  }

  async checkPropertyHighlightsCardsHaveText(): Promise<void> {
    await test.step('Check property highlights cards have text', async () => {
      await expect(this.propertyHighlightsCards.first()).toBeVisible();
      const cards = await this.propertyHighlightsCards.all();
      for (const card of cards) {
        await expect(card).toHaveText(/\S/);
      }
    });
  }
}
