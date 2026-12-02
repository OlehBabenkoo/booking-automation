import type { Locator, Page } from '@playwright/test';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a price such as "£298" or "£1,204" in the given currency symbol. */
export const pricePattern = (symbol: string): RegExp => new RegExp(`${escapeRegExp(symbol)}\\s?\\d[\\d,.]*`);

/**
 * The smallest block that holds the label and a price in the symbol, e.g. a filter with its "£9 – £90+" range
 * or the "Price £97.96" line. Booking splits such texts across elements, so the text itself is not matched.
 */
export const blockWithPrice = (page: Page, label: Locator, symbol: string): Locator =>
  page
    .locator('div', { has: label })
    .filter({ hasText: pricePattern(symbol) })
    .last();
