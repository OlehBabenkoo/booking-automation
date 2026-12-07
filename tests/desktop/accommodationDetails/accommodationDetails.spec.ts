import { test } from '@utils/fixtures/desktop';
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

    test('TC-DETAILS-001 - Property gallery: browse images in the modal and use “Reserve now” from it', async () => {
      await test.step('1. Look at the image section under the property name', async () => {
        await accommodationPage.photoGallery.checkPhotoGalleryIsShown();
      });

      await test.step('2. Click any image', async () => {
        await accommodationPage.photoGallery.openImageInGalleryModal();
        await accommodationPage.galleryModal.checkGalleryModalIsShown();
        await accommodationPage.galleryModal.checkModalTilesAreShown();
      });

      await test.step('3. Click any image in the modal', async () => {
        await accommodationPage.galleryModal.clickFirstModalTile();
      });

      await test.step('4. Click the Previous button.', async () => {
        await accommodationPage.galleryModal.clickPreviousImageButton();
        await accommodationPage.galleryModal.checkLastPhotoIsShown();
      });

      await test.step('5. Click the Next button.', async () => {
        await accommodationPage.galleryModal.clickNextImageButton();
        await accommodationPage.galleryModal.checkFirstPhotoIsShown();
      });

      await test.step('6. Click any image in the thumbnails', async () => {
        await accommodationPage.galleryModal.clickSecondGalleryPhotoThumb();
        await accommodationPage.galleryModal.checkSecondPhotoIsShown();
      });

      await test.step('7. Click the Back to gallery button in the modal header.', async () => {
        await accommodationPage.galleryModal.clickBackToGalleryButton();
        await accommodationPage.galleryModal.checkGalleryGridIsShown();
      });

      await test.step('8. Click the Reserve now button in the modal header', async () => {
        await accommodationPage.galleryModal.clickReserveNowButton();
        await accommodationPage.galleryModal.checkGalleryModalIsNotShown();
        await accommodationPage.roomTable.checkIsScrolledTo();
      });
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

    test('TC-DETAILS-005 - Availability table displays apartment types with price, conditions and quantity selector', async () => {
      await test.step('1. Scroll down to the Availability section.', async () => {
        await accommodationPage.roomTable.scrollDownToTheAvailabilityTable();
      });

      await test.step('2. Look at the table header.', async () => {
        await accommodationPage.roomTable.checkTableHeaderIsDisplayed();
        await accommodationPage.roomTable.checkPropertyTypeColumnIsDisplayed();
        await accommodationPage.roomTable.checkTodaysPriceColumnIsDisplayed();
        await accommodationPage.roomTable.checkRoomsNumberColumnIsDisplayed();
      });

      await test.step('3. Look at the “Property Type” cell.', async () => {
        await accommodationPage.roomTable.checkPropertyTypeCellHasBedInfo();
        await accommodationPage.roomTable.checkPropertyTypeCellHasFacilityTags();
      });

      await test.step('4. Look at the “Today’s Price” cell of an option row.', async () => {
        await accommodationPage.roomTable.checkTodaysPriceCellHasPrice();
        await accommodationPage.roomTable.checkTodaysPriceCellHasTaxesNote();
      });

      await test.step('5. Look at the “Rooms number” cell of an option row.', async () => {
        await accommodationPage.roomTable.checkRoomsNumberDropdownIsDisplayed();
        await accommodationPage.roomTable.checkRoomsNumberDropdownHasDefaultValue();
      });

      await test.step('6. Look at the last column of the table (the one without a title in the header).', async () => {
        await accommodationPage.roomTable.checkReserveButtonIsDisplayed();
        await accommodationPage.roomTable.checkReserveButtonHasNote();
      });
    });
  });

  // The test property has no reviews yet
  test.describe('Property with reviews', () => {
    test.beforeEach(async ({ homePage, page }) => {
      await homePage.open();
      accommodationPage = new AccommodationPage(page, false);
      await accommodationPage.open(PROPERTY_WITH_REVIEWS.path);
      await accommodationPage.checkAccommodationPageIsShown(PROPERTY_WITH_REVIEWS.name);
      await accommodationPage.declineCookiesWhenShown();
    });

    test('TC-DETAILS-002 - Guest reviews: review tab, reviews section and reviews modal', async () => {
      await test.step('1. Look at the navigation tabs at the top of the page.', async () => {
        await accommodationPage.propertyNav.checkGuestReviewsTabIsShownAndContainsNumberOfReviews();
      });

      await test.step('2. Click the Guest reviews tab.', async () => {
        await accommodationPage.propertyNav.clickGuestReviewsTab();
        await accommodationPage.reviewsModal.checkReviewsModalIsShown();
      });

      await test.step('3. Close the reviews modal.', async () => {
        await accommodationPage.reviewsModal.clickCloseReviewsModalButton();
        await accommodationPage.reviewsModal.checkReviewsModalIsHidden();
      });

      await test.step('4. Scroll down to the reviews section.', async () => {
        await accommodationPage.reviewsSection.scrollIntoView();
        await accommodationPage.reviewsSection.checkReviewsSectionIsDisplayed();
      });

      await test.step('5. Look at the review score component.', async () => {
        await accommodationPage.reviewsSection.checkReviewScoreIsShown();
      });

      await test.step('6. Look at the Categories subsection.', async () => {
        await accommodationPage.reviewsSection.checkCategoriesTitleIsShown();
        await accommodationPage.reviewsSection.checkCategoriesAreShown(REVIEW_CATEGORIES);
      });

      await test.step('7. Look at the See what guests loved the most subsection.', async () => {
        await accommodationPage.reviewsSection.checkGuestsLovedMostSubsectionIsShown();
      });

      await test.step('8. Click the Read all reviews button in this subsection.', async () => {
        await accommodationPage.reviewsSection.clickReadAllReviewsButton();
        await accommodationPage.reviewsModal.checkReviewsModalIsShown();
      });
    });
  });
});
