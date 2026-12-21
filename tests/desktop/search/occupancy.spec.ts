import { test } from '@utils/fixtures/desktop';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { DEFAULT_OCCUPANCY, formatOccupancy, OCCUPANCY_LIMITS } from '@utils/testData/search';
import { TAG } from '@utils/testData/tags';

test.describe('Search: occupancy', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.marynaAzhazh],
}, () => {
  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  test('TC-SEARCH-006: Verify adults, children and rooms can be set only within allowed limits and are kept until changed', async ({
    searchComponent,
  }) => {
    const { adults, children, rooms } = OCCUPANCY_LIMITS;

    await test.step('1. Open the occupancy selector in the search form', async () => {
      await searchComponent.openOccupancy();
      await searchComponent.verifyOccupancyCounts(DEFAULT_OCCUPANCY);
      await searchComponent.verifyDecreaseDisabled('children');
      await searchComponent.verifyDecreaseDisabled('rooms');
    });

    await test.step(`2. Decrease adults to ${adults.min}, then increase to ${adults.max}`, async () => {
      await searchComponent.setOccupancyCount('adults', adults.min);
      await searchComponent.verifyDecreaseDisabled('adults');
      await searchComponent.setOccupancyCount('adults', adults.max);
      await searchComponent.verifyIncreaseDisabled('adults');
    });

    await test.step(`3. Increase children to ${children.max}, then decrease to ${children.min}`, async () => {
      await searchComponent.setOccupancyCount('children', children.max);
      await searchComponent.verifyIncreaseDisabled('children');
      await searchComponent.verifyChildAgeFieldsCount(children.max);
      await searchComponent.setOccupancyCount('children', children.min);
      await searchComponent.verifyDecreaseDisabled('children');
      await searchComponent.verifyChildAgeFieldsCount(0);
    });

    await test.step(`4. Decrease rooms to ${rooms.min}, then increase to ${rooms.max}`, async () => {
      await searchComponent.setOccupancyCount('rooms', rooms.min);
      await searchComponent.verifyDecreaseDisabled('rooms');
      await searchComponent.setOccupancyCount('rooms', rooms.max);
      await searchComponent.verifyIncreaseDisabled('rooms');
    });

    await test.step('5. Set the final occupancy, click "Done" and open the occupancy selector again', async () => {
      await searchComponent.setOccupancyCount('adults', DEFAULT_OCCUPANCY.adults);
      await searchComponent.setOccupancyCount('children', DEFAULT_OCCUPANCY.children);
      await searchComponent.setOccupancyCount('rooms', DEFAULT_OCCUPANCY.rooms);
      await searchComponent.confirmOccupancy();
      await searchComponent.verifyOccupancyClosed();
      await searchComponent.verifyOccupancyValue(formatOccupancy(DEFAULT_OCCUPANCY));
      await searchComponent.openOccupancy();
      await searchComponent.verifyOccupancyCounts(DEFAULT_OCCUPANCY);
    });
  });
});
