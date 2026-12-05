import * as components from '@features/components';
import { test as base, mergeTests } from '@playwright/test';
import { pageTest } from './pageFixture';

type MobileComponentFixture = {
  headerComponent: components.MobileHeaderComponent;
  languageSelectionModal: components.LanguageSelectionModal;
  searchComponent: components.MobileSearchComponent;
  propertyCardComponent: components.PropertyCardComponent;
};

const mobileComponentTest = base.extend<MobileComponentFixture>({
  headerComponent: async ({ page }, use) => {
    await use(new components.MobileHeaderComponent(page));
  },

  languageSelectionModal: async ({ page }, use) => {
    await use(new components.LanguageSelectionModal(page, true));
  },

  searchComponent: async ({ page }, use) => {
    await use(new components.MobileSearchComponent(page));
  },

  propertyCardComponent: async ({ page }, use) => {
    await use(new components.PropertyCardComponent(page, true));
  },
});

export const test = mergeTests(mobileComponentTest, pageTest);

export { expect } from '@playwright/test';
