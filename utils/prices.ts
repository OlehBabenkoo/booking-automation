const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a price such as "£298" or "£1,204" in the given currency symbol. */
export const pricePattern = (symbol: string): RegExp => new RegExp(`${escapeRegExp(symbol)}\\s?\\d[\\d,.]*`);
