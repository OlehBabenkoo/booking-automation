import { test } from '@utils/fixtures/mobile';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { formatOccupancy } from '@utils/testData/search';
import { CHILD_AGE, getChildrenWithAgesSearch, getChildWithoutAgeSearch } from '@utils/testData/searchForm';
import { TAG } from '@utils/testData/tags';

test.describe('Search: child ages', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.annaSydoruk],
}, () => {
  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  test('TC-SEARCH-007: Verify a search with a child without a specified age is not started', async ({
    searchComponent,
  }) => {
    const { destinationText, destination, checkIn, checkOut, occupancy } = getChildWithoutAgeSearch();

    await test.step('1. Choose the destination and select the check-in and check-out dates', async () => {
      await searchComponent.fillDestination(destinationText);
      await searchComponent.selectSuggestion(destination.name, destination.region);
      await searchComponent.selectDates(checkIn, checkOut);
      await searchComponent.verifyDestinationValue(destination.fullName);
      await searchComponent.verifyDatesValue(checkIn, checkOut);
    });

    await test.step("2. Open the occupancy selector and add 1 child. Do not select the child's age", async () => {
      await searchComponent.openOccupancy();
      await searchComponent.setOccupancyCount('children', occupancy.children);
      await searchComponent.verifyChildAges([CHILD_AGE.placeholder]);
    });

    // On mobile the occupancy selector covers the "Search" button, and "Done" stays disabled until the age is selected
    await test.step('3. Try to close the occupancy selector to click the "Search" button', async () => {
      await searchComponent.verifyOccupancyDoneDisabled();
      await searchComponent.verifyChildAgeError(CHILD_AGE.error);
      await searchComponent.verifyOccupancyCounts(occupancy);
      await searchComponent.verifySearchNotStarted();
    });
  });

  test('TC-SEARCH-008: Verify the age of each child is required and the ages are applied to the search', async ({
    searchComponent,
    searchResultsPage,
  }) => {
    const {
      destinationText,
      destination,
      checkIn,
      checkOut,
      occupancy,
      childAges,
      summaryPattern,
      searchParams,
    } = getChildrenWithAgesSearch();
    const occupancyText = formatOccupancy(occupancy);

    await test.step('1. Choose the destination and select the check-in and check-out dates', async () => {
      await searchComponent.fillDestination(destinationText);
      await searchComponent.selectSuggestion(destination.name, destination.region);
      await searchComponent.selectDates(checkIn, checkOut);
      await searchComponent.verifyDestinationValue(destination.fullName);
      await searchComponent.verifyDatesValue(checkIn, checkOut);
    });

    await test.step('2. Open the occupancy selector and add 2 children', async () => {
      await searchComponent.openOccupancy();
      await searchComponent.setOccupancyCount('children', occupancy.children);
      await searchComponent.verifyChildAges(childAges.map(() => CHILD_AGE.placeholder));
    });

    // The age list is a native <select>, so its options are checked without opening it
    await test.step('3. Open the age list of the first child', async () => {
      await searchComponent.verifyChildAgeOptions([CHILD_AGE.placeholder, ...CHILD_AGE.options]);
    });

    await test.step(`4. Select "${childAges.join('" and "')}" for the children. Click "Done"`, async () => {
      await searchComponent.selectChildAges(childAges);
      await searchComponent.verifyChildAges(childAges);
      await searchComponent.confirmOccupancy();
      await searchComponent.verifyOccupancyClosed();
      await searchComponent.verifyOccupancyValue(occupancyText);
    });

    await test.step('5. Click the "Search" button', async () => {
      await searchComponent.clickSearch();
      await searchResultsPage.verifyOpened();
      // The mobile Search Results page has 2 versions of the search form, so the occupancy and ages are checked in the summary and URL
      await searchResultsPage.verifySearchSummary(summaryPattern);
      await searchResultsPage.verifySearchParams(searchParams);
    });
  });
});
