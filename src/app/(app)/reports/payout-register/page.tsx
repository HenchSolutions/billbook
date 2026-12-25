"use client";

import { useMemo } from "react";
import Link from "next/link";
import DateRangePicker from "@/components/DateRangePicker";
import ErrorBanner from "@/components/ErrorBanner";
import PageHeader from "@/components/PageHeader";
import { ReportRegisterExportToolbar } from "@/components/reports/ReportRegisterExportToolbar";
import {
  ReportRegisterEmptyRow,
  ReportRegisterFilterCard,
  ReportRegisterResultBar,
  ReportRegisterTableScroll,
  rr,
} from "@/components/reports/report-register-ui";
import { ReportTabSkeleton } from "@/components/skeletons/ReportTabSkeleton";
import { usePayoutRegister } from "@/hooks/use-reports";
import { useRegisterDateRange } from "@/hooks/use-date-range";
import { cn, formatCurrency, formatDate, humanizeApiEnum } from "@/lib/core/utils";
import { DEFAULT_REPORT_LIMIT, MAX_REPORT_DATE_RANGE_MONTHS } from "@/constants";
import { reportPayoutRegister } from "@/lib/reports/report-labels";
import type { ClientReportTableExport } from "@/lib/reports/report-table-export";
import type { PayoutRegisterRowDto } from "@/types/report";

function payoutDisplayNumber(p: PayoutRegisterRowDto) {
  return p.paymentNumber ?? p.payoutNumber ?? "-";
}

function payoutCategoryLabel(p: PayoutRegisterRowDto) {
  const raw = p.paymentCategory ?? p.category;
  if (!raw) return "-";
  return humanizeApiEnum(String(raw)) || "-";
}

function payoutMethodLabel(method: string | undefined) {
  if (!method) return "-";
  return humanizeApiEnum(String(method)) || "-";
}

export default function PayoutRegisterPage() {
  const {
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    error: dateRangeError,
    validStartDate,
    validEndDate,
  } = useRegisterDateRange();

  const limit = DEFAULT_REPORT_LIMIT;
  const { data, isPending, error, refetch, isRefetching } = usePayoutRegister(
    validStartDate,
    validEndDate,
    limit,
  );

  const rows = useMemo(() => data?.payouts ?? [], [data?.payouts]);
  const rowCount = rows.length;

  const exportQuery = useMemo(
    () => ({
      startDate: validStartDate,
      endDate: validEndDate,
      limit,
    }),
    [validStartDate, validEndDate, limit],
  );

  const clientTableExport = useMemo((): ClientReportTableExport | null => {
    if (!data) return null;
    const headers = [
      "Payment",
      "Category",
      "Party",
      "Invoice",
      "Amount",
      "Method",
      "Date",
    ] as const;
    const body = rows.map((p) => [
      payoutDisplayNumber(p),
      payoutCategoryLabel(p),
      p.partyName ?? p.payeeName ?? "-",
      p.invoiceId ? `#${p.invoiceId}` : "-",
      formatCurrency(p.amount),
      payoutMethodLabel(p.paymentMethod),
      formatDate(p.paidAt ?? p.createdAt),
    ]);
    return {
      reportTitle: reportPayoutRegister.title,
      subtitle: `Period ${formatDate(data.period.startDate)} – ${formatDate(data.period.endDate)}`,
      headers: [...headers],
      rows: body,
    };
  }, [data, rows]);

  return (
    <div className="page-container animate-fade-in">
      <PageHeader
        title={reportPayoutRegister.title}
        backHref="/reports"
        backLabel="Back to reports"
      />

      <ErrorBanner
        error={error}
        fallbackMessage={reportPayoutRegister.loadError}
        onRetry={() => void refetch()}
        retrying={isRefetching}
      />

      <ReportRegisterFilterCard className="py-2.5">
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          error={dateRangeError}
          compact
          hint={`Max ${MAX_REPORT_DATE_RANGE_MONTHS} months`}
        />
      </ReportRegisterFilterCard>

      {isPending ? (
        <ReportTabSkeleton layout="register-with-toolbar" />
      ) : data ? (
        <div className="space-y-2">
          <div className="flex flex-wrap justify-end gap-2">
            <ReportRegisterExportToolbar
              reportPath="/reports/payout-register"
              query={exportQuery}
              csvFilename={reportPayoutRegister.csvFilename}
              pdfFilename={reportPayoutRegister.pdfFilename}
              xlsxFilename={reportPayoutRegister.xlsxFilename}
              clientTableExport={clientTableExport}
              disabled={!validStartDate || !validEndDate}
            />
          </div>
          <ReportRegisterTableScroll>
            <ReportRegisterResultBar
              count={rowCount}
              rowLabel="payments in this period"
              limit={limit}
            />
            <table className={rr.table}>
              <thead className={rr.thead}>
                <tr>
                  <th className={rr.th}>Payment</th>
                  <th className={rr.th}>Category</th>
                  <th className={rr.th}>Party</th>
                  <th className={rr.th}>Invoice</th>
                  <th className={rr.thRight}>Amount</th>
                  <th className={rr.th}>Method</th>
                  <th className={rr.th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {rowCount === 0 ? (
                  <ReportRegisterEmptyRow
                    colSpan={7}
                    message="No payments in this period. Widen the date range or record a payment from Payments."
                  />
                ) : (
                  rows.map((p) => (
                    <tr key={p.id} className={rr.tr}>
                      <td className={rr.td}>
                        <span className="financial-id font-medium">{payoutDisplayNumber(p)}</span>
                      </td>
                      <td className={rr.td}>{payoutCategoryLabel(p)}</td>
                      <td className={rr.tdName} title={p.partyName ?? p.payeeName ?? undefined}>
                        {p.partyName ?? p.payeeName ?? "-"}
                      </td>
                      <td className={rr.td}>
                        {p.invoiceId ? (
                          <Link
                            href={`/invoices/${p.invoiceId}`}
                            className={cn(rr.link, "financial-id")}
                          >
                            #{p.invoiceId}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className={cn(rr.tdRight, "font-medium")}>{formatCurrency(p.amount)}</td>
                      <td className={rr.tdMuted}>{payoutMethodLabel(p.paymentMethod)}</td>
                      <td className={rr.tdMuted}>{formatDate(p.paidAt ?? p.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </ReportRegisterTableScroll>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border bg-muted/20 py-10 text-center text-sm text-muted-foreground">
          Select a valid date range to load data.
        </p>
      )}
    </div>
  );
}
