export const REVIEW_CATEGORIES = [
  'Staff',
  'Facilities',
  'Cleanliness',
  'Comfort',
  'Value for money',
  'Location',
] as const;

// The test property has no reviews, so the reviews tests use a large hotel that has them.
// It's opened by URL, not through the search: a sold-out card on mobile doesn't open the property,
// and availability isn't what these tests check.
export const PROPERTY_WITH_REVIEWS = {
  name: 'Swiss Hotel',
  path: '/hotel/ua/swiss.en-gb.html',
} as const;
