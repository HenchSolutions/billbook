import { getIndianFinancialYearStartIsoDate, toISODateString } from "@/lib/core/date";

export type PeriodId =
  | "all"
  | "today"
  | "last_7"
  | "last_30"
  | "this_month"
  | "last_month"
  | "this_quarter"
  | "last_quarter"
  | "this_fy"
  | "last_fy"
  | "custom";

export const PERIOD_LABELS: Record<PeriodId, string> = {
  all: "All time",
  today: "Today",
  last_7: "Last 7 days",
  last_30: "Last 30 days",
  this_month: "This month",
  last_month: "Last month",
  this_quarter: "This quarter",
  last_quarter: "Last quarter",
  this_fy: "This financial year",
  last_fy: "Last financial year",
  custom: "Custom dates",
};

/** First and last day of a period. Current periods end today; "all" has no dates. */
export function getPeriodDates(
  id: Exclude<PeriodId, "custom">,
  now: Date = new Date(),
): { startDate: string; endDate: string } {
  const y = now.getFullYear();
  const m = now.getMonth();
  const quarterStart = m - (m % 3);
  const range = (start: Date, end: Date = now) => ({
    startDate: toISODateString(start),
    endDate: toISODateString(end),
  });

  switch (id) {
    case "all":
      return { startDate: "", endDate: "" };
    case "today":
      return range(now);
    case "last_7":
      return range(new Date(y, m, now.getDate() - 6));
    case "last_30":
      return range(new Date(y, m, now.getDate() - 29));
    case "this_month":
      return range(new Date(y, m, 1));
    case "last_month":
      return range(new Date(y, m - 1, 1), new Date(y, m, 0));
    case "this_quarter":
      return range(new Date(y, quarterStart, 1));
    case "last_quarter":
      return range(new Date(y, quarterStart - 3, 1), new Date(y, quarterStart, 0));
    case "this_fy":
      return { startDate: getIndianFinancialYearStartIsoDate(now), endDate: toISODateString(now) };
    case "last_fy": {
      const fyYear = m >= 3 ? y : y - 1;
      return range(new Date(fyYear - 1, 3, 1), new Date(fyYear, 2, 31));
    }
  }
}
