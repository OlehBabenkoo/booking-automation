import { test } from '@utils/fixtures/mobile';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { getFlexibleSearch, toFlexibleSummaryPattern } from '@utils/testData/search';
import { TAG } from '@utils/testData/tags';

test.describe('Search: flexible dates', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.marynaAzhazh],
}, () => {
  // Booking.com remembers the last search, so every stay length runs as its own test in a new browser session
  const { destination, adults, months, extraMonth, stays } = getFlexibleSearch();

  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  for (const { stay, custom, datesText } of stays) {
    test(`TC-SEARCH-005: Verify search by approximate stay length and up to 3 travel months (${stay})`, async ({
      searchComponent,
      searchResultsPage,
    }) => {
      await test.step('1. Choose the destination from the suggestions', async () => {
        await searchComponent.fillDestination(destination.name);
        await searchComponent.selectSuggestion(destination.name, destination.region);
        await searchComponent.verifyDestinationValue(destination.fullName);
        await searchComponent.verifyDatePickerOpened();
      });

      await test.step('2. Open the "I\'m flexible" tab in the date picker', async () => {
        await searchComponent.openFlexibleTab();
        await searchComponent.verifyFlexibleTabContent();
      });

      await test.step(`3. Select "${stay}" under "How long do you want to stay?"`, async () => {
        await searchComponent.selectStayLength(stay);
        await searchComponent.verifyStayLengthSelected(stay);
        // Only "Other" has the number of nights and check-in day fields
        if (custom) {
          await searchComponent.verifyCustomStayFields();
          await searchComponent.setCustomStay(custom);
          await searchComponent.verifyCustomStay(custom);
        }
      });

      await test.step('4. Select the 3 travel months', async () => {
        await searchComponent.selectMonths(months);
        await searchComponent.verifyMonthsSelected(months);
      });

      await test.step('5. Try to select the extra month', async () => {
        await searchComponent.clickDisabledMonth(extraMonth);
        await searchComponent.verifyOtherMonthsDisabled(extraMonth);
        await searchComponent.verifyMonthsSelected(months);
      });

      await test.step('6. Confirm the dates and click the "Search" button', async () => {
        await searchComponent.confirmFlexibleDates();
        await searchComponent.verifyFlexibleDatesValue(datesText);
        await searchComponent.clickSearch();
        await searchResultsPage.verifyOpened();
        await searchResultsPage.verifySearchSummary(
          toFlexibleSummaryPattern(destination.name, datesText, adults),
        );
      });
    });
  }
});
