import {
  daysFromToday,
  earlierDaysOfMonth,
  earliestCheckInDate,
  isSameMonth,
  monthTitle,
  nightsBetween,
  toDayMonthRangeSource,
} from '@utils/dates';

export type Occupancy = {
  adults: number;
  children: number;
  rooms: number;
};

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

const pluralRules = new Intl.PluralRules('en-GB');

const OCCUPANCY_FORMS = {
  adults: { one: 'adult', other: 'adults' },
  children: { one: 'child', other: 'children' },
  rooms: { one: 'room', other: 'rooms' },
} satisfies Record<keyof Occupancy, PluralForms>;

const NIGHT_FORMS = { one: 'night', other: 'nights' } satisfies PluralForms;

const pluralize = (count: number, forms: PluralForms): string =>
  `${count} ${forms[pluralRules.select(count)] ?? forms.other}`;

export const formatOccupancy = ({ adults, children, rooms }: Occupancy): string =>
  [
    pluralize(adults, OCCUPANCY_FORMS.adults),
    pluralize(children, OCCUPANCY_FORMS.children),
    pluralize(rooms, OCCUPANCY_FORMS.rooms),
  ].join(' · ');

export const getLvivSearch = () => ({
  destinationText: 'Lviv',
  destination: {
    name: 'Lviv',
    region: 'Lviv Region, Ukraine',
    fullName: 'Lviv, Lviv Region, Ukraine',
  },
  checkIn: daysFromToday(5),
  checkOut: daysFromToday(7),
  occupancy: { adults: 2, children: 0, rooms: 1 } satisfies Occupancy,
});

export type SearchData = ReturnType<typeof getLvivSearch>;

export const toSearchSummaryPattern = ({ destination, checkIn, checkOut, occupancy }: SearchData): RegExp => {
  const stay = `${toDayMonthRangeSource(checkIn, checkOut)} \\(${pluralize(nightsBetween(checkIn, checkOut), NIGHT_FORMS)}\\)`;
  const adults = pluralize(occupancy.adults, OCCUPANCY_FORMS.adults);

  return new RegExp(`^${destination.name}\\s*${stay}\\s*·\\s*${adults}$`);
};

export const toSearchParams = ({ checkIn, checkOut, occupancy }: SearchData): Record<string, string> => ({
  checkin: checkIn.iso,
  checkout: checkOut.iso,
  group_adults: String(occupancy.adults),
  group_children: String(occupancy.children),
  no_rooms: String(occupancy.rooms),
});

/**
 * TC-SEARCH-003 data. The test case names yesterday as the past date, but Booking.com keeps yesterday
 * selectable until 12:00 UTC (see earliestCheckInDate), so the past days are the days before the earliest one.
 * `pastDays` holds only the days of the current month, the date picker does not show the previous one.
 * On the 1st before 12:00 UTC the earliest date is in the previous month, so the previous-month button is shown.
 */
export const getPastDatesData = () => {
  const today = daysFromToday(0);
  const earliestDate = earliestCheckInDate();
  const pastDays = earlierDaysOfMonth(today).filter(({ iso }) => iso < earliestDate.iso);

  return {
    today,
    pastDays,
    pastDate: pastDays.at(0),
    previousMonthShown: !isSameMonth(earliestDate, today),
    months: [monthTitle(0), monthTitle(1)],
  };
};
