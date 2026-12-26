"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LinkedInvoiceLink } from "@/components/invoices/LinkedInvoiceLink";
import { useParams } from "next/navigation";
import { Ban, Calendar, FileText, Landmark, List, User, Wallet } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { PageBackLink } from "@/components/PageBackLink";
import ErrorBanner from "@/components/ErrorBanner";
import ConfirmDialog from "@/components/dialogs/ConfirmDialog";
import ReceiptDetailSkeleton from "@/components/skeletons/ReceiptDetailSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ReceiptAllocationEditor } from "@/components/receipts/ReceiptSections";
import { PAYMENT_METHOD_LABEL, receiptPaymentMethodBadgeProps } from "@/constants/receipt-ui";
import { usePermissions } from "@/hooks/use-permissions";
import { useCancelReceipt, useReceipt } from "@/hooks/use-receipts";
import {
  receiptAllocatedAmountNum,
  receiptInvoiceAllocationSum,
  receiptOpeningSettlementNum,
  receiptUnallocatedAmountNum,
} from "@/lib/receipts/receipt-amounts";
import { cn, formatCurrency, formatDate } from "@/lib/core/utils";
import { openSignedPdfFromApiPath } from "@/lib/ui/signed-pdf";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";

export default function ReceiptDetailPage() {
  const params = useParams<{ receiptId?: string | string[] }>();
  const idParam = Array.isArray(params?.receiptId) ? params.receiptId[0] : params?.receiptId;
  const receiptId = idParam ? parseInt(idParam, 10) : NaN;

  const {
    data: receipt,
    isPending,
    error,
    refetch,
  } = useReceipt(Number.isFinite(receiptId) ? receiptId : undefined);
  const { isOwner } = usePermissions();
  const cancelReceipt = useCancelReceipt(receiptId);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !Number.isFinite(receiptId)) return;
    if (isPending || !receipt) return;
    if (window.location.hash !== "#allocate") return;
    const t = window.setTimeout(() => {
      document.getElementById("allocate")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
    return () => window.clearTimeout(t);
  }, [isPending, receipt, receiptId]);

  if (!Number.isFinite(receiptId)) {
    return (
      <div className="page-container">
        <ErrorBanner error={new Error("Invalid receipt")} fallbackMessage="Invalid receipt ID." />
      </div>
    );
  }

  if (isPending) return <ReceiptDetailSkeleton />;

  if (!receipt) {
    return (
      <div className="page-container max-w-2xl">
        <PageBackLink href="/receipts">Back to receipts</PageBackLink>
        <PageHeader title="Receipt" />
        <ErrorBanner error={error} fallbackMessage="Receipt not found." />
      </div>
    );
  }

  const totalReceipt = parseFloat(receipt.totalAmount ?? "0") || 0;
  const openingSettled = receiptOpeningSettlementNum(receipt);
  const invoiceAllocatedSum = receiptInvoiceAllocationSum(receipt);
  const allocatedTotal = receiptAllocatedAmountNum(receipt);
  const remaining = receiptUnallocatedAmountNum(receipt);
  const allocPct =
    totalReceipt > 0 ? Math.min(100, Math.round((allocatedTotal / totalReceipt) * 100)) : 0;
  const methodLabel =
    PAYMENT_METHOD_LABEL[receipt.paymentMethod] ?? receipt.paymentMethod.replace(/_/g, " ");
  const methodBadge = receiptPaymentMethodBadgeProps(receipt.paymentMethod);

  const isCancelled = receipt.cancelledAt != null;
  const canCancel = isOwner && !isCancelled && receipt.paymentMethod !== "OPENING_BALANCE";

  const handleCancel = async () => {
    try {
      await cancelReceipt.mutateAsync();
      showSuccessToast("Receipt cancelled");
    } catch (err) {
      showErrorToast(err, "Couldn't cancel receipt");
    }
    setConfirmCancel(false);
  };

  const appliedAllocations = (receipt.allocations ?? []).filter(
    (a) => (parseFloat(a.amount) || 0) > 0.001,
  );

  return (
    <div className="page-container max-w-5xl animate-fade-in space-y-8 pb-10">
      <PageBackLink href="/receipts">Back to receipts</PageBackLink>

      <div className="overflow-hidden rounded-lg border border-border/60 bg-card shadow-sm">
        <div className="grid lg:grid-cols-[1fr_minmax(280px,340px)] lg:items-stretch">
          <div className="flex flex-col gap-6 border-b border-border/60 p-6 sm:p-8 lg:border-b-0 lg:border-r lg:border-border/60">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" shape="tag" className="font-normal">
                Money in
              </Badge>
              {isCancelled && (
                <Badge variant="destructive" shape="tag" className="font-normal">
                  Cancelled {formatDate(receipt.cancelledAt)}
                </Badge>
              )}
              {remaining > 0.001 && (
                <Badge
                  variant="outline"
                  className="border-status-pending/40 bg-status-pending/5 font-normal text-status-pending-fg"
                >
                  {formatCurrency(String(remaining))} unallocated
                </Badge>
              )}
            </div>

            <div>
              <h1 className="financial-id text-2xl font-semibold tracking-tight sm:text-3xl">
                {receipt.receiptNumber}
              </h1>
              <div className="mt-3 flex flex-col gap-2.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <span>
                    Received{" "}
                    <span className="font-medium text-foreground">
                      {formatDate(receipt.receivedAt || receipt.createdAt)}
                    </span>
                  </span>
                </div>
                {receipt.partyName != null && receipt.partyName !== "" && (
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <User className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      Party:{" "}
                      <Link
                        href={`/parties/${receipt.partyId}/ledger`}
                        className="font-medium text-primary hover:underline"
                      >
                        {receipt.partyName}
                      </Link>
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Landmark className="h-4 w-4" />
                  </span>
                  <span>
                    <Badge
                      variant="outline"
                      shape="tag"
                      className={cn("mr-2 align-middle", methodBadge.className)}
                      title={methodBadge.title}
                    >
                      {methodLabel}
                    </Badge>
                    {receipt.referenceNumber && (
                      <span className="text-muted-foreground">
                        Ref. <span className="tabular-nums">{receipt.referenceNumber}</span>
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {receipt.notes?.trim() && (
              <div className="rounded-lg border border-dashed border-border/60 bg-muted/20 p-4 text-sm">
                <span className="font-medium text-foreground">Notes</span>
                <p className="mt-1.5 whitespace-pre-wrap text-muted-foreground">{receipt.notes}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-8 bg-muted/25 p-6 sm:p-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Amount received
              </p>
              <p
                className={cn(
                  "mt-1 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl",
                  isCancelled && "text-muted-foreground line-through",
                )}
              >
                {formatCurrency(receipt.totalAmount)}
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Wallet className="h-4 w-4 shrink-0 opacity-70" />
                    Opening (historical)
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatCurrency(String(openingSettled))}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Invoices</span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatCurrency(String(invoiceAllocatedSum))}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-border/50 pt-2 text-sm">
                  <span className="font-medium text-foreground">Tagged total</span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatCurrency(String(allocatedTotal))}
                  </span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuenow={allocPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Share of receipt tagged to opening or invoices"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${allocPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Still unallocated</span>
                  <span
                    className={cn(
                      "shrink-0 font-medium tabular-nums",
                      remaining > 0.001 ? "text-status-pending-fg" : "text-muted-foreground",
                    )}
                  >
                    {formatCurrency(String(remaining))}
                  </span>
                </div>
              </div>
            </div>

            <Separator className="bg-border/60 lg:hidden" />

            <div className="flex flex-wrap gap-2">
              {canCancel && (
                <Button
                  variant="outline"
                  className="w-full text-destructive hover:text-destructive"
                  onClick={() => setConfirmCancel(true)}
                >
                  <Ban className="mr-2 h-4 w-4" />
                  Cancel receipt
                </Button>
              )}
              <Button
                variant="outline"
                className="flex-1"
                disabled={isCancelled}
                onClick={() =>
                  void openSignedPdfFromApiPath(`/receipts/${receiptId}/pdf`, {
                    unavailable: "Receipt PDF not available (configure storage).",
                    failed: "Failed to open receipt PDF",
                  })
                }
              >
                <FileText className="mr-2 h-4 w-4" />
                PDF
              </Button>
              <Button variant="outline" className="flex-1" asChild>
                <Link href="/receipts">
                  <List className="mr-2 h-4 w-4" />
                  All receipts
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ErrorBanner error={error} />

      {(appliedAllocations.length > 0 || openingSettled > 0.001) && (
        <Card className="overflow-hidden rounded-lg border-border/60 shadow-sm">
          <CardHeader className="border-b border-border/60 bg-muted/15 px-6 py-4 sm:px-8">
            <CardTitle className="text-lg font-semibold tracking-tight">
              Where this receipt is tagged
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Opening tags apply to opening balance; invoice lines apply to bills.
            </p>
          </CardHeader>
          <CardContent className="px-6 py-4 sm:px-8 sm:py-6">
            <div className="table-density-default overflow-x-auto rounded-lg border border-border/60">
              <table className="data-table min-w-[320px]">
                <thead>
                  <tr>
                    <th className="data-table-th">Target</th>
                    <th className="data-table-th data-table-col-numeric">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {openingSettled > 0.001 && (
                    <tr className="data-table-row">
                      <td className="data-table-td font-medium">Opening balance</td>
                      <td className="data-table-td data-table-col-numeric font-medium tabular-nums">
                        {formatCurrency(String(openingSettled))}
                      </td>
                    </tr>
                  )}
                  {appliedAllocations.map((a) => (
                    <tr key={`${a.invoiceId}-${a.amount}`} className="data-table-row">
                      <td className="data-table-td font-medium">
                        <LinkedInvoiceLink
                          invoiceId={a.invoiceId}
                          invoiceNumber={a.invoiceNumber}
                        />
                      </td>
                      <td className="data-table-td data-table-col-numeric font-medium tabular-nums">
                        {formatCurrency(a.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {!isCancelled && (
        <ReceiptAllocationEditor
          receiptId={receiptId}
          receipt={receipt}
          onSaved={() => void refetch()}
        />
      )}

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        onConfirm={() => void handleCancel()}
        title={`Cancel receipt ${receipt.receiptNumber}?`}
        description={`${formatCurrency(receipt.totalAmount)} will be added back to what ${receipt.partyName || "the customer"} owes, and any bills it paid will be unpaid again. This can't be undone.`}
        confirmText="Cancel receipt"
        cancelText="Keep receipt"
        variant="destructive"
        confirming={cancelReceipt.isPending}
        confirmingText="Cancelling..."
      />
    </div>
  );
}
