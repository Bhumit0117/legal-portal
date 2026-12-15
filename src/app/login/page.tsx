"use client";

import { useState, type FormEvent } from "react";
import { redirect, useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { formControlClass } from "@/components/portal/page-frame";
import {
  MOCK_CUSTOMER_ACCOUNT,
  startMockSession,
  useMockSession,
  verifyMockCredentials,
} from "@/lib/mock-auth";

type LoginErrors = {
  email?: string;
  password?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const session = useMockSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loginError, setLoginError] = useState("");
  const [storageError, setStorageError] = useState("");

  if (session === "active") {
    redirect("/dashboard");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: LoginErrors = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Enter an email address in a valid format.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setLoginError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (!verifyMockCredentials(normalizedEmail, password)) {
      setLoginError("We couldn't sign you in with those details.");
      return;
    }

    try {
      startMockSession();
      router.replace("/dashboard");
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : "The browser session could not be saved.",
      );
    }
  }

  if (session === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-5">
        <p role="status" className="text-sm font-medium text-slate-700">
          Checking account access…
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,35,55,0.10)] lg:grid-cols-[1.05fr_0.95fr]">
        <section
          aria-labelledby="login-title"
          className="px-6 py-8 sm:px-10 sm:py-11 lg:px-12"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#193653] text-white">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-wide text-[#193653]">
                Northstar Legal
              </p>
              <p className="mt-1 text-[11px] font-medium tracking-[0.12em] text-slate-500 uppercase">
                Customer portal
              </p>
            </div>
          </div>

          <div className="mt-9">
            <h1
              id="login-title"
              className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
            >
              Sign in to your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Access your bookings, invoices, profile and support requests.
            </p>
          </div>

          {loginError || storageError || session === "unavailable" ? (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              {storageError ||
                loginError ||
                "Browser storage is unavailable. Sign-in cannot be started."}
            </div>
          ) : Object.values(errors).some(Boolean) ? (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              <p className="font-semibold">Please correct the following:</p>
              <ul className="mt-1 list-inside list-disc">
                {errors.email ? <li>Email: {errors.email}</li> : null}
                {errors.password ? <li>Password: {errors.password}</li> : null}
              </ul>
            </div>
          ) : null}

          <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="text-sm font-medium text-slate-700"
              >
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((current) => ({ ...current, email: undefined }));
                  setLoginError("");
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                className={`${formControlClass} ${
                  errors.email ? "border-rose-600 focus:border-rose-600" : ""
                }`}
              />
              {errors.email ? (
                <p
                  id="login-email-error"
                  className="mt-1.5 text-sm text-rose-700"
                >
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      password: undefined,
                    }));
                    setLoginError("");
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                  className={`${formControlClass} pr-12 ${
                    errors.password
                      ? "border-rose-600 focus:border-rose-600"
                      : ""
                  }`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  aria-controls="login-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-600 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#37699c]"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="size-4" />
                  ) : (
                    <Eye aria-hidden="true" className="size-4" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p
                  id="login-password-error"
                  className="mt-1.5 text-sm text-rose-700"
                >
                  {errors.password}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
            >
              Sign in
            </button>
          </form>

          <p className="mt-5 text-xs leading-5 text-slate-600">
            This local preview uses a tab-scoped session and does not provide
            production authentication or protect real data. Do not enter a
            personal password.
          </p>
        </section>

        <aside className="flex flex-col justify-center bg-[#142b46] px-6 py-8 text-white sm:px-10 sm:py-11 lg:px-12">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c6d8eb] uppercase">
            Preview account
          </p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
            Welcome to your client workspace
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            Use the account below to explore the portal experience.
          </p>
          <dl className="mt-7 space-y-4 rounded-xl border border-white/15 bg-white/5 p-4 sm:p-5">
            <div>
              <dt className="text-xs font-medium text-slate-300">Email</dt>
              <dd className="mt-1 break-all font-mono text-sm text-white">
                {MOCK_CUSTOMER_ACCOUNT.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-300">Password</dt>
              <dd className="mt-1 font-mono text-sm text-white">
                {MOCK_CUSTOMER_ACCOUNT.password}
              </dd>
            </div>
          </dl>
          <p className="mt-5 text-xs leading-5 text-slate-300">
            Account information is illustrative. Profile and support changes
            remain in this browser and are not sent to Northstar Legal.
          </p>
        </aside>
      </div>
    </main>
  );
}
