"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  BookOpen,
  Boxes,
  FileSpreadsheet,
  FileText,
  Percent,
  ReceiptIndianRupee,
} from "lucide-react";
import { cn } from "@/lib/core/utils";
import { DayMark } from "@/components/landing/DayMark";

/** A card whose border and surface light up under the pointer. */
function Card({
  className,
  dark,
  title,
  body,
  children,
}: {
  className?: string;
  dark?: boolean;
  title: string;
  body: string;
  children: ReactNode;
}) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div
      onPointerMove={onMove}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border p-6 [--mx:50%] [--my:0%] sm:p-7",
        dark
          ? "border-primary-foreground/10 bg-[hsl(222_47%_11%)] text-primary-foreground"
          : "border-border bg-card text-foreground shadow-sm",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          dark
            ? "bg-[radial-gradient(420px_circle_at_var(--mx)_var(--my),hsl(217_84%_60%/0.18),transparent_60%)]"
            : "bg-[radial-gradient(420px_circle_at_var(--mx)_var(--my),hsl(217_84%_53%/0.08),transparent_60%)]",
        )}
      />
      <div aria-hidden className="relative min-h-40 flex-1">
        {children}
      </div>
      <h3
        className={cn(
          "relative mt-6 text-lg font-semibold tracking-tight",
          dark ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          "relative mt-1.5 max-w-[42ch] text-sm leading-relaxed",
          dark ? "text-primary-foreground/70" : "text-muted-foreground",
        )}
      >
        {body}
      </p>
    </div>
  );
}

const BOOKS = [
  { icon: Boxes, label: "Stock register", short: "Stock" },
  { icon: BookOpen, label: "Party ledger", short: "Ledger" },
  { icon: FileSpreadsheet, label: "Sales register", short: "Register" },
  { icon: Percent, label: "GST summary", short: "GST" },
  { icon: FileText, label: "Branded PDF", short: "PDF" },
];

/** One bill on the left, beams carrying it into each book on the right. */
function Beams() {
  const ys = [30, 75, 120, 165, 210];
  return (
    <div className="relative h-full min-h-[15rem]">
      <svg
        viewBox="0 0 520 240"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="bb-beam" x1="0" x2="1">
            <stop offset="0" stopColor="hsl(217 84% 60%)" stopOpacity="0" />
            <stop offset="0.5" stopColor="hsl(210 100% 80%)" />
            <stop offset="1" stopColor="hsl(217 84% 60%)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ys.map((y, i) => {
          const d = `M 150 120 C 260 120, 260 ${y}, 360 ${y}`;
          return (
            <g key={y}>
              <path d={d} fill="none" stroke="hsl(0 0% 100% / 0.12)" strokeWidth="1.5" />
              <path
                d={d}
                fill="none"
                stroke="url(#bb-beam)"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength={100}
                className="bb-beam"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            </g>
          );
        })}
      </svg>
      <div className="absolute left-0 top-1/2 w-[30%] -translate-y-1/2 rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-3 backdrop-blur">
        <ReceiptIndianRupee className="h-5 w-5 text-accent" />
        <p className="mt-2 font-mono text-[10px] text-primary-foreground/70 sm:text-xs">
          INV-000047
        </p>
        <p className="font-mono text-sm font-semibold sm:text-base">₹3,360.00</p>
      </div>
      <ul className="absolute inset-y-0 right-0 flex w-[32%] flex-col justify-between py-1">
        {BOOKS.map((b, i) => (
          <li
            key={b.label}
            className="bb-book flex items-center gap-2 rounded-lg border border-primary-foreground/10 bg-primary-foreground/[0.05] px-2.5 py-1.5 text-xs font-medium"
            style={{ animationDelay: `${i * 0.35 + 0.9}s` }}
          >
            <b.icon className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate sm:hidden">{b.short}</span>
            <span className="hidden truncate sm:inline">{b.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** CGST and SGST split out of the taxable value. */
function GstSplit() {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      {[
        ["Taxable value", "₹3,000.00", "100%", "bg-primary"],
        ["CGST 6%", "₹180.00", "36%", "bg-accent"],
        ["SGST 6%", "₹180.00", "36%", "bg-accent/60"],
      ].map(([label, amount, width, colour], i) => (
        <div key={label}>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-mono font-medium">{amount}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-muted">
            <div
              className={cn("bb-fill h-2 rounded-full", colour)}
              style={{ width, animationDelay: `${i * 200}ms` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** On-hand stock counting down as bills go out, with the low-stock flag. */
function StockCount() {
  const [n, setN] = useState(18);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setN((v) => (v <= 6 ? 18 : v - 2)), 1100);
    return () => window.clearInterval(t);
  }, []);
  const low = n <= 10;
  return (
    <div className="flex h-full items-center justify-between gap-4">
      <div>
        <p className="text-xs text-muted-foreground">Copper bottle · on hand</p>
        <p key={n} className="bb-swap font-mono text-5xl font-semibold tabular-nums tracking-tight">
          {n}
        </p>
        <span
          className={cn(
            "mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
            low ? "bg-status-overdue/10 text-status-overdue" : "bg-muted text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              low ? "animate-pulse bg-status-overdue" : "bg-muted-foreground",
            )}
          />
          {low ? "Below minimum 10" : "Minimum 10"}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className={cn(
              "h-7 w-7 rounded-md border transition-all duration-500",
              i < Math.ceil(n / 2)
                ? "border-primary/30 bg-primary/10"
                : "scale-75 border-dashed border-border opacity-50",
            )}
          />
        ))}
      </div>
    </div>
  );
}

/** A party's running balance drawn as a line. */
function LedgerLine() {
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full overflow-visible">
      {[30, 60, 90].map((y) => (
        <line
          key={y}
          x1="0"
          x2="260"
          y1={y}
          y2={y}
          className="stroke-border"
          strokeDasharray="3 4"
        />
      ))}
      <path
        d="M0 96 L40 88 L80 92 L120 64 L160 70 L200 40 L240 30"
        fill="none"
        className="bb-draw-line stroke-accent"
        strokeWidth="2.5"
        strokeLinejoin="round"
        pathLength={1}
      />
      <circle cx="240" cy="30" r="5" className="bb-pop fill-accent" />
      <text x="168" y="20" className="fill-foreground font-mono text-[11px] font-semibold">
        ₹16,350 Dr
      </text>
    </svg>
  );
}

/** Register exports stacking up. */
function Exports() {
  return (
    <div className="flex h-full items-center justify-center gap-3">
      {[
        ["CSV", "-rotate-6"],
        ["PDF", "rotate-0 -translate-y-2"],
        ["Excel", "rotate-6"],
      ].map(([label, tilt], i) => (
        <div key={label} className={tilt}>
          <div
            className="bb-rise flex h-24 w-20 flex-col justify-between rounded-lg border border-border bg-card p-2.5 shadow-md"
            style={{ animationDelay: `${i * 160}ms` }}
          >
            <FileSpreadsheet className="h-5 w-5 text-accent" />
            <div className="space-y-1">
              <div className="h-1 rounded bg-muted" />
              <div className="h-1 w-2/3 rounded bg-muted" />
            </div>
            <p className="font-mono text-xs font-semibold">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const AUDIT = [
  "Ravi finalised INV-000047",
  "Stock adjusted: Brass lamp −2",
  "Meena recorded REC-000031",
  "Credit note CN-000004 issued",
  "Role group “Counter” updated",
  "Ravi exported the sales register",
];

/** Audit entries scrolling past. */
function AuditTicker() {
  return (
    <div className="relative h-44 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]">
      <ul className="bb-scroll-up space-y-2 motion-reduce:animate-none">
        {[...AUDIT, ...AUDIT].map((a, i) => (
          <li
            key={i}
            className="flex items-center gap-2 rounded-lg border border-primary-foreground/10 bg-primary-foreground/[0.05] px-3 py-2 text-xs"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {a}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Bento of what one bill touches; visuals start when the grid scrolls into view. */
export function LandingBento() {
  const root = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="border-b border-border bg-muted/40 py-20 lg:py-28">
      <div className="marketing-container">
        <div className="max-w-3xl">
          <DayMark hour="noon" time="11:30 am" label="The first bill of the day" />
          <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl">
            Everything one bill touches.
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Save once. Stock, ledgers, registers and GST all move with it. Sample data.
          </p>
        </div>

        <div
          data-inview={inView || undefined}
          className="bb-bento mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6"
        >
          <Card
            dark
            className="md:col-span-2 lg:col-span-4 lg:row-span-2"
            title="One bill, every book"
            body="Saving INV-000047 posts to stock, the party’s ledger, the sales register and the GST summary, and makes the branded PDF."
          >
            <Beams />
          </Card>
          <Card
            className="lg:col-span-2"
            title="GST works itself out"
            body="CGST and SGST inside the state, IGST across it, worked out line by line."
          >
            <GstSplit />
          </Card>
          <Card
            className="lg:col-span-2"
            title="Stock drops as you bill"
            body="Batch-wise stock falls with every sale, and low-stock alerts say what to reorder."
          >
            <StockCount />
          </Card>
          <Card
            className="lg:col-span-2"
            title="Ledgers stay current"
            body="Every party’s balance updates the moment a bill or receipt is saved."
          >
            <LedgerLine />
          </Card>
          <Card
            className="lg:col-span-2"
            title="Registers, ready to send"
            body="Nine registers export as CSV, PDF or Excel for your accountant."
          >
            <Exports />
          </Card>
          <Card
            dark
            className="md:col-span-2 lg:col-span-2"
            title="Every change, on record"
            body="The audit log shows who did what and when."
          >
            <AuditTicker />
          </Card>
        </div>
      </div>
    </section>
  );
}
