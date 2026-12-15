"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EmptyState, formControlClass, PageFrame, portalCardClass } from "@/components/portal/page-frame";
import { StatusBadge } from "@/components/portal/status-badge";
import { bookingsRepository } from "@/lib/repositories/bookings";
import { useAsyncRepositoryValue } from "@/lib/repositories/use-async-repository-value";
import type { Booking } from "@/lib/portal-types";

type BookingFilter = "All statuses" | Booking["status"];
const emptyBookings: readonly Booking[] = [];
const bookingStatuses: Booking["status"][] = [
  "Confirmed",
  "In progress",
  "Completed",
];

function isBookingFilter(value: string): value is BookingFilter {
  return value === "All statuses" || bookingStatuses.some((status) => status === value);
}

function BookingDetails({ booking }: { booking: Booking }) {
  return (
    <details className="group">
      <summary
        aria-label={`View details for booking ${booking.reference}`}
        className="cursor-pointer rounded-sm text-sm font-medium text-[#315575] outline-none hover:text-[#142b46] focus-visible:ring-2 focus-visible:ring-[#37699c]"
      >
        View details
      </summary>
      <div className="mt-2 max-w-xs rounded-lg bg-slate-50 p-3 text-left text-xs leading-5 text-slate-600">
        <p>
          Appointment: <span className="font-medium">{booking.appointmentDate}</span>
        </p>
        <p>
          Service: <span className="font-medium">{booking.service}</span>
        </p>
        <p className="mt-1 text-slate-500">
          Booking information is provided for reference.
        </p>
      </div>
    </details>
  );
}

export default function BookingsPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingFilter>("All statuses");
  const bookingState = useAsyncRepositoryValue(bookingsRepository.list);
  const bookings = bookingState.value ?? emptyBookings;

  const filteredBookings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus =
        statusFilter === "All statuses" || booking.status === statusFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${booking.reference} ${booking.service}`.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, query, statusFilter]);

  return (
    <PageFrame
      section="Orders & bookings"
      title="Orders & bookings"
      description="Search your legal service bookings and review upcoming appointments."
    >
      <section aria-label="Booking search and filters" className={`${portalCardClass} mb-5`}>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <label
              htmlFor="booking-search"
              className="text-sm font-medium text-slate-700"
            >
              Search bookings
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id="booking-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by service or booking ID"
                className={`${formControlClass} pl-10`}
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="booking-status"
              className="text-sm font-medium text-slate-700"
            >
              Filter by status
            </label>
            <select
              id="booking-status"
              value={statusFilter}
              onChange={(event) => {
                if (isBookingFilter(event.target.value)) {
                  setStatusFilter(event.target.value);
                }
              }}
              className={formControlClass}
            >
              <option>All statuses</option>
              {bookingStatuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section aria-labelledby="booking-list-title" className={portalCardClass}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="booking-list-title"
              className="text-base font-semibold text-slate-900"
            >
              Your bookings
            </h2>
            <p className="mt-1 text-sm text-slate-500" aria-live="polite">
              {bookingState.loading
                ? "Loading bookings…"
                : bookingState.error
                  ? ""
                  : `${filteredBookings.length} ${
                      filteredBookings.length === 1 ? "booking" : "bookings"
                    } shown`}
            </p>
          </div>
        </div>

        {bookingState.loading ? (
          <p role="status" className="text-sm text-slate-600">
            Loading bookings…
          </p>
        ) : bookingState.error ? (
          <div className="space-y-3" role="alert">
            <p className="text-sm text-rose-900">{bookingState.error}</p>
            <button
              type="button"
              onClick={() => void bookingState.refresh()}
              className="rounded-md text-sm font-medium text-[#244b72] underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
            >
              Try loading bookings again
            </button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            title={bookings.length === 0 ? "No bookings yet" : "No bookings found"}
            description={
              bookings.length === 0
                ? "Your legal service bookings will appear here."
                : "Try changing your search or status filter."
            }
          />
        ) : (
          <>
            <div className="-mx-5 hidden overflow-x-auto sm:-mx-6 md:block">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <caption className="sr-only">Customer orders and bookings</caption>
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                    <th scope="col" className="px-5 py-3 sm:px-6">Booking ID</th>
                    <th scope="col" className="px-4 py-3">Service</th>
                    <th scope="col" className="px-4 py-3">Booking date</th>
                    <th scope="col" className="px-4 py-3">Appointment</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-5 py-3 sm:px-6">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((booking) => (
                    <tr key={booking.reference}>
                      <th scope="row" className="px-5 py-4 text-sm font-semibold text-[#315575] sm:px-6">
                        {booking.reference}
                      </th>
                      <td className="px-4 py-4 text-sm font-medium text-slate-800">
                        {booking.service}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {booking.bookingDate}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {booking.appointmentDate}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <BookingDetails booking={booking} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 md:hidden">
              {filteredBookings.map((booking) => (
                <li key={booking.reference} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#315575]">
                        {booking.reference}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900">
                        {booking.service}
                      </h3>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500">Booking date</dt>
                      <dd className="mt-1 font-medium text-slate-700">
                        {booking.bookingDate}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Appointment</dt>
                      <dd className="mt-1 font-medium text-slate-700">
                        {booking.appointmentDate}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3">
                    <BookingDetails booking={booking} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </PageFrame>
  );
}
