import { test as base } from '@playwright/test';

export const promoFixture = base.extend<{ dismissPromoDialogs: void }>({
  dismissPromoDialogs: [
    async ({ page }, use) => {
      await page.addLocatorHandler(
        page.getByTestId('gta-interstitial-secondary-cta-test'),
        (continueButton) => continueButton.click(),
      );
      await use();
    },
    { auto: true },
  ],
});
