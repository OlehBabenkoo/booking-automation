import { test } from '@utils/fixtures/mobile';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { getDestinationTextForms } from '@utils/testData/searchForm';
import { TAG } from '@utils/testData/tags';

test.describe('Search: destination', {
  tag: [TAG.type.regression, TAG.area.search, TAG.owner.annaSydoruk],
}, () => {
  test.beforeEach(async ({ homePage, context }) => {
    await hideWebdriverFlag(context);
    await homePage.open();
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
