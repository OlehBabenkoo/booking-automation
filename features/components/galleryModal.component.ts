import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class GalleryModalComponent extends BaseComponent {
  private readonly galleryGrid = this.root.getByTestId('gallery-modal-grid');
  private readonly modalTiles = this.root.getByTestId(/^gallery-grid-photo-action-/);
  private readonly previousButton = this.root.getByTestId('gallery-single-view-slider-prev-button');
  private readonly nextButton = this.root.getByTestId('gallery-single-view-slider-next-button');
  private readonly photoCounter = this.root.getByTestId('gallery-single-view-counter-text');
  private readonly galleryPhotoThumbs = this.root.getByTestId(/^gallery-photo-thumb-/);
  private readonly backToGalleryButton = this.root.getByTestId('return-to-grid-button');
  private readonly reserveNowButton = this.root.getByTestId('reserve-button');

  constructor(page: Page) {
    // The modal is rendered outside the on-page gallery, and the page has other dialogs (e.g. cookie settings)
    super(page.getByRole('dialog').filter({ has: page.getByTestId('GalleryGridViewModal-wrapper') }));
  }

  async checkGalleryModalIsShown(): Promise<void> {
    await test.step('Check that gallery modal is visible', async () => {
      await expect(this.root).toBeVisible();
    });
  }

  async checkGalleryModalIsNotShown(): Promise<void> {
    await test.step('Check that gallery modal is noy visible', async () => {
      await expect(this.root).toBeHidden();
    });
  }

  async checkGalleryGridIsShown(): Promise<void> {
    await test.step('Check that the gallery grid is visible', async () => {
      // Tiles stay visible in the single photo view too, so only the grid container tells the views apart
      await expect(this.galleryGrid).toBeVisible();
    });
  }

  async checkModalTilesAreShown(): Promise<void> {
    await test.step('Check that gallery tiles are visible', async () => {
      await expect(this.modalTiles.first()).toBeVisible();
      const tiles = await this.modalTiles.all();
      for (const tile of tiles) {
        await expect(tile).toBeVisible();
      }
    });
  }

  async clickFirstModalTile(): Promise<void> {
    await test.step('Click the first gallery tile in the modal', async () => {
      await this.modalTiles.first().click();
    });
  }

  async clickPreviousImageButton(): Promise<void> {
    await test.step('Click the "Previous image" button', async () => {
      await this.previousButton.click();
    });
  }

  async clickNextImageButton(): Promise<void> {
    await test.step('Click the "Next image" button', async () => {
      await this.nextButton.click();
    });
  }

  async checkFirstPhotoIsShown(): Promise<void> {
    await test.step('Check that the photo counter shows the first photo', async () => {
      // "1 / <any total>"
      await expect(this.photoCounter).toHaveText(/^1 \/ \d+/);
    });
  }

  async checkLastPhotoIsShown(): Promise<void> {
    await test.step('Check that the photo counter shows the last photo', async () => {
      // Current number equals the total ("7 / 7"), whatever the number of photos is
      await expect(this.photoCounter).toHaveText(/^(\d+) \/ \1\b/);
    });
  }

  async clickSecondGalleryPhotoThumb(): Promise<void> {
    await test.step('Click the second photo thumb', async () => {
      await this.galleryPhotoThumbs.nth(1).click();
    });
  }

  async checkSecondPhotoIsShown(): Promise<void> {
    await test.step('Check that the photo counter shows the second photo', async () => {
      await expect(this.photoCounter).toHaveText(/^2 \/ \d+/);
    });
  }

  async clickBackToGalleryButton(): Promise<void> {
    await test.step('Click the Back to gallery button', async () => {
      await this.backToGalleryButton.click();
    });
  }

  async checkPhotoCounterIsHidden(): Promise<void> {
    await test.step('Photo counter is hidden', async () => {
      await expect(this.photoCounter).not.toBeVisible();
    });
  }

  async clickReserveNowButton(): Promise<void> {
    await test.step('Click Reserve now Button', async () => {
      await this.reserveNowButton.click();
    });
  }
}
