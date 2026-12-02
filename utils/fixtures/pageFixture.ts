import * as pages from '@features/pages';
import { test as base } from '@playwright/test';

type PageTestFixture = {
  homePage: pages.HomePage;
  searchResultsPage: pages.SearchResultsPage;
};

export const pageTest = base.extend<PageTestFixture>({
  homePage: async ({ page, isMobile }, use) => {
    await use(new pages.HomePage(page, isMobile));
  },

  searchResultsPage: async ({ page }, use) => {
    await use(new pages.SearchResultsPage(page));
  },
});
