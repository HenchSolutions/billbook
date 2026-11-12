import { describe, expect, test } from "bun:test";
import {
  buildQueryString,
  capitaliseWords,
  formatCurrency,
  formatDate,
  formatNumber,
  formatQuantity,
  formatSignedCurrency,
  formatStockQuantity,
  humanizeApiEnum,
  safeRedirectPath,
} from "@/lib/core/utils";

describe("formatCurrency", () => {
  test("uses Indian digit grouping with two decimals", () => {
    expect(formatCurrency(1234567.5)).toBe("₹12,34,567.50");
    expect(formatCurrency("1,50,000")).toBe("₹1,50,000.00");
  });
  test("puts the minus sign before the rupee symbol", () => {
    expect(formatCurrency(-1500)).toBe("-₹1,500.00");
    expect(formatCurrency("-1,500")).toBe("-₹1,500.00");
  });
  test("falls back to zero for non-numeric input", () => {
    expect(formatCurrency("abc")).toBe("₹0.00");
    expect(formatNumber("")).toBe("0.00");
  });
});

describe("formatSignedCurrency", () => {
  test("signs small adjustments and hides negligible ones", () => {
    expect(formatSignedCurrency(0.5)).toBe("+₹0.50");
    expect(formatSignedCurrency(-0.5)).toBe("−₹0.50");
    expect(formatSignedCurrency(0)).toBe("₹0.00");
    expect(formatSignedCurrency(1e-9)).toBe("₹0.00");
  });
});

describe("quantities", () => {
  test("formatQuantity keeps decimals only when present", () => {
    expect(formatQuantity(100)).toBe("100");
    expect(formatQuantity("99.5")).toBe("99.5");
    expect(formatQuantity(1234567)).toBe("12,34,567");
  });
  test("formatStockQuantity always rounds to a whole number", () => {
    expect(formatStockQuantity(10.6)).toBe("11");
    expect(formatStockQuantity("abc")).toBe("0");
  });
});

describe("formatDate", () => {
  test("shows a calendar date without shifting the day", () => {
    expect(formatDate("2026-02-16")).toBe("16 Feb 2026");
    expect(formatDate("2026-12-31")).toBe("31 Dec 2026");
  });
  test("returns a dash for empty or invalid input", () => {
    expect(formatDate(null)).toBe("-");
    expect(formatDate("")).toBe("-");
    expect(formatDate("not a date")).toBe("-");
  });
});

describe("text helpers", () => {
  test("capitaliseWords", () => {
    expect(capitaliseWords("  sharma   TRADERS ")).toBe("Sharma Traders");
  });
  test("humanizeApiEnum keeps payment acronyms uppercase", () => {
    expect(humanizeApiEnum("SALE_RETURN_REFUND")).toBe("Sale Return Refund");
    expect(humanizeApiEnum("UPI")).toBe("UPI");
    expect(humanizeApiEnum(null)).toBe("");
  });
  test("buildQueryString drops empty values", () => {
    expect(buildQueryString({ a: 1, b: "", c: undefined, d: null, e: "x y" })).toBe("a=1&e=x+y");
    expect(buildQueryString({})).toBe("");
  });
});

describe("safeRedirectPath", () => {
  test("keeps same-site paths", () => {
    expect(safeRedirectPath("/invoices/12?tab=items")).toBe("/invoices/12?tab=items");
  });
  test("rejects other sites and empty values", () => {
    for (const v of [
      "//evil.com",
      "/\\evil.com",
      "https://evil.com",
      "evil",
      "",
      null,
      undefined,
    ]) {
      expect(safeRedirectPath(v)).toBe(undefined);
    }
  });
});
