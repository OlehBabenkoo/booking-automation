import * as pages from '@features/pages';
import { test as base } from '@playwright/test';

type Layout = 'mobile' | 'desktop';

type PageTestFixture = {
  homePage: pages.HomePage;
  searchResultsPage: pages.SearchResultsPage;
  signInPage: pages.SignInPage;
  securitySettingsPage: pages.SecuritySettingsPage;
  layout: Layout;
  closePromoSheet: void;
};

export const pageTest = base.extend<PageTestFixture>({
  homePage: async ({ page, isMobile }, use) => {
    await use(new pages.HomePage(page, isMobile));
  },

  searchResultsPage: async ({ page }, use) => {
    await use(new pages.SearchResultsPage(page));
  },
  signInPage: async ({ page, isMobile }, use) => {
    await use(new pages.SignInPage(page, isMobile));
  },
  securitySettingsPage: async ({ page, isMobile }, use) => {
    await use(new pages.SecuritySettingsPage(page, isMobile));
  },
  layout: async ({ isMobile }, use) => {
    await use(isMobile ? 'mobile' : 'desktop');
  },

  // Booking shows seasonal promo sheets (Black Friday, Christmas, ...) that block clicks.
  // They share one container and close button, so this closes any of them whenever one appears.
  closePromoSheet: [
    async ({ page }, use) => {
      const promoSheet = page.getByTestId('context-sheet-cont');

      await page.addLocatorHandler(promoSheet, async () => {
        // dispatchEvent, not click: on desktop the discount modal can cover the sheet and catch a real click
        await promoSheet.getByRole('button', { name: 'Close sheet' }).dispatchEvent('click');
      });
      await use();
    },
    { auto: true },
  ],
});
