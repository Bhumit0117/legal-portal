export type PortalStatus =
  | "Confirmed"
  | "In progress"
  | "Completed"
  | "Pending"
  | "Paid"
  | "Open"
  | "Resolved"
  | "Overdue";

export type Appointment = {
  day: string;
  month: string;
  dateTime: string;
  time: string;
  title: string;
  attorney: string;
  format: string;
};

export type Booking = {
  reference: string;
  service: string;
  bookingDate: string;
  appointmentDate: string;
  status: Extract<PortalStatus, "Confirmed" | "In progress" | "Completed">;
};

export type Invoice = {
  reference: string;
  service: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: Extract<PortalStatus, "Pending" | "Paid" | "Overdue">;
};

export type SupportRequest = {
  reference: string;
  subject: string;
  category: string;
  description: string;
  date: string;
  status: Extract<PortalStatus, "Open" | "In progress" | "Resolved">;
};

export type CustomerProfile = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
};

export const PORTAL_TIME_ZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "Europe/London",
] as const;

export type PortalTimeZone = (typeof PORTAL_TIME_ZONES)[number];

export const PORTAL_LANGUAGES = ["English", "Spanish", "French"] as const;

export type PortalLanguage = (typeof PORTAL_LANGUAGES)[number];

export type PortalPreferences = {
  appointmentReminders: boolean;
  billingNotifications: boolean;
  serviceUpdates: boolean;
  timeZone: PortalTimeZone;
  language: PortalLanguage;
};
