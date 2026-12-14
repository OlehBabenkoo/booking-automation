import { test } from '@utils/fixtures/mobile';
import { CURRENCIES } from '@utils/testData/currencies';
import { TAG } from '@utils/testData/tags';

test.describe('Currency Selector', {
  tag: [TAG.type.regression, TAG.area.currency, TAG.owner.marynaAzhazh],
}, () => {
  const { ukrainianHryvnia, propertyCurrency, poundSterling } = CURRENCIES;

  test.beforeEach(async ({ headerComponent, currencySelectionModal, homePage }) => {
    await homePage.open();

    // Precondition: the currency in use is UAH. If it is not, it is set with the currency selector
    await headerComponent.openCurrencySelectionModal();
    await currencySelectionModal.verifyOpened();
    await currencySelectionModal.ensureCurrencyInUse(ukrainianHryvnia);
  });

  test('TC-CURRENCY-001: Verify the currency selector shows suggested and all currencies, including "Property currency", and marks the currency in use', async ({
    headerComponent,
    currencySelectionModal,
  }) => {
    await test.step('1. Click the currency selector button in the header', async () => {
      await headerComponent.openCurrencySelectionModal();
      await currencySelectionModal.verifyOpened();
      await currencySelectionModal.checkTitleAndNote();
    });

    await test.step('2. Check the groups in the dialog', async () => {
      await currencySelectionModal.checkCurrencyGroupsAreVisibleAndNotEmpty();
    });

    await test.step('3. Check the first two items of the "All currencies" group', async () => {
      await currencySelectionModal.checkFirstCurrencyIsMarked(ukrainianHryvnia);
      await currencySelectionModal.checkSecondCurrencyIs(propertyCurrency);
    });

    await test.step('4. Find "Pound Sterling" in the "All currencies" group', async () => {
      await currencySelectionModal.checkCurrencyInAllCurrenciesIsNotMarked(poundSterling);
    });
  });

  // TC-CURRENCY-002 is desktop only for now: it goes through the search, the property page and checkout
});
