import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";
import { BusinessIdentity } from "../BusinessIdentity";
import {
  getInvoiceBalanceDue,
  INVOICE_TYPE_OPTIONS,
  isPurchaseVendorBillMetaType,
} from "@/lib/invoice/invoice";
import { cn, formatCurrency, formatDate } from "@/lib/core/utils";
import type { InvoiceDetail } from "@/types/invoice";

interface InvoiceSummaryCardsProps {
  invoice: InvoiceDetail;
  balanceDue: string;
  businessLogoUrl?: string | null;
  businessName?: string | null;
}

export function InvoiceSummaryCards({
  invoice,
  balanceDue,
  businessLogoUrl,
  businessName,
}: InvoiceSummaryCardsProps) {
  const isCancelled = invoice.status === "CANCELLED";
  const balanceDueValue = isCancelled ? 0 : getInvoiceBalanceDue(invoice);
  const typeLabel =
    INVOICE_TYPE_OPTIONS.find((o) => o.type === invoice.invoiceType)?.label ?? invoice.invoiceType;
  const isFullyPaid = !isCancelled && balanceDueValue <= 0 && invoice.status === "FINAL";
  const showOverdueOnDates = Boolean(invoice.dueDate && invoice.isOverdue && !isCancelled);
  const purchaseBillMeta = isPurchaseVendorBillMetaType(invoice.invoiceType);
  const isReturn =
    invoice.invoiceType === "SALE_RETURN" || invoice.invoiceType === "PURCHASE_RETURN";
  const invoiceDateLabel = isReturn ? "Return date" : "Invoice date";
  const obn = invoice.originalBillNumber?.trim();
  const obd = invoice.originalBillDate;
  const ptd = invoice.paymentTermsDays;

  const partyHeading = invoice.partyType === "SUPPLIER" ? "Supplier" : "Bill to";

  return (
    <Card className="mb-5 overflow-hidden rounded-xl border-border/70 shadow-none">
      <CardContent className="p-0">
        <div
          className={cn(
            "h-1.5",
            invoice.status === "DRAFT" && "bg-status-pending",
            invoice.status === "FINAL" && (isFullyPaid ? "bg-status-paid" : "bg-primary"),
            invoice.status === "CANCELLED" && "bg-muted-foreground/30",
          )}
        />

        <div className="space-y-5 p-6">
          {isCancelled ? (
            <div className="rounded-md border border-muted-foreground/25 bg-muted/40 px-4 py-3 text-sm">
              <p className="font-medium text-foreground">This document was cancelled.</p>
              {invoice.cancellationReason?.trim() ? (
                <p className="mt-1.5 text-muted-foreground">{invoice.cancellationReason.trim()}</p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <BusinessIdentity
                name={businessName}
                logoUrl={businessLogoUrl}
                size="md"
                showName={!businessLogoUrl}
                nameClassName="text-sm font-semibold text-foreground"
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {typeLabel}
                </p>
                <h2 className="whitespace-nowrap text-2xl font-bold tracking-tight">
                  {invoice.invoiceNumber}
                </h2>
              </div>
            </div>
            <StatusBadge status={invoice.status} />
          </div>

          <div className="border-t" />

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {partyHeading}
              </p>
              <p className="font-semibold">{invoice.partyName ?? "-"}</p>
              {invoice.partyPhone ? (
                <p className="mt-1.5 text-sm tabular-nums text-muted-foreground">
                  {invoice.partyPhone}
                </p>
              ) : null}
              {invoice.partyGstin ? (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  GSTIN {invoice.partyGstin}
                </p>
              ) : null}
            </div>
            <div className="space-y-1 text-sm sm:text-right">
              <div>
                <span className="text-muted-foreground">{invoiceDateLabel} </span>
                <span className="font-medium">{formatDate(invoice.invoiceDate)}</span>
              </div>
              {purchaseBillMeta && obn ? (
                <div>
                  <span className="text-muted-foreground">Original bill no. </span>
                  <span className="font-medium">{obn}</span>
                </div>
              ) : null}
              {purchaseBillMeta && obd ? (
                <div>
                  <span className="text-muted-foreground">Original bill date </span>
                  <span className="font-medium">{formatDate(obd)}</span>
                </div>
              ) : null}
              {purchaseBillMeta && ptd != null && Number.isFinite(ptd) ? (
                <div>
                  <span className="text-muted-foreground">Payment terms </span>
                  <span className="font-medium tabular-nums">{ptd} days</span>
                </div>
              ) : null}
              {isReturn ? null : (
                <div>
                  <span className="text-muted-foreground">Due date </span>
                  <span
                    className={cn(
                      "font-medium",
                      invoice.dueDate ? "" : "text-muted-foreground",
                      showOverdueOnDates && "text-destructive",
                    )}
                  >
                    {invoice.dueDate ? formatDate(invoice.dueDate) : "-"}
                  </span>
                  {showOverdueOnDates && invoice.overdueDays && invoice.overdueDays > 0 && (
                    <span className="ml-1 text-xs text-destructive">
                      ({invoice.overdueDays}d overdue)
                    </span>
                  )}
                </div>
              )}
              {invoice.financialYear && (
                <div>
                  <span className="text-muted-foreground">FY </span>
                  <span className="font-medium">{invoice.financialYear}</span>
                </div>
              )}
            </div>
          </div>

          <div className="border-t" />

          <div className="flex flex-wrap justify-end gap-8">
            <div>
              <p className="text-xs text-muted-foreground">
                {isReturn ? "Return total" : "Invoice total"}
              </p>
              <p className="text-2xl font-bold tabular-nums">
                {formatCurrency(invoice.totalAmount)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{isReturn ? "Refunded" : "Paid"}</p>
              <p className="text-base font-semibold tabular-nums text-status-paid">
                {formatCurrency(invoice.paidAmount ?? "0")}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">
                {isReturn ? "Left to refund" : "Balance due"}
              </p>
              <p
                className={cn(
                  "text-base font-semibold tabular-nums",
                  isFullyPaid ? "text-status-paid" : "",
                  !isCancelled && !isFullyPaid && invoice.isOverdue ? "text-destructive" : "",
                  isCancelled && "font-medium text-muted-foreground",
                )}
              >
                {isCancelled
                  ? "Not owed (cancelled)"
                  : isFullyPaid
                    ? isReturn
                      ? "Settled"
                      : "Paid in full"
                    : formatCurrency(balanceDue)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
