import { useState } from "react";
import Link from "next/link";
import { ExternalLink, ListOrdered } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableRoot } from "@/components/ui/data-table";
import ConfirmDialog from "@/components/dialogs/ConfirmDialog";
import TablePagination from "@/components/TablePagination";
import { useCancelOutboundPayment } from "@/hooks/use-outbound-payments";
import { usePermissions } from "@/hooks/use-permissions";
import { cn, formatCurrency, formatDate } from "@/lib/core/utils";
import { openSignedPdfFromApiPath } from "@/lib/ui/signed-pdf";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";
import { OUTBOUND_CATEGORY_LABELS } from "@/constants/outbound-payment";
import { PAYMENT_METHOD_LABEL } from "@/constants/receipt-ui";
import type { OutboundPayment } from "@/types/outbound-payment";

/** Prefer directory lookup by id when the API omits or mis-sends `partyName`. */
function outboundPartyDisplayName(
  p: OutboundPayment,
  partyNamesById?: ReadonlyMap<number, string>,
): string {
  if (p.category === "EXPENSE") {
    return p.payeeName?.trim() || "-";
  }
  const id = p.partyId;
  if (id != null) {
    const fromDirectory = partyNamesById?.get(id);
    if (fromDirectory?.trim()) return fromDirectory.trim();
  }
  const raw = p.partyName?.trim();
  if (raw) return raw;
  return id != null ? "Unknown party" : "-";
}

interface OutboundPaymentsTableProps {
  payments: OutboundPayment[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  /** Inclusive row range on this page (for the summary bar). */
  rangeStart: number;
  rangeEnd: number;
  onPageChange: (p: number) => void;
  /** Resolve `partyId` → display name when the list API does not return `partyName`. */
  partyNamesById?: ReadonlyMap<number, string>;
}

export function OutboundPaymentsTable({
  payments,
  page,
  pageSize,
  total,
  totalPages,
  rangeStart,
  rangeEnd,
  onPageChange,
  partyNamesById,
}: OutboundPaymentsTableProps) {
  const { isOwner } = usePermissions();
  const cancelPayment = useCancelOutboundPayment();
  const [toCancel, setToCancel] = useState<OutboundPayment | null>(null);

  const handleCancel = async () => {
    if (!toCancel) return;
    try {
      await cancelPayment.mutateAsync(toCancel.id);
      showSuccessToast("Payment cancelled");
    } catch (err) {
      showErrorToast(err, "Couldn't cancel payment");
    }
    setToCancel(null);
  };

  return (
    <Card className="overflow-hidden rounded-lg border-border/60 shadow-md ring-1 ring-border/40">
      <CardContent className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-background shadow-sm ring-1 ring-border/60">
              <ListOrdered className="h-4 w-4 text-muted-foreground" aria-hidden />
            </span>
            Vouchers
          </div>
          <p className="text-xs tabular-nums text-muted-foreground">
            <span className="font-medium text-foreground">
              {rangeStart}–{rangeEnd}
            </span>{" "}
            of {total}
          </p>
        </div>
        <DataTableRoot density="default" className="overflow-x-auto border-0 shadow-none">
          <table className="data-table w-full min-w-[280px] sm:min-w-[720px]">
            <thead className="data-table-head-sticky hidden sm:table-header-group">
              <tr>
                <th className="data-table-th px-4">Voucher</th>
                <th className="data-table-th px-4">Type</th>
                <th className="data-table-th px-4">Date</th>
                <th className="data-table-th px-4">Party / payee</th>
                <th className="data-table-th px-4">Method</th>
                <th className="data-table-th data-table-col-numeric px-4">Amount</th>
                <th className="data-table-th data-table-col-numeric px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="sm:[&_tr:nth-child(even)]:bg-muted/15">
              {payments.map((p) => {
                const cancelledClass = p.cancelledAt && "text-muted-foreground line-through";
                const actions = p.cancelledAt ? (
                  <Badge variant="destructive" shape="tag" className="font-normal">
                    Cancelled
                  </Badge>
                ) : (
                  <div className="flex justify-end gap-1.5">
                    {isOwner && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:text-destructive"
                        aria-label={`Cancel payment ${p.paymentNumber}`}
                        onClick={() => setToCancel(p)}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1 rounded-md shadow-sm"
                      onClick={() =>
                        void openSignedPdfFromApiPath(`/payments/outbound/${p.id}/pdf`, {
                          unavailable: "Voucher PDF not available (configure storage).",
                          failed: "Failed to open voucher PDF",
                        })
                      }
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      PDF
                    </Button>
                  </div>
                );
                const linkedDocLabel =
                  p.invoiceId != null && p.category === "SALE_RETURN_REFUND"
                    ? "Sales return"
                    : p.invoiceId != null && p.category === "PARTY_PAYMENT"
                      ? "Purchase bill"
                      : null;
                return (
                  <tr key={p.id} className="data-table-row last:border-0">
                    <td className="block px-4 py-3 sm:hidden" colSpan={7}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="financial-id font-medium text-foreground">
                              {p.paymentNumber}
                            </span>
                            <Badge variant="outline" className="whitespace-nowrap shadow-sm">
                              {OUTBOUND_CATEGORY_LABELS[p.category] ?? p.category}
                            </Badge>
                          </div>
                          <div
                            className="mt-0.5 truncate text-sm text-muted-foreground"
                            title={outboundPartyDisplayName(p, partyNamesById)}
                          >
                            {outboundPartyDisplayName(p, partyNamesById)}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                            <span>{formatDate(p.paidAt ?? p.createdAt)}</span>
                            <span>{PAYMENT_METHOD_LABEL[p.paymentMethod] ?? p.paymentMethod}</span>
                            {linkedDocLabel && (
                              <Link
                                href={`/invoices/${p.invoiceId}`}
                                className="text-primary hover:underline"
                              >
                                {linkedDocLabel}
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className={cn("font-semibold tabular-nums", cancelledClass)}>
                            {formatCurrency(p.amount)}
                          </div>
                          <div className="mt-1.5">{actions}</div>
                        </div>
                      </div>
                    </td>
                    <td className="data-table-td hidden px-4 font-medium text-foreground sm:table-cell">
                      <span className="financial-id">{p.paymentNumber}</span>
                    </td>
                    <td className="data-table-td hidden px-4 sm:table-cell">
                      <Badge variant="outline" className="whitespace-nowrap shadow-sm">
                        {OUTBOUND_CATEGORY_LABELS[p.category] ?? p.category}
                      </Badge>
                    </td>
                    <td className="data-table-td hidden whitespace-nowrap px-4 text-muted-foreground sm:table-cell">
                      {formatDate(p.paidAt ?? p.createdAt)}
                    </td>
                    <td className="data-table-td hidden max-w-[200px] px-4 sm:table-cell">
                      <span className="truncate">
                        {outboundPartyDisplayName(p, partyNamesById)}
                      </span>
                      {linkedDocLabel && (
                        <div className="mt-0.5 text-xs">
                          <Link
                            href={`/invoices/${p.invoiceId}`}
                            className="text-primary hover:underline"
                          >
                            {linkedDocLabel}
                          </Link>
                        </div>
                      )}
                    </td>
                    <td className="data-table-td hidden px-4 sm:table-cell">
                      <Badge variant="outline" className="font-normal shadow-sm">
                        {PAYMENT_METHOD_LABEL[p.paymentMethod] ?? p.paymentMethod}
                      </Badge>
                    </td>
                    <td
                      className={cn(
                        "data-table-td data-table-col-numeric hidden px-4 font-semibold sm:table-cell",
                        cancelledClass,
                      )}
                    >
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="data-table-td data-table-col-numeric hidden px-4 sm:table-cell">
                      {actions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DataTableRoot>
        {totalPages > 1 ? (
          <div className="border-t border-border/60 bg-muted/15 px-4 py-3 sm:px-5">
            <TablePagination
              className="mt-0"
              page={page}
              pageSize={pageSize}
              total={total}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        ) : null}
        <ConfirmDialog
          open={toCancel != null}
          onOpenChange={(open) => {
            if (!open) setToCancel(null);
          }}
          onConfirm={() => void handleCancel()}
          title={`Cancel payment ${toCancel?.paymentNumber ?? ""}?`}
          description={`${formatCurrency(toCancel?.amount ?? "0")} will no longer count as paid${toCancel?.category === "EXPENSE" ? "" : ", and the balance goes back to what it was"}. This can't be undone.`}
          confirmText="Cancel payment"
          cancelText="Keep payment"
          variant="destructive"
          confirming={cancelPayment.isPending}
          confirmingText="Cancelling..."
        />
      </CardContent>
    </Card>
  );
}
