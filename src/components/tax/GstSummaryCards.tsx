import type { LucideIcon } from "lucide-react";
import { ChartColumnIncreasing, Scale, ShoppingCart } from "lucide-react";
import { cn, formatCurrency } from "@/lib/core/utils";
import type { GSTSummaryData, GSTTotals } from "@/types/tax";

const taxOf = (t: GSTTotals) =>
  Math.round((Number(t.totalCgst) + Number(t.totalSgst) + Number(t.totalIgst)) * 100) / 100;

function GstCard({
  title,
  hint,
  amount,
  parts,
  icon: Icon,
  accent,
  iconClass,
}: {
  title: string;
  hint: string;
  amount: number;
  parts?: GSTTotals;
  icon: LucideIcon;
  accent: string;
  iconClass: string;
}) {
  return (
    <div className={cn("rounded-lg border border-t-[3px] bg-card p-4 shadow-sm sm:p-5", accent)}>
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white",
            iconClass,
          )}
          aria-hidden
        >
          <Icon className="h-5 w-5" strokeWidth={1.85} />
        </div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight">
        {formatCurrency(amount)}
      </p>
      {parts ? (
        <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-xs">
          {(
            [
              ["CGST", parts.totalCgst],
              ["SGST", parts.totalSgst],
              ["IGST", parts.totalIgst],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="break-words font-medium tabular-nums">{formatCurrency(value)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <p
        className={cn(
          "text-xs text-muted-foreground",
          parts ? "mt-2" : "mt-3 border-t border-border/60 pt-3",
        )}
      >
        {hint}
      </p>
    </div>
  );
}

export function GstSummaryCards({ data }: { data: GSTSummaryData }) {
  const net = Math.round((taxOf(data) - taxOf(data.input)) * 100) / 100;

  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
      <GstCard
        title="Tax on sales"
        hint="Sales less sales returns"
        amount={taxOf(data)}
        parts={data}
        icon={ChartColumnIncreasing}
        accent="border-t-primary"
        iconClass="bg-primary"
      />
      <GstCard
        title="Tax on purchases"
        hint="Purchases less purchase returns"
        amount={taxOf(data.input)}
        parts={data.input}
        icon={ShoppingCart}
        accent="border-t-chart-3"
        iconClass="bg-chart-3"
      />
      <GstCard
        title={net < 0 ? "Purchase tax above sales tax" : "Sales tax above purchase tax"}
        hint="A rough guide to what you owe. The amount on your return can differ: CGST, SGST and IGST have their own set-off rules, and not every purchase earns credit."
        amount={Math.abs(net)}
        icon={Scale}
        accent={net < 0 ? "border-t-status-paid" : "border-t-accent"}
        iconClass={net < 0 ? "bg-status-paid" : "bg-accent"}
      />
    </div>
  );
}
