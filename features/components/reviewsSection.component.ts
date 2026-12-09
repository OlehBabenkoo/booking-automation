import { expect, Locator, Page, test } from '@playwright/test';
import { BaseComponent } from './common/base.component';

export class ReviewsSectionComponent extends BaseComponent {
  private readonly categoriesSubsection: Locator;
  // Built from categoriesSubsection, which is only assigned in the constructor, so these are assigned there too
  private readonly categoriesTitle: Locator;
  private readonly categoryItems: Locator;
  private readonly showMoreCategoriesButton: Locator;
  private readonly reviewScore = this.root.getByTestId('review-score-component');
  private readonly reviewScoreValue = this.reviewScore.getByText(/^\d+[.,]\d$/);
  private readonly reviewScoreWord = this.reviewScore.getByText(/^[\p{L}\s]+$/u);
  // The count may have a thousands separator, e.g. "· 2,167 reviews"
  private readonly reviewsCount = this.reviewScore.getByText(/^\W*\d[\d,.\s]*\s\p{L}+$/u);
  // Desktop only; the carousel has no test id, so it's found by its accessible name
  private readonly guestsLovedMostCarousel = this.root.getByRole('region', {
    name: 'See what guests loved the most',
  });
  private readonly featuredReviews = this.guestsLovedMostCarousel.getByTestId('featuredreview');
  private readonly readAllReviewsButton: Locator;

  constructor(page: Page, isMobile: boolean) {
    super(page.getByTestId(isMobile ? 'PropertyReviewsRegionBlockMobile' : 'PropertyReviewsRegionBlock'));
    this.categoriesSubsection = isMobile
      ? this.root.getByTestId('ReviewSubscoresMobile')
      : this.root.getByRole('group').filter({ has: this.page.getByTestId('ReviewSubscoresDesktop') });
    // Desktop only: on mobile the subsection has no title
    this.categoriesTitle = this.categoriesSubsection.getByRole('heading', { name: 'Categories' });
    this.categoryItems = this.categoriesSubsection.getByTestId('review-subscore');
    // Mobile only: initially only some of the categories are rendered
    this.showMoreCategoriesButton = this.categoriesSubsection.getByTestId('review-summary-toggle-btn');
    // Desktop: next to the "See what guests loved the most" carousel; mobile: in the Categories subsection, shown after Show more
    this.readAllReviewsButton = this.root.getByTestId(
      isMobile ? 'read-all-reviews-btn' : 'fr-read-all-reviews',
    );
  }

  async scrollIntoView(): Promise<void> {
    await test.step('Scroll to the reviews section', async () => {
      // On mobile the block is re-rendered while it loads ("Element is not attached to the DOM"), so retry the scroll
      await expect(async () => {
        await this.root.scrollIntoViewIfNeeded({ timeout: 5000 });
        await expect(this.root).toBeInViewport({ timeout: 2000 });
      }).toPass();
    });
  }

  async checkReviewsSectionIsDisplayed(): Promise<void> {
    await test.step('Check the reviews section is displayed.', async () => {
      await expect(this.root).toBeInViewport();
    });
  }

  async checkReviewScoreIsShown(): Promise<void> {
    await test.step('Check the review score component shows the score, the score in words and the number of reviews', async () => {
      await expect(this.reviewScore).toBeVisible();
      await expect(this.reviewScoreValue).toBeVisible();
      await expect(this.reviewScoreWord).toBeVisible();
      await expect(this.reviewsCount).toBeVisible();
    });
  }

  async checkCategoriesTitleIsShown(): Promise<void> {
    await test.step('Check the Categories title is shown', async () => {
      await expect(this.categoriesTitle).toBeVisible();
    });
  }

  async clickShowMoreCategoriesButton(): Promise<void> {
    await test.step('Click the Show more button in the Categories subsection', async () => {
      // The Read all reviews button is only rendered in the expanded state, so it shows the click worked
      await expect(async () => {
        await this.showMoreCategoriesButton.click();
        await expect(this.readAllReviewsButton).toBeVisible({ timeout: 2000 });
      }).toPass({ timeout: 20_000 });
    });
  }

  async checkCategoriesAreShown(categories: readonly string[]): Promise<void> {
    await test.step('Check each category has a bar with a numeric rating', async () => {
      for (const name of categories) {
        await test.step(`Check the "${name}" category`, async () => {
          const category = this.categoryItems.filter({ hasText: name });
          await expect(category.getByRole('meter', { includeHidden: true })).toBeVisible();
          await expect(category.getByText(/^\d+[.,]\d$/)).toBeVisible();
        });
      }
    });
  }

  async checkGuestsLovedMostSubsectionIsShown(): Promise<void> {
    await test.step('Check the See what guests loved the most carousel and the Read all reviews button are shown', async () => {
      await expect(this.guestsLovedMostCarousel).toBeVisible();
      await expect(this.featuredReviews.first()).toBeVisible();
      await expect(this.readAllReviewsButton).toBeVisible();
    });
  }

  async clickReadAllReviewsButton(): Promise<void> {
    await test.step('Click the Read all reviews button', async () => {
      await this.readAllReviewsButton.click();
    });
  }
}
