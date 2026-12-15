"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Clock3,
  CreditCard,
  FileText,
  MessageSquareText,
  Plus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/portal/status-badge";
import type {
  Appointment,
  Booking,
  Invoice,
  SupportRequest,
} from "@/lib/portal-types";
import { supportRequestsRepository } from "@/lib/repositories/support-requests";
import {
  useAsyncRepositoryValue,
  type AsyncRepositoryValue,
} from "@/lib/repositories/use-async-repository-value";

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function useCurrentDateKey() {
  return useSyncExternalStore(
    subscribeToDateChanges,
    () => getLocalDateKey(new Date()),
    () => null,
  );
}

function subscribeToDateChanges(onStoreChange: () => void) {
  let timeout: number;

  function scheduleDateChange() {
    const now = new Date();
    const nextDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    timeout = window.setTimeout(() => {
      onStoreChange();
      scheduleDateChange();
    }, nextDay.getTime() - now.getTime() + 50);
  }

  scheduleDateChange();
  return () => window.clearTimeout(timeout);
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  iconTone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  iconTone: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium text-slate-600">{label}</h2>
          <p
            aria-live="polite"
            className="mt-3 text-[28px] leading-none font-semibold tracking-[-0.04em] text-slate-900"
          >
            {value}
          </p>
        </div>
        <span
          className={`flex size-10 items-center justify-center rounded-lg ${iconTone}`}
        >
          <Icon aria-hidden="true" className="size-[19px]" />
        </span>
      </div>
      <p className="mt-4 text-xs text-slate-500">{detail}</p>
    </article>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
      <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200">
        <FileText aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 text-sm font-medium text-slate-700">{message}</p>
      <p className="mt-1 text-xs text-slate-500">
        New activity will appear here.
      </p>
    </div>
  );
}

type DashboardSupportState = AsyncRepositoryValue<
  readonly SupportRequest[]
>;

const DashboardSupportContext = createContext<DashboardSupportState | null>(
  null,
);

export function DashboardSupportProvider({
  children,
}: {
  children: ReactNode;
}) {
  const supportState = useAsyncRepositoryValue(
    supportRequestsRepository.list,
    supportRequestsRepository.subscribe,
  );

  return (
    <DashboardSupportContext.Provider value={supportState}>
      {children}
    </DashboardSupportContext.Provider>
  );
}

function useDashboardSupport() {
  const supportState = useContext(DashboardSupportContext);
  if (!supportState) {
    throw new Error(
      "Dashboard support widgets must be inside DashboardSupportProvider.",
    );
  }
  return supportState;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatAppointmentDate(dateTime: string) {
  const date = new Date(`${dateTime}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateTime;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function DashboardMetrics({
  bookings,
  invoices,
  appointments,
}: {
  bookings: readonly Booking[];
  invoices: readonly Invoice[];
  appointments: readonly Appointment[];
}) {
  const today = useCurrentDateKey();
  const supportState = useDashboardSupport();
  const upcomingAppointments = today
    ? appointments
        .filter((appointment) => appointment.dateTime >= today)
        .sort((left, right) => left.dateTime.localeCompare(right.dateTime))
    : [];
  const pendingInvoices = invoices.filter(
    (invoice) => invoice.status === "Pending",
  );
  const pendingAmount = pendingInvoices.reduce(
    (total, invoice) => total + invoice.amount,
    0,
  );
  const openSupportCount = supportState.value?.filter(
    (request) => request.status === "Open",
  ).length;
  const nextAppointment = upcomingAppointments[0];

  const metrics = [
    {
      label: "Total bookings",
      value: String(bookings.length),
      detail: "Across available bookings",
      icon: BriefcaseBusiness,
      iconTone: "bg-[#eef3f8] text-[#244b72]",
    },
    {
      label: "Upcoming appointments",
      value: today ? String(upcomingAppointments.length) : "…",
      detail: today
        ? nextAppointment
          ? `Your next one is ${formatAppointmentDate(nextAppointment.dateTime)}`
          : "No upcoming appointments"
        : "Loading appointments",
      icon: CalendarDays,
      iconTone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Pending invoices",
      value: String(pendingInvoices.length),
      detail: `${formatCurrency(pendingAmount)} outstanding`,
      icon: CreditCard,
      iconTone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Open support requests",
      value: supportState.loading
        ? "…"
        : supportState.error
          ? "—"
          : String(openSupportCount ?? 0),
      detail: supportState.loading
        ? "Loading requests"
        : supportState.error
          ? "Unable to load requests"
          : openSupportCount
            ? "Our team is here to help"
            : "No open requests",
      icon: CircleHelp,
      iconTone: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <section aria-label="Account summary" className="mb-8">
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>
    </section>
  );
}

export function DashboardAppointmentsCard({
  appointments,
}: {
  appointments: readonly Appointment[];
}) {
  const today = useCurrentDateKey();
  const upcomingAppointments = today
    ? appointments
        .filter((appointment) => appointment.dateTime >= today)
        .sort((left, right) => left.dateTime.localeCompare(right.dateTime))
    : [];

  return (
    <section
      aria-labelledby="appointments-title"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2
            id="appointments-title"
            className="text-base font-semibold tracking-[-0.01em] text-slate-900"
          >
            Upcoming appointments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your next scheduled conversations with our team.
          </p>
        </div>
        <Link
          href="/bookings"
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-sm font-medium text-[#244b72] outline-none hover:text-[#142b46] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
        >
          All bookings
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {today === null ? (
        <p role="status" className="text-sm text-slate-600">
          Loading appointments…
        </p>
      ) : upcomingAppointments.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {upcomingAppointments.map((appointment) => (
            <li
              key={`${appointment.dateTime}-${appointment.title}`}
              className="flex gap-4 py-4 first:pt-0 last:pb-0"
            >
              <time
                className="flex h-[60px] w-[58px] shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50"
                dateTime={appointment.dateTime}
              >
                <span className="text-[10px] font-semibold tracking-[0.12em] text-[#45627f]">
                  {appointment.month}
                </span>
                <span className="mt-0.5 text-xl leading-none font-semibold text-[#142b46]">
                  {appointment.day}
                </span>
              </time>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {appointment.title}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Clock3 aria-hidden="true" className="size-3.5" />
                    {appointment.time}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {appointment.attorney}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {appointment.format}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message="No upcoming appointments" />
      )}
    </section>
  );
}

export function DashboardSupportCard() {
  const supportState = useDashboardSupport();

  return (
    <section
      id="support"
      aria-labelledby="support-title"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2
            id="support-title"
            className="text-base font-semibold tracking-[-0.01em] text-slate-900"
          >
            Support requests
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Updates from your dedicated client support team.
          </p>
        </div>
        <Link
          href="/support"
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-sm font-medium text-[#244b72] outline-none hover:text-[#142b46] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
        >
          View all
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {supportState.loading ? (
        <p role="status" className="text-sm text-slate-600">
          Loading support requests…
        </p>
      ) : supportState.error ? (
        <div className="space-y-3" role="alert">
          <p className="text-sm text-rose-900">{supportState.error}</p>
          <button
            type="button"
            onClick={() => void supportState.refresh()}
            className="rounded-md text-sm font-medium text-[#244b72] underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
          >
            Try loading support requests again
          </button>
        </div>
      ) : supportState.value && supportState.value.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {supportState.value.map((request) => (
            <li
              key={request.reference}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eef3f8] text-[#315575]">
                  <MessageSquareText aria-hidden="true" className="size-[17px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#315575]">
                    {request.reference}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-800">
                    {request.subject}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Submitted {request.date}
                  </p>
                </div>
              </div>
              <StatusBadge status={request.status} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message="No support requests" />
      )}
      <Link
        href="/support"
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#8292a7] px-3.5 text-sm font-medium text-slate-700 outline-none transition-colors hover:border-[#64748b] hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
      >
        <Plus aria-hidden="true" className="size-4" />
        Create support request
      </Link>
    </section>
  );
}
