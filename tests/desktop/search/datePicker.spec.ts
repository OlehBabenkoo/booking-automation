import { test } from '@utils/fixtures/desktop';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { getPastDatesData } from '@utils/testData/search';
import { TAG } from '@utils/testData/tags';

test.describe('Search: date picker', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.marynaAzhazh],
}, () => {
  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
  });

  test('TC-SEARCH-003: Verify dates in the past cannot be selected in the date picker', async ({
    searchComponent,
  }) => {
    const { today, pastDays, pastDate, previousMonthShown, months } = getPastDatesData();

    await test.step('1. Click the dates field in the search form', async () => {
      await searchComponent.openDatePicker();
      await searchComponent.verifyDatePickerOpened();
      await searchComponent.verifyDatePickerMonths(months);
    });

    await test.step('2. Check the days before today and the previous-month button', async () => {
      await searchComponent.verifyDatesDisabled(pastDays);
      await searchComponent.verifyDateEnabled(today);
      await searchComponent.verifyPreviousMonthButtonShown(previousMonthShown);
    });

    // On the 1st of the month the past date is in the previous month, which the date picker does not show
    if (pastDate) {
      await test.step('3. Click a past date', async () => {
        const datesFieldText = await searchComponent.getDatesFieldText();

        await searchComponent.clickDisabledDate(pastDate);
        await searchComponent.verifyDateNotSelected(pastDate);
        await searchComponent.verifyDatesFieldText(datesFieldText);
      });
    }

    await test.step("4. Click today's date", async () => {
      await searchComponent.clickDate(today);
      await searchComponent.verifyOnlyCheckInSelected(today);
    });
  });
});
