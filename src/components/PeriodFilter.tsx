import DateRangePicker from "@/components/DateRangePicker";
import { FilterSelect } from "@/components/FilterSelect";
import type { usePeriodFilter } from "@/hooks/use-period-filter";
import { PERIOD_LABELS, type PeriodId } from "@/lib/core/period-presets";

interface PeriodFilterProps {
  periods: readonly PeriodId[];
  filter: ReturnType<typeof usePeriodFilter>;
  onChange?: () => void;
  className?: string;
}

export function PeriodSelect({ periods, filter, onChange, className }: PeriodFilterProps) {
  return (
    <FilterSelect
      label="Period"
      className={className}
      value={filter.period}
      onChange={(id) => {
        filter.selectPeriod(id as PeriodId);
        onChange?.();
      }}
      options={periods.map((id) => ({ value: id, label: PERIOD_LABELS[id] }))}
    />
  );
}

/** From and To pickers, shown only while "Custom dates" is selected. */
export function PeriodCustomDates({
  filter,
  onChange,
  className,
}: Omit<PeriodFilterProps, "periods">) {
  if (filter.period !== "custom") return null;
  return (
    <DateRangePicker
      layout="inline"
      className={className}
      startDate={filter.startDate}
      endDate={filter.endDate}
      onStartDateChange={(v) => {
        filter.setStartDate(v);
        onChange?.();
      }}
      onEndDateChange={(v) => {
        filter.setEndDate(v);
        onChange?.();
      }}
      error={filter.error}
    />
  );
}
