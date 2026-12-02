import * as components from '@features/components';
import { test as base, mergeTests } from '@playwright/test';
import { pageTest } from './pageFixture';
import { promoFixture } from './promoFixture';

type DesktopComponentFixture = {
  headerComponent: components.DesktopHeaderComponent;
  heroBannerComponent: components.HeroBannerComponent;
  languageSelectionModal: components.LanguageSelectionModal;
  searchComponent: components.DesktopSearchComponent;
};

const desktopComponentTest = base.extend<DesktopComponentFixture>({
  headerComponent: async ({ page }, use) => {
    await use(new components.DesktopHeaderComponent(page));
  },

  heroBannerComponent: async ({ page }, use) => {
    await use(new components.HeroBannerComponent(page));
  },

  languageSelectionModal: async ({ page }, use) => {
    await use(new components.LanguageSelectionModal(page, false));
  },

  searchComponent: async ({ page }, use) => {
    await use(new components.DesktopSearchComponent(page));
  },
});

export const test = mergeTests(desktopComponentTest, pageTest, promoFixture);

export { expect } from '@playwright/test';
