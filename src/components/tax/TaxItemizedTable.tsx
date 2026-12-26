import Link from "next/link";
import { DataTableRoot } from "@/components/ui/data-table";
import { cn, formatCurrency, formatDate } from "@/lib/core/utils";
import { invoiceTypeLabel } from "@/lib/invoice/invoice";
import type { sumGstBills } from "@/lib/reports/gst-bills";
import type { GSTItemizedRow } from "@/types/tax";

const num = "data-table-td data-table-col-numeric";
const wide = "hidden xl:table-cell";

interface TaxItemizedTableProps {
  rows: GSTItemizedRow[];
  /** Totals of every matching bill, not just this page. */
  totals?: ReturnType<typeof sumGstBills>;
}

export function TaxItemizedTable({ rows, totals }: TaxItemizedTableProps) {
  return (
    <DataTableRoot density="default">
      <table className="data-table">
        <thead className="data-table-head-sticky">
          <tr>
            <th className="data-table-th px-4 sm:px-6">Bill</th>
            <th className="data-table-th hidden lg:table-cell">Party</th>
            <th className="data-table-th data-table-col-numeric">Taxable</th>
            <th className={cn("data-table-th data-table-col-numeric", wide)}>CGST</th>
            <th className={cn("data-table-th data-table-col-numeric", wide)}>SGST</th>
            <th className={cn("data-table-th data-table-col-numeric", wide)}>IGST</th>
            <th className="data-table-th data-table-col-numeric sm:px-6">Total tax</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.invoiceId} className="data-table-row last:border-0">
              <td className="data-table-td px-4 sm:px-6">
                <Link
                  href={`/invoices/${row.invoiceId}`}
                  className="financial-id whitespace-nowrap font-medium text-primary underline-offset-4 hover:underline"
                >
                  {row.invoiceNumber}
                </Link>
                <span className="block max-w-[7rem] truncate text-sm sm:max-w-[10rem] lg:hidden">
                  {row.partyName ?? "-"}
                </span>
                <span className="block whitespace-nowrap text-xs text-muted-foreground">
                  {invoiceTypeLabel(row.invoiceType)}
                  <span className="hidden lg:inline"> · </span>
                  <span className="block lg:inline">{formatDate(row.invoiceDate)}</span>
                </span>
              </td>
              <td className="data-table-td hidden lg:table-cell">
                <span
                  className="block max-w-[11rem] truncate 2xl:max-w-[16rem]"
                  title={row.partyName ?? undefined}
                >
                  {row.partyName ?? "-"}
                </span>
                {row.partyGstin ? (
                  <span className="financial-id block text-xs text-muted-foreground">
                    {row.partyGstin}
                  </span>
                ) : null}
              </td>
              <td className={num}>{formatCurrency(row.taxableAmount)}</td>
              <td className={cn(num, wide)}>{formatCurrency(row.cgstAmount)}</td>
              <td className={cn(num, wide)}>{formatCurrency(row.sgstAmount)}</td>
              <td className={cn(num, wide)}>{formatCurrency(row.igstAmount)}</td>
              <td className={cn(num, "font-medium sm:px-6")}>{formatCurrency(row.totalTax)}</td>
            </tr>
          ))}
        </tbody>
        {totals ? (
          <tfoot>
            <tr className="bg-muted/30 font-medium">
              <td className="data-table-td px-4 sm:px-6">Total</td>
              <td className="data-table-td hidden lg:table-cell" />
              <td className={num}>{formatCurrency(totals.taxableAmount)}</td>
              <td className={cn(num, wide)}>{formatCurrency(totals.cgstAmount)}</td>
              <td className={cn(num, wide)}>{formatCurrency(totals.sgstAmount)}</td>
              <td className={cn(num, wide)}>{formatCurrency(totals.igstAmount)}</td>
              <td className={cn(num, "sm:px-6")}>{formatCurrency(totals.totalTax)}</td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </DataTableRoot>
  );
}
