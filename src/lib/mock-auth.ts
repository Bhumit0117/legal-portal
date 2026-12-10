"use client";

import { useSyncExternalStore } from "react";

export const MOCK_SESSION_STORAGE_KEY = "northstar-legal.mock-session.v1";
const MOCK_SESSION_EVENT = "northstar-legal-session-change";
const SESSION_STORAGE_UNAVAILABLE = "unavailable";
export type MockSessionState =
  | "checking"
  | "active"
  | "inactive"
  | typeof SESSION_STORAGE_UNAVAILABLE;

/**
 * Public fixture credentials for local UI testing only. This client-side check
 * is not authentication; never use it to protect real customer data.
 */
export const MOCK_CUSTOMER_ACCOUNT = {
  email: "alex.morgan@example.test",
  password: "Northstar2026!",
} as const;

export function verifyMockCredentials(email: string, password: string) {
  return (
    email.trim().toLowerCase() === MOCK_CUSTOMER_ACCOUNT.email &&
    password === MOCK_CUSTOMER_ACCOUNT.password
  );
}

function subscribeToSessionChanges(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(MOCK_SESSION_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(MOCK_SESSION_EVENT, onChange);
  };
}

function getSessionSnapshot(): MockSessionState {
  try {
    return window.localStorage.getItem(MOCK_SESSION_STORAGE_KEY) === "active"
      ? "active"
      : "inactive";
  } catch {
    return SESSION_STORAGE_UNAVAILABLE;
  }
}

function getServerSessionSnapshot(): MockSessionState {
  return "checking";
}

function notifySessionChanged() {
  window.dispatchEvent(new Event(MOCK_SESSION_EVENT));
}

export function useMockSession() {
  return useSyncExternalStore(
    subscribeToSessionChanges,
    getSessionSnapshot,
    getServerSessionSnapshot,
  );
}

export function startMockSession() {
  window.localStorage.setItem(MOCK_SESSION_STORAGE_KEY, "active");
  notifySessionChanged();
}

export function clearMockSession() {
  window.localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
  notifySessionChanged();
}
