export interface BookingData {
  locationId: string;
  serviceIds: string[];
  staffId?: string;
  date: Date | null;
  time: string;
  name: string;
  phone: string;
  email?: string;
  note?: string;
  isFirstTime: boolean;
  companionCount?: number;
  userId?: string;
}

export type BookingStep = 1 | 2 | 3 | 4 | 5;
