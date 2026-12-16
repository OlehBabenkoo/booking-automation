import * as components from '@features/components';
import { test as base, mergeTests } from '@playwright/test';
import { accountSettingsFixture, authFixture } from './authFixture';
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
export const authTest = mergeTests(test, authFixture);
export const accountSettingsTest = mergeTests(test, accountSettingsFixture);

export { expect } from '@playwright/test';
