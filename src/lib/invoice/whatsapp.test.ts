import { describe, expect, test } from "bun:test";
import { invoiceWhatsAppUrl } from "@/lib/invoice/whatsapp";

const invoice = {
  invoiceType: "SALE_INVOICE" as const,
  invoiceNumber: "INV-1",
  invoiceDate: "2026-12-25",
  partyName: "Ravi & Sons",
  partyPhone: "9811111112",
  totalAmount: "590.00",
  paidAmount: "300.00",
  dueAmount: "290.00",
} as Parameters<typeof invoiceWhatsAppUrl>[0];

describe("invoiceWhatsAppUrl", () => {
  test("adds the India code and the balance due", () => {
    const url = new URL(invoiceWhatsAppUrl(invoice, "Clean Shop")!);
    expect(url.pathname).toBe("/919811111112");
    const text = url.searchParams.get("text")!;
    expect(text).toContain("Ravi & Sons");
    expect(text).toContain("INV-1 from Clean Shop");
    expect(text).toContain("Balance due: ₹290.00");
  });
  test("keeps a country code, drops a leading zero", () => {
    expect(invoiceWhatsAppUrl({ ...invoice, partyPhone: "+91 98111 11112" })).toContain(
      "/919811111112?",
    );
    expect(invoiceWhatsAppUrl({ ...invoice, partyPhone: "09811111112" })).toContain(
      "/919811111112?",
    );
  });
  test("no usable phone gives no link", () => {
    expect(invoiceWhatsAppUrl({ ...invoice, partyPhone: "", consigneePhone: null })).toBeNull();
  });
});
