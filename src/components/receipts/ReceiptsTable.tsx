import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableRoot } from "@/components/ui/data-table";
import TablePagination from "@/components/TablePagination";
import {
  receiptOpeningSettlementNum,
  receiptUnallocatedAmountNum,
} from "@/lib/receipts/receipt-amounts";
import { cn, formatCurrency, formatDate } from "@/lib/core/utils";
import { PAYMENT_METHOD_LABEL, receiptPaymentMethodBadgeProps } from "@/constants/receipt-ui";
import type { ReceiptListItem } from "@/types/receipt";

interface ReceiptsTableProps {
  receipts: ReceiptListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

export function ReceiptsTable({
  receipts,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
}: ReceiptsTableProps) {
  return (
    <Card>
      <CardContent className="p-0">
        <DataTableRoot density="default" className="overflow-x-auto border-0 shadow-none">
          <table className="data-table table-fixed sm:table-auto">
            <thead className="data-table-head-sticky hidden sm:table-header-group">
              <tr>
                <th className="data-table-th px-4">Receipt</th>
                <th className="data-table-th px-4">Party</th>
                <th className="data-table-th px-4">Date</th>
                <th className="data-table-th px-4">Method</th>
                <th className="data-table-th data-table-col-numeric px-4">Total</th>
                <th className="data-table-th data-table-col-numeric px-4">Opening tag</th>
                <th className="data-table-th data-table-col-numeric px-4">Unallocated</th>
                <th className="data-table-th px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {receipts.map((r) => {
                const unalloc = receiptUnallocatedAmountNum(r);
                const cancelledClass = r.cancelledAt && "text-muted-foreground line-through";
                const openingTag = receiptOpeningSettlementNum(r);
                const canAllocate = unalloc > 0.001;
                const methodBadge = receiptPaymentMethodBadgeProps(r.paymentMethod);
                const allocateButton = r.cancelledAt ? (
                  <Badge variant="destructive" shape="tag" className="font-normal">
                    Cancelled
                  </Badge>
                ) : canAllocate ? (
                  <Button variant="default" size="sm" className="h-8" asChild>
                    <Link href={`/receipts/${r.id}#allocate`}>Allocate</Link>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-muted-foreground"
                    disabled
                    title="Nothing left to allocate"
                  >
                    Allocate
                  </Button>
                );
                return (
                  <tr key={r.id} className="data-table-row last:border-0">
                    <td className="block px-4 py-3 sm:hidden" colSpan={8}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/receipts/${r.id}`}
                              className="financial-id font-medium text-primary hover:underline"
                            >
                              {r.receiptNumber}
                            </Link>
                            <Badge
                              variant="outline"
                              className={methodBadge.className}
                              title={methodBadge.title}
                            >
                              {PAYMENT_METHOD_LABEL[r.paymentMethod] ??
                                r.paymentMethod.replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <div
                            className="mt-0.5 truncate text-sm text-muted-foreground"
                            title={r.partyName ?? undefined}
                          >
                            {r.partyName ?? "-"}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {formatDate(r.receivedAt || r.createdAt)}
                          </div>
                          {(openingTag > 0.001 || unalloc > 0.001) && (
                            <div className="mt-1 flex flex-wrap gap-x-3 text-xs">
                              {openingTag > 0.001 && (
                                <span className="text-foreground">
                                  Opening tag {formatCurrency(String(openingTag))}
                                </span>
                              )}
                              {unalloc > 0.001 && (
                                <span className="text-status-pending-fg">
                                  Unallocated {formatCurrency(String(unalloc))}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          <div className={cn("font-semibold tabular-nums", cancelledClass)}>
                            {formatCurrency(r.totalAmount)}
                          </div>
                          <div className="mt-1.5">{allocateButton}</div>
                        </div>
                      </div>
                    </td>
                    <td className="data-table-td hidden px-4 sm:table-cell">
                      <Link
                        href={`/receipts/${r.id}`}
                        className="financial-id font-medium text-primary hover:underline"
                      >
                        {r.receiptNumber}
                      </Link>
                    </td>
                    <td className="data-table-td hidden max-w-[180px] truncate px-4 text-muted-foreground sm:table-cell">
                      {r.partyName ?? "-"}
                    </td>
                    <td className="data-table-td hidden whitespace-nowrap px-4 text-muted-foreground sm:table-cell">
                      {formatDate(r.receivedAt || r.createdAt)}
                    </td>
                    <td className="data-table-td hidden px-4 sm:table-cell">
                      <Badge
                        variant="outline"
                        className={methodBadge.className}
                        title={methodBadge.title}
                      >
                        {PAYMENT_METHOD_LABEL[r.paymentMethod] ??
                          r.paymentMethod.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td
                      className={cn(
                        "data-table-td data-table-col-numeric hidden px-4 font-medium sm:table-cell",
                        cancelledClass,
                      )}
                    >
                      {formatCurrency(r.totalAmount)}
                    </td>
                    <td className="data-table-td data-table-col-numeric hidden px-4 text-muted-foreground sm:table-cell">
                      {openingTag > 0.001 ? (
                        <span className="font-medium text-foreground">
                          {formatCurrency(String(openingTag))}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="data-table-td data-table-col-numeric hidden px-4 sm:table-cell">
                      {unalloc > 0.001 ? (
                        <span className="font-medium text-status-pending-fg">
                          {formatCurrency(String(unalloc))}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="data-table-td hidden px-4 text-center sm:table-cell">
                      {allocateButton}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DataTableRoot>
        {totalPages > 1 && (
          <div className="border-t p-4">
            <TablePagination
              page={page}
              pageSize={pageSize}
              total={total}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
