"use client";

import { useRef, useState } from "react";
import { Download, Eye, FileText, Printer } from "lucide-react";
import {
  EmptyState,
  PageFrame,
  portalCardClass,
} from "@/components/portal/page-frame";
import { StatusBadge } from "@/components/portal/status-badge";
import { initialCustomerProfile } from "@/lib/portal-data";
import { customerProfileRepository } from "@/lib/repositories/customer-profile";
import { invoicesRepository } from "@/lib/repositories/invoices";
import { useAsyncRepositoryValue } from "@/lib/repositories/use-async-repository-value";
import type { Invoice } from "@/lib/portal-types";
import { createInvoicePdf, getInvoicePdfFilename } from "@/lib/invoice-pdf";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function printInvoice(reference: string) {
  const previousTitle = document.title;
  const safeReference = reference.replace(/[^a-zA-Z0-9._-]/g, "-");
  document.title = `Northstar-Legal-Invoice-${safeReference}`;

  try {
    window.print();
  } finally {
    document.title = previousTitle;
  }
}

function InvoiceActions({
  invoice,
  selected,
  onSelect,
}: {
  invoice: Invoice;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`View invoice ${invoice.reference}`}
        onClick={onSelect}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#8292a7] px-3 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
      >
        <Eye aria-hidden="true" className="size-3.5" />
        View invoice
      </button>
    </div>
  );
}

export default function InvoicesPage() {
  const invoiceState = useAsyncRepositoryValue(invoicesRepository.list);
  const profileState = useAsyncRepositoryValue(
    customerProfileRepository.get,
    customerProfileRepository.subscribe,
  );
  const customerProfile = profileState.value ?? initialCustomerProfile;
  const invoices = invoiceState.value ?? [];
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const downloadInProgress = useRef(false);
  const [selectedInvoiceReference, setSelectedInvoiceReference] = useState<
    string | null
  >(null);
  const previewInvoice =
    invoices.find(
      (invoice) => invoice.reference === selectedInvoiceReference,
    ) ??
    invoices[0] ??
    null;

  async function downloadInvoice(invoice: Invoice) {
    if (downloadInProgress.current) {
      return;
    }

    downloadInProgress.current = true;
    setIsDownloading(true);
    setDownloadFeedback(null);

    let objectUrl: string | null = null;
    let downloadLink: HTMLAnchorElement | null = null;

    try {
      if (profileState.error) {
        throw new Error(profileState.error);
      }
      const pdf = createInvoicePdf(invoice, customerProfile);
      objectUrl = URL.createObjectURL(pdf);
      downloadLink = document.createElement("a");
      downloadLink.href = objectUrl;
      downloadLink.download = getInvoicePdfFilename(invoice.reference);
      downloadLink.style.display = "none";
      document.body.append(downloadLink);
      downloadLink.click();

      setDownloadFeedback({
        type: "success",
        message: `Download started for invoice ${invoice.reference}.`,
      });
    } catch (error) {
      setDownloadFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "The invoice PDF could not be generated.",
      });
    } finally {
      downloadLink?.remove();
      if (objectUrl) {
        const urlToRevoke = objectUrl;
        window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 1000);
      }
      downloadInProgress.current = false;
      setIsDownloading(false);
    }
  }

  return (
    <PageFrame
      section="Invoices"
      title="Invoices"
      description="Review invoices, download a PDF preview, or open a print-ready copy. Payment processing is not available in this portal."
    >
      <section
        aria-labelledby="invoice-list-title"
        className={`${portalCardClass} mb-5`}
      >
        <div className="mb-5">
          <h2
            id="invoice-list-title"
            className="text-base font-semibold text-slate-900"
          >
            Recent invoices
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {invoiceState.loading
              ? "Loading invoices…"
              : invoiceState.error
                ? ""
                : `${invoices.length} ${
                    invoices.length === 1 ? "invoice" : "invoices"
                  }`}
          </p>
        </div>

        {invoiceState.loading ? (
          <p role="status" className="text-sm text-slate-600">
            Loading invoices…
          </p>
        ) : invoiceState.error ? (
          <div className="space-y-3" role="alert">
            <p className="text-sm text-rose-900">{invoiceState.error}</p>
            <button
              type="button"
              onClick={() => void invoiceState.refresh()}
              className="rounded-md text-sm font-medium text-[#244b72] underline outline-none focus-visible:ring-2 focus-visible:ring-[#37699c]"
            >
              Try loading invoices again
            </button>
          </div>
        ) : invoices.length === 0 ? (
          <EmptyState
            title="No invoices yet"
            description="Your invoices will appear here when they are available."
          />
        ) : (
          <>
            <div className="-mx-5 hidden overflow-x-auto sm:-mx-6 md:block">
              <table className="w-full min-w-[790px] border-collapse text-left">
                <caption className="sr-only">Customer invoices</caption>
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                    <th scope="col" className="px-5 py-3 sm:px-6">Invoice</th>
                    <th scope="col" className="px-4 py-3">Issue date</th>
                    <th scope="col" className="px-4 py-3">Amount</th>
                    <th scope="col" className="px-4 py-3">Payment status</th>
                    <th scope="col" className="px-5 py-3 sm:px-6">
                      <span className="sr-only">Invoice actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((invoice) => (
                    <tr key={invoice.reference}>
                      <th scope="row" className="px-5 py-4 sm:px-6">
                        <span className="block text-sm font-semibold text-[#315575]">
                          {invoice.reference}
                        </span>
                        <span className="mt-1 block text-xs font-normal text-slate-600">
                          {invoice.service}
                        </span>
                      </th>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {invoice.issueDate}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-800">
                        {formatCurrency(invoice.amount)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={invoice.status} />
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <InvoiceActions
                          invoice={invoice}
                          selected={previewInvoice?.reference === invoice.reference}
                          onSelect={() => {
                            setSelectedInvoiceReference(invoice.reference);
                            setDownloadFeedback(null);
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-100 md:hidden">
              {invoices.map((invoice) => (
                <li key={invoice.reference} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#315575]">
                        {invoice.reference}
                      </p>
                      <h3 className="mt-1 text-sm font-medium text-slate-800">
                        {invoice.service}
                      </h3>
                    </div>
                    <StatusBadge status={invoice.status} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500">Issue date</dt>
                      <dd className="mt-1 font-medium text-slate-700">
                        {invoice.issueDate}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Amount</dt>
                      <dd className="mt-1 font-semibold text-slate-800">
                        {formatCurrency(invoice.amount)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3">
                    <InvoiceActions
                      invoice={invoice}
                      selected={previewInvoice?.reference === invoice.reference}
                      onSelect={() => {
                        setSelectedInvoiceReference(invoice.reference);
                        setDownloadFeedback(null);
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {previewInvoice ? (
        <section
          aria-labelledby="invoice-preview-title"
          className={portalCardClass}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#eef3f8] text-[#244b72]">
                <FileText aria-hidden="true" className="size-[18px]" />
              </span>
              <div>
                <h2
                  id="invoice-preview-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Invoice preview
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Preview copy · not an issued invoice or payment request
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void downloadInvoice(previewInvoice)}
                aria-label={`Download invoice ${previewInvoice.reference} as PDF`}
                disabled={isDownloading}
                className="print:hidden inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#8292a7] bg-white px-3.5 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
              >
                <Download aria-hidden="true" className="size-4" />
                {isDownloading ? "Preparing PDF…" : "Download PDF"}
              </button>
              <button
                type="button"
                onClick={() => printInvoice(previewInvoice.reference)}
                aria-label={`Print or save invoice ${previewInvoice.reference} as PDF`}
                className="print:hidden inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#8292a7] bg-white px-3.5 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#37699c] focus-visible:ring-offset-2"
              >
                <Printer aria-hidden="true" className="size-4" />
                Print / Save as PDF
              </button>
            </div>
          </div>
          {downloadFeedback ? (
            <p
              role={downloadFeedback.type === "error" ? "alert" : "status"}
              aria-live={
                downloadFeedback.type === "error" ? "assertive" : "polite"
              }
              className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                downloadFeedback.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
              }`}
            >
              {downloadFeedback.message}
            </p>
          ) : null}
          <article
            id="printable-invoice"
            className="mx-auto max-w-3xl border border-slate-200 bg-white p-5 sm:p-8"
          >
            <div className="flex flex-wrap justify-between gap-5 border-b border-slate-200 pb-5">
              <div>
                <p className="text-lg font-semibold text-[#193653]">
                  Northstar Legal
                </p>
                <p className="mt-1 text-xs text-slate-600">Client services</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                  Invoice
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {previewInvoice.reference}
                </p>
              </div>
            </div>
            <div className="grid gap-4 py-5 text-sm sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Billed to</p>
                <p className="mt-1 font-medium text-slate-800">
                  {customerProfile.fullName}
                </p>
                <p className="text-xs text-slate-500">Client account</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Issue date</p>
                <p className="mt-1 font-medium text-slate-800">
                  {previewInvoice.issueDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Due date</p>
                <p className="mt-1 font-medium text-slate-800">
                  {previewInvoice.dueDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Payment status</p>
                <div className="mt-1">
                  <StatusBadge status={previewInvoice.status} />
                </div>
              </div>
            </div>
            <div className="border-y border-slate-200 py-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-slate-700">{previewInvoice.service}</span>
                <span className="font-medium text-slate-800">
                  {formatCurrency(previewInvoice.amount)}
                </span>
              </div>
            </div>
            <div className="ml-auto flex max-w-xs justify-between pt-4 text-sm font-semibold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(previewInvoice.amount)}</span>
            </div>
            <p className="mt-8 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
              This preview is for reference only. It is not an issued invoice,
              payment request, or proof of payment.
            </p>
          </article>
        </section>
      ) : null}
    </PageFrame>
  );
}
