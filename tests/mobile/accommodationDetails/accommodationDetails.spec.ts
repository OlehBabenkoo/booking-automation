import { test } from '@utils/fixtures/mobile';
import { TAG } from '@utils/testData/tags';
import { hideWebdriverFlag } from '@utils/helpers/browser';
import { AccommodationPage } from '@features/pages';
import { getZvenyhorodkaSearch } from '@utils/testData/search';
import { PROPERTY_WITH_REVIEWS, REVIEW_CATEGORIES } from '@utils/testData/reviews';

test.describe('Accommodation details tests', {
  tag: [TAG.type.regression, TAG.area.accommodation, TAG.owner.dmytroAtchalko],
}, () => {
  test.slow();

  let accommodationPage: AccommodationPage;

  // Without it Booking detects automation and serves a search results page that ignores the URL search params
  test.beforeEach(async ({ context }) => {
    await hideWebdriverFlag(context);
  });

  test.describe('Test property', () => {
    const testProperty = getZvenyhorodkaSearch();

    test.beforeEach(async ({ homePage, searchComponent, searchResultsPage, propertyCardComponent }) => {
      const { destinationText, destination, checkIn, checkOut, occupancy } = testProperty;
      await homePage.open();
      // Searched through the form: in CI Booking ignores the search params of a direct /searchresults URL
      await searchComponent.fillDestination(destinationText);
      await searchComponent.selectSuggestion(destination.name, destination.region);
      await searchComponent.selectDates(checkIn, checkOut);
      await searchComponent.setOccupancy(occupancy);
      await searchComponent.clickSearch();
      await searchResultsPage.verifyOpened();
      accommodationPage = await propertyCardComponent.clickPropertyCardTitleWithName(
        testProperty.propertyName,
      );
      await accommodationPage.declineCookiesWhenShown();
    });

    test('TC-DETAILS-003 - Map widget: open the property location on the map and close it', async () => {
      await test.step('1. Scroll down to the map widget on the property page', async () => {
        await accommodationPage.scrollToMapEntryPoint();
      });

      await test.step('2. Click the map widget', async () => {
        await accommodationPage.clickMapEntryPoint();
        await accommodationPage.mapModal.checkMapIsShown();
        await accommodationPage.mapModal.checkInformationWindowTitle(testProperty.propertyName);
        await accommodationPage.mapModal.checkPropertyIsShownOnMap(testProperty.propertyName);
      });

      await test.step('3. Close the map', async () => {
        await accommodationPage.mapModal.clickCloseMapButton();
        await accommodationPage.mapModal.checkMapIsNotShown();
        await accommodationPage.checkAccommodationPageIsShown(testProperty.propertyName);
      });
    });

    test('TC-DETAILS-004 - Property highlights section displays highlight cards with icons and titles', async () => {
      await test.step('1. Scroll down to the Property highlights section', async () => {
        await accommodationPage.propertyHighlightsComponent.scrollDownToThePropertyHighlightsComponent();
        await accommodationPage.propertyHighlightsComponent.checkPropertyHighlightsComponentIsDisplayed();
      });

      await test.step('2. Look at the highlight cards in the section.', async () => {
        await accommodationPage.propertyHighlightsComponent.checkPropertyHighlightsCardsAreDisplayed();
        await accommodationPage.propertyHighlightsComponent.checkPropertyHighlightsCardsHaveIcons();
        await accommodationPage.propertyHighlightsComponent.checkPropertyHighlightsCardsHaveText();
      });
    });
  });

  // The test property has no reviews yet
  test.describe('Property with reviews', () => {
    test.beforeEach(async ({ homePage, page }) => {
      await homePage.open();
      accommodationPage = new AccommodationPage(page, true);
      await accommodationPage.open(PROPERTY_WITH_REVIEWS.path);
      await accommodationPage.checkAccommodationPageIsShown(PROPERTY_WITH_REVIEWS.name);
      await accommodationPage.declineCookiesWhenShown();
    });

    test('TC-DETAILS-002-M - Guest reviews: reviews section and reviews modal', async () => {
      await test.step('1. Scroll down to the reviews section.', async () => {
        await accommodationPage.reviewsSection.scrollIntoView();
        await accommodationPage.reviewsSection.checkReviewsSectionIsDisplayed();
      });

      await test.step('2. Look at the review score component.', async () => {
        await accommodationPage.reviewsSection.checkReviewScoreIsShown();
      });

      await test.step('3. Look at the Categories subsection.', async () => {
        await accommodationPage.reviewsSection.clickShowMoreCategoriesButton();
        await accommodationPage.reviewsSection.checkCategoriesAreShown(REVIEW_CATEGORIES);
      });

      await test.step('4. Click the Read all reviews button in the Categories subsection.', async () => {
        await accommodationPage.reviewsSection.clickReadAllReviewsButton();
        await accommodationPage.reviewsModal.checkReviewsModalIsShown();
      });
    });
  });
});
