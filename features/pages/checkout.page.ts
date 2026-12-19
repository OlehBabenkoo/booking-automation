import { expect, Locator, Page, test } from '@playwright/test';
import { CHECKOUT_TRANSLATIONS, type Language } from '@utils/testData/languages';
import { DesktopHeaderComponent } from '../components/common/desktopHeader.component';
import type { HeaderComponent } from '../components/common/header.component';
import { LanguageSelectionModal } from '../components/common/languageSelectionModal';
import { MobileHeaderComponent } from '../components/common/mobileHeader.component';
import { UserDetailsComponent } from '../components/userDetails.component';

export class CheckoutPage {
  // Opens in the property page's tab, which on desktop is not the main one, so fixture components can't be used here;
  // components are created from the page passed in.
  readonly header: HeaderComponent;
  readonly languageSelectionModal: LanguageSelectionModal;
  readonly userDetails: UserDetailsComponent;
  // Step names are also in the DOM as hidden text for screen readers (and on mobile as zero-width list labels),
  // so only the visible label is taken
  private readonly progressStepLabel: (name: string) => Locator;
  private readonly nextStepButton: (name: string) => Locator;
  private readonly layout: 'desktop' | 'mobile';

  constructor(
    public readonly page: Page,
    isMobile: boolean,
  ) {
    this.header = isMobile ? new MobileHeaderComponent(page) : new DesktopHeaderComponent(page);
    this.languageSelectionModal = new LanguageSelectionModal(page, isMobile);
    this.userDetails = new UserDetailsComponent(page);
    this.progressStepLabel = (name: string) =>
      page.getByText(name, { exact: true }).filter({ visible: true });
    this.nextStepButton = (name: string) => page.getByRole('button', { name, exact: true });
    this.layout = isMobile ? 'mobile' : 'desktop';
  }

  async checkUrl(language: Language): Promise<void> {
    await test.step(`Verify Checkout page URL is "book.html" with "lang=${language}"`, async () => {
      // After a language change on checkout the page becomes "book.<lang>.html"
      await expect(this.page).toHaveURL(
        new RegExp(`/book(\\.${language})?\\.html\\?(.*&)?lang=${language}(&|$)`),
      );
    });
  }

  async checkProgressStepsTranslation(language: Language): Promise<void> {
    await test.step(`Verify the progress steps are translated into ${language}`, async () => {
      for (const step of CHECKOUT_TRANSLATIONS[language][this.layout].progressSteps) {
        await expect(this.progressStepLabel(step)).toBeVisible();
      }
    });
  }

  async checkNextStepButtonTranslation(language: Language): Promise<void> {
    await test.step(`Verify the next step button is translated into ${language}`, async () => {
      await expect(
        this.nextStepButton(CHECKOUT_TRANSLATIONS[language][this.layout].nextStepButton),
      ).toBeVisible();
    });
  }
}
