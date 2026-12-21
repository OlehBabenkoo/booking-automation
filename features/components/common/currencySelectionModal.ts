import { expect, type Page, test } from '@playwright/test';
import { CURRENCY_MODAL_TEXTS, type Currency } from '@utils/testData/currencies';
import { BaseComponent } from './base.component';

type CurrencyGroup = typeof CURRENCY_MODAL_TEXTS.suggestedGroup | typeof CURRENCY_MODAL_TEXTS.allGroup;

export class CurrencySelectionModal extends BaseComponent {
  private readonly title = this.root.getByRole('heading', { level: 2 });
  private readonly groupHeadings = this.root.getByRole('heading', { level: 3 });
  private readonly closeButton = this.root.getByRole('button', { name: 'Close currency selector' });
  private readonly groupItems = (group: CurrencyGroup) =>
    this.root.getByTestId(group).getByTestId('selection-item');
  private readonly groupItemAt = (group: CurrencyGroup, index: number) => this.groupItems(group).nth(index);
  // Desktop shows "Pound Sterling GBP", mobile shows "GBP Pound Sterling", so match name and code separately
  private readonly currencyItemByGroup = (group: CurrencyGroup, currency: Currency) =>
    this.groupItems(group).filter({ hasText: currency.name }).filter({ hasText: currency.code });
  private readonly currencyCheckMark = (group: CurrencyGroup, currency: Currency) =>
    this.currencyItemByGroup(group, currency).locator('[aria-hidden="true"] svg');

  constructor(page: Page, isMobile: boolean) {
    super(
      isMobile
        ? page.getByTestId('header-mobile-menu-currency-picker-modal')
        : page.locator('#header_currency_picker'),
    );
  }

  async verifyOpened(): Promise<void> {
    await test.step('Verify the currency dialog is opened', async () => {
      // The dialog can take a few seconds to open, longest in WebKit on CI
      await expect(this.root).toBeVisible({ timeout: 10_000 });
    });
  }

  private async checkItemAt(group: CurrencyGroup, index: number, currency: Currency): Promise<void> {
    await expect(this.groupItemAt(group, index)).toContainText(currency.name);
    await expect(this.groupItemAt(group, index)).toContainText(currency.code);
  }

  /** A marked item is pressed and shows a check mark icon; other items have no icon. */
  private async checkCurrencyIsMarked(group: CurrencyGroup, currency: Currency): Promise<void> {
    await expect(this.currencyItemByGroup(group, currency)).toHaveAttribute('aria-pressed', 'true');
    await expect(this.currencyCheckMark(group, currency)).toBeVisible();
  }

  private async checkCurrencyIsNotMarked(group: CurrencyGroup, currency: Currency): Promise<void> {
    await expect(this.currencyItemByGroup(group, currency)).toHaveAttribute('aria-pressed', 'false');
    await expect(this.currencyCheckMark(group, currency)).toHaveCount(0);
  }

  /** Precondition helper: selects the currency in the open dialog unless it is already in use, then closes the dialog. */
  async ensureCurrencyInUse(currency: Currency): Promise<void> {
    await test.step(`Make sure "${currency.name} ${currency.code}" is the currency in use`, async () => {
      const { allGroup } = CURRENCY_MODAL_TEXTS;

      if ((await this.currencyItemByGroup(allGroup, currency).getAttribute('aria-pressed')) === 'true') {
        await this.closeButton.click();
        await expect(this.root).toBeHidden();
        return;
      }

      await this.selectCurrency(allGroup, currency);
    });
  }

  async selectSuggestedCurrency(currency: Currency): Promise<void> {
    await test.step(`Select "${currency.name} ${currency.code}" in the Suggested for you group`, async () => {
      await this.selectCurrency(CURRENCY_MODAL_TEXTS.suggestedGroup, currency);
    });
  }

  /** Choosing a currency closes the dialog and reloads the page. */
  private async selectCurrency(group: CurrencyGroup, currency: Currency): Promise<void> {
    // timeOrigin changes only when the page is loaded again, so it proves the reload
    const initialTimeOrigin = await this.page.evaluate(() => performance.timeOrigin);

    await this.currencyItemByGroup(group, currency).click();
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
      await expect(this.title).toHaveText(CURRENCY_MODAL_TEXTS.title);
      await expect(this.root).toContainText(CURRENCY_MODAL_TEXTS.note);
    });
  }

  async checkCurrencyGroupsAreVisibleAndNotEmpty(): Promise<void> {
    await test.step('Verify the Suggested and All currency groups are visible and not empty', async () => {
      await expect(this.groupHeadings).toHaveText([
        CURRENCY_MODAL_TEXTS.suggestedGroup,
        CURRENCY_MODAL_TEXTS.allGroup,
      ]);
      await expect(this.groupItemAt(CURRENCY_MODAL_TEXTS.suggestedGroup, 0)).toBeVisible();
      await expect(this.groupItemAt(CURRENCY_MODAL_TEXTS.allGroup, 0)).toBeVisible();
    });
  }

  async checkFirstCurrencyIsMarked(currency: Currency): Promise<void> {
    await test.step(`Verify "${currency.name} ${currency.code}" is the first marked item in All currencies`, async () => {
      await this.checkItemAt(CURRENCY_MODAL_TEXTS.allGroup, 0, currency);
      await this.checkCurrencyIsMarked(CURRENCY_MODAL_TEXTS.allGroup, currency);
    });
  }

  async checkSecondCurrencyIs(currency: Currency): Promise<void> {
    await test.step(`Verify "${currency.name} ${currency.code}" is the second item in All currencies`, async () => {
      await this.checkItemAt(CURRENCY_MODAL_TEXTS.allGroup, 1, currency);
    });
  }

  async checkCurrencyInAllCurrenciesIsNotMarked(currency: Currency): Promise<void> {
    await test.step(`Verify "${currency.name} ${currency.code}" is in All currencies and is not marked`, async () => {
      await expect(this.currencyItemByGroup(CURRENCY_MODAL_TEXTS.allGroup, currency)).toHaveCount(1);
      await this.checkCurrencyIsNotMarked(CURRENCY_MODAL_TEXTS.allGroup, currency);
    });
  }
}
