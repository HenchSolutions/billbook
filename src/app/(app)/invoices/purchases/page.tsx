import { InvoicesByTypePage } from "@/components/invoices/InvoicesByTypePage";

export default function PurchaseInvoicesPage() {
  return (
    <InvoicesByTypePage
      invoiceType="PURCHASE_INVOICE"
      title="Purchase invoices"
      createLabel="New purchase invoice"
    />
  );
}
