import { formatCurrency, formatDate, formatQuantity } from "@/lib/core/utils";
import type { InvoiceItem, InvoiceType } from "@/types/invoice";
import { InvoiceDetailSection } from "./InvoiceDetailSection";

interface InvoiceLineItemsTableProps {
  items: InvoiceItem[];
  purchaseDateByStockEntryId?: Record<number, string | undefined>;
  /** When set, show purchase/selling columns and line GST for vendor bills. */
  invoiceType?: InvoiceType;
}

function parseLineMoney(value: string | null | undefined): number {
  const n = parseFloat(String(value ?? "0").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function formatGstSlab(item: InvoiceItem): string {
  const cgst = parseLineMoney(item.cgstRate ?? undefined);
  const sgst = parseLineMoney(item.sgstRate ?? undefined);
  const igst = parseLineMoney(item.igstRate ?? undefined);
  if (cgst > 0 || sgst > 0) {
    if (cgst > 0 && sgst > 0) return `${cgst}%+${sgst}%`;
    return `${cgst || sgst}%`;
  }
  if (igst > 0) return `IGST ${igst}%`;
  return "-";
}

export function InvoiceLineItemsTable({
  items,
  purchaseDateByStockEntryId = {},
  invoiceType,
}: InvoiceLineItemsTableProps) {
  const totalLineAmount = items.reduce((sum, item) => sum + parseLineMoney(item.lineTotal), 0);
  const isPurchaseBill = invoiceType === "PURCHASE_INVOICE" || invoiceType === "PURCHASE_RETURN";
  const showSellingPriceColumn = invoiceType === "PURCHASE_INVOICE";

  return (
    <InvoiceDetailSection className="mb-5" title="Items" bodyClassName="px-0 py-0">
      {items.length === 0 ? (
        <p className="px-5 py-6 text-center text-sm text-muted-foreground">No items.</p>
      ) : (
        <>
          <div className="table-density-default overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="data-table-th">Item</th>
                  <th className="data-table-th">HSN code</th>
                  <th className="data-table-th">Purchase date</th>
                  <th className="data-table-th data-table-col-numeric">Qty</th>
                  <th className="data-table-th data-table-col-numeric">
                    {isPurchaseBill ? "Purchase ₹" : "Unit price"}
                  </th>
                  {showSellingPriceColumn ? (
                    <th className="data-table-th data-table-col-numeric">Selling ₹</th>
                  ) : null}
                  {isPurchaseBill ? (
                    <th className="data-table-th data-table-col-numeric hidden lg:table-cell">
                      GST %
                    </th>
                  ) : null}
                  <th className="data-table-th data-table-col-numeric hidden sm:table-cell">
                    Discount
                  </th>
                  <th className="data-table-th data-table-col-numeric">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const hsn = item.hsnCode || item.sacCode;
                  const sid = item.stockEntryId;
                  const purchaseDate =
                    sid != null && Number.isFinite(sid)
                      ? (purchaseDateByStockEntryId[sid] ?? item.createdAt)
                      : null;
                  const displayName = item.itemName?.trim() || "Unnamed item";
                  return (
                    <tr key={item.id} className="data-table-row">
                      <td className="data-table-td">
                        <div className="font-medium">{displayName}</div>
                      </td>
                      <td className="data-table-td tabular-nums text-muted-foreground">
                        {hsn || "-"}
                      </td>
                      <td className="data-table-td text-muted-foreground">
                        {purchaseDate ? (
                          <div>
                            <div>{formatDate(purchaseDate)}</div>
                            {sid != null ? (
                              <div className="mt-0.5 text-xs text-muted-foreground/85">
                                Inventory batch
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="data-table-td data-table-col-numeric tabular-nums">
                        {formatQuantity(item.quantity)}
                      </td>
                      <td className="data-table-td data-table-col-numeric tabular-nums">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      {showSellingPriceColumn ? (
                        <td className="data-table-td data-table-col-numeric tabular-nums text-foreground">
                          {item.sellingPrice != null && String(item.sellingPrice).trim() !== ""
                            ? formatCurrency(item.sellingPrice)
                            : "-"}
                        </td>
                      ) : null}
                      {isPurchaseBill ? (
                        <td className="data-table-td data-table-col-numeric hidden text-xs tabular-nums text-muted-foreground lg:table-cell">
                          {formatGstSlab(item)}
                        </td>
                      ) : null}
                      <td className="data-table-td data-table-col-numeric hidden tabular-nums sm:table-cell">
                        {item.discountPercent && item.discountPercent !== "0"
                          ? `${item.discountPercent}%`
                          : item.discountAmount && item.discountAmount !== "0"
                            ? formatCurrency(item.discountAmount)
                            : "-"}
                      </td>
                      <td className="data-table-td data-table-col-numeric font-semibold tabular-nums">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border/60 px-5 py-3">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="text-sm font-semibold tabular-nums text-foreground">
              {formatCurrency(totalLineAmount)}
            </span>
          </div>
        </>
      )}
    </InvoiceDetailSection>
  );
}
