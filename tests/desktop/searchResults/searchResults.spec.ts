import { test } from '@utils/fixtures/desktop';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { TAG } from '@utils/testData/tags';
import { daysFromToday } from '@utils/dates';
import { buildSearchParams } from '@features/pages/searchResultsPage/data/searchParamsBuilder';
import { destinations } from '@utils/testData/destinations';

test.describe('Search Results', {
  tag: [TAG.type.regression, TAG.area.searchResults, TAG.owner.serhiiHoncharuk],
}, () => {
  const propertyName = 'Home Aparts for us';
  const adultsCount = 2;
  const roomsCount = 1;
  const childrenAges = [10];

  const searchParams = buildSearchParams(destinations.zvenyhorodka, daysFromToday(5), daysFromToday(6), {
    adults: adultsCount,
    rooms: roomsCount,
    childrenAges,
  });

  test.beforeEach(async ({ context }) => {
    await hideWebdriverFlag(context);
  });

  test('TC-RESULTS-001: Verify results count and that results match the searched destination and occupancy', async ({
    searchResultsPage,
  }) => {
    const propertiesCount = 2;

    await searchResultsPage.open(searchParams);

    await searchResultsPage.verifyResultsHeading(destinations.zvenyhorodka.name, propertiesCount);
    await searchResultsPage.verifyPropertiesCardsCount(propertiesCount);

    await searchResultsPage.verifyPropertyLocation(propertyName, destinations.zvenyhorodka.name);
    await searchResultsPage.verifyPropertyStayInfo(propertyName, {
      nights: 1,
      adults: adultsCount,
      children: childrenAges.length,
    });
  });
});
