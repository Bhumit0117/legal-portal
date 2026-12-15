import type {
  CustomerProfile,
  PortalPreferences,
  SupportRequest,
} from "@/lib/portal-types";
import { PORTAL_LANGUAGES, PORTAL_TIME_ZONES } from "@/lib/portal-types";

const PROFILE_KEY = "northstar-legal.profile.v1";
const SUPPORT_REQUESTS_KEY = "northstar-legal.support-requests.v1";
const PREFERENCES_KEY = "northstar-legal.preferences.v1";
const PORTAL_STORAGE_EVENT = "northstar-legal-storage-change";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCustomerProfile(value: unknown): value is CustomerProfile {
  return (
    isRecord(value) &&
    typeof value.fullName === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string" &&
    typeof value.address === "string"
  );
}

function isSupportRequest(value: unknown): value is SupportRequest {
  return (
    isRecord(value) &&
    typeof value.reference === "string" &&
    typeof value.subject === "string" &&
    typeof value.category === "string" &&
    typeof value.description === "string" &&
    typeof value.date === "string" &&
    ["Open", "In progress", "Resolved"].includes(String(value.status))
  );
}

function isSupportRequestList(value: unknown): value is SupportRequest[] {
  return Array.isArray(value) && value.every(isSupportRequest);
}

function isPortalPreferences(value: unknown): value is PortalPreferences {
  return (
    isRecord(value) &&
    typeof value.appointmentReminders === "boolean" &&
    typeof value.billingNotifications === "boolean" &&
    typeof value.serviceUpdates === "boolean" &&
    PORTAL_TIME_ZONES.some((timeZone) => timeZone === value.timeZone) &&
    PORTAL_LANGUAGES.some((language) => language === value.language)
  );
}

function readStoredValue<T>(
  key: string,
  label: string,
  isValid: (value: unknown) => value is T,
): T | null {
  let rawValue: string | null;
  try {
    rawValue = window.localStorage.getItem(key);
  } catch {
    throw new Error(
      `Browser storage is unavailable. Saved ${label} cannot be read.`,
    );
  }

  if (rawValue === null) {
    return null;
  }

  let value: unknown;
  try {
    value = JSON.parse(rawValue);
  } catch {
    throw new Error(`Saved ${label} could not be read. Browser data is invalid.`);
  }

  if (!isValid(value)) {
    throw new Error(`Saved ${label} could not be read. Browser data is invalid.`);
  }
  return value;
}

function writeStoredValue(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(PORTAL_STORAGE_EVENT));
}

export async function readStoredProfile(): Promise<CustomerProfile | null> {
  return readStoredValue(PROFILE_KEY, "profile", isCustomerProfile);
}

export async function readStoredSupportRequests(): Promise<
  SupportRequest[] | null
> {
  return readStoredValue(
    SUPPORT_REQUESTS_KEY,
    "support requests",
    isSupportRequestList,
  );
}

export async function readStoredPreferences(): Promise<PortalPreferences | null> {
  return readStoredValue(
    PREFERENCES_KEY,
    "preferences",
    isPortalPreferences,
  );
}

export async function saveStoredProfile(
  profile: CustomerProfile,
): Promise<void> {
  writeStoredValue(PROFILE_KEY, profile);
}

export async function saveStoredSupportRequests(
  requests: readonly SupportRequest[],
): Promise<void> {
  writeStoredValue(SUPPORT_REQUESTS_KEY, requests);
}

export async function saveStoredPreferences(
  preferences: PortalPreferences,
): Promise<void> {
  writeStoredValue(PREFERENCES_KEY, preferences);
}

export function subscribeToPortalStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PORTAL_STORAGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PORTAL_STORAGE_EVENT, onChange);
  };
}
