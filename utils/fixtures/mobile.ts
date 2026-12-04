import * as components from '@features/components';
import { test as base, mergeTests } from '@playwright/test';
import { pageTest } from './pageFixture';

type MobileComponentFixture = {
  currencySelectionModal: components.CurrencySelectionModal;
  headerComponent: components.MobileHeaderComponent;
  languageSelectionModal: components.LanguageSelectionModal;
  searchComponent: components.MobileSearchComponent;
};

const mobileComponentTest = base.extend<MobileComponentFixture>({
  currencySelectionModal: async ({ page }, use) => {
    await use(new components.CurrencySelectionModal(page, true));
  },

  headerComponent: async ({ page }, use) => {
    await use(new components.MobileHeaderComponent(page));
  },

  languageSelectionModal: async ({ page }, use) => {
    await use(new components.LanguageSelectionModal(page, true));
  },

  searchComponent: async ({ page }, use) => {
    await use(new components.MobileSearchComponent(page));
  },
});

export const test = mergeTests(mobileComponentTest, pageTest);

export { expect } from '@playwright/test';
