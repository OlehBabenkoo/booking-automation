export type DestinationType = 'city';

export interface Destination {
  name: string;
  region: string;
  country: string;
  destId: number;
  destType: DestinationType;
}

export const destinations = {
  zvenyhorodka: {
    name: 'Zvenyhorodka',
    region: 'Cherkasy',
    country: 'Ukraine',
    destId: -1061067,
    destType: 'city',
  },
  lviv: {
    name: 'Lviv',
    region: 'Lviv Region',
    country: 'Ukraine',
    destId: -1045268,
    destType: 'city',
  },
} satisfies Record<string, Destination>;
