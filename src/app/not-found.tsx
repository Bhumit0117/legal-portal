import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#45627f] uppercase">
          Northstar Legal · Client Portal
        </p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          The page you requested may have moved or is no longer available.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
        >
          Return to sign in
        </Link>
      </div>
    </main>
  );
}
