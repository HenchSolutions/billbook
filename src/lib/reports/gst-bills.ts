import type { GSTItemizedRow } from "@/types/tax";

export interface GstBillFilters {
  search: string;
  /** "ALL" or an invoice type. */
  type: string;
  /** ALL, LOCAL (CGST + SGST), INTERSTATE (IGST) or NONE. */
  tax: string;
  /** ALL, B2B (party has a GSTIN) or B2C. */
  party: string;
}

export const NO_GST_BILL_FILTERS: GstBillFilters = {
  search: "",
  type: "ALL",
  tax: "ALL",
  party: "ALL",
};

function taxKind(row: GSTItemizedRow): string {
  if (Number(row.igstAmount) !== 0) return "INTERSTATE";
  return Number(row.cgstAmount) !== 0 || Number(row.sgstAmount) !== 0 ? "LOCAL" : "NONE";
}

export function filterGstBills(rows: GSTItemizedRow[], f: GstBillFilters): GSTItemizedRow[] {
  const q = f.search.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (f.type === "ALL" || row.invoiceType === f.type) &&
      (f.tax === "ALL" || taxKind(row) === f.tax) &&
      (f.party === "ALL" || (row.partyGstin ? "B2B" : "B2C") === f.party) &&
      (!q ||
        [row.invoiceNumber, row.partyName, row.partyGstin].some((v) =>
          v?.toLowerCase().includes(q),
        )),
  );
}

export const isPurchaseSide = (row: GSTItemizedRow) => row.invoiceType.startsWith("PURCHASE");

const AMOUNT_KEYS = [
  "taxableAmount",
  "cgstAmount",
  "sgstAmount",
  "igstAmount",
  "totalTax",
  "totalAmount",
] as const;

/** Column totals, added in paise so long lists don't drift. */
export function sumGstBills(rows: GSTItemizedRow[]): Record<(typeof AMOUNT_KEYS)[number], number> {
  const paise = (v: string) => Math.round(Number(v) * 100);
  return Object.fromEntries(
    AMOUNT_KEYS.map((key) => [key, rows.reduce((sum, r) => sum + paise(r[key]), 0) / 100]),
  ) as Record<(typeof AMOUNT_KEYS)[number], number>;
}
