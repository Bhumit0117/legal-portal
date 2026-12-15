"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, MessageSquareText, Send } from "lucide-react";
import {
  EmptyState,
  formControlClass,
  PageFrame,
  portalCardClass,
} from "@/components/portal/page-frame";
import { StatusBadge } from "@/components/portal/status-badge";
import type { SupportRequest } from "@/lib/portal-types";
import { supportRequestsRepository } from "@/lib/repositories/support-requests";
import { useAsyncRepositoryValue } from "@/lib/repositories/use-async-repository-value";

const categories = [
  "Billing",
  "Appointments",
  "Documents",
  "General inquiry",
] as const;

type SupportCategory = (typeof categories)[number];
type RequestForm = {
  subject: string;
  category: SupportCategory | "";
  description: string;
};
type RequestErrors = Partial<Record<keyof RequestForm, string>>;
const fieldLabels: Record<keyof RequestForm, string> = {
  subject: "Subject",
  category: "Category",
  description: "Description",
};

const emptyForm: RequestForm = {
  subject: "",
  category: "",
  description: "",
};

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-sm text-rose-700">
      {message}
    </p>
  ) : null;
}

export default function SupportPage() {
  const storedRequests = useAsyncRepositoryValue(
    supportRequestsRepository.list,
    supportRequestsRepository.subscribe,
  );
  const requests = storedRequests.error ? null : storedRequests.value;
  const [form, setForm] = useState<RequestForm>(emptyForm);
  const [errors, setErrors] = useState<RequestErrors>({});
  const [confirmation, setConfirmation] = useState("");
  const [writeError, setWriteError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  function updateTextField(
    field: "subject" | "description",
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setConfirmation("");
    setWriteError("");
  }

  function updateCategory(value: SupportCategory | "") {
    setForm((current) => ({ ...current, category: value }));
    setErrors((current) => ({ ...current, category: undefined }));
    setConfirmation("");
    setWriteError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInProgress.current || storedRequests.loading || !requests) {
      return;
    }

    const nextErrors: RequestErrors = {};

    if (!form.subject.trim()) {
      nextErrors.subject = "Enter a subject for your request.";
    }
    if (!form.category) {
      nextErrors.category = "Choose a support category.";
    }
    if (!form.description.trim()) {
      nextErrors.description = "Enter a brief description.";
    } else if (form.description.trim().length < 10) {
      nextErrors.description = "Description must be at least 10 characters.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setConfirmation("");
      return;
    }

    const reference = `SUP-${Date.now().toString().slice(-8)}`;
    const newRequest: SupportRequest = {
      reference,
      subject: form.subject.trim(),
      category: form.category,
      description: form.description.trim(),
      date: new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
      }).format(new Date()),
      status: "Open",
    };

    const nextRequests = [newRequest, ...requests];
    submissionInProgress.current = true;
    setSubmitting(true);
    setWriteError("");
    try {
      await supportRequestsRepository.save(nextRequests);
      await storedRequests.refresh();
      setForm(emptyForm);
      setErrors({});
      setConfirmation(
        `${reference} was saved in this browser. It was not sent to support staff.`,
      );
    } catch (error) {
      setWriteError(
        error instanceof Error
          ? error.message
          : "Your request could not be saved in this browser.",
      );
      setConfirmation("");
    } finally {
      submissionInProgress.current = false;
      setSubmitting(false);
    }
  }

  return (
    <PageFrame
      section="Support"
      title="Support"
      description="Submit a support request or review your previous requests."
    >
      {confirmation ? (
        <p
          role="status"
          aria-live="polite"
          className="mb-5 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {confirmation}
        </p>
      ) : null}
      {storedRequests.error || writeError ? (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          {writeError || storedRequests.error}
        </p>
      ) : null}

      <section
        aria-labelledby="new-request-title"
        className={`${portalCardClass} mb-5`}
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-[#eef3f8] text-[#244b72]">
            <MessageSquareText aria-hidden="true" className="size-[18px]" />
          </span>
          <div>
            <h2
              id="new-request-title"
              className="text-base font-semibold text-slate-900"
            >
              New support request
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Requests are stored in this browser and are not sent to support staff.
            </p>
          </div>
        </div>
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          {Object.values(errors).some(Boolean) ? (
            <div
              role="alert"
              aria-labelledby="support-error-summary-title"
              className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              <h3 id="support-error-summary-title" className="font-semibold">
                Please correct the following:
              </h3>
              <ul className="mt-1 list-inside list-disc">
                {(Object.keys(fieldLabels) as (keyof RequestForm)[]).map(
                  (field) =>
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
            <div>
              <label
                htmlFor="support-subject"
                className="text-sm font-medium text-slate-700"
              >
                Subject <span aria-hidden="true" className="text-rose-700">*</span>
              </label>
              <input
                id="support-subject"
                name="subject"
                required
                value={form.subject}
                onChange={(event) =>
                  updateTextField("subject", event.target.value)
                }
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? "support-subject-error" : undefined}
                className={`${formControlClass} ${
                  errors.subject ? "border-rose-600 focus:border-rose-600 focus:ring-rose-600/20" : ""
                }`}
              />
              <FieldError id="support-subject-error" message={errors.subject} />
            </div>
            <div>
              <label
                htmlFor="support-category"
                className="text-sm font-medium text-slate-700"
              >
                Category <span aria-hidden="true" className="text-rose-700">*</span>
              </label>
              <select
                id="support-category"
                name="category"
                required
                value={form.category}
                onChange={(event) => {
                  const category = categories.find(
                    (item) => item === event.target.value,
                  );
                  updateCategory(category ?? "");
                }}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={
                  errors.category ? "support-category-error" : undefined
                }
                className={`${formControlClass} ${
                  errors.category ? "border-rose-600 focus:border-rose-600 focus:ring-rose-600/20" : ""
                }`}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError id="support-category-error" message={errors.category} />
            </div>
          </div>
          <div>
            <label
              htmlFor="support-description"
              className="text-sm font-medium text-slate-700"
            >
              Description <span aria-hidden="true" className="text-rose-700">*</span>
            </label>
            <textarea
              id="support-description"
              name="description"
              required
              rows={5}
              maxLength={1000}
              value={form.description}
              onChange={(event) =>
                updateTextField("description", event.target.value)
              }
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? "support-description-hint support-description-count support-description-error"
                  : "support-description-hint support-description-count"
              }
              className={`${formControlClass} min-h-32 resize-y ${
                errors.description ? "border-rose-600 focus:border-rose-600 focus:ring-rose-600/20" : ""
              }`}
            />
            <div className="mt-1.5 flex flex-wrap justify-between gap-2">
              <div>
                <p id="support-description-hint" className="text-xs text-slate-600">
                  Enter at least 10 characters.
                </p>
                <FieldError
                  id="support-description-error"
                  message={errors.description}
                />
              </div>
              <p
                id="support-description-count"
                className="ml-auto text-xs text-slate-500"
              >
                {form.description.length}/1000 characters
              </p>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={storedRequests.loading || !requests || submitting}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send aria-hidden="true" className="size-4" />
              {submitting ? "Submitting request…" : "Submit request"}
            </button>
          </div>
        </form>
      </section>

      <section aria-labelledby="previous-requests-title" className={portalCardClass}>
        <div className="mb-5">
          <h2
            id="previous-requests-title"
            className="text-base font-semibold text-slate-900"
          >
            Previous requests
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Requests submitted from this browser appear here.
          </p>
        </div>
        {storedRequests.loading ? (
          <p role="status" className="text-sm text-slate-600">
            Loading previous requests…
          </p>
        ) : !requests ? (
          <button
            type="button"
            onClick={() => void storedRequests.refresh()}
            className="rounded-md text-sm font-medium text-[#244b72] underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
          >
            Try loading your requests again
          </button>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No support requests"
            description="Requests you create will appear here."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {requests.map((request) => (
              <li
                key={request.reference}
                className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#315575]">
                    {request.reference} · {request.category}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-slate-800">
                    {request.subject}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Submitted {request.date}
                  </p>
                  <p className="mt-2 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {request.description}
                  </p>
                </div>
                <StatusBadge status={request.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageFrame>
  );
}
