import type { CSSProperties, ReactNode } from "react";
import {
  BarChart3,
  Boxes,
  FileText,
  Home,
  Lock,
  Receipt,
  ScrollText,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { cn } from "@/lib/core/utils";

const row = (i: number) => ({ "--i": i }) as CSSProperties;

const NAV: Array<{ label: string; icon: LucideIcon }> = [
  { label: "Dashboard", icon: Home },
  { label: "Invoices", icon: FileText },
  { label: "Receipts", icon: Receipt },
  { label: "Parties", icon: Users },
  { label: "Stock", icon: Boxes },
  { label: "Reports", icon: BarChart3 },
  { label: "Audit logs", icon: ScrollText },
];

/** App-like frame used for every product demo on the landing page. Always decorative. */
export function AppWindow({
  title,
  active,
  children,
  className,
}: {
  title: string;
  active: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-background text-foreground",
        className,
      )}
    >
      {/* Window bar: makes the demo read as the real app in a browser. */}
      <div className="flex items-center gap-3 border-b border-border bg-muted/70 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[hsl(0_80%_68%)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[hsl(40_90%_62%)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[hsl(140_50%_55%)]" />
        </div>
        <div className="mx-auto flex h-6 w-full max-w-xs items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 text-[11px] text-muted-foreground">
          <Lock className="h-3 w-3" />
          BillBook · {title}
        </div>
        <span className="w-12" />
      </div>
      <div className="flex min-h-[20rem]">
        <aside className="hidden w-44 shrink-0 bg-sidebar p-3 text-sidebar-foreground sm:block">
          <div className="mb-4 flex items-center gap-2 whitespace-nowrap px-1 pt-1 text-sm font-semibold">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent text-[11px] font-bold text-accent-foreground">
              ST
            </span>
            Sharma Traders
          </div>
          <ul className="space-y-0.5">
            {NAV.map((n) => (
              <li
                key={n.label}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm",
                  n.label === active
                    ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80",
                )}
              >
                <n.icon className="h-4 w-4 shrink-0" />
                {n.label}
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-3 sm:px-5">
            <p className="text-lg font-bold tracking-tight">{title}</p>
            <div className="flex items-center gap-2">
              <span className="hidden h-8 items-center gap-2 rounded-md border border-border px-2.5 text-xs text-muted-foreground md:flex">
                <Search className="h-3.5 w-3.5" />
                Search actions
                <kbd className="rounded border border-border bg-muted px-1 font-sans text-[10px]">
                  ⌘K
                </kbd>
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                Sample data
              </span>
              <span className="hidden h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground sm:flex">
                RS
              </span>
            </div>
          </div>
          <div className="p-3 sm:p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Table({ children }: { children: ReactNode }) {
  return (
    <div className="data-table-container table-density-compact">
      <table className="data-table">{children}</table>
    </div>
  );
}

const th = "data-table-th";
const td = "data-table-td";

const INVOICES = [
  ["INV-000047", "Mehta Hardware", "30 Oct", "₹3,360.00"],
  ["INV-000046", "Kulkarni Stores", "29 Oct", "₹12,480.00"],
  ["INV-000045", "Mehta Hardware", "28 Oct", "₹6,210.00"],
  ["INV-000044", "Rane Traders", "27 Oct", "₹880.00"],
  ["INV-000043", "Patil Agencies", "26 Oct", "₹21,300.00"],
];

/** Day 1: invoices going out, mostly finalised. */
export function ScreenNewInvoices({ rows = 5 }: { rows?: number }) {
  const statuses = ["FINAL", "FINAL", "FINAL", "FINAL", "FINAL"];
  return (
    <Table>
      <thead>
        <tr>
          <th className={th}>Invoice</th>
          <th className={th}>Party</th>
          <th className={cn(th, "hidden sm:table-cell")}>Date</th>
          <th className={cn(th, "data-table-col-numeric")}>Amount</th>
          <th className={cn(th, "hidden sm:table-cell")}>Status</th>
        </tr>
      </thead>
      <tbody>
        {INVOICES.slice(0, rows).map(([no, party, date, amt], i) => (
          <tr key={no} className="data-table-row bb-row" style={row(i)}>
            <td className={cn(td, "financial-id")}>{no}</td>
            <td className={td}>{party}</td>
            <td className={cn(td, "hidden whitespace-nowrap text-muted-foreground sm:table-cell")}>
              {date}
            </td>
            <td className={cn(td, "data-table-col-numeric font-medium")}>{amt}</td>
            <td className={cn(td, "hidden sm:table-cell")}>
              <StatusBadge status={statuses[i] ?? "FINAL"} />
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

/** Day 8: receipts have landed; balances and statuses have moved. */
export function ScreenSettledInvoices() {
  const settled = [
    ["INV-000047", "Mehta Hardware", "₹3,360.00", "₹0.00", "PAID"],
    ["INV-000046", "Kulkarni Stores", "₹12,480.00", "₹4,480.00", "PARTIAL"],
    ["INV-000045", "Mehta Hardware", "₹6,210.00", "₹0.00", "PAID"],
    ["INV-000044", "Rane Traders", "₹880.00", "₹880.00", "OVERDUE"],
    ["INV-000043", "Patil Agencies", "₹21,300.00", "₹0.00", "PAID"],
  ];
  return (
    <div className="space-y-4">
      <div
        className="bb-row flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm"
        style={row(0)}
      >
        <span className="min-w-0 truncate">
          <span className="financial-id">REC-000031</span> recorded, allocated to 2 invoices
        </span>
        <span className="shrink-0 font-semibold tabular-nums">₹9,570.00</span>
      </div>
      <Table>
        <thead>
          <tr>
            <th className={th}>Invoice</th>
            <th className={th}>Party</th>
            <th className={cn(th, "data-table-col-numeric hidden sm:table-cell")}>Amount</th>
            <th className={cn(th, "data-table-col-numeric")}>Balance due</th>
            <th className={th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {settled.map(([no, party, amt, due, st], i) => (
            <tr key={no} className="data-table-row bb-row" style={row(i + 1)}>
              <td className={cn(td, "financial-id")}>{no}</td>
              <td className={td}>{party}</td>
              <td className={cn(td, "data-table-col-numeric hidden sm:table-cell")}>{amt}</td>
              <td
                className={cn(
                  td,
                  "data-table-col-numeric font-medium",
                  st === "OVERDUE" && "text-destructive",
                )}
              >
                {due}
              </td>
              <td className={td}>
                <StatusBadge status={st} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

/** Day 15: stock moved with every sale; a low-stock alert has fired. */
export function ScreenStock() {
  const items = [
    ["Steel utensil set", "46 nos", "Minimum 10", ""],
    ["Copper bottle", "6 nos", "Minimum 15", "Low"],
    ["Brass lamp", "112 nos", "Minimum 20", ""],
    ["Cotton towel", "9 nos", "Minimum 12", "Low"],
  ];
  return (
    <div className="space-y-4">
      <div
        className="bb-row rounded-lg border border-status-pending/40 bg-status-pending/10 px-4 py-3 text-sm text-status-pending-fg"
        style={row(0)}
      >
        2 items at or below their minimum stock
      </div>
      <Table>
        <thead>
          <tr>
            <th className={th}>Item</th>
            <th className={cn(th, "data-table-col-numeric")}>On hand</th>
            <th className={cn(th, "hidden sm:table-cell")}>Minimum</th>
            <th className={th} />
          </tr>
        </thead>
        <tbody>
          {items.map(([name, qty, min, flag], i) => (
            <tr key={name} className="data-table-row bb-row" style={row(i + 1)}>
              <td className={td}>{name}</td>
              <td className={cn(td, "data-table-col-numeric font-medium")}>{qty}</td>
              <td className={cn(td, "hidden text-muted-foreground sm:table-cell")}>{min}</td>
              <td className={cn(td, "font-medium text-destructive")}>{flag}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

/** Month-end: the register is complete and ready to hand over. */
export function ScreenRegister() {
  const lines = [
    ["30 Oct", "INV-000047", "Mehta Hardware", "₹3,360.00"],
    ["29 Oct", "INV-000046", "Kulkarni Stores", "₹12,480.00"],
    ["28 Oct", "INV-000045", "Mehta Hardware", "₹6,210.00"],
  ];
  return (
    <div className="space-y-4">
      <div className="bb-row flex flex-wrap items-center justify-between gap-3" style={row(0)}>
        <span className="rounded-md border border-border px-3 py-1.5 text-sm tabular-nums">
          1 Oct 2026 to 31 Oct 2026
        </span>
        <span className="flex gap-2 text-sm">
          {["CSV", "PDF", "Excel"].map((f) => (
            <span
              key={f}
              className="rounded-md border border-border bg-background px-3 py-1.5 font-medium"
            >
              {f}
            </span>
          ))}
        </span>
      </div>
      <Table>
        <thead>
          <tr>
            <th className={th}>Date</th>
            <th className={th}>Invoice</th>
            <th className={cn(th, "hidden sm:table-cell")}>Party</th>
            <th className={cn(th, "data-table-col-numeric")}>Total</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(([d, no, party, amt], i) => (
            <tr key={no} className="data-table-row bb-row" style={row(i + 1)}>
              <td className={cn(td, "whitespace-nowrap text-muted-foreground")}>{d}</td>
              <td className={cn(td, "financial-id")}>{no}</td>
              <td className={cn(td, "hidden sm:table-cell")}>{party}</td>
              <td className={cn(td, "data-table-col-numeric font-medium")}>{amt}</td>
            </tr>
          ))}
          <tr className="bb-row bg-muted/40 font-semibold" style={row(4)}>
            <td className={td} colSpan={3}>
              Total, 47 invoices
            </td>
            <td className={cn(td, "data-table-col-numeric")}>₹4,82,650.00</td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}

/** Customer ledger with a running balance. */
export function ScreenLedger() {
  const lines = [
    ["12 Oct", "Invoice INV-000041", "12,480.00", "", "12,480.00"],
    ["19 Oct", "Receipt REC-000028", "", "8,000.00", "4,480.00"],
    ["27 Oct", "Invoice INV-000044", "880.00", "", "5,360.00"],
    ["30 Oct", "Invoice INV-000047", "3,360.00", "", "8,720.00"],
  ];
  return (
    <Table>
      <thead>
        <tr>
          <th className={cn(th, "hidden sm:table-cell")}>Date</th>
          <th className={th}>Entry</th>
          <th className={cn(th, "data-table-col-numeric hidden sm:table-cell")}>Debit</th>
          <th className={cn(th, "data-table-col-numeric hidden sm:table-cell")}>Credit</th>
          <th className={cn(th, "data-table-col-numeric")}>Balance</th>
        </tr>
      </thead>
      <tbody>
        {lines.map(([d, e, dr, cr, bal], i) => (
          <tr key={e} className="data-table-row bb-row" style={row(i)}>
            <td className={cn(td, "hidden whitespace-nowrap text-muted-foreground sm:table-cell")}>
              {d}
            </td>
            <td className={cn(td, "whitespace-normal")}>{e}</td>
            <td className={cn(td, "data-table-col-numeric hidden text-destructive sm:table-cell")}>
              {dr}
            </td>
            <td className={cn(td, "data-table-col-numeric hidden text-status-paid sm:table-cell")}>
              {cr}
            </td>
            <td className={cn(td, "data-table-col-numeric font-medium")}>{bal}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

/** GST summary for a period. */
export function ScreenGst() {
  const lines = [
    ["Taxable value", "4,82,650.00"],
    ["CGST", "24,380.00"],
    ["SGST", "24,380.00"],
    ["IGST", "9,120.00"],
  ];
  return (
    <Table>
      <thead>
        <tr>
          <th className={th}>October 2026</th>
          <th className={cn(th, "data-table-col-numeric")}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {lines.map(([k, v], i) => (
          <tr key={k} className="data-table-row bb-row" style={row(i)}>
            <td className={td}>{k}</td>
            <td className={cn(td, "data-table-col-numeric")}>{v}</td>
          </tr>
        ))}
        <tr className="bb-row bg-muted/40 font-semibold" style={row(4)}>
          <td className={td}>Total tax</td>
          <td className={cn(td, "data-table-col-numeric")}>₹57,880.00</td>
        </tr>
      </tbody>
    </Table>
  );
}
