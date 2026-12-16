import { test } from '@utils/fixtures/mobile';
import { CheckoutPage } from '@features/pages';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { CURRENCIES } from '@utils/testData/currencies';
import { FAKE_GUEST } from '@utils/testData/guest';
import { getLvivSearch } from '@utils/testData/search';
import { TAG } from '@utils/testData/tags';

test.describe('Currency Selector', {
  tag: [TAG.type.regression, TAG.area.currency, TAG.owner.marynaAzhazh],
}, () => {
  const { ukrainianHryvnia, propertyCurrency, poundSterling } = CURRENCIES;

  test.beforeEach(async ({ headerComponent, currencySelectionModal, homePage, context }) => {
    await hideWebdriverFlag(context);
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

  test('TC-CURRENCY-002: Verify the chosen currency stays applied from the Home page through the Search Results page and the property page to checkout', async ({
    homePage,
    headerComponent,
    currencySelectionModal,
    searchComponent,
    searchResultsPage,
    isMobile,
  }) => {
    // 4 pages of the live site: longer than the default 60 s
    test.slow();
    const { destinationText, destination, checkIn, checkOut } = getLvivSearch();

    await test.step('1. Click the currency selector button in the header and click "Pound Sterling" in the "Suggested for you" group', async () => {
      await headerComponent.openCurrencySelectionModal();
      await currencySelectionModal.verifyOpened();
      await currencySelectionModal.selectSuggestedCurrency(poundSterling);
      await headerComponent.checkCurrencyInHeader(poundSterling);
      await homePage.checkPricesShownIn(poundSterling.symbol);
      await homePage.checkUrl('selected_currency=GBP');
    });

    await test.step('2. Type the destination text, choose the destination from the suggestions, select the check-in and check-out dates and click the "Search" button', async () => {
      await searchComponent.fillDestination(destinationText);
      await searchComponent.selectSuggestion(destination.name, destination.region);
      await searchComponent.selectDates(checkIn, checkOut);
      await searchComponent.clickSearch();
      await searchResultsPage.verifyOpened();
      await headerComponent.checkCurrencyInHeader(poundSterling);
      await searchResultsPage.checkPricesShownIn(poundSterling.symbol);
      // On mobile the "Your budget (per night)" filter is in the filters modal
      await searchResultsPage.openFilters();
      await searchResultsPage.verifyFiltersOpened();
      await searchResultsPage.checkBudgetFilterShownIn(poundSterling.symbol);
      await searchResultsPage.closeFilters();
      await searchResultsPage.verifyFiltersClosed();
    });

    const propertyPage =
      await test.step('3. Click the name of the first property in the results list', async () => {
        const property = await searchResultsPage.openFirstProperty();
        await property.verifyOpened();
        await property.header.checkCurrencyInHeader(poundSterling);
        await property.checkAvailabilityPricesIn(poundSterling);
        return property;
      });

    // On mobile "I'll reserve" is "Reserve" on the room + "Next step", and "Next: Final details" is "To final step"
    const checkoutPage =
      await test.step('4. In the "Availability" table, select 1 for the first room and click "I\'ll reserve"', async () => {
        await propertyPage.selectFirstRoom();
        await propertyPage.reserve();
        const checkout = new CheckoutPage(propertyPage.page, isMobile);
        await checkout.verifyOpened();
        await checkout.checkStep('Your details');
        await checkout.header.checkCurrencyInHeader(poundSterling);
        await checkout.checkTotalShownIn(poundSterling.symbol);
        return checkout;
      });

    // "Complete booking" is never clicked: no real booking is made
    await test.step('5. Fill in the guest details from the test data and click "Next: Final details"', async () => {
      await checkoutPage.fillGuestDetails(FAKE_GUEST);
      await checkoutPage.goToFinalDetails();
      await checkoutPage.checkStep('Finish booking');
      await checkoutPage.header.checkCurrencyInHeader(poundSterling);
      await checkoutPage.checkTotalShownIn(poundSterling.symbol);
    });
  });
});
