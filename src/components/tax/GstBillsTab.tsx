import { useState } from "react";
import { Download, FileSpreadsheet, RotateCcw } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { FilterSelect } from "@/components/FilterSelect";
import SearchInput from "@/components/SearchInput";
import TablePagination from "@/components/TablePagination";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { usePagination } from "@/hooks/use-pagination";
import { cn, formatCurrency } from "@/lib/core/utils";
import { downloadCsvText, recordsToCsv } from "@/lib/data/records-csv";
import { INVOICE_TYPE_OPTIONS, invoiceTypeLabel } from "@/lib/invoice/invoice";
import {
  filterGstBills,
  isPurchaseSide,
  NO_GST_BILL_FILTERS,
  sumGstBills,
  type GstBillFilters,
} from "@/lib/reports/gst-bills";
import type { GSTItemizedRow } from "@/types/tax";
import { TaxItemizedTable } from "./TaxItemizedTable";

const PAGE_SIZE = 50;

const TYPE_OPTIONS = [
  { value: "ALL", label: "All bills" },
  ...INVOICE_TYPE_OPTIONS.map((o) => ({ value: o.type, label: o.label })),
];
const TAX_OPTIONS = [
  { value: "ALL", label: "Any tax" },
  { value: "LOCAL", label: "CGST + SGST (same state)" },
  { value: "INTERSTATE", label: "IGST (other state)" },
  { value: "NONE", label: "No GST charged" },
];
const PARTY_OPTIONS = [
  { value: "ALL", label: "All parties" },
  { value: "B2B", label: "With GSTIN (B2B)" },
  { value: "B2C", label: "Without GSTIN (B2C)" },
];

function exportCsv(rows: GSTItemizedRow[], filename: string) {
  const records = rows.map((r) => ({
    "Bill number": r.invoiceNumber,
    Type: invoiceTypeLabel(r.invoiceType),
    Date: r.invoiceDate.slice(0, 10),
    Party: r.partyName,
    GSTIN: r.partyGstin,
    "Taxable amount": r.taxableAmount,
    CGST: r.cgstAmount,
    SGST: r.sgstAmount,
    IGST: r.igstAmount,
    "Total tax": r.totalTax,
    "Bill total": r.totalAmount,
  }));
  // The BOM makes Excel read Hindi names correctly.
  downloadCsvText(`\ufeff${recordsToCsv(records, Object.keys(records[0] ?? {}))}`, filename);
}

export function GstBillsTab({
  rows,
  csvFilename,
}: {
  rows: GSTItemizedRow[];
  csvFilename: string;
}) {
  const [filters, setFilters] = useState<GstBillFilters>(NO_GST_BILL_FILTERS);
  const { page, setPage, resetPage } = usePagination();

  const patch = (next: Partial<GstBillFilters>) => {
    setFilters((f) => ({ ...f, ...next }));
    resetPage();
  };
  const clear = () => patch(NO_GST_BILL_FILTERS);

  const matches = filterGstBills(rows, filters);
  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  // A shorter period can leave the current page past the end.
  const currentPage = Math.min(page, totalPages);
  const isFiltered = Object.values(filters).some((v) => v !== "ALL" && v !== "");

  // Tax collected and tax paid are never added together.
  const sides = [
    { label: "Sales", rows: matches.filter((r) => !isPurchaseSide(r)) },
    { label: "Purchases", rows: matches.filter(isPurchaseSide) },
  ].filter((side) => side.rows.length > 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 rounded-lg border bg-card p-3 shadow-sm sm:p-4 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end">
        <div className="col-span-2 space-y-1 lg:col-span-1">
          <Label className="text-xs font-medium text-muted-foreground">Search</Label>
          <SearchInput
            className="max-w-none"
            value={filters.search}
            onChange={(search) => patch({ search })}
            placeholder="Bill number, party or GSTIN"
          />
        </div>
        <FilterSelect
          label="Bill type"
          value={filters.type}
          onChange={(type) => patch({ type })}
          options={TYPE_OPTIONS}
        />
        <FilterSelect
          label="Tax charged"
          value={filters.tax}
          onChange={(tax) => patch({ tax })}
          options={TAX_OPTIONS}
        />
        <FilterSelect
          label="Party"
          value={filters.party}
          onChange={(party) => patch({ party })}
          options={PARTY_OPTIONS}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn("self-end", !isFiltered && "hidden lg:inline-flex")}
          onClick={clear}
          disabled={!isFiltered}
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Clear
        </Button>
      </div>

      {matches.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet className="h-5 w-5" />}
          title={isFiltered ? "No bills match these filters" : "No bills in this period"}
          description={
            isFiltered
              ? "Change or clear a filter to see more bills."
              : "Finalised bills show up here. Try a longer period."
          }
          action={
            isFiltered ? (
              <Button variant="outline" size="sm" onClick={clear}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-sm text-muted-foreground" aria-live="polite">
              {sides.map((side) => {
                const totals = sumGstBills(side.rows);
                return (
                  <p key={side.label}>
                    <span className="font-medium text-foreground">
                      {side.label}: {side.rows.length} {side.rows.length === 1 ? "bill" : "bills"}
                    </span>
                    {" · "}
                    {formatCurrency(totals.taxableAmount)} taxable ·{" "}
                    {formatCurrency(totals.totalTax)} tax
                  </p>
                );
              })}
            </div>
            <Button variant="outline" size="sm" onClick={() => exportCsv(matches, csvFilename)}>
              <Download className="mr-2 h-3.5 w-3.5" />
              Download CSV
            </Button>
          </div>

          <TaxItemizedTable
            rows={matches.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)}
            totals={sides.length === 1 ? sumGstBills(matches) : undefined}
          />
          <TablePagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            total={matches.length}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
