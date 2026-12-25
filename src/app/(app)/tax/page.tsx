"use client";

import { useState, useEffect } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportTabSkeleton } from "@/components/skeletons/ReportTabSkeleton";
import ErrorBanner from "@/components/ErrorBanner";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import DateRangePicker from "@/components/DateRangePicker";
import { TaxItemizedTable, TaxSummaryTable } from "@/components/tax/TaxSections";
import { useGSTSummary, useGSTItemized, useGSTExport } from "@/hooks/use-tax";
import { useDateRange } from "@/hooks/use-date-range";
import { generateGSTReportHTML, downloadHTML } from "@/lib/reports/report-html";

export default function Tax() {
  const {
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    error: dateRangeError,
    validStartDate,
    validEndDate,
  } = useDateRange();

  const [exportRequested, setExportRequested] = useState(false);

  const {
    data: gstSummary,
    isPending: summaryPending,
    error: summaryError,
  } = useGSTSummary(validStartDate, validEndDate);
  const {
    data: gstItemized,
    isPending: itemizedPending,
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

      <div className="mb-4">
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          error={dateRangeError}
        />
      </div>

      <Tabs defaultValue="summary" className="mt-4">
        <TabsList className="mb-4 w-full justify-start overflow-x-auto whitespace-nowrap sm:w-auto">
          <TabsTrigger value="summary">Monthly summary</TabsTrigger>
          <TabsTrigger value="itemized">Itemized</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          {summaryPending ? (
            <ReportTabSkeleton layout="simple" height="h-60" />
          ) : summarySides.length > 0 ? (
            <div className="space-y-8">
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
              title="No GST summary data"
            />
          )}
        </TabsContent>

        <TabsContent value="itemized">
          {itemizedPending ? (
            <ReportTabSkeleton layout="simple" height="h-60" />
          ) : gstItemized && gstItemized.invoices.length > 0 ? (
            <TaxItemizedTable rows={gstItemized.invoices} />
          ) : (
            <EmptyState
              icon={<FileSpreadsheet className="h-5 w-5" />}
              title="No itemized tax data"
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
