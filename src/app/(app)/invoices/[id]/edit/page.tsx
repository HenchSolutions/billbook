"use client";

import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { useInvoice } from "@/hooks/use-invoices";
import ErrorBanner from "@/components/ErrorBanner";
import { PageBackLink } from "@/components/PageBackLink";

const InvoiceCreatePage = dynamic(
  () =>
    import("@/components/invoices/InvoiceCreatePage").then((mod) => ({
      default: mod.InvoiceCreatePage,
    })),
  {
    loading: () => (
      <div className="page-container flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    ),
  },
);

export default function EditDraftInvoicePage() {
  const params = useParams<{ id?: string | string[] }>();
  const raw = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const idStr = raw != null ? String(raw).trim() : "";
  const invoiceId = idStr && /^\d+$/.test(idStr) ? Number(idStr) : undefined;

  const { data: inv, isPending, error } = useInvoice(invoiceId);

  if (!invoiceId) {
    return (
      <div className="page-container space-y-4">
        <PageBackLink href="/invoices">Back to invoices</PageBackLink>
        <p className="text-sm text-muted-foreground">Invalid invoice link.</p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="page-container flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !inv) {
    return (
      <div className="page-container space-y-4">
        <PageBackLink href={`/invoices/${invoiceId}`}>Back to invoice</PageBackLink>
        <ErrorBanner error={error} fallbackMessage="Could not load invoice" />
      </div>
    );
  }

  if (inv.status !== "DRAFT") {
    return (
      <div className="page-container max-w-lg animate-fade-in space-y-4">
        <PageBackLink href={`/invoices/${invoiceId}`}>Back to invoice</PageBackLink>
        <div className="rounded-md border border-status-pending/30 bg-status-pending/10 p-4 text-sm">
          <p className="font-medium text-foreground">This invoice can&apos;t be edited here.</p>
          <p className="mt-1 text-muted-foreground">
            Only <strong>draft</strong> invoices can be changed. This one is{" "}
            <strong>{inv.status}</strong>. Finalized or cancelled invoices must be adjusted with
            credit notes or other workflows.
          </p>
        </div>
      </div>
    );
  }

  return <InvoiceCreatePage initialType={inv.invoiceType} editInvoiceId={invoiceId} />;
}
