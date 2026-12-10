"use client";

import { useState } from "react";
import { CheckCircle2, SlidersHorizontal } from "lucide-react";
import {
  formControlClass,
  PageFrame,
  portalCardClass,
} from "@/components/portal/page-frame";

type Preferences = {
  appointmentReminders: boolean;
  billingNotifications: boolean;
  serviceUpdates: boolean;
};

const initialPreferences: Preferences = {
  appointmentReminders: true,
  billingNotifications: true,
  serviceUpdates: false,
};

export default function SettingsPage() {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [timeZone, setTimeZone] = useState("America/Los_Angeles");
  const [language, setLanguage] = useState("English");
  const [saved, setSaved] = useState(false);

  function updatePreference(
    preference: keyof Preferences,
    checked: boolean,
  ) {
    setPreferences((current) => ({ ...current, [preference]: checked }));
    setSaved(false);
  }

  return (
    <PageFrame
      section="Settings"
      title="Settings"
      description="Review notification and display preferences."
    >
      {saved ? (
        <p
          role="status"
          aria-live="polite"
          className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          Preferences updated for this view.
        </p>
      ) : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(true);
        }}
        className="space-y-5"
      >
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
                These controls do not send notifications or update an account service.
              </p>
            </div>
          </div>
          <fieldset className="space-y-4">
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
          <p className="mt-1 text-sm text-slate-500">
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
                value={timeZone}
                onChange={(event) => {
                  setTimeZone(event.target.value);
                  setSaved(false);
                }}
                className={formControlClass}
              >
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="Europe/London">London</option>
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
                value={language}
                onChange={(event) => {
                  setLanguage(event.target.value);
                  setSaved(false);
                }}
                className={formControlClass}
              >
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            Selections apply only while this page is open and are not saved to an account.
          </p>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#193653] px-4 text-sm font-semibold text-white outline-none hover:bg-[#244b72] focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
          >
            Save preferences
          </button>
        </div>
      </form>
    </PageFrame>
  );
}
