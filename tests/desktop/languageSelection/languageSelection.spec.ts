import type { AccommodationPage, CheckoutPage } from '@features/pages';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { test } from '@utils/fixtures/desktop';
import { LANGUAGES, SEARCH_RESULTS_TRANSLATIONS } from '@utils/testData/languages';
import { getLvivSearch } from '@utils/testData/search';
import { TAG } from '@utils/testData/tags';

test.describe('Language Selector', {
  tag: [TAG.type.regression, TAG.area.language, TAG.owner.dmytroAtchalko],
}, () => {
  const englishGB = LANGUAGES.englishGB;
  const ukrainian = LANGUAGES.ukrainian;
  const expectedUaUrl = '/index.uk.html';
  const expectedUaSearchResultsUrl = '/searchresults.uk.html';

  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  test('TC-LANG-001 - Verify the language selector shows suggested and all languages, marks the language in use, and keeps it when closed without a choice', async ({
    headerComponent,
    languageSelectionModal,
    searchComponent,
  }) => {
    await test.step('1. Click the language selector button in the header', async () => {
      await headerComponent.openLanguageSelectionModal();
    });

    await test.step('2. Check the groups in the dialog', async () => {
      await languageSelectionModal.checkLanguageGroupsAreVisibleAndNotEmpty();
    });

    await test.step('3. Find "English (UK)" and "Українська" in the "All languages" group.', async () => {
      await languageSelectionModal.checkLanguageInAllLanguages(englishGB.code);
      await languageSelectionModal.checkLanguageInAllLanguages(ukrainian.code);
    });

    await test.step('4. Check which language is marked.', async () => {
      await languageSelectionModal.checkIfLanguageIsSelected(englishGB.code);
    });

    await test.step('5. Click the close (X) button without choosing a language', async () => {
      await languageSelectionModal.closeLanguageModalAndVerifyPageIsNotReloaded();
    });

    await test.step('6. Check the header and the search form', async () => {
      await headerComponent.checkLanguageInHeader(englishGB.code);
      await searchComponent.checkSearchButtonText(englishGB.code);
    });
  });

  test('TC-LANG-002 - Verify choosing Ukrainian applies it to the header and the search form and the selector marks it as the language in use', {
    tag: TAG.type.smoke,
  }, async ({ homePage, headerComponent, languageSelectionModal, searchComponent }) => {
    await test.step('1. Click the language selector button in the header', async () => {
      await headerComponent.openLanguageSelectionModal();
    });

    await test.step('2. Click "Українська" in the "All languages" group', async () => {
      await languageSelectionModal.selectLanguageAndVerifyPageIsReloaded(ukrainian.code);
      await homePage.checkUrl(expectedUaUrl);
    });

    await test.step('3. Check the texts of the header and the search form', async () => {
      await headerComponent.checkLanguageInHeader(ukrainian.code);
      await headerComponent.checkRegistrationTranslation(ukrainian.code);
      await headerComponent.checkMenubarTranslations(ukrainian.code);
      await searchComponent.checkSearchBoxTranslations(ukrainian.code);
    });

    await test.step('4. Click the language selector button in the header.', async () => {
      await headerComponent.openLanguageSelectionModal();
      await languageSelectionModal.checkIfLanguageIsSelected(ukrainian.code);
      await languageSelectionModal.checkIfLanguageIsNotSelected(englishGB.code);
    });
  });

  test('TC-LANG-003 - Verify the language can be changed on the Search Results page, the property page and the checkout page, and the user stays on the same page', async ({
    searchComponent,
    headerComponent,
    languageSelectionModal,
    searchResultsPage,
    propertyCardComponent,
  }) => {
    // The flow goes through 4 pages with 3 language changes (each reloads the page); in WebKit in CI it took ~70s,
    // the whole safari project timeout
    test.setTimeout(180_000);
    const { destinationText, destination, checkIn, checkOut, occupancy } = getLvivSearch();

    await test.step('Precondition: open the Search Results page for Lviv', async () => {
      await searchComponent.fillDestination(destinationText);
      await searchComponent.selectSuggestion(destination.name, destination.region);
      await searchComponent.selectDates(checkIn, checkOut);
      await searchComponent.setOccupancy(occupancy);
      await searchComponent.clickSearch();
    });

    await test.step('2. On the SRP, click the language selector button in the header and click "Українська" in the "All languages" group', async () => {
      await headerComponent.openLanguageSelectionModal();
      await languageSelectionModal.selectLanguageAndVerifyPageIsReloaded(ukrainian.code);
      await searchResultsPage.checkUrl(expectedUaSearchResultsUrl);
      await searchResultsPage.verifyHeading(SEARCH_RESULTS_TRANSLATIONS[ukrainian.code].lvivHeading);
      await searchComponent.verifyDestinationValue(
        SEARCH_RESULTS_TRANSLATIONS[ukrainian.code].lvivDestination,
      );
      await searchComponent.verifyOccupancyValue(SEARCH_RESULTS_TRANSLATIONS[ukrainian.code].lvivOccupancy);
    });

    let accommodationPage: AccommodationPage;
    let checkoutPage: CheckoutPage;

    await test.step('3. Click the name of the first property in the results list.', async () => {
      accommodationPage = await propertyCardComponent.selectFirstPropertyCard();
      await accommodationPage.checkUrl(ukrainian.code);
    });

    await test.step('4. On the property page, click the language selector button and click "English (UK)" in the "Усі мови" group.', async () => {
      await accommodationPage.header.openLanguageSelectionModal();
      await accommodationPage.languageSelectionModal.selectLanguageAndVerifyPageIsReloaded(englishGB.code);
      await accommodationPage.checkUrl(englishGB.code);
      await accommodationPage.header.checkLanguageInHeader(englishGB.code);
    });

    await test.step('5. In the "Availability" table, select 1 for the first room and click "I\'ll reserve".', async () => {
      await accommodationPage.roomTable.selectFirstRoom();
      checkoutPage = await accommodationPage.roomTable.proceedToCheckout();
    });

    await test.step('6. On the checkout page, click the language selector button and click "Українська" in the "All languages" group', async () => {
      await checkoutPage.header.openLanguageSelectionModal();
      await checkoutPage.languageSelectionModal.selectLanguageAndVerifyPageIsReloaded(ukrainian.code);
      await checkoutPage.checkUrl(ukrainian.code);
      await checkoutPage.header.checkLanguageInHeader(ukrainian.code);
      await checkoutPage.userDetails.checkHeadingTranslation(ukrainian.code);
    });
  });

  test('TC-LANG-004 - Verify the chosen language stays applied from the Home page through the Search Results page and the property page to checkout', async ({
    searchComponent,
    headerComponent,
    languageSelectionModal,
    searchResultsPage,
    propertyCardComponent,
    homePage,
  }) => {
    // The flow goes through 4 pages and a language change (reloads the page); in WebKit it takes ~76s, more than the 70s project timeout
    test.setTimeout(120_000);
    const { destinationText, destination, checkIn, checkOut, occupancy } = getLvivSearch();

    await test.step('1. Click the language selector button in the header and click "Українська" in the "All languages" group.', async () => {
      await headerComponent.openLanguageSelectionModal();
      await languageSelectionModal.selectLanguageAndVerifyPageIsReloaded(ukrainian.code);
      await homePage.checkUrl(expectedUaUrl);
      await searchComponent.checkSearchBoxTranslations(ukrainian.code);
    });

    await test.step('2. Type the destination text in the destination field and choose the destination from the suggestions.', async () => {
      await searchComponent.fillDestination(destinationText);
      await searchComponent.selectSuggestion(destination.name, destination.region);
    });

    await test.step('3. Select the check-in and check-out dates in the date picker.', async () => {
      await searchComponent.selectDates(checkIn, checkOut);
    });

    await test.step('4. Set occupancy.', async () => {
      await searchComponent.setOccupancy(occupancy);
    });

    await test.step('5. Click the "Шукати" button.', async () => {
      await searchComponent.clickSearch();
      await searchResultsPage.checkUrl(expectedUaSearchResultsUrl);
      await searchResultsPage.verifyHeading(SEARCH_RESULTS_TRANSLATIONS[ukrainian.code].lvivHeading);
    });

    let accommodationPage: AccommodationPage;

    await test.step('6. Click the name of the first property in the results list.', async () => {
      accommodationPage = await propertyCardComponent.selectFirstPropertyCard();
      await accommodationPage.checkUrl(ukrainian.code);
    });

    await test.step('7. On the property page, in the "Наявність місць" table, select 1 for the first room and click "Я забронюю".', async () => {
      await accommodationPage.roomTable.selectFirstRoom();
      const checkoutPage = await accommodationPage.roomTable.proceedToCheckout();
      await checkoutPage.checkUrl(ukrainian.code);
      await checkoutPage.checkProgressStepsTranslation(ukrainian.code);
      await checkoutPage.userDetails.checkHeadingTranslation(ukrainian.code);
      await checkoutPage.checkNextStepButtonTranslation(ukrainian.code);
      await checkoutPage.header.checkLanguageInHeader(ukrainian.code);
    });
  });
});
