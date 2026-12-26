import { useState } from "react";
import { useDateRange } from "@/hooks/use-date-range";
import { getPeriodDates, type PeriodId } from "@/lib/core/period-presets";

/** A named period (this month, last quarter…) or custom dates, on top of `useDateRange`. */
export function usePeriodFilter(
  defaultPeriod: Exclude<PeriodId, "custom">,
  { maxMonths }: { maxMonths?: number } = {},
) {
  const [period, setPeriod] = useState<PeriodId>(defaultPeriod);
  const initial = getPeriodDates(defaultPeriod);
  const range = useDateRange({
    defaultStartDate: initial.startDate,
    defaultEndDate: initial.endDate,
    maxMonths,
  });

  const selectPeriod = (id: PeriodId) => {
    setPeriod(id);
    // Custom starts from the dates already on screen.
    if (id === "custom") return;
    const next = getPeriodDates(id);
    range.setStartDate(next.startDate);
    range.setEndDate(next.endDate);
  };

  return { ...range, period, selectPeriod };
}
