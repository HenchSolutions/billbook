import {
  effectivePurchaseLineGstPayload,
  formatQty,
  getLineAmounts,
  isDraftLineServiceItem,
  lineTaxPaise,
  toNum,
} from "@/lib/invoice/invoice-create";
import { isSalesFamily } from "@/lib/invoice/invoice";
import type { InvoiceLineDraft } from "@/types/invoice-create";
import type { Item } from "@/types/item";
import type { InvoiceItem, InvoiceItemInput, InvoiceType } from "@/types/invoice";

/** Whole paise — avoids float drift on invoice totals and round-off sign bugs. */
export function moneyToPaise(rupees: number): number {
  return Math.round((Number.isFinite(rupees) ? rupees : 0) * 100);
}

export function paiseToMoney(pa: number): number {
  return pa / 100;
}

/** The part of a bill's discount (₹) that belongs to the goods coming back. */
export function returnDiscountShare(
  source: { subTotal: string; items: { lineTotal: string }[] },
  returnedPaise: number,
): string {
  const billedPaise = source.items.reduce((sum, i) => sum + moneyToPaise(toNum(i.lineTotal)), 0);
  const discountPaise = billedPaise - moneyToPaise(toNum(source.subTotal));
  if (billedPaise <= 0 || discountPaise <= 0) return "";
  return paiseToMoney(Math.round((discountPaise * returnedPaise) / billedPaise)).toFixed(2);
}

/**
 * Bill totals in paise before round-off. Same order as the server: item discounts, then the invoice
 * discount (percent, then flat ₹) spread over the lines, then GST per line on what is left.
 */
export function computeBillPaise(
  lineDrafts: InvoiceLineDraft[],
  discountAmountStr: string,
  discountPercentStr: string,
  interState = false,
) {
  const lineTotals = lineDrafts.map((l) => moneyToPaise(getLineAmounts(l, interState).taxable));
  const linesTaxable = lineTotals.reduce((sum, x) => sum + x, 0);
  const percent = Math.min(100, Math.max(0, toNum(discountPercentStr)));
  const afterPercent = lineTotals.map((t) => t - Math.round((t * percent) / 100));
  const afterPercentTotal = afterPercent.reduce((sum, x) => sum + x, 0);
  const flat = Math.min(afterPercentTotal, moneyToPaise(Math.max(0, toNum(discountAmountStr))));

  let allocated = 0;
  let tax = 0;
  afterPercent.forEach((base, i) => {
    // The last line takes the rounding remainder.
    const share =
      i === afterPercent.length - 1
        ? flat - allocated
        : afterPercentTotal > 0
          ? Math.round(flat * (base / afterPercentTotal))
          : 0;
    allocated += share;
    tax += lineTaxPaise(lineDrafts[i]!, base - share, interState);
  });
  const taxable = afterPercentTotal - flat;
  return { linesTaxable, taxable, tax, base: taxable + tax };
}

/**
 * GST % on the saved invoice line wins over master item / stock embed (catalog often has 0% while
 * the line was invoiced at e.g. 4% IGST) — required for correct bill summary on edit.
 */
export function pickInvoiceTaxRate(
  invoiceVal: string | null | undefined,
  itemVal: string | null | undefined,
): string {
  const v = invoiceVal?.trim();
  if (v !== undefined && v !== "") return v;
  const i = itemVal?.trim();
  if (i !== undefined && i !== "") return i;
  return "0";
}

/** Prefer invoice API line display fields over stock-entry fallbacks (e.g. unnamed item). */
export function mergeItemFromInvoiceLine(item: Item, invLine: InvoiceItem): Item {
  const name = invLine.itemName?.trim();
  const hsn = invLine.hsnCode?.trim();
  const sac = invLine.sacCode?.trim();
  return {
    ...item,
    name: name || item.name,
    hsnCode: hsn ? invLine.hsnCode! : item.hsnCode,
    sacCode: sac ? invLine.sacCode! : item.sacCode,
    isTaxable: invLine.isTaxable ?? item.isTaxable,
    cgstRate: pickInvoiceTaxRate(invLine.cgstRate, item.cgstRate),
    sgstRate: pickInvoiceTaxRate(invLine.sgstRate, item.sgstRate),
    igstRate: pickInvoiceTaxRate(invLine.igstRate, item.igstRate),
  };
}

function purchaseFamilyTaxFields(
  line: InvoiceLineDraft,
): Pick<InvoiceItemInput, "cgstRate" | "sgstRate" | "igstRate"> {
  return effectivePurchaseLineGstPayload(line);
}

/** Display / API item name: draft override or catalog name from batch picker (purchase does not send `stockEntryId`). */
export function effectiveLineItemName(line: InvoiceLineDraft): string {
  return line.itemName.trim() || line.item?.name?.trim() || "";
}

function normDiscPct(s: string): string {
  const t = s.trim();
  return t === "" ? "0" : t;
}

function normDiscAmt(s: string): string {
  const t = s.trim();
  return t === "" ? "0" : t;
}

function normStr(s: string | undefined): string {
  return (s ?? "").trim();
}

/**
 * Normalize draft line before appending so empty discounts compare consistently with added rows.
 */
export function normalizeInvoiceLineForAdd(line: InvoiceLineDraft): InvoiceLineDraft {
  return {
    ...line,
    discountPercent: line.discountPercent.trim() === "" ? "0" : line.discountPercent,
    discountAmount: line.discountAmount.trim() === "" ? "0" : line.discountAmount,
  };
}

/**
 * True when two lines would produce the same API line identity (same batch/rates/taxes) so we can
 * merge quantities instead of adding a duplicate row.
 */
export function canMergeInvoiceLineDrafts(
  existing: InvoiceLineDraft,
  incoming: InvoiceLineDraft,
  invoiceType: InvoiceType,
): boolean {
  if (isSalesFamily(invoiceType)) {
    if (existing.stockEntryId == null || incoming.stockEntryId == null) return false;
    if (existing.stockEntryId !== incoming.stockEntryId) return false;
    if (normStr(existing.unitPrice) !== normStr(incoming.unitPrice)) return false;
    if (normDiscPct(existing.discountPercent) !== normDiscPct(incoming.discountPercent))
      return false;
    if (normDiscAmt(existing.discountAmount) !== normDiscAmt(incoming.discountAmount)) return false;
    if ((existing.sourceInvoiceItemId ?? null) !== (incoming.sourceInvoiceItemId ?? null))
      return false;
    return true;
  }

  if ((existing.item?.id ?? null) !== (incoming.item?.id ?? null)) return false;
  if (effectiveLineItemName(existing) !== effectiveLineItemName(incoming)) return false;
  if (normStr(existing.unitPrice) !== normStr(incoming.unitPrice)) return false;
  if (normStr(existing.sellingPrice) !== normStr(incoming.sellingPrice)) return false;
  if (normDiscPct(existing.discountPercent) !== normDiscPct(incoming.discountPercent)) return false;
  if (normDiscAmt(existing.discountAmount) !== normDiscAmt(incoming.discountAmount)) return false;

  const g1 = effectivePurchaseLineGstPayload(existing);
  const g2 = effectivePurchaseLineGstPayload(incoming);
  if (g1.cgstRate !== g2.cgstRate || g1.sgstRate !== g2.sgstRate || g1.igstRate !== g2.igstRate) {
    return false;
  }

  const hsn1 = existing.hsnCode.trim() || existing.item?.hsnCode?.trim() || "";
  const hsn2 = incoming.hsnCode.trim() || incoming.item?.hsnCode?.trim() || "";
  if (hsn1 !== hsn2) return false;

  const sac1 = existing.sacCode.trim() || existing.item?.sacCode?.trim() || "";
  const sac2 = incoming.sacCode.trim() || incoming.item?.sacCode?.trim() || "";
  if (sac1 !== sac2) return false;

  if ((existing.stockEntryId ?? null) !== (incoming.stockEntryId ?? null)) return false;
  if ((existing.sourceInvoiceItemId ?? null) !== (incoming.sourceInvoiceItemId ?? null))
    return false;

  return true;
}

/** Combine quantities onto `existing`; keeps line id and merges fixed-rupee discounts when % is empty. */
export function mergeInvoiceLineDraftQuantities(
  existing: InvoiceLineDraft,
  incoming: InvoiceLineDraft,
): InvoiceLineDraft {
  const q = toNum(existing.quantity) + toNum(incoming.quantity);
  const next: InvoiceLineDraft = { ...existing, quantity: formatQty(q) };

  if (existing.discountPercent.trim() !== "") {
    return next;
  }
  if (existing.discountAmount.trim() !== "") {
    const sumAmt = toNum(existing.discountAmount) + toNum(incoming.discountAmount);
    return { ...next, discountAmount: sumAmt.toFixed(2) };
  }
  return next;
}

/** Map draft row → API `items[]` element (rules depend on `invoiceType`). */
export function buildInvoiceItemInput(
  line: InvoiceLineDraft,
  invoiceType: InvoiceType,
): InvoiceItemInput {
  const discountPercent = line.discountPercent.trim() === "" ? "0" : line.discountPercent;
  const discountAmount = line.discountAmount.trim() === "" ? "0" : line.discountAmount;

  if (!isSalesFamily(invoiceType)) {
    const itemName = effectiveLineItemName(line);
    if (!itemName) {
      throw new Error("Each line needs an item description");
    }
    const payload: InvoiceItemInput = {
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      itemName,
      discountPercent,
      discountAmount,
      ...purchaseFamilyTaxFields(line),
    };
    if (line.item?.id != null) {
      payload.itemId = line.item.id;
    }
    if (
      (invoiceType === "PURCHASE_INVOICE" || invoiceType === "PURCHASE_RETURN") &&
      line.sellingPrice?.trim()
    ) {
      payload.sellingPrice = line.sellingPrice.trim();
    }
    if (line.hsnCode.trim()) payload.hsnCode = line.hsnCode.trim();
    else if (line.item?.hsnCode?.trim()) payload.hsnCode = line.item.hsnCode.trim();
    if (line.sacCode.trim()) payload.sacCode = line.sacCode.trim();
    else if (line.item?.sacCode?.trim()) payload.sacCode = line.item.sacCode.trim();

    if (invoiceType === "PURCHASE_RETURN") {
      /**
       * Inventory purchase returns: API matches `itemId`, `stockEntryId`, and `sourceInvoiceItemId`
       * to the original purchase line so stock moves on finalize. Service lines omit batch fields.
       */
      const isService = isDraftLineServiceItem(line);
      if (!isService) {
        if (line.stockEntryId == null) {
          throw new Error(
            "Each stock line needs the batch (stock entry id) from the original purchase line.",
          );
        }
        if (line.item?.id == null) {
          throw new Error(
            "Each stock line needs the catalog item id from the original purchase line.",
          );
        }
        if (line.sourceInvoiceItemId == null) {
          throw new Error(
            "Link each line to the original purchase line (source invoice item id from the source bill).",
          );
        }
        payload.itemId = line.item.id;
        payload.stockEntryId = line.stockEntryId;
        payload.sourceInvoiceItemId = line.sourceInvoiceItemId;
      } else {
        if (line.sourceInvoiceItemId != null) {
          payload.sourceInvoiceItemId = line.sourceInvoiceItemId;
        }
        if (line.stockEntryId != null) {
          payload.stockEntryId = line.stockEntryId;
        }
      }
    }
    return payload;
  }

  if (line.stockEntryId == null) {
    throw new Error("Sale lines require a stock batch");
  }

  const payload: InvoiceItemInput = {
    stockEntryId: line.stockEntryId,
    quantity: line.quantity,
    discountPercent,
    discountAmount,
  };
  if (line.unitPrice.trim() !== "") {
    payload.unitPrice = line.unitPrice;
  }
  if (invoiceType === "SALE_RETURN" && line.sourceInvoiceItemId != null) {
    payload.sourceInvoiceItemId = line.sourceInvoiceItemId;
    /**
     * Linked sale return (STOCK catalog lines): API validates `itemId` and `stockEntryId` against
     * the source sale line — same pattern as purchase returns. Omit `itemId` for SERVICE lines.
     */
    if (!isDraftLineServiceItem(line)) {
      if (line.item?.id == null) {
        throw new Error(
          "Each stock return line must include itemId matching the source sale line.",
        );
      }
      payload.itemId = line.item.id;
    }
  }
  return payload;
}
