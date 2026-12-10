"use client";

import { useSyncExternalStore } from "react";
import type { CustomerProfile, SupportRequest } from "@/lib/portal-data";

const PROFILE_KEY = "northstar-legal.profile.v1";
const SUPPORT_REQUESTS_KEY = "northstar-legal.support-requests.v1";
const PORTAL_STORAGE_EVENT = "northstar-legal-storage-change";
const SERVER_SNAPSHOT = "__portal_server_snapshot__";
const STORAGE_UNAVAILABLE = "__portal_storage_unavailable__";

export type StoredValue<T> = {
  value: T | null;
  loading: boolean;
  error: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readClientSnapshot(key: string) {
  try {
    return window.localStorage.getItem(key) ?? null;
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PORTAL_STORAGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PORTAL_STORAGE_EVENT, onChange);
  };
}

function notifyStorageChanged() {
  window.dispatchEvent(new Event(PORTAL_STORAGE_EVENT));
}

function parseStoredValue<T>(
  rawValue: string | null,
  label: string,
  isValid: (value: unknown) => value is T,
): T | null {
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

function getStoredValue<T>(
  rawValue: string | null,
  label: string,
  isValid: (value: unknown) => value is T,
): StoredValue<T> {
  if (rawValue === SERVER_SNAPSHOT) {
    return { value: null, loading: true, error: "" };
  }
  if (rawValue === STORAGE_UNAVAILABLE) {
    return {
      value: null,
      loading: false,
      error: "Browser storage is unavailable. Saved information cannot be read.",
    };
  }

  try {
    return {
      value: parseStoredValue(rawValue, label, isValid),
      loading: false,
      error: "",
    };
  } catch (error) {
    return {
      value: null,
      loading: false,
      error:
        error instanceof Error
          ? error.message
          : `Saved ${label} could not be read.`,
    };
  }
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

function getProfileSnapshot() {
  return readClientSnapshot(PROFILE_KEY);
}

function getSupportRequestsSnapshot() {
  return readClientSnapshot(SUPPORT_REQUESTS_KEY);
}

export function useStoredProfile() {
  const rawValue = useSyncExternalStore(
    subscribeToStorage,
    getProfileSnapshot,
    getServerSnapshot,
  );
  return getStoredValue(rawValue, "profile", isCustomerProfile);
}

export function useStoredSupportRequests() {
  const rawValue = useSyncExternalStore(
    subscribeToStorage,
    getSupportRequestsSnapshot,
    getServerSnapshot,
  );
  return getStoredValue(rawValue, "support requests", isSupportRequestList);
}

export function refreshPortalStorage() {
  notifyStorageChanged();
}

function writeStoredValue(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  notifyStorageChanged();
}

export function saveStoredProfile(profile: CustomerProfile) {
  writeStoredValue(PROFILE_KEY, profile);
}

export function saveStoredSupportRequests(requests: SupportRequest[]) {
  writeStoredValue(SUPPORT_REQUESTS_KEY, requests);
}
