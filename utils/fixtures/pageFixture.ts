import * as pages from '@features/pages';
import { test as base, type Page } from '@playwright/test';

type PageTestFixture = {
  homePage: pages.HomePage;
  searchResultsPage: pages.SearchResultsPage;
  accommodationPage: pages.AccommodationPage;
  signInPage: pages.SignInPage;
  closePromoSheet: void;
  declineCookies: void;
};

export const pageTest = base.extend<PageTestFixture>({
  homePage: async ({ page, isMobile }, use) => {
    await use(new pages.HomePage(page, isMobile));
  },

  searchResultsPage: async ({ page, isMobile }, use) => {
    await use(new pages.SearchResultsPage(page, isMobile));
  },

  accommodationPage: async ({ page, isMobile }, use) => {
    await use(new pages.AccommodationPage(page, isMobile));
  },

  signInPage: async ({ page, isMobile }, use) => {
    await use(new pages.SignInPage(page, isMobile));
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

  // TODO: remove once storage state with cookie consent is in place (chore/storage-state).
  // Locally (EU) the OneTrust cookie banner covers the bottom of the screen (e.g. the mobile date picker "Done" button);
  // the US CI runner doesn't show it. Declined only if and when it gets in the way, instead of waiting for it.
  declineCookies: [
    async ({ page, context }, use) => {
      const declineCookiesOn = async (tab: Page) => {
        const declineButton = tab.locator('#onetrust-reject-all-handler');

        await tab.addLocatorHandler(declineButton, async () => {
          // Not click(): the banner slides in, and click() waits for it to stop moving, which can deadlock the handler.
          await declineButton.dispatchEvent('click');
        });
      };

      await declineCookiesOn(page);
      // The property page opens in a new tab on desktop and iOS Safari
      context.on('page', declineCookiesOn);
      await use();
    },
    { auto: true },
  ],
});
