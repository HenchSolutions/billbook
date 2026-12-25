import { getInvoiceBalanceDue, invoiceTypeLabel } from "@/lib/invoice/invoice";
import { formatCurrency, formatDate } from "@/lib/core/utils";
import type { Invoice } from "@/types/invoice";

type ShareInvoice = Pick<
  Invoice,
  | "invoiceType"
  | "invoiceNumber"
  | "invoiceDate"
  | "partyName"
  | "partyPhone"
  | "consigneePhone"
  | "totalAmount"
  | "paidAmount"
  | "dueAmount"
>;

/** WhatsApp chat link with the bill details typed in, or null when there is no usable phone. */
export function invoiceWhatsAppUrl(
  invoice: ShareInvoice,
  businessName?: string | null,
): string | null {
  const digits = (invoice.partyPhone?.trim() || invoice.consigneePhone || "")
    .replace(/\D/g, "")
    .replace(/^0+/, "");
  if (digits.length < 10) return null;
  const phone = digits.length === 10 ? `91${digits}` : digits;

  const label = invoiceTypeLabel(invoice.invoiceType).toLowerCase();
  const balanceLabel = invoice.invoiceType === "SALE_RETURN" ? "Refund due to you" : "Balance due";
  const text = [
    `Hello ${invoice.partyName ?? ""}`.trim() + ",",
    `Here are the details of your ${label} ${invoice.invoiceNumber}${businessName ? ` from ${businessName}` : ""}.`,
    `Date: ${formatDate(invoice.invoiceDate)}`,
    `Total: ${formatCurrency(invoice.totalAmount ?? "0")}`,
    `${balanceLabel}: ${formatCurrency(getInvoiceBalanceDue(invoice))}`,
    "Thank you.",
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
