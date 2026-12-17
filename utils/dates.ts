export type TestDate = {
  iso: string;
  display: string;
  displayPattern: RegExp;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const displayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const toParts = (date: Date) =>
  Object.fromEntries(displayFormat.formatToParts(date).map(({ type, value }) => [type, value]));

const toDayMonthSource = (date: Date): string => {
  const { day, month } = toParts(date);

  return `(${day} ${month}|${month} ${day})`;
};

const toPatternSource = (date: Date, withYear = false): string => {
  const year = withYear ? `,? ${date.getFullYear()}` : '';

  return `${toParts(date).weekday},? ${toDayMonthSource(date)}${year}`;
};

const toIso = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const fromIso = (iso: string): Date => {
  const [year, month, day] = iso.split('-').map(Number);

  return new Date(year, month - 1, day);
};

const toTestDate = (date: Date): TestDate => ({
  iso: toIso(date),
  display: displayFormat.format(date).replace(',', ''),
  displayPattern: new RegExp(`^${toPatternSource(date)}$`),
});

export const daysFromToday = (days: number): TestDate => {
  const date = new Date();
  date.setDate(date.getDate() + days);

  return toTestDate(date);
};

export const addDays = (date: TestDate, days: number): TestDate => {
  const result = fromIso(date.iso);
  result.setDate(result.getDate() + days);

  return toTestDate(result);
};

// Booking.com allows check-in on the date that is still "today" in UTC−12, so yesterday until 12:00 UTC
export const earliestCheckInDate = (): TestDate => {
  const westernmostNow = new Date(Date.now() - 12 * 60 * 60 * 1000);

  return toTestDate(
    new Date(westernmostNow.getUTCFullYear(), westernmostNow.getUTCMonth(), westernmostNow.getUTCDate()),
  );
};

const monthTitleFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });

export const monthTitle = (offset = 0): string => {
  const date = new Date();

  return monthTitleFormat.format(new Date(date.getFullYear(), date.getMonth() + offset, 1));
};

export const isSameMonth = (first: TestDate, second: TestDate): boolean =>
  first.iso.slice(0, 7) === second.iso.slice(0, 7);

export const earlierDaysOfMonth = (date: TestDate): TestDate[] => {
  const days: TestDate[] = [];

  for (let day = addDays(date, -1); isSameMonth(day, date); day = addDays(day, -1)) {
    days.push(day);
  }

  return days;
};

export const toDateRangePattern = (checkIn: TestDate, checkOut: TestDate): RegExp =>
  new RegExp(
    `^${toPatternSource(fromIso(checkIn.iso), true)} - ${toPatternSource(fromIso(checkOut.iso), true)}$`,
  );

export const toDayMonthRangeSource = (checkIn: TestDate, checkOut: TestDate): string =>
  `${toDayMonthSource(fromIso(checkIn.iso))} - ${toDayMonthSource(fromIso(checkOut.iso))}`;

export const nightsBetween = (checkIn: TestDate, checkOut: TestDate): number =>
  Math.round((fromIso(checkOut.iso).getTime() - fromIso(checkIn.iso).getTime()) / MS_PER_DAY);

export type MonthOption = { short: string; year: string };

// en-US: en-GB shortens September to "Sept", Booking.com shows "Sep"
const monthShortFormat = new Intl.DateTimeFormat('en-US', { month: 'short' });

export const monthOption = (offset = 0): MonthOption => {
  const date = new Date();
  const month = new Date(date.getFullYear(), date.getMonth() + offset, 1);

  return { short: monthShortFormat.format(month), year: String(month.getFullYear()) };
};
