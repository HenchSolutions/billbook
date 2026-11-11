import { describe, expect, test } from "bun:test";
import { createLine, formatQty, getLineAmounts } from "@/lib/invoice/invoice-create";
import { computeInvoiceCreateBillSummary } from "@/lib/invoice/invoice-create-bill-summary";
import { moneyToPaise, paiseToMoney } from "@/lib/invoice/invoice-create-mapping";
import type { InvoiceLineDraft } from "@/types/invoice-create";

function line(over: Partial<InvoiceLineDraft>): InvoiceLineDraft {
  return { ...createLine(), ...over };
}

const intra18 = { cgstRate: "9", sgstRate: "9" };

describe("getLineAmounts", () => {
  test("adds GST on top of the taxable amount", () => {
    const a = getLineAmounts(line({ quantity: "2", unitPrice: "500", ...intra18 }));
    expect(a.gross).toBe(1000);
    expect(a.taxable).toBe(1000);
    expect(a.tax).toBeCloseTo(180, 6);
    expect(a.total).toBeCloseTo(1180, 6);
  });
  test("percent discount applies before tax", () => {
    const a = getLineAmounts(
      line({ quantity: "2", unitPrice: "500", discountPercent: "10", ...intra18 }),
    );
    expect(a.lineDiscount).toBe(100);
    expect(a.taxable).toBe(900);
    expect(a.tax).toBeCloseTo(162, 6);
  });
  test("percent wins over a fixed amount when both are set", () => {
    const a = getLineAmounts(
      line({ unitPrice: "1000", discountPercent: "10", discountAmount: "500" }),
    );
    expect(a.lineDiscount).toBe(100);
  });
  test("a discount can never exceed the line value", () => {
    const a = getLineAmounts(line({ unitPrice: "100", discountAmount: "5000", ...intra18 }));
    expect(a.lineDiscount).toBe(100);
    expect(a.taxable).toBe(0);
    expect(a.total).toBe(0);
  });
  test("inter-state IGST is used on its own, never added to CGST+SGST", () => {
    const igst = getLineAmounts(
      line({ unitPrice: "1000", cgstRate: "", sgstRate: "", igstRate: "18" }),
    );
    expect(igst.tax).toBeCloseTo(180, 6);
    const both = getLineAmounts(
      line({ unitPrice: "1000", cgstRate: "9", sgstRate: "9", igstRate: "18" }),
    );
    expect(both.tax).toBeCloseTo(180, 6);
  });
  test("negative or blank inputs count as zero", () => {
    const a = getLineAmounts(line({ quantity: "-3", unitPrice: "" }));
    expect(a.gross).toBe(0);
    expect(a.total).toBe(0);
  });
});

describe("computeInvoiceCreateBillSummary", () => {
  const one = [line({ quantity: "1", unitPrice: "1000", ...intra18 })];

  test("totals without discount or round-off", () => {
    const s = computeInvoiceCreateBillSummary(one, "", "", "", true);
    expect(s.subTotal).toBe(1000);
    expect(s.taxTotal).toBeCloseTo(180, 6);
    expect(s.roundOff).toBe(0);
    expect(s.grandTotal).toBe(1180);
    expect(s.taxPercent).toBeCloseTo(18, 6);
  });
  test("auto round-off rounds the payable to a whole rupee", () => {
    const s = computeInvoiceCreateBillSummary(
      [line({ unitPrice: "333.33", ...intra18 })],
      "",
      "",
      "",
      true,
    );
    expect(s.roundOff).toBeCloseTo(-0.33, 6);
    expect(s.grandTotal).toBe(393);
  });
  test("manual round-off is subtracted", () => {
    const s = computeInvoiceCreateBillSummary(one, "", "", "0.5", false);
    expect(s.grandTotal).toBeCloseTo(1179.5, 6);
  });
  test("invoice discount reduces taxable value and scales GST with it", () => {
    const s = computeInvoiceCreateBillSummary(one, "100", "", "", true);
    expect(s.invoiceDiscount).toBe(100);
    expect(s.taxableTotal).toBe(900);
    expect(s.taxTotal).toBeCloseTo(162, 6);
    expect(s.grandTotal).toBe(1062);
  });
  test("percent and amount discounts add up", () => {
    const s = computeInvoiceCreateBillSummary(one, "50", "10", "", true);
    expect(s.invoiceDiscount).toBe(150);
    expect(s.grandTotal).toBe(1003);
  });
  test("discount is capped at the taxable total", () => {
    const s = computeInvoiceCreateBillSummary(one, "99999", "", "", true);
    expect(s.taxableTotal).toBe(0);
    expect(s.grandTotal).toBe(0);
  });
  test("no lines gives zero everywhere", () => {
    const s = computeInvoiceCreateBillSummary([], "", "", "", true);
    expect(s.grandTotal).toBe(0);
    expect(s.taxPercent).toBe(0);
  });
});

describe("money helpers", () => {
  test("paise conversion round-trips and ignores non-finite values", () => {
    expect(moneyToPaise(19.99)).toBe(1999);
    expect(moneyToPaise(0.1 + 0.2)).toBe(30);
    expect(moneyToPaise(Number.NaN)).toBe(0);
    expect(paiseToMoney(1999)).toBe(19.99);
  });
  test("formatQty trims float noise", () => {
    expect(formatQty(2)).toBe("2");
    expect(formatQty(2.5)).toBe("2.5");
    expect(formatQty(0.1 + 0.2)).toBe("0.3");
  });
});
