"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, SlidersHorizontal } from "lucide-react";
import {
  formControlClass,
  PageFrame,
  portalCardClass,
} from "@/components/portal/page-frame";
import { initialPortalPreferences } from "@/lib/portal-data";
import {
  PORTAL_LANGUAGES,
  PORTAL_TIME_ZONES,
  type PortalLanguage,
  type PortalTimeZone,
} from "@/lib/portal-types";
import { settingsPreferencesRepository } from "@/lib/repositories/settings-preferences";
import { useAsyncRepositoryValue } from "@/lib/repositories/use-async-repository-value";

type NotificationPreference =
  | "appointmentReminders"
  | "billingNotifications"
  | "serviceUpdates";

const timeZoneLabels: Record<PortalTimeZone, string> = {
  "America/Los_Angeles": "Pacific Time",
  "America/Denver": "Mountain Time",
  "America/Chicago": "Central Time",
  "America/New_York": "Eastern Time",
  "Europe/London": "London",
};
const timeZoneOptions = PORTAL_TIME_ZONES.map((value) => ({
  value,
  label: timeZoneLabels[value],
}));
const languageOptions = PORTAL_LANGUAGES;

export default function SettingsPage() {
  const savedPreferences = useAsyncRepositoryValue(
    settingsPreferencesRepository.get,
    settingsPreferencesRepository.subscribe,
  );
  const [draft, setDraft] = useState<typeof initialPortalPreferences | null>(
    null,
  );
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [writeError, setWriteError] = useState("");
  const preferences =
    draft ?? savedPreferences.value ?? initialPortalPreferences;

  function updatePreference(
    preference: NotificationPreference,
    checked: boolean,
  ) {
    setDraft({ ...preferences, [preference]: checked });
    setSaved(false);
    setWriteError("");
  }

  function updateTimeZone(timeZone: PortalTimeZone) {
    setDraft({ ...preferences, timeZone });
    setSaved(false);
    setWriteError("");
  }

  function updateLanguage(language: PortalLanguage) {
    setDraft({ ...preferences, language });
    setSaved(false);
    setWriteError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savedPreferences.loading || savedPreferences.error) {
      return;
    }

    setSaving(true);
    setWriteError("");
    setSaved(false);
    try {
      await settingsPreferencesRepository.save(preferences);
      await savedPreferences.refresh();
      setDraft(null);
      setSaved(true);
    } catch (error) {
      setWriteError(
        error instanceof Error
          ? error.message
          : "Preferences could not be saved in this browser.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageFrame
      section="Settings"
      title="Settings"
      description="Review notification and display preferences."
    >
      {savedPreferences.loading ? (
        <p role="status" className="mb-5 text-sm text-slate-600">
          Loading saved preferences…
        </p>
      ) : null}
      {savedPreferences.error ? (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <span>{savedPreferences.error}</span>
          <button
            type="button"
            onClick={() => void savedPreferences.refresh()}
            className="rounded-md font-medium underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
          >
            Try loading preferences again
          </button>
        </div>
      ) : null}
      {saved ? (
        <p
          role="status"
          aria-live="polite"
          className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          Preferences saved in this browser.
        </p>
      ) : null}
      {writeError ? (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          {writeError}
        </p>
      ) : null}
      <form onSubmit={handleSubmit} className="space-y-5">
        <section
          aria-labelledby="notification-preferences-title"
          className={portalCardClass}
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-[#eef3f8] text-[#244b72]">
              <SlidersHorizontal aria-hidden="true" className="size-[18px]" />
            </span>
            <div>
              <h2
                id="notification-preferences-title"
                className="text-base font-semibold text-slate-900"
              >
                Notifications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                These selections are stored in this browser only. They do not
                send notifications or update an account service.
              </p>
            </div>
          </div>
          <fieldset
            disabled={
              savedPreferences.loading ||
              Boolean(savedPreferences.error) ||
              saving
            }
            className="space-y-4"
          >
            <legend className="sr-only">Notification preferences</legend>
            {(
              [
                [
                  "appointmentReminders",
                  "Appointment reminders",
                  "Receive reminders about upcoming consultations.",
                ],
                [
                  "billingNotifications",
                  "Billing notifications",
                  "See a reminder when an invoice is due.",
                ],
                [
                  "serviceUpdates",
                  "Service updates",
                  "See occasional updates about client portal features.",
                ],
              ] as const
            ).map(([key, title, description]) => (
              <label
                key={key}
                htmlFor={`preference-${key}`}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 hover:bg-slate-50"
              >
                <input
                  id={`preference-${key}`}
                  type="checkbox"
                  checked={preferences[key]}
                  onChange={(event) =>
                    updatePreference(key, event.target.checked)
                  }
                  className="mt-0.5 size-4 shrink-0 accent-[#244b72] outline-none focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    {title}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    {description}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
        </section>

        <section
          aria-labelledby="display-preferences-title"
          className={portalCardClass}
        >
          <h2
            id="display-preferences-title"
            className="text-base font-semibold text-slate-900"
          >
            Regional preferences
          </h2>
          <p id="regional-preferences-help" className="mt-1 text-sm text-slate-500">
            These choices are for reference only. They do not change displayed dates or translate this interface.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-timezone"
                className="text-sm font-medium text-slate-700"
              >
                Time zone preference
              </label>
              <select
                id="settings-timezone"
                value={preferences.timeZone}
                onChange={(event) => {
                  const timeZone = timeZoneOptions.find(
                    (option) => option.value === event.target.value,
                  )?.value;
                  if (timeZone) {
                    updateTimeZone(timeZone);
                  }
                }}
                aria-describedby="regional-preferences-help"
                disabled={
                  savedPreferences.loading ||
                  Boolean(savedPreferences.error) ||
                  saving
                }
                className={formControlClass}
              >
                {timeZoneOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="settings-language"
                className="text-sm font-medium text-slate-700"
              >
                Language preference
              </label>
              <select
                id="settings-language"
                value={preferences.language}
                onChange={(event) => {
                  const language = languageOptions.find(
                    (option) => option === event.target.value,
                  );
                  if (language) {
                    updateLanguage(language);
                  }
                }}
                aria-describedby="regional-preferences-help"
                disabled={
                  savedPreferences.loading ||
                  Boolean(savedPreferences.error) ||
                  saving
                }
                className={formControlClass}
              >
                {languageOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            Selections are saved in this browser and do not change displayed
            dates or translate this interface.
          </p>
          <button
            type="submit"
            disabled={
              savedPreferences.loading ||
              Boolean(savedPreferences.error) ||
              saving
            }
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving preferences…" : "Save preferences"}
          </button>
        </div>
      </form>
    </PageFrame>
  );
}
