import { getLineAmounts, toNum } from "@/lib/invoice/invoice-create";
import { computeBillPaise, moneyToPaise, paiseToMoney } from "@/lib/invoice/invoice-create-mapping";
import type { InvoiceLineDraft } from "@/types/invoice-create";

export type InvoiceCreateBillSummary = {
  subTotal: number;
  lineDiscountTotal: number;
  taxableTotal: number;
  invoiceDiscount: number;
  taxTotal: number;
  taxPercent: number;
  roundOff: number;
  grandTotal: number;
};

/** Totals for the invoice create sidebar (taxable, tax, discounts, round-off, payable). */
export function computeInvoiceCreateBillSummary(
  linesForBillSummary: InvoiceLineDraft[],
  discountAmount: string,
  discountPercent: string,
  roundOffAmount: string,
  autoRoundOff: boolean,
  interState = false,
): InvoiceCreateBillSummary {
  const lineBreakup = linesForBillSummary.map((line) => getLineAmounts(line, interState));
  const subTotal = lineBreakup.reduce((sum, x) => sum + x.gross, 0);
  const lineDiscountTotal = lineBreakup.reduce((sum, x) => sum + x.lineDiscount, 0);
  const bill = computeBillPaise(linesForBillSummary, discountAmount, discountPercent, interState);
  const invoiceDiscount = paiseToMoney(bill.linesTaxable - bill.taxable);
  const taxableTotal = paiseToMoney(bill.taxable);
  const taxTotal = paiseToMoney(bill.tax);

  const basePaise = bill.base;
  const roundPaise = autoRoundOff
    ? Math.round(basePaise / 100) * 100 - basePaise
    : -moneyToPaise(Math.max(0, toNum(roundOffAmount)));
  const roundOff = paiseToMoney(roundPaise);
  const grandTotal = Math.max(0, paiseToMoney(basePaise + roundPaise));

  return {
    subTotal,
    lineDiscountTotal,
    taxableTotal,
    invoiceDiscount,
    taxTotal,
    taxPercent: taxableTotal > 0 ? (taxTotal / taxableTotal) * 100 : 0,
    roundOff,
    grandTotal,
  };
}
