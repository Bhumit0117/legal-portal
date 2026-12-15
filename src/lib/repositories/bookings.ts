import { bookings as mockBookings } from "@/lib/portal-data";
import type { Booking } from "@/lib/portal-types";

export interface BookingsRepository {
  list(): Promise<readonly Booking[]>;
}

export const mockBookingsRepository: BookingsRepository = {
  list: async () => mockBookings,
};

export const bookingsRepository: BookingsRepository = mockBookingsRepository;
