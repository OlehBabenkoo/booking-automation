import * as components from '@features/components';
import { test as base, mergeTests } from '@playwright/test';
import { accountSettingsFixture, authFixture } from './authFixture';
import { pageTest } from './pageFixture';
import { promoFixture } from './promoFixture';

type MobileComponentFixture = {
  currencySelectionModal: components.CurrencySelectionModal;
  headerComponent: components.MobileHeaderComponent;
  languageSelectionModal: components.LanguageSelectionModal;
  searchComponent: components.MobileSearchComponent;
  propertyCardComponent: components.PropertyCardComponent;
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

  propertyCardComponent: async ({ page }, use) => {
    await use(new components.PropertyCardComponent(page, true));
  },
});

export const test = mergeTests(mobileComponentTest, pageTest, promoFixture);
export const authTest = mergeTests(test, authFixture);
export const accountSettingsTest = mergeTests(test, accountSettingsFixture);

export { expect } from '@playwright/test';
