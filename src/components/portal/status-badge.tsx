import type { PortalStatus } from "@/lib/portal-types";

const statusStyles: Record<PortalStatus, string> = {
  Confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-700/15",
  "In progress": "bg-blue-50 text-blue-800 ring-blue-700/15",
  Completed: "bg-slate-100 text-slate-700 ring-slate-600/10",
  Pending: "bg-amber-50 text-amber-800 ring-amber-700/15",
  Paid: "bg-slate-100 text-slate-700 ring-slate-600/10",
  Open: "bg-rose-50 text-rose-800 ring-rose-700/15",
  Resolved: "bg-slate-100 text-slate-700 ring-slate-600/10",
  Overdue: "bg-rose-50 text-rose-800 ring-rose-700/15",
};

export function StatusBadge({ status }: { status: PortalStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
