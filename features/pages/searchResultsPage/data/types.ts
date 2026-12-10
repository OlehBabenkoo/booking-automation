export type SearchParams = {
  destination: string;
  destId: number;
  destType: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
  childrenAges?: number[];
};

export type SearchParamsOccupancy = {
  adults: number;
  rooms: number;
  childrenAges?: number[];
};
