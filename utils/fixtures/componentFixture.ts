import * as components from '@features/components';
import { test as base } from '@playwright/test';

type ComponentTestFixture = {
  currencySelectionModal: components.CurrencySelectionModal;
  headerComponent: components.HeaderComponent;
  heroBannerComponent: components.HeroBannerComponent;
  languageSelectionModal: components.LanguageSelectionModal;
  searchComponent: components.SearchComponent;
};

export const componentTest = base.extend<ComponentTestFixture>({
  currencySelectionModal: async ({ page, isMobile }, use) => {
    await use(new components.CurrencySelectionModal(page, isMobile));
  },

  headerComponent: async ({ page, isMobile }, use) => {
    await use(
      isMobile ? new components.MobileHeaderComponent(page) : new components.DesktopHeaderComponent(page),
    );
  },

  heroBannerComponent: async ({ page }, use) => {
    await use(new components.HeroBannerComponent(page));
  },

  languageSelectionModal: async ({ page, isMobile }, use) => {
    await use(new components.LanguageSelectionModal(page, isMobile));
  },

  searchComponent: async ({ page, isMobile }, use) => {
    await use(
      isMobile ? new components.MobileSearchComponent(page) : new components.DesktopSearchComponent(page),
    );
  },
});
