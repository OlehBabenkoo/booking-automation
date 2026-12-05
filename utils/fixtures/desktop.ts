import * as components from '@features/components';
import { test as base, mergeTests } from '@playwright/test';
import { pageTest } from './pageFixture';

type DesktopComponentFixture = {
  headerComponent: components.DesktopHeaderComponent;
  heroBannerComponent: components.HeroBannerComponent;
  languageSelectionModal: components.LanguageSelectionModal;
  searchComponent: components.DesktopSearchComponent;
  propertyCardComponent: components.PropertyCardComponent;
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

  propertyCardComponent: async ({ page }, use) => {
    await use(new components.PropertyCardComponent(page, false));
  },
});

export const test = mergeTests(desktopComponentTest, pageTest);

export { expect } from '@playwright/test';
