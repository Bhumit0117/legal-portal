import { invoices as mockInvoices } from "@/lib/portal-data";
import type { Invoice } from "@/lib/portal-types";

export interface InvoicesRepository {
  list(): Promise<readonly Invoice[]>;
}

export const mockInvoicesRepository: InvoicesRepository = {
  list: async () => mockInvoices,
};

export const invoicesRepository: InvoicesRepository = mockInvoicesRepository;
