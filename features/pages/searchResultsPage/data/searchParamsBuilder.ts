import { type Destination } from '@utils/testData/destinations';
import { type SearchParams } from './types';
import { type SearchParamsOccupancy } from './types';
import { toIsoDate } from '@utils/dates';

export function buildSearchParams(
  destination: Destination,
  checkIn: Date,
  checkOut: Date,
  occupancy: SearchParamsOccupancy,
): SearchParams {
  const childrenAges = occupancy.childrenAges ?? [];

  return {
    destination: [destination.name, destination.region, destination.country].join(', '),
    destId: destination.destId,
    destType: destination.destType,
    checkIn: toIsoDate(checkIn),
    checkOut: toIsoDate(checkOut),
    adults: occupancy.adults,
    children: childrenAges.length,
    childrenAges,
    rooms: occupancy.rooms,
  };
}
