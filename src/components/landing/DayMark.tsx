import { CloudSun, Moon, Sun, Sunrise, Sunset, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/core/utils";

/** The page tells one day at Sharma Traders; each section opens at its hour. */
const HOURS = {
  morning: { icon: Sunrise, tint: "text-amber-500" },
  noon: { icon: Sun, tint: "text-amber-500" },
  afternoon: { icon: CloudSun, tint: "text-amber-500" },
  evening: { icon: Sunset, tint: "text-orange-500" },
  night: { icon: Moon, tint: "text-accent" },
} satisfies Record<string, { icon: LucideIcon; tint: string }>;

export function DayMark({
  time,
  label,
  hour,
  onDark,
  className,
}: {
  time: string;
  label: string;
  hour: keyof typeof HOURS;
  onDark?: boolean;
  className?: string;
}) {
  const { icon: Icon, tint } = HOURS[hour];
  return (
    <p
      className={cn(
        "mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm",
        onDark
          ? "border-primary-foreground/15 bg-primary-foreground/[0.06] text-primary-foreground/80"
          : "border-border bg-card text-muted-foreground shadow-sm",
        className,
      )}
    >
      <Icon className={cn("h-4 w-4", tint)} aria-hidden />
      <span
        className={cn(
          "font-mono font-medium",
          onDark ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {time}
      </span>
      <span aria-hidden>·</span>
      {label}
    </p>
  );
}
