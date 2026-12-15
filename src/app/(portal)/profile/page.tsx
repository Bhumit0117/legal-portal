"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, PencilLine, UserRound } from "lucide-react";
import {
  formControlClass,
  PageFrame,
  portalCardClass,
} from "@/components/portal/page-frame";
import type { CustomerProfile } from "@/lib/portal-types";
import { customerProfileRepository } from "@/lib/repositories/customer-profile";
import { useAsyncRepositoryValue } from "@/lib/repositories/use-async-repository-value";

type ProfileField = keyof CustomerProfile;
type ProfileErrors = Partial<Record<ProfileField, string>>;

const fieldLabels: Record<ProfileField, string> = {
  fullName: "Full name",
  email: "Email address",
  phone: "Phone number",
  address: "Mailing address",
};
const profileFields: ProfileField[] = ["fullName", "email", "phone", "address"];

function formatPhoneNumber(phone: string) {
  return /^\d{10}$/.test(phone)
    ? `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`
    : phone;
}

export default function ProfilePage() {
  const storedProfile = useAsyncRepositoryValue(
    customerProfileRepository.get,
    customerProfileRepository.subscribe,
  );
  const profile = storedProfile.error ? null : storedProfile.value;
  const [draft, setDraft] = useState<CustomerProfile>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [message, setMessage] = useState("");
  const [writeError, setWriteError] = useState("");

  function startEditing() {
    if (!profile) return;
    setDraft(profile);
    setErrors({});
    setMessage("");
    setEditing(true);
  }

  function cancelEditing() {
    if (!profile) return;
    setDraft(profile);
    setErrors({});
    setMessage("");
    setEditing(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: ProfileErrors = {};

    if (!draft.fullName.trim()) {
      nextErrors.fullName = "Enter your full name.";
    }

    if (!draft.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
      nextErrors.email = "Enter an email address in a valid format.";
    }

    if (!/^\d{10}$/.test(draft.phone)) {
      nextErrors.phone = "Enter exactly 10 digits for your phone number.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMessage("");
      return;
    }

    try {
      await customerProfileRepository.save(draft);
      await storedProfile.refresh();
    } catch (error) {
      setWriteError(
        error instanceof Error
          ? error.message
          : "Your profile could not be saved in this browser.",
      );
      setMessage("");
      return;
    }

    setEditing(false);
    setWriteError("");
    setMessage("Your changes were saved in this browser.");
  }

  function updateField(field: ProfileField, value: string) {
    const nextValue = field === "phone" ? value.replace(/\D/g, "") : value;
    setDraft((current) => ({ ...current, [field]: nextValue }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setWriteError("");
    setMessage("");
  }

  return (
    <PageFrame
      section="My profile"
      title="My profile"
      description="Review the contact details associated with your client account."
    >
      <section aria-labelledby="profile-details-title" className={portalCardClass}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#eef3f8] text-[#244b72]">
              <UserRound aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2
                id="profile-details-title"
                className="text-base font-semibold text-slate-900"
              >
                Contact information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                  Stored in this browser; not connected to account or appointment services.
              </p>
            </div>
          </div>
          {!editing &&
          !storedProfile.loading &&
          !storedProfile.error &&
          profile ? (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#8292a7] bg-white px-3.5 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
            >
              <PencilLine aria-hidden="true" className="size-4" />
              Edit profile
            </button>
          ) : null}
        </div>

        {message ? (
          <p
            role="status"
            className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            {message}
          </p>
        ) : null}

        {storedProfile.error || writeError ? (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            {writeError || storedProfile.error}
          </p>
        ) : null}

        {storedProfile.loading ? (
          <p role="status" className="text-sm text-slate-600">
            Loading saved contact information…
          </p>
        ) : storedProfile.error ? (
          <button
            type="button"
            onClick={() => void storedProfile.refresh()}
            className="rounded-md text-sm font-medium text-[#244b72] underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
          >
            Try loading your saved information again
          </button>
        ) : editing ? (
          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            {profileFields.some((field) => Boolean(errors[field])) ? (
              <div
                role="alert"
                aria-labelledby="profile-error-summary-title"
                className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
              >
                <h3
                  id="profile-error-summary-title"
                  className="font-semibold"
                >
                  Please correct the following:
                </h3>
                <ul className="mt-1 list-inside list-disc">
                  {profileFields.map((field) =>
                    errors[field] ? (
                      <li key={field}>
                        {fieldLabels[field]}: {errors[field]}
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
            ) : null}
            <div className="grid gap-5 md:grid-cols-2">
              {profileFields.map(
                (field) => {
                  const id = `profile-${field}`;
                  const isRequired =
                    field === "fullName" ||
                    field === "email" ||
                    field === "phone";
                  return (
                    <div
                      key={field}
                      className={field === "address" ? "md:col-span-2" : ""}
                    >
                      <label
                        htmlFor={id}
                        className="text-sm font-medium text-slate-700"
                      >
                        {fieldLabels[field]}
                        {isRequired ? (
                          <span aria-hidden="true" className="ml-1 text-rose-700">
                            *
                          </span>
                        ) : null}
                      </label>
                      <input
                        id={id}
                        name={field}
                        type={
                          field === "email"
                            ? "email"
                            : field === "phone"
                              ? "tel"
                              : "text"
                        }
                        inputMode={field === "phone" ? "numeric" : undefined}
                        pattern={field === "phone" ? "[0-9]{10}" : undefined}
                        autoComplete={
                          field === "fullName"
                            ? "name"
                            : field === "email"
                              ? "email"
                              : field === "phone"
                                ? "tel"
                                : "street-address"
                        }
                        required={isRequired}
                        value={draft[field]}
                        aria-invalid={Boolean(errors[field])}
                        aria-describedby={[
                          field === "phone" ? `${id}-hint` : "",
                          errors[field] ? `${id}-error` : "",
                        ]
                          .filter(Boolean)
                          .join(" ") || undefined}
                        onChange={(event) =>
                          updateField(field, event.target.value)
                        }
                        className={`${formControlClass} ${
                          errors[field] ? "border-rose-600 focus:border-rose-600 focus:ring-rose-600/20" : ""
                        }`}
                      />
                      {field === "phone" ? (
                        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-600">
                          Enter exactly 10 digits.
                        </p>
                      ) : null}
                      {errors[field] ? (
                        <p
                          id={`${id}-error`}
                          className="mt-1.5 text-sm text-rose-700"
                        >
                          {errors[field]}
                        </p>
                      ) : null}
                    </div>
                  );
                },
              )}
            </div>
            <p className="text-xs text-slate-600">
              Profile changes are stored in this browser only and are not sent
              to an account service.
            </p>
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
              >
                Save changes
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#8292a7] bg-white px-4 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : profile ? (
          <dl className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
            {profileFields.map((field) => (
              <div
                key={field}
                className={field === "address" ? "sm:col-span-2" : ""}
              >
                <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                  {fieldLabels[field]}
                </dt>
                <dd className="mt-1.5 break-words text-sm font-medium text-slate-800">
                  {field === "phone"
                    ? formatPhoneNumber(profile[field]) || "Not provided"
                    : profile[field] || "Not provided"}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>
    </PageFrame>
  );
}
