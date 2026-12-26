"use client";

import { useState, useEffect } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportTabSkeleton } from "@/components/skeletons/ReportTabSkeleton";
import ErrorBanner from "@/components/ErrorBanner";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { PeriodCustomDates, PeriodSelect } from "@/components/PeriodFilter";
import { GstBillsTab, GstSummaryCards, TaxSummaryTable } from "@/components/tax/TaxSections";
import { useGSTSummary, useGSTItemized, useGSTExport } from "@/hooks/use-tax";
import { usePeriodFilter } from "@/hooks/use-period-filter";
import { cn, formatDate } from "@/lib/core/utils";
import type { PeriodId } from "@/lib/core/period-presets";
import { generateGSTReportHTML, downloadHTML } from "@/lib/reports/report-html";

/** GST returns are filed by month or quarter, so those come first. */
const PERIODS: readonly PeriodId[] = [
  "this_month",
  "last_month",
  "this_quarter",
  "last_quarter",
  "this_fy",
  "last_fy",
  "custom",
];

export default function Tax() {
  const periodFilter = usePeriodFilter("this_month");
  const { startDate, endDate, validStartDate, validEndDate } = periodFilter;

  const [exportRequested, setExportRequested] = useState(false);

  const {
    data: gstSummary,
    isPending: summaryPending,
    isPlaceholderData: summaryStale,
    error: summaryError,
  } = useGSTSummary(validStartDate, validEndDate);
  const {
    data: gstItemized,
    isPending: itemizedPending,
    isPlaceholderData: itemizedStale,
    error: itemizedError,
  } = useGSTItemized(validStartDate, validEndDate);
  const { data: exportData, isFetching: exportFetching } = useGSTExport(
    validStartDate,
    validEndDate,
    exportRequested,
  );

  useEffect(() => {
    if (exportData && exportRequested) {
      const htmlContent = generateGSTReportHTML(exportData);
      downloadHTML(htmlContent, `gst-report-${startDate}-${endDate}.html`);
      setExportRequested(false);
    }
  }, [exportData, exportRequested, startDate, endDate]);

  const handleExport = () => {
    if (!validStartDate || !validEndDate) return;
    setExportRequested(true);
  };

  const summarySides = gstSummary
    ? [
        { title: "Tax on sales", hint: "Sales less sales returns", data: gstSummary },
        {
          title: "Tax on purchases",
          hint: "Purchases less purchase returns",
          data: gstSummary.input,
        },
      ].filter((side) => side.data.monthlyBreakdown.length > 0)
    : [];

  return (
    <div className="page-container animate-fade-in">
      <ErrorBanner
        error={summaryError ?? itemizedError}
        fallbackMessage="Failed to load tax data"
      />
      <PageHeader
        title="GST / Tax"
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={!validStartDate || !validEndDate || exportFetching}
          >
            {exportFetching ? (
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="mr-2 h-3.5 w-3.5" />
            )}
            Export for filing
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 rounded-lg border bg-card p-3 shadow-sm sm:flex-row sm:items-end sm:p-4">
        <PeriodSelect periods={PERIODS} filter={periodFilter} className="sm:w-56" />
        <PeriodCustomDates filter={periodFilter} className="sm:max-w-md" />
        {periodFilter.period !== "custom" ? (
          <p className="text-sm text-muted-foreground sm:pb-2">
            {formatDate(startDate)} – {formatDate(endDate)}
          </p>
        ) : null}
      </div>

      {gstSummary ? (
        <div className={cn("transition-opacity", summaryStale && "opacity-50")}>
          <GstSummaryCards data={gstSummary} />
        </div>
      ) : null}

      <Tabs defaultValue="summary" className="mt-5">
        <TabsList className="mb-4 w-full justify-start overflow-x-auto whitespace-nowrap sm:w-auto">
          <TabsTrigger value="summary">Month by month</TabsTrigger>
          <TabsTrigger value="itemized">Bill by bill</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          {summaryPending ? (
            <ReportTabSkeleton layout="simple" height="h-60" />
          ) : summarySides.length > 0 ? (
            <div className={cn("space-y-8 transition-opacity", summaryStale && "opacity-50")}>
              {summarySides.map((side) => (
                <section key={side.title}>
                  <h2 className="text-lg font-semibold tracking-tight">{side.title}</h2>
                  <p className="mb-3 text-sm text-muted-foreground">{side.hint}</p>
                  <TaxSummaryTable {...side.data} />
                </section>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FileSpreadsheet className="h-5 w-5" />}
              title="No bills in this period"
              description="Finalised bills show up here. Try a longer period."
            />
          )}
        </TabsContent>

        <TabsContent value="itemized">
          {itemizedPending ? (
            <ReportTabSkeleton layout="simple" height="h-60" />
          ) : gstItemized ? (
            <div
              className={cn(
                "transition-opacity",
                itemizedStale && "pointer-events-none opacity-50",
              )}
            >
              <GstBillsTab
                rows={gstItemized.invoices}
                csvFilename={`gst-bills-${validStartDate}-${validEndDate}.csv`}
              />
            </div>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
