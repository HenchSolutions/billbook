import { InvoicesByTypePage } from "@/components/invoices/InvoicesByTypePage";

export default function SalesInvoicesPage() {
  return (
    <InvoicesByTypePage
      invoiceType="SALE_INVOICE"
      title="Sales invoices"
      createLabel="New sales invoice"
    />
  );
}
