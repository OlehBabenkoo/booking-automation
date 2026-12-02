import { expect, type Locator, type Page, test } from '@playwright/test';
import { CURRENCY_MODAL_TEXTS, type Currency } from '@utils/testData/currencies';
import { BaseComponent } from './base.component';

export class CurrencySelectionModal extends BaseComponent {
  private readonly title = this.root.getByRole('heading', { level: 2 });
  private readonly closeButton = this.root.getByRole('button', { name: 'Close currency selector' });
  private readonly suggestedCurrencyItems = this.root
    .getByTestId(CURRENCY_MODAL_TEXTS.suggestedGroup)
    .getByTestId('selection-item');
  private readonly allCurrencyItems = this.root
    .getByTestId(CURRENCY_MODAL_TEXTS.allGroup)
    .getByTestId('selection-item');
  // Desktop shows "Pound Sterling GBP", mobile shows "GBP Pound Sterling", so match name and code separately
  private readonly currencyIn = (group: Locator, currency: Currency) =>
    group.filter({ hasText: currency.name }).filter({ hasText: currency.code });

  constructor(page: Page, isMobile: boolean) {
    super(
      isMobile
        ? page.getByTestId('header-mobile-menu-currency-picker-modal')
        : page.locator('#header_currency_picker'),
    );
  }

  private async checkCurrencyItem(item: Locator, currency: Currency): Promise<void> {
    await expect(item).toContainText(currency.name);
    await expect(item).toContainText(currency.code);
  }

  /** A marked item is pressed and shows a check mark icon; other items have no icon. */
  private async checkItemIsMarked(item: Locator): Promise<void> {
    await expect(item).toHaveAttribute('aria-pressed', 'true');
    await expect(item.locator('[aria-hidden="true"] svg')).toBeVisible();
  }

  private async checkItemIsNotMarked(item: Locator): Promise<void> {
    await expect(item).toHaveAttribute('aria-pressed', 'false');
    await expect(item.locator('[aria-hidden="true"] svg')).toHaveCount(0);
  }

  /** Precondition helper: selects the currency in the open dialog unless it is already in use, then closes the dialog. */
  async ensureCurrencyInUse(currency: Currency): Promise<void> {
    await test.step(`Make sure "${currency.name} ${currency.code}" is the currency in use`, async () => {
      const item = this.currencyIn(this.allCurrencyItems, currency);

      if ((await item.getAttribute('aria-pressed')) === 'true') {
        await this.closeButton.click();
        await expect(this.root).toBeHidden();
        return;
      }

      await this.selectItem(item);
    });
  }

  async selectSuggestedCurrency(currency: Currency): Promise<void> {
    await test.step(`Select "${currency.name} ${currency.code}" in the Suggested for you group`, async () => {
      await this.selectItem(this.currencyIn(this.suggestedCurrencyItems, currency));
    });
  }

  /** Choosing a currency closes the dialog and reloads the page. */
  private async selectItem(item: Locator): Promise<void> {
    // timeOrigin changes only when the page is loaded again, so it proves the reload
    const initialTimeOrigin = await this.page.evaluate(() => performance.timeOrigin);

    await item.click();
    await expect(this.root).toBeHidden();
    // The dialog may close a moment before the reload starts, so wait until the new page is there
    await expect
      .poll(() => this.page.evaluate(() => performance.timeOrigin).catch(() => initialTimeOrigin), {
        message: 'The page should reload after choosing a currency',
      })
      .not.toBe(initialTimeOrigin);
    await this.page.waitForLoadState('load');
  }

  async checkTitleAndNote(): Promise<void> {
    await test.step('Verify the currency dialog title and note', async () => {
      await expect(this.root).toBeVisible();
      await expect(this.title).toHaveText(CURRENCY_MODAL_TEXTS.title);
      await expect(this.root).toContainText(CURRENCY_MODAL_TEXTS.note);
    });
  }

  async checkCurrencyGroupsAreVisibleAndNotEmpty(): Promise<void> {
    await test.step('Verify the Suggested and All currency groups are visible and not empty', async () => {
      await expect(this.root.getByRole('heading', { level: 3 })).toHaveText([
        CURRENCY_MODAL_TEXTS.suggestedGroup,
        CURRENCY_MODAL_TEXTS.allGroup,
      ]);
      await expect(this.suggestedCurrencyItems.first()).toBeVisible();
      await expect(this.allCurrencyItems.first()).toBeVisible();
    });
  }

  async checkFirstCurrencyIsMarked(currency: Currency): Promise<void> {
    await test.step(`Verify "${currency.name} ${currency.code}" is the first marked item in All currencies`, async () => {
      const firstItem = this.allCurrencyItems.first();
      await this.checkCurrencyItem(firstItem, currency);
      await this.checkItemIsMarked(firstItem);
    });
  }

  async checkSecondCurrencyIs(currency: Currency): Promise<void> {
    await test.step(`Verify "${currency.name} ${currency.code}" is the second item in All currencies`, async () => {
      await this.checkCurrencyItem(this.allCurrencyItems.nth(1), currency);
    });
  }

  async checkCurrencyInAllCurrenciesIsNotMarked(currency: Currency): Promise<void> {
    await test.step(`Verify "${currency.name} ${currency.code}" is in All currencies and is not marked`, async () => {
      const item = this.currencyIn(this.allCurrencyItems, currency);
      await expect(item).toHaveCount(1);
      await this.checkItemIsNotMarked(item);
    });
  }
}
