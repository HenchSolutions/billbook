import { DataTableRoot } from "@/components/ui/data-table";
import { formatCurrency, formatMonthYear } from "@/lib/core/utils";
import type { GSTMonthRow, GSTTotals } from "@/types/tax";

interface TaxSummaryTableProps extends GSTTotals {
  monthlyBreakdown: GSTMonthRow[];
}

const sumOf = (rows: GSTMonthRow[], key: "totalTax" | "totalAmount" | "invoiceCount") =>
  rows.reduce((sum, r) => sum + Number(r[key] ?? 0), 0);

export function TaxSummaryTable({
  monthlyBreakdown: rows,
  totalCgst,
  totalSgst,
  totalIgst,
}: TaxSummaryTableProps) {
  return (
    <DataTableRoot density="default">
      <table className="data-table">
        <thead className="data-table-head-sticky">
          <tr>
            <th className="data-table-th px-4 sm:px-6">Month</th>
            <th className="data-table-th data-table-col-numeric hidden md:table-cell">CGST</th>
            <th className="data-table-th data-table-col-numeric hidden md:table-cell">SGST</th>
            <th className="data-table-th data-table-col-numeric hidden md:table-cell">IGST</th>
            <th className="data-table-th data-table-col-numeric">Total Tax</th>
            <th className="data-table-th data-table-col-numeric">Total Amount</th>
            <th className="data-table-th data-table-col-numeric sm:px-6">Invoices</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.month} className="data-table-row last:border-0">
              <td className="data-table-td px-4 font-medium sm:px-6">
                {formatMonthYear(row.month)}
              </td>
              <td className="data-table-td data-table-col-numeric hidden md:table-cell">
                {formatCurrency(row.cgst)}
              </td>
              <td className="data-table-td data-table-col-numeric hidden md:table-cell">
                {formatCurrency(row.sgst)}
              </td>
              <td className="data-table-td data-table-col-numeric hidden md:table-cell">
                {formatCurrency(row.igst)}
              </td>
              <td className="data-table-td data-table-col-numeric font-medium">
                {formatCurrency(row.totalTax)}
              </td>
              <td className="data-table-td data-table-col-numeric">
                {formatCurrency(row.totalAmount)}
              </td>
              <td className="data-table-td data-table-col-numeric sm:px-6">{row.invoiceCount}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-muted/30 font-medium">
            <td className="data-table-td px-4 sm:px-6">Total</td>
            <td className="data-table-td data-table-col-numeric hidden md:table-cell">
              {formatCurrency(totalCgst)}
            </td>
            <td className="data-table-td data-table-col-numeric hidden md:table-cell">
              {formatCurrency(totalSgst)}
            </td>
            <td className="data-table-td data-table-col-numeric hidden md:table-cell">
              {formatCurrency(totalIgst)}
            </td>
            <td className="data-table-td data-table-col-numeric">
              {formatCurrency(sumOf(rows, "totalTax"))}
            </td>
            <td className="data-table-td data-table-col-numeric">
              {formatCurrency(sumOf(rows, "totalAmount"))}
            </td>
            <td className="data-table-td data-table-col-numeric sm:px-6">
              {sumOf(rows, "invoiceCount")}
            </td>
          </tr>
        </tfoot>
      </table>
    </DataTableRoot>
  );
}
