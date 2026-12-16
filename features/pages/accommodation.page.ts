import { expect, Locator, Page, test } from '@playwright/test';
import type { Language } from '@utils/testData/languages';
import { DesktopHeaderComponent } from '../components/common/desktopHeader.component';
import type { HeaderComponent } from '../components/common/header.component';
import { LanguageSelectionModal } from '../components/common/languageSelectionModal';
import { MobileHeaderComponent } from '../components/common/mobileHeader.component';
import { GalleryModalComponent } from '../components/galleryModal.component';
import { MapModalComponent } from '../components/mapModal.component';
import { PhotoGalleryComponent } from '../components/photoGallery.component';
import { PropertyHighlightsComponent } from '../components/propertyHighlights.component';
import { PropertyNavComponent } from '../components/propertyNav.component';
import { ReviewsModalComponent } from '../components/reviewsModal.component';
import { ReviewsSectionComponent } from '../components/reviewsSection.component';
import { RoomTableComponent } from '../components/roomTable.component';
import { UserDetailsComponent } from '../components/userDetails.component';

export class AccommodationPage {
  // Opens in a new tab on desktop (same tab on mobile), so fixture components (bound to the main tab) can't be used here;
  // components are created from the page passed in.
  // Checkout opens in this same tab, so its components (userDetails) live here too.
  readonly header: HeaderComponent;
  readonly languageSelectionModal: LanguageSelectionModal;
  readonly roomTable: RoomTableComponent;
  readonly userDetails: UserDetailsComponent;
  readonly photoGallery: PhotoGalleryComponent;
  readonly galleryModal: GalleryModalComponent;
  readonly propertyNav: PropertyNavComponent;
  readonly reviewsModal: ReviewsModalComponent;
  readonly reviewsSection: ReviewsSectionComponent;
  readonly mapEntryPoint: Locator;
  private readonly mapEntryPointScrollTarget: Locator;
  readonly mapModal: MapModalComponent;
  readonly propertyHighlightsComponent: PropertyHighlightsComponent;

  constructor(
    public readonly page: Page,
    isMobile: boolean,
  ) {
    this.header = isMobile ? new MobileHeaderComponent(page) : new DesktopHeaderComponent(page);
    this.languageSelectionModal = new LanguageSelectionModal(page, isMobile);
    this.roomTable = new RoomTableComponent(page);
    this.userDetails = new UserDetailsComponent(page);
    this.galleryModal = new GalleryModalComponent(page);
    this.photoGallery = new PhotoGalleryComponent(page, isMobile, this.galleryModal);
    this.propertyNav = new PropertyNavComponent(page);
    this.reviewsModal = new ReviewsModalComponent(page, isMobile);
    this.reviewsSection = new ReviewsSectionComponent(page, isMobile);
    this.mapEntryPoint = page.getByTestId(
      isMobile ? 'property-embedded-map-button' : 'map-entry-point-desktop',
    );
    // On mobile the map button is rendered only when its block gets near the viewport, so scroll to the block instead
    this.mapEntryPointScrollTarget = isMobile
      ? page.getByTestId('location-block-container')
      : this.mapEntryPoint;
    this.mapModal = new MapModalComponent(page);
    this.propertyHighlightsComponent = new PropertyHighlightsComponent(page);
  }

  // Usually the page is reached from a property card; opening by URL is for tests that don't depend on availability
  async open(path: string): Promise<void> {
    await test.step(`Open the accommodation page "${path}"`, async () => {
      await this.page.goto(path);
    });
  }

  async checkUrl(language: Language): Promise<void> {
    await test.step(`Verify Accommodation page URL contains ".${language}.html"`, async () => {
      await expect(this.page).toHaveURL(new RegExp(`\\.${language}\\.html`));
    });
  }

  async scrollToMapEntryPoint(): Promise<void> {
    await test.step('Scroll to the map entry point', async () => {
      // The block can be re-rendered while the page loads ("Element is not attached to the DOM"), so retry until the button is there
      await expect(async () => {
        await this.mapEntryPointScrollTarget.scrollIntoViewIfNeeded();
        await expect(this.mapEntryPoint).toBeVisible({ timeout: 2000 });
      }).toPass();
    });
  }

  async clickMapEntryPoint(): Promise<void> {
    await test.step('Click map entry point', async () => {
      // In WebKit on CI the button can be clicked before the page finishes hydrating and nothing opens, so click again until the map opens.
      // The visibility check prevents a second click when the map opened late: the overlay would block it until the test timeout
      await expect(async () => {
        if (!(await this.mapModal.rootEl.isVisible())) {
          await this.mapEntryPoint.click();
        }
        await expect(this.mapModal.rootEl).toBeVisible({ timeout: 2000 });
      }).toPass();
    });
  }

  async checkAccommodationPageIsShown(propertyName: string): Promise<void> {
    await test.step(`Check the accommodation page of "${propertyName}" is shown`, async () => {
      await expect(this.page).toHaveURL(/\/hotel\//);
      await expect(this.page.getByRole('heading', { level: 1, name: propertyName })).toBeVisible();
    });
  }
}
