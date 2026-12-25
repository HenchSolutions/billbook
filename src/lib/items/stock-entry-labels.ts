import { getEntryDateIso } from "@/lib/invoice/invoice-create";
import { formatISODateDisplay } from "@/lib/core/date";
import { formatStockQuantity } from "@/lib/core/utils";
import type { StockEntry, StockEntrySource } from "@/types/item";

/** Table / compact display */
export function stockEntrySourceShortLabel(
  entrySource: StockEntrySource | null | undefined,
): string {
  if (entrySource === "PURCHASE_INVOICE") return "Purchase invoice";
  if (entrySource === "ADD_STOCK") return "Manual add";
  return "Manual add";
}

/** Detail sheet / tooltips */
export function stockEntrySourceFullLabel(
  entrySource: StockEntrySource | null | undefined,
): string {
  if (entrySource === "PURCHASE_INVOICE")
    return "Created from a finalised purchase invoice (batch linked to that bill).";
  if (entrySource === "ADD_STOCK") return "Added manually (Add Stock or adjustment).";
  return "Added manually (Add Stock or adjustment).";
}

/** Batch picker rows: purchase date and on-hand qty (no internal ids). */
export function stockBatchSelectLabel(entry: StockEntry): string {
  const date = formatISODateDisplay(getEntryDateIso(entry)) || "No date";
  const raw =
    entry.actualQuantity ??
    (typeof entry.quantity === "string" ? entry.quantity : String(entry.quantity ?? ""));
  return `${date} · ${formatStockQuantity(raw)} on hand`;
}
