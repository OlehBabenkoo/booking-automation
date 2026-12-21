import { expect, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';
import type { GalleryModalComponent } from './galleryModal.component';

export class PhotoGalleryComponent extends BaseComponent {
  private readonly photos = this.root.getByRole('img');

  constructor(
    page: Page,
    isMobile: boolean,
    private readonly galleryModal: GalleryModalComponent,
  ) {
    super(page.getByTestId(isMobile ? 'gallery-list' : 'GalleryUnifiedDesktop-wrapper'));
  }

  async checkPhotoGalleryIsShown(): Promise<void> {
    await test.step('Verify the Photo gallery is shown and the 1st photo is shown', async () => {
      await expect(this.root).toBeVisible();
      await expect(this.photos.first()).toBeVisible();
    });
  }

  async openImageInGalleryModal(): Promise<void> {
    await test.step('Click the first photo to open the gallery modal', async () => {
      // The first click is often lost: the photo is rendered before the page attaches its click handlers
      await expect(async () => {
        await this.photos.first().click();
        await expect(this.galleryModal.rootEl).toBeVisible({ timeout: 2000 });
      }).toPass({ timeout: 20_000 });
    });
  }
}
