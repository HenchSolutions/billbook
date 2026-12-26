import type { InvoiceType } from "@/types/invoice";

export interface GSTTotals {
  totalCgst: string;
  totalSgst: string;
  totalIgst: string;
}

/** Top-level figures are output tax (sales less returns); `input` is tax on purchases less returns. */
export interface GSTSummaryData extends GSTTotals {
  period: { startDate: string; endDate: string };
  monthlyBreakdown: GSTMonthRow[];
  input: GSTTotals & { monthlyBreakdown: GSTMonthRow[] };
}

export interface GSTMonthRow {
  month: string;
  cgst: string;
  sgst: string;
  igst: string;
  totalTax: string;
  totalAmount: string;
  invoiceCount: number;
}

export interface GSTItemizedData {
  invoices: GSTItemizedRow[];
  count: number;
}

/** Amounts on return documents are negative. */
export interface GSTItemizedRow {
  invoiceId: number;
  invoiceNumber: string;
  invoiceType: InvoiceType;
  invoiceDate: string;
  partyName: string | null;
  partyGstin?: string | null;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  totalTax: string;
  totalAmount: string;
}

export interface GSTExportData {
  period: { startDate: string; endDate: string };
  summary: GSTTotals;
  input: GSTTotals;
  invoices: GSTItemizedRow[];
  invoiceCount: number;
  exportedAt: string;
}
