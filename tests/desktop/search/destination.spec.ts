import { test } from '@utils/fixtures/desktop';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { getLvivSearch } from '@utils/testData/search';
import { DESTINATION_ERROR, getDestinationTextForms } from '@utils/testData/searchForm';
import { TAG } from '@utils/testData/tags';

test.describe('Search: destination', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.annaSydoruk],
}, () => {
  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  test('TC-SEARCH-002: Verify a search without a destination is not started and an error message is shown', async ({
    searchComponent,
  }) => {
    const { checkIn, checkOut } = getLvivSearch();

    await test.step('1. Leave the destination field empty. Select the check-in and check-out dates', async () => {
      await searchComponent.verifyDestinationValue('');
      await searchComponent.checkDestinationContainerPlaceholderText('en-gb');
      await searchComponent.openDatePicker();
      await searchComponent.selectDates(checkIn, checkOut);
      await searchComponent.verifyDatesValue(checkIn, checkOut);
    });

    await test.step('2. Click the "Search" button', async () => {
      await searchComponent.clickSearch();
      await searchComponent.verifyDestinationError(DESTINATION_ERROR);
      await searchComponent.verifySearchNotStarted();
    });
  });

  for (const { text, destination } of getDestinationTextForms()) {
    test(`TC-SEARCH-010: Verify the destination can be entered in different text forms and the matching destination is suggested (${text})`, async ({
      searchComponent,
    }) => {
      await test.step(`1. Type "${text}" in the destination field`, async () => {
        await searchComponent.fillDestination(text);
        await searchComponent.verifyFirstSuggestion(destination.name, destination.region);
      });

      await test.step('2. Choose the first suggestion', async () => {
        await searchComponent.selectSuggestion(destination.name, destination.region);
        await searchComponent.verifyDestinationValue(destination.fullName);
        await searchComponent.verifySuggestionsClosed();
        await searchComponent.verifyDatePickerOpened();
      });
    });
  }
});
