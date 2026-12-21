export type Currency = {
  name: string;
  code: string;
  symbol?: string;
};

export const CURRENCIES = {
  ukrainianHryvnia: { name: 'Ukrainian Hryvnia', code: 'UAH' },
  poundSterling: { name: 'Pound Sterling', code: 'GBP', symbol: '£' },
  // Not a real currency: shows prices in each property's own currency
  propertyCurrency: { name: 'Property currency', code: '€$£' },
} as const satisfies Record<string, Currency>;

export const CURRENCY_MODAL_TEXTS = {
  title: 'Select your currency',
  note: 'Where applicable prices will be converted to, and shown in, the currency that you select.',
  suggestedGroup: 'Suggested for you',
  allGroup: 'All currencies',
} as const;
