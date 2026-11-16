import { expect, Page, test } from '@playwright/test';
import type { Language } from '@utils/testData/languages';
import { DesktopHeaderComponent } from '../components/common/desktopHeader.component';
import type { HeaderComponent } from '../components/common/header.component';
import { LanguageSelectionModal } from '../components/common/languageSelectionModal';
import { MobileHeaderComponent } from '../components/common/mobileHeader.component';
import { RoomTableComponent } from '../components/roomTable.component';
import { UserDetailsComponent } from '../components/userDetails.component';

export class AccommodationPage {
  // Opens in a new tab, so fixture components (bound to the main tab) can't be used here.
  // Checkout opens in this same tab, so its components (userDetails) live here too.
  readonly header: HeaderComponent;
  readonly languageSelectionModal: LanguageSelectionModal;
  readonly roomTable: RoomTableComponent;
  readonly userDetails: UserDetailsComponent;

  constructor(
    public readonly page: Page,
    isMobile: boolean,
  ) {
    this.header = isMobile ? new MobileHeaderComponent(page) : new DesktopHeaderComponent(page);
    this.languageSelectionModal = new LanguageSelectionModal(page, isMobile);
    this.roomTable = new RoomTableComponent(page);
    this.userDetails = new UserDetailsComponent(page);
  }

  async checkUrl(language: Language): Promise<void> {
    await test.step(`Verify Accommodation page URL contains ".${language}.html"`, async () => {
      await expect(this.page).toHaveURL(new RegExp(`\\.${language}\\.html`));
    });
  }
}
