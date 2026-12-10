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

export const initialCustomerProfile: CustomerProfile = {
  fullName: "Alex Morgan",
  email: "alex.morgan@example.test",
  phone: "4155550148",
  address: "42 Example Avenue, Suite 300, San Francisco, CA 94105",
};

export const appointments: Appointment[] = [
  {
    day: "12",
    month: "DEC",
    dateTime: "2026-12-12",
    time: "10:30 AM",
    title: "Corporate governance review",
    attorney: "Jordan Lee · Corporate Counsel",
    format: "Video conference",
  },
  {
    day: "16",
    month: "DEC",
    dateTime: "2026-12-16",
    time: "02:00 PM",
    title: "Commercial lease consultation",
    attorney: "Taylor Reed · Real Estate",
    format: "In person",
  },
  {
    day: "08",
    month: "JAN",
    dateTime: "2027-01-08",
    time: "11:00 AM",
    title: "Quarterly legal strategy",
    attorney: "Jordan Lee · Corporate Counsel",
    format: "Video conference",
  },
];

export const bookings: Booking[] = [
  {
    reference: "BK-2841",
    service: "Corporate governance review",
    bookingDate: "Dec 04, 2026",
    appointmentDate: "Dec 12, 2026",
    status: "Confirmed",
  },
  {
    reference: "BK-2836",
    service: "Commercial lease consultation",
    bookingDate: "Nov 28, 2026",
    appointmentDate: "Dec 16, 2026",
    status: "In progress",
  },
  {
    reference: "BK-2819",
    service: "Contract review",
    bookingDate: "Nov 16, 2026",
    appointmentDate: "Nov 24, 2026",
    status: "Completed",
  },
];

export const invoices: Invoice[] = [
  {
    reference: "INV-1098",
    service: "Corporate governance review",
    issueDate: "Dec 04, 2026",
    dueDate: "Dec 18, 2026",
    amount: 1250,
    status: "Pending",
  },
  {
    reference: "INV-1084",
    service: "Commercial lease consultation",
    issueDate: "Nov 28, 2026",
    dueDate: "Dec 22, 2026",
    amount: 850,
    status: "Pending",
  },
  {
    reference: "INV-1067",
    service: "Contract review",
    issueDate: "Nov 16, 2026",
    dueDate: "Dec 01, 2026",
    amount: 475,
    status: "Paid",
  },
];

export const supportRequests: SupportRequest[] = [
  {
    reference: "SUP-0412",
    subject: "Question about document delivery",
    category: "Documents",
    description: "Please let me know when the signed agreement will be ready.",
    date: "Dec 09, 2026",
    status: "Open",
  },
  {
    reference: "SUP-0398",
    subject: "Reschedule consultation",
    category: "Appointments",
    description: "I need to move my upcoming consultation to another date.",
    date: "Dec 06, 2026",
    status: "In progress",
  },
];
