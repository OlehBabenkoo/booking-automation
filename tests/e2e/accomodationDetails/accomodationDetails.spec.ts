import type { AccommodationPage } from '@features/pages';
import { test } from '@utils/fixtures';
import { REVIEW_CATEGORIES } from '@utils/testData/reviews';
import { getZvenyhorodkaSearch } from '@utils/testData/search';

test.describe('Accomodation details tests', () => {
  test.slow();

  let accommodationPage: AccommodationPage;

  test.beforeEach(async ({ searchResultsPage, propertyCardComponent, homePage }) => {
    await homePage.open();
    await searchResultsPage.open(getZvenyhorodkaSearch());
    accommodationPage = await propertyCardComponent.clickZolotiyLevPropertyCardTitle();
    await accommodationPage.declineCookiesWhenShown();
  });

  test('TC-DETAILS-001 - Property gallery: browse images in the modal and use “Reserve now” from it', async ({
    isMobile,
  }) => {
    test.skip(isMobile, 'Gallery modal is not used on mobile');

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

  test('TC-DETAILS-002 - Guest reviews: review tab, reviews section and reviews modal', async ({
    isMobile,
  }) => {
    test.skip(
      isMobile,
      'Navigation tabs and the See what guests loved the most subsection are not shown on mobile',
    );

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

  test('TC-DETAILS-002-M - Guest reviews: reviews section and reviews modal', async ({ isMobile }) => {
    test.skip(!isMobile, 'Mobile version of TC-DETAILS-002');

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

  test('TC-DETAILS-003 - Map widget: open the property location on the map and close it', async ({
    isMobile,
  }) => {
    await test.step('1. Scroll down to the map widget on the property page', async () => {
      await accommodationPage.scrollToMapEntryPoint();
    });

    await test.step('2. Click the map widget', async () => {
      await accommodationPage.clickMapEntryPoint();
      await accommodationPage.mapModal.checkMapIsShown();
      await accommodationPage.mapModal.checkInformationWindowTitle();
      await accommodationPage.mapModal.checkPropertyIsShownOnMap();
    });

    await test.step('3. Close the map', async () => {
      await accommodationPage.mapModal.clickCloseMapButton();
      await accommodationPage.mapModal.checkMapIsNotShown();
      await accommodationPage.checkAccommodationPageIsShown(getZvenyhorodkaSearch().propertyName);
    });
  });

  test('TC-DETAILS-004 - Property highlights section displays highlight cards with icons and titles', async ({
    isMobile,
  }) => {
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

  test('TC-DETAILS-005 - Availability table displays apartment types with price, conditions and quantity selector', async ({
    isMobile,
  }) => {
    test.skip(isMobile, 'Availability table is not used on mobile, rooms are shown as cards');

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
