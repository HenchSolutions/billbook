import { RotateCcw } from "lucide-react";
import { FilterSelect } from "@/components/FilterSelect";
import { PeriodCustomDates, PeriodSelect } from "@/components/PeriodFilter";
import { Button } from "@/components/ui/button";
import { ACTION_FILTER_OPTIONS, RECORD_FILTER_OPTIONS } from "@/constants/audit";
import { cn } from "@/lib/core/utils";
import type { usePeriodFilter } from "@/hooks/use-period-filter";
import type { PeriodId } from "@/lib/core/period-presets";
import type { AuditLogUser } from "@/types/audit-log";

const PERIODS: readonly PeriodId[] = [
  "all",
  "today",
  "last_7",
  "last_30",
  "this_month",
  "last_month",
  "custom",
];

export interface AuditFilterValues {
  userId: string;
  record: string;
  action: string;
}

interface AuditLogFiltersProps {
  values: AuditFilterValues;
  onChange: (patch: Partial<AuditFilterValues>) => void;
  period: ReturnType<typeof usePeriodFilter>;
  onPeriodChange: () => void;
  users: AuditLogUser[];
  onClear: () => void;
  isFiltered: boolean;
}

export function AuditLogFilters({
  values,
  onChange,
  period,
  onPeriodChange,
  users,
  onClear,
  isFiltered,
}: AuditLogFiltersProps) {
  return (
    <div className="mb-4 space-y-3 rounded-lg border bg-card p-3 shadow-sm sm:p-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
        <PeriodSelect periods={PERIODS} filter={period} onChange={onPeriodChange} />
        <FilterSelect
          label="Person"
          value={values.userId}
          onChange={(userId) => onChange({ userId })}
          options={[
            { value: "ALL", label: "Everyone" },
            ...users.map((u) => ({ value: String(u.id), label: u.name })),
          ]}
        />
        <FilterSelect
          label="Record"
          value={values.record}
          onChange={(record) => onChange({ record })}
          options={RECORD_FILTER_OPTIONS}
        />
        <FilterSelect
          label="Action"
          value={values.action}
          onChange={(action) => onChange({ action })}
          options={ACTION_FILTER_OPTIONS}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "col-span-2 justify-self-end lg:col-span-1",
            !isFiltered && "hidden lg:inline-flex",
          )}
          onClick={onClear}
          disabled={!isFiltered}
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Clear
        </Button>
      </div>
      <PeriodCustomDates filter={period} onChange={onPeriodChange} className="sm:max-w-md" />
    </div>
  );
}
