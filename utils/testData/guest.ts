/** Fake guest details for checkout tests. Never use real personal data. */
export const FAKE_GUEST = {
  firstName: 'Testname',
  lastName: 'Testuser',
  email: 'qa.test.user@example.com',
  // "+380 99 000 0000": Booking takes the country code in a separate dropdown next to the number
  phone: { dialCode: '+380', number: '99 000 0000' },
};

export type Guest = typeof FAKE_GUEST;
