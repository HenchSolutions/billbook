import { describe, expect, test } from "bun:test";
import {
  formatMoneyTwoDp,
  moneyNum,
  receiptAllocatedAmountNum,
  receiptUnallocatedAmountNum,
} from "@/lib/receipts/receipt-amounts";
import { maxReceiptAllocToInvoice } from "@/lib/receipts/receipt-allocations";
import {
  clampQuantityToRemainingCap,
  defaultLinkedReturnQuantity,
  isReturnQuantityOverCap,
  purchaseReturnMaxReturnableQtyStr,
} from "@/lib/invoice/invoice-return-cap";

describe("receipt amounts", () => {
  test("moneyNum treats junk as zero", () => {
    expect(moneyNum("12.5")).toBe(12.5);
    expect(moneyNum("abc")).toBe(0);
    expect(moneyNum(null)).toBe(0);
  });
  test("allocated falls back to invoice lines plus opening settlement", () => {
    const r = {
      totalAmount: "1000",
      allocations: [{ amount: "300" }, { amount: "200" }],
      openingBalanceSettlementAmount: "100",
    };
    expect(receiptAllocatedAmountNum(r)).toBe(600);
    expect(receiptUnallocatedAmountNum(r)).toBe(400);
  });
  test("API allocated/unallocated values win when present", () => {
    expect(
      receiptAllocatedAmountNum({ totalAmount: "1000", allocatedAmount: "250", allocations: [] }),
    ).toBe(250);
    expect(receiptUnallocatedAmountNum({ totalAmount: "1000", unallocatedAmount: "50" })).toBe(50);
  });
  test("unallocated never goes negative", () => {
    expect(receiptUnallocatedAmountNum({ totalAmount: "100", allocatedAmount: "250" })).toBe(0);
  });
  test("formatMoneyTwoDp", () => {
    expect(formatMoneyTwoDp(1.005 * 100)).toBe("100.50");
    expect(formatMoneyTwoDp(-5)).toBe("0.00");
    expect(formatMoneyTwoDp(Number.NaN)).toBe("0.00");
  });
});

describe("maxReceiptAllocToInvoice", () => {
  test("adds back what this receipt already paid", () => {
    const row = { totalAmount: "1000", paidAmount: "600", dueAmount: "400" };
    expect(maxReceiptAllocToInvoice(row, 200)).toBe(600);
    expect(maxReceiptAllocToInvoice(row, 0)).toBe(400);
  });
  test("falls back to due when the total is unknown", () => {
    const row = { totalAmount: "0", paidAmount: "0", dueAmount: "400" };
    expect(maxReceiptAllocToInvoice(row, 100)).toBe(500);
  });
  test("never negative", () => {
    const row = { totalAmount: "100", paidAmount: "500", dueAmount: "0" };
    expect(maxReceiptAllocToInvoice(row, 0)).toBe(0);
  });
});

describe("return quantity caps", () => {
  test("default linked quantity prefers the API remaining value", () => {
    expect(defaultLinkedReturnQuantity({ quantity: "10", quantityReturnableRemaining: "4" })).toBe(
      "4",
    );
    expect(defaultLinkedReturnQuantity({ quantity: "10", quantityReturnableRemaining: "" })).toBe(
      "10",
    );
  });
  test("purchase return is capped by remaining quantity", () => {
    expect(
      purchaseReturnMaxReturnableQtyStr({ quantity: "10", quantityReturnableRemaining: "6" }, null),
    ).toBe("6");
    expect(purchaseReturnMaxReturnableQtyStr({ quantity: "10" }, null)).toBe("10");
  });
  test("clampQuantityToRemainingCap", () => {
    expect(clampQuantityToRemainingCap("10", "4")).toBe("4");
    expect(clampQuantityToRemainingCap("3", "4")).toBe("3");
    expect(clampQuantityToRemainingCap("abc", "4")).toBe("abc");
  });
  test("over-cap detection", () => {
    expect(isReturnQuantityOverCap({ quantity: "5", remainingReturnableQty: "4" })).toBeTruthy();
    expect(isReturnQuantityOverCap({ quantity: "4", remainingReturnableQty: "4" })).toBeFalsy();
    expect(isReturnQuantityOverCap({ quantity: "9" })).toBeFalsy();
  });
});
