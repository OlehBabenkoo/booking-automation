import { test } from '@utils/fixtures/desktop';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { getEarlierCheckInDates } from '@utils/testData/searchForm';
import { TAG } from '@utils/testData/tags';

test.describe('Search: check-out date', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.annaSydoruk],
}, () => {
  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  test('TC-SEARCH-011: Verify the check-out date cannot be earlier than the check-in date', async ({
    searchComponent,
  }) => {
    const { firstDate, earlierDate, checkOut } = getEarlierCheckInDates();

    await test.step('1. Open the date picker and select the first date', async () => {
      await searchComponent.openDatePicker();
      await searchComponent.clickDate(firstDate);
      await searchComponent.verifyOnlyCheckInSelected(firstDate);
    });

    await test.step('2. Select the earlier date', async () => {
      await searchComponent.clickDate(earlierDate);
      await searchComponent.verifyOnlyCheckInSelected(earlierDate);
      await searchComponent.verifyDatePickerOpened();
    });

    await test.step('3. Select the check-out date', async () => {
      await searchComponent.clickDate(checkOut);
      await searchComponent.verifyDatesValue(earlierDate, checkOut);
    });
  });
});
