import { expect, test } from "bun:test";
import type { GSTItemizedRow } from "@/types/tax";
import { filterGstBills, NO_GST_BILL_FILTERS, sumGstBills } from "./gst-bills";

const bill = (invoiceId: number, over: Partial<GSTItemizedRow>): GSTItemizedRow => ({
  invoiceId,
  invoiceNumber: `INV-${invoiceId}`,
  invoiceType: "SALE_INVOICE",
  invoiceDate: "2026-04-01",
  partyName: "Asha Stores",
  partyGstin: null,
  taxableAmount: "100.10",
  cgstAmount: "9.00",
  sgstAmount: "9.00",
  igstAmount: "0.00",
  totalTax: "18.00",
  totalAmount: "118.10",
  ...over,
});

const rows = [
  bill(1, {}),
  bill(2, { partyGstin: "27ABCDE1234F1Z5", cgstAmount: "0", sgstAmount: "0", igstAmount: "18" }),
  bill(3, { invoiceType: "SALE_RETURN", taxableAmount: "-100.10", totalTax: "-18.00" }),
  bill(4, { partyName: null, cgstAmount: "0", sgstAmount: "0", totalTax: "0" }),
];
const ids = (f: Partial<typeof NO_GST_BILL_FILTERS>) =>
  filterGstBills(rows, { ...NO_GST_BILL_FILTERS, ...f }).map((r) => r.invoiceId);

test("GST bills filter by type, tax, GSTIN and text", () => {
  expect(ids({})).toEqual([1, 2, 3, 4]);
  expect(ids({ type: "SALE_RETURN" })).toEqual([3]);
  expect(ids({ tax: "INTERSTATE" })).toEqual([2]);
  expect(ids({ tax: "LOCAL" })).toEqual([1, 3]);
  expect(ids({ tax: "NONE" })).toEqual([4]);
  expect(ids({ party: "B2B" })).toEqual([2]);
  expect(ids({ party: "B2C", search: " asha " })).toEqual([1, 3]);
  expect(ids({ search: "27abcde" })).toEqual([2]);
});

test("returns reduce the totals", () => {
  const { taxableAmount, totalTax } = sumGstBills(rows.slice(0, 3));
  expect([taxableAmount, totalTax]).toEqual([100.1, 18]);
});
