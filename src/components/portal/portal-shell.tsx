"use client";

import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  CircleHelp,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/portal/avatar";
import { useMockSession } from "@/lib/mock-auth";

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const navigation: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Profile", href: "/profile", icon: UserRound },
  { label: "Orders & Bookings", href: "/bookings", icon: BriefcaseBusiness },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Support", href: "/support", icon: CircleHelp },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Logout", href: "/logout", icon: LogOut },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/dashboard"
      aria-label="Northstar Legal customer portal home"
      className={`flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#b6d2f2] ${
        compact ? "px-4 py-4" : ""
      }`}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#d9e7f7]">
        <ShieldCheck aria-hidden="true" className="size-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold tracking-[0.01em] text-white">
          Northstar Legal
        </span>
        <span className="mt-1 block text-[11px] font-medium tracking-[0.12em] text-slate-300 uppercase">
          Client portal
        </span>
      </span>
    </Link>
  );
}

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label={mobile ? "Mobile navigation" : "Main navigation"}>
      <ul
        className={
          mobile
            ? "flex min-w-max items-center gap-1 px-4 pb-3"
            : "space-y-1"
        }
      >
        {navigation.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#142b46] ${
                  mobile
                    ? isActive
                      ? "bg-white text-[#142b46]"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                    : isActive
                      ? "bg-white/12 text-white"
                      : "text-slate-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Sidebar() {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col bg-[#142b46] px-4 py-6 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <div className="mt-10 px-2">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
            Workspace
          </p>
          <NavigationLinks />
        </div>
        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <Avatar />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                Alex Morgan
              </p>
              <p className="mt-0.5 text-xs text-slate-300">Client account</p>
            </div>
          </div>
          <Link
            href="/profile"
            className="mt-4 flex items-center justify-between rounded-md px-1 py-1 text-xs font-medium text-slate-200 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white"
          >
            View profile <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </aside>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#142b46] lg:hidden">
        <div className="flex items-center justify-between px-4">
          <Brand compact />
          <span className="mr-4 hidden text-sm font-medium text-slate-200 sm:block">
            Client workspace
          </span>
        </div>
        <div className="overflow-x-auto">
          <NavigationLinks mobile />
        </div>
      </header>
    </>
  );
}

export function PortalShell({ children }: { children: ReactNode }) {
  const session = useMockSession();

  if (session === "inactive") {
    redirect("/login");
  }

  if (session !== "active") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-5">
        {session === "unavailable" ? (
          <div
            role="alert"
            className="max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center text-sm text-rose-900 shadow-sm"
          >
            <p>Browser storage is unavailable. Account access cannot be checked.</p>
            <Link
              href="/login"
              className="mt-4 inline-block rounded-md font-semibold text-[#244b72] underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <p role="status" className="text-sm font-medium text-slate-700">
            Checking account access…
          </p>
        )}
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-900">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#142b46] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-[#37699c]"
      >
        Skip to main content
      </a>
      <Sidebar />
      <main
        id="main-content"
        className="min-h-screen lg:ml-[260px]"
        tabIndex={-1}
      >
        {children}
      </main>
    </div>
  );
}
