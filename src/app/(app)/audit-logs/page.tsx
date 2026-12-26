"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import ErrorBanner from "@/components/ErrorBanner";
import EmptyState from "@/components/EmptyState";
import TablePagination from "@/components/TablePagination";
import PageHeader from "@/components/PageHeader";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import {
  AuditLogFilters,
  AuditLogsTable,
  type AuditFilterValues,
} from "@/components/audit-logs/AuditLogSections";
import { Button } from "@/components/ui/button";
import { useAuditLogs, useAuditUsers } from "@/hooks/use-audit-logs";
import { usePagination } from "@/hooks/use-pagination";
import { usePeriodFilter } from "@/hooks/use-period-filter";
import { cn } from "@/lib/core/utils";

const PAGE_SIZE = 25;
const NO_FILTERS: AuditFilterValues = { userId: "ALL", record: "ALL", action: "ALL" };
const picked = (value: string) => (value === "ALL" ? undefined : value);

export default function AuditLogs() {
  const { page, setPage, resetPage } = usePagination();
  const [filters, setFilters] = useState(NO_FILTERS);
  const period = usePeriodFilter("all", { maxMonths: Infinity });

  const { data, isPending, isPlaceholderData, error, refetch, isRefetching } = useAuditLogs({
    page,
    pageSize: PAGE_SIZE,
    action: picked(filters.action),
    resourceType: picked(filters.record),
    userId: picked(filters.userId),
    startDate: period.validStartDate || undefined,
    endDate: period.validEndDate || undefined,
  });
  const { data: users = [] } = useAuditUsers();

  const logs = data?.logs ?? [];
  const total = data?.count ?? 0;
  const isFiltered = period.period !== "all" || Object.values(filters).some((v) => v !== "ALL");

  const clear = () => {
    setFilters(NO_FILTERS);
    period.selectPeriod("all");
    resetPage();
  };

  return (
    <div className="page-container animate-fade-in">
      <PageHeader title="Audit logs" />

      <AuditLogFilters
        values={filters}
        onChange={(patch) => {
          setFilters((f) => ({ ...f, ...patch }));
          resetPage();
        }}
        period={period}
        onPeriodChange={resetPage}
        users={users}
        onClear={clear}
        isFiltered={isFiltered}
      />

      <ErrorBanner
        error={error}
        fallbackMessage="Failed to load audit logs"
        onRetry={() => void refetch()}
        retrying={isRefetching}
      />

      {isPending ? (
        <TableSkeleton rows={5} />
      ) : error && !data ? null : logs.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title={isFiltered ? "Nothing matches these filters" : "No activity yet"}
          description={
            isFiltered
              ? "Change or clear a filter to see more."
              : "Actions taken across your business will show up here."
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
        <div className={cn("transition-opacity", isPlaceholderData && "opacity-50")}>
          <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
            {total.toLocaleString("en-IN")} {total === 1 ? "entry" : "entries"}, latest first
          </p>
          <AuditLogsTable logs={logs} />
          <TablePagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            totalPages={Math.ceil(total / PAGE_SIZE) || 1}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
