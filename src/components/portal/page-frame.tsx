import type { ReactNode } from "react";

export const portalCardClass =
  "rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6";

export const formControlClass =
  "mt-1.5 block min-h-11 w-full rounded-lg border border-[#8292a7] bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-600 focus:border-[#37699c] focus:ring-2 focus:ring-[#37699c]/20";

export function PageFrame({
  section,
  title,
  description,
  children,
}: {
  section: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
      <header className="mb-8">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-[#45627f] uppercase">
          <span>Client workspace</span>
          <span aria-hidden="true" className="text-slate-300">
            /
          </span>
          <span className="text-slate-600">{section}</span>
        </p>
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.035em] text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {description}
        </p>
      </header>
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
      <span
        aria-hidden="true"
        className="mx-auto flex size-11 items-center justify-center rounded-full bg-slate-100 text-[#45627f]"
      >
        <span className="text-xl leading-none">—</span>
      </span>
      <h2 className="mt-3 text-sm font-semibold text-slate-800">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}
