import { daysFromToday } from '@utils/dates';
import { getLvivSearch, type Occupancy, toSearchParams } from './search';

export const DESTINATION_ERROR = 'Please enter a destination to start searching.';

const formatChildAge = (age: number): string => `${age} ${age === 1 ? 'year' : 'years'} old`;

export const CHILD_AGE = {
  placeholder: 'Age needed',
  error: 'Select age',
  options: Array.from({ length: 18 }, (_, age) => formatChildAge(age)),
};

export const getChildWithoutAgeSearch = () => ({
  ...getLvivSearch(),
  occupancy: { adults: 2, children: 1, rooms: 1 } satisfies Occupancy,
});

export const getChildrenWithAgesSearch = () => {
  const ages = [0, 17];
  const search = { ...getLvivSearch(), occupancy: { adults: 2, children: 2, rooms: 1 } satisfies Occupancy };

  return {
    ...search,
    childAges: ages.map(formatChildAge),
    // The mobile search summary shows the occupancy without rooms
    summaryPattern: /·\s*2 adults, 2 children$/,
    searchParams: { ...toSearchParams(search), age: ages.join(',') },
  };
};

export const getDestinationTextForms = () => {
  const { destination: lviv } = getLvivSearch();

  return [
    { text: 'lviv', destination: lviv },
    { text: 'LVIV', destination: lviv },
    { text: 'Lvi', destination: lviv },
    {
      text: 'Львів',
      destination: {
        name: 'Львів',
        region: 'Львівська область, Україна',
        fullName: 'Львів, Львівська область, Україна',
      },
    },
  ];
};

export const getEarlierCheckInDates = () => ({
  firstDate: daysFromToday(7),
  earlierDate: daysFromToday(5),
  checkOut: daysFromToday(8),
});
