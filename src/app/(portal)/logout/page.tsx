"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { PageFrame, portalCardClass } from "@/components/portal/page-frame";
import { clearMockSession } from "@/lib/mock-auth";

export default function LogoutPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  function signOut() {
    setSigningOut(true);
    setError("");

    try {
      clearMockSession();
      router.replace("/login");
    } catch (caughtError) {
      setSigningOut(false);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The account session could not be cleared.",
      );
    }
  }

  return (
    <PageFrame
      section="Sign out"
      title="Sign out"
      description="End this tab's preview session. Your saved profile and support requests will remain on this device."
    >
      <section
        aria-labelledby="logout-confirmation-title"
        className={`${portalCardClass} mx-auto max-w-2xl text-center`}
      >
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#eef3f8] text-[#244b72]">
          {signingOut ? (
            <ShieldCheck aria-hidden="true" className="size-6" />
          ) : (
            <LogOut aria-hidden="true" className="size-6" />
          )}
        </span>
        <h2
          id="logout-confirmation-title"
          className="mt-4 text-lg font-semibold text-slate-900"
        >
          Ready to sign out?
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
          Signing out clears only this tab&apos;s session marker. It does not remove
          profile details or support requests saved in this browser.
        </p>
        {error ? (
          <p
            role="alert"
            className="mx-auto mt-4 max-w-lg rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            Sign out
          </button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#8292a7] bg-white px-4 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
          >
            Cancel
          </Link>
        </div>
      </section>
    </PageFrame>
  );
}
