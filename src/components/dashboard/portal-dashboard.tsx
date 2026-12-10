import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  CreditCard,
  FileText,
  MessageSquareText,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/portal/avatar";
import { StatusBadge } from "@/components/portal/status-badge";
import {
  appointments,
  bookings,
  invoices,
  supportRequests,
} from "@/lib/portal-data";

function SectionHeading({
  headingId,
  title,
  description,
  href,
  linkLabel = "View all",
}: {
  headingId: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2
          id={headingId}
          className="text-base font-semibold tracking-[-0.01em] text-slate-900"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-sm font-medium text-[#244b72] outline-none hover:text-[#142b46] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
        >
          {linkLabel}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </div>
  );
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
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-3 text-[28px] leading-none font-semibold tracking-[-0.04em] text-slate-900">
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
      <FolderEmptyIcon />
      <p className="mt-3 text-sm font-medium text-slate-700">{message}</p>
      <p className="mt-1 text-xs text-slate-500">
        New activity will appear here.
      </p>
    </div>
  );
}

function FolderEmptyIcon() {
  return (
    <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200">
      <FileText aria-hidden="true" className="size-5" />
    </span>
  );
}

function AppointmentsCard() {
  return (
    <section
      aria-labelledby="appointments-title"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <SectionHeading
        headingId="appointments-title"
        title="Upcoming appointments"
        description="Your next scheduled conversations with our team."
        href="/bookings"
        linkLabel="All bookings"
      />
      {appointments.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {appointments.map((appointment) => (
            <li
              key={`${appointment.month}-${appointment.day}-${appointment.title}`}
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

function BookingsCard() {
  return (
    <section
      id="bookings"
      aria-labelledby="bookings-title"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <SectionHeading
        headingId="bookings-title"
        title="Recent bookings"
        description="A quick overview of your recent legal services."
        href="/bookings"
      />
      {bookings.length > 0 ? (
        <div className="-mx-5 contain-layout overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <caption className="sr-only">Recent legal service bookings</caption>
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                <th scope="col" className="px-5 py-3 sm:px-6">
                  Booking
                </th>
                <th scope="col" className="px-4 py-3">
                  Date
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-5 py-3 sm:px-6">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((booking) => (
                <tr key={booking.reference}>
                  <th scope="row" className="px-5 py-4 font-normal sm:px-6">
                    <span className="block text-xs font-medium text-[#315575]">
                      {booking.reference}
                    </span>
                    <span className="mt-1 block text-sm font-medium text-slate-800">
                      {booking.service}
                    </span>
                  </th>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {booking.bookingDate}
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="px-5 py-4 text-right sm:px-6">
                    <Link
                      href="/bookings"
                      aria-label={`View booking ${booking.reference}`}
                      className="inline-flex rounded-md p-1 text-slate-400 outline-none hover:text-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c]"
                    >
                      <ChevronRight aria-hidden="true" className="size-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState message="No recent bookings" />
      )}
    </section>
  );
}

function InvoicesCard() {
  return (
    <section
      id="invoices"
      aria-labelledby="invoices-title"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <SectionHeading
        headingId="invoices-title"
        title="Recent invoices"
        description="Keep track of your latest account activity."
        href="/invoices"
      />
      {invoices.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {invoices.map((invoice) => (
            <li
              key={invoice.reference}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <FileText aria-hidden="true" className="size-[17px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#315575]">
                    {invoice.reference}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-800">
                    {invoice.service}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {invoice.status === "Paid"
                      ? `Paid ${invoice.dueDate}`
                      : `Due ${invoice.dueDate}`}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0">
                <span className="text-sm font-semibold text-slate-800">
                  {formatCurrency(invoice.amount)}
                </span>
                <StatusBadge status={invoice.status} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message="No invoices yet" />
      )}
    </section>
  );
}

function SupportCard() {
  return (
    <section
      id="support"
      aria-labelledby="support-title"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <SectionHeading
        headingId="support-title"
        title="Support requests"
        description="Updates from your dedicated client support team."
        href="/support"
      />
      {supportRequests.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {supportRequests.map((request) => (
            <li
              key={request.reference}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eef3f8] text-[#315575]">
                  <MessageSquareText
                    aria-hidden="true"
                    className="size-[17px]"
                  />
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

function QuickActions() {
  const actions = [
    {
      label: "View bookings",
      description: "Manage your legal services",
      href: "/bookings",
      icon: CalendarDays,
    },
    {
      label: "View invoices",
      description: "Review billing and payments",
      href: "/invoices",
      icon: CreditCard,
    },
    {
      label: "Create support request",
      description: "Get help from our client team",
      href: "/support",
      icon: MessageSquareText,
    },
  ];

  return (
    <section aria-labelledby="quick-actions-title">
      <div className="mb-4">
        <h2
          id="quick-actions-title"
          className="text-base font-semibold text-slate-900"
        >
          Quick actions
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Common tasks, right when you need them.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {actions.map(({ label, description, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group flex min-h-[82px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-colors hover:border-[#b6c8da] hover:bg-[#fbfcfe] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#eef3f8] text-[#244b72]">
              <Icon aria-hidden="true" className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800">
                {label}
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                {description}
              </span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function PortalDashboard() {
  const metrics = [
    {
      label: "Total bookings",
      value: "12",
      detail: "Across all legal services",
      icon: BriefcaseBusiness,
      iconTone: "bg-[#eef3f8] text-[#244b72]",
    },
    {
      label: "Upcoming appointments",
      value: "3",
      detail: "Your next one is Dec 12",
      icon: CalendarDays,
      iconTone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Pending invoices",
      value: "2",
      detail: "$2,100.00 outstanding",
      icon: CreditCard,
      iconTone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Open support requests",
      value: "1",
      detail: "Our team is here to help",
      icon: CircleHelp,
      iconTone: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div id="profile">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-[#45627f] uppercase">
                <span>Client workspace</span>
                <span aria-hidden="true" className="text-slate-300">/</span>
                <span className="text-slate-600">Overview</span>
              </p>
              <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.035em] text-slate-900 sm:text-3xl">
                Good morning, Alex
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                Welcome back. Here&apos;s a clear view of your legal matters and
                what needs your attention.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
              <Avatar />
              <div>
                <p className="text-sm font-semibold text-slate-800">Alex Morgan</p>
                <p className="text-xs text-slate-500">Client account</p>
              </div>
              <CheckCircle2
                aria-label="Verified account"
                className="ml-1 size-[17px] text-emerald-700"
              />
            </div>
          </div>

          <section aria-label="Account summary" className="mb-8">
            <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => (
                <MetricCard key={metric.label} {...metric} />
              ))}
            </div>
          </section>

          <div className="mb-8 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <AppointmentsCard />
            <BookingsCard />
          </div>

          <div className="mb-8 grid gap-5 xl:grid-cols-2">
            <InvoicesCard />
            <SupportCard />
          </div>

          <QuickActions />

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-600">
            <p>© 2026 Northstar Legal. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link
                href="/settings"
                className="rounded-sm outline-none hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-[#37699c]"
              >
                Account settings
              </Link>
            </div>
          </footer>
    </div>
  );
}
