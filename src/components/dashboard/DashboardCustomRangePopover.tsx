"use client";

import { Calendar } from "lucide-react";
import DateRangePicker from "@/components/DateRangePicker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatAppDateOnlyFromYmd } from "@/lib/core/date";
import { cn } from "@/lib/core/utils";
import { MAX_REPORT_DATE_RANGE_MONTHS } from "@/constants";

export interface DashboardCustomRangeFields {
  startDate: string;
  endDate: string;
  setStartDate: (v: string) => void;
  setEndDate: (v: string) => void;
  error: string | null;
}

interface DashboardCustomRangePopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customRange: DashboardCustomRangeFields;
  /** Highlights trigger when custom period is active */
  isCustomPeriod: boolean;
  /** Called when the popover opens. typically switch dashboard to custom scope */
  onActivateCustom: () => void;
  /** Applied when the popover opens (e.g. prefill FY start → today if dates are empty) */
  seedOnOpen?: () => void;
  align?: "start" | "center" | "end";
  /** Optional class on the icon trigger for layout (e.g. chart vs KPI toolbar) */
  triggerClassName?: string;
}

export function DashboardCustomRangePopover({
  open,
  onOpenChange,
  customRange,
  isCustomPeriod,
  onActivateCustom,
  seedOnOpen,
  align = "end",
  triggerClassName,
}: DashboardCustomRangePopoverProps) {
  const { startDate, endDate, error } = customRange;
  const label =
    isCustomPeriod && startDate && endDate && !error
      ? `${formatAppDateOnlyFromYmd(startDate)} – ${formatAppDateOnlyFromYmd(endDate)}`
      : "Custom range";

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (next) {
          seedOnOpen?.();
          onActivateCustom();
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Choose start and end dates"
          aria-pressed={isCustomPeriod}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            isCustomPeriod
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
            triggerClassName,
          )}
        >
          <Calendar className="h-3.5 w-3.5" aria-hidden />
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(calc(100vw-2rem),380px)] p-3 sm:w-auto" align={align}>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Period (max {MAX_REPORT_DATE_RANGE_MONTHS} months)
        </p>
        <DateRangePicker
          startDate={customRange.startDate}
          endDate={customRange.endDate}
          onStartDateChange={customRange.setStartDate}
          onEndDateChange={customRange.setEndDate}
          error={customRange.error}
          compact
          autoFocusCalendar={false}
        />
      </PopoverContent>
    </Popover>
  );
}
