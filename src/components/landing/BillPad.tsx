"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn, formatCurrency } from "@/lib/core/utils";

const RATES = [5, 12, 18, 28] as const;

/** Tweens a rupee figure by writing to the DOM directly, so typing never re-renders the page. */
function Money({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from === value) {
      el.textContent = formatCurrency(value);
      shown.current = value;
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 420);
      const v = from + (value - from) * (1 - Math.pow(1 - p, 4));
      shown.current = v;
      el.textContent = formatCurrency(Math.round(v * 100) / 100);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {formatCurrency(value)}
    </span>
  );
}

const num = (s: string) => {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), 10_000_000) : 0;
};

/** Keeps a figure field to digits and one decimal point, so the total never silently reads ₹0. */
const figure = (s: string) => s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");

const field =
  "w-full min-h-11 border-0 border-b border-dashed border-input bg-transparent px-0 font-mono text-base tabular-nums text-foreground outline-none transition-colors focus:border-solid focus:border-accent sm:text-lg";

/** The hero's working bill. Saving tears the original away and leaves the carbon copy for the books. */
export function BillPad() {
  const id = useId();
  const [item, setItem] = useState("Steel utensil set");
  const [qty, setQty] = useState("2");
  const [rate, setRate] = useState("1500");
  const [gst, setGst] = useState<(typeof RATES)[number]>(12);
  const [torn, setTorn] = useState(false);
  const newBill = useRef<HTMLButtonElement>(null);
  const save = useRef<HTMLButtonElement>(null);

  const q = num(qty);
  const taxable = q * num(rate);
  const tax = (taxable * gst) / 100;
  const total = taxable + tax;
  const name = item.trim() || "Item";

  const tear = (next: boolean) => {
    setTorn(next);
    requestAnimationFrame(() => (next ? newBill : save).current?.focus({ preventScroll: true }));
  };

  return (
    <div className="relative grid grid-cols-[minmax(0,1fr)] pt-3">
      <div className="bb-stub absolute inset-x-0 top-0 z-20 h-3 rounded-t-sm" aria-hidden />
      <div
        data-torn={torn || undefined}
        aria-hidden={torn}
        inert={torn}
        className="bb-sheet relative z-10 self-start rounded-sm bg-card p-6 pt-9 text-foreground shadow-[0_40px_80px_-36px_hsl(222_47%_6%/0.85)] [grid-area:1/1] sm:p-10 sm:pt-12"
      >
        <div className="bb-perf absolute inset-x-0 top-0 h-4" aria-hidden />
        <header className="flex flex-col-reverse gap-5 border-b-2 border-primary pb-6">
          {/* Seller letterhead, as printed on a real bill book. */}
          <p className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
            Sharma Traders
          </p>
          <p className="flex flex-wrap justify-between gap-x-6 font-mono text-sm text-muted-foreground">
            <span>Tax invoice INV-000047</span>
            <span>Bill to Mehta Hardware</span>
          </p>
        </header>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_3rem_5.5rem] gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,1fr)_5rem_8rem] sm:gap-x-4">
          <label htmlFor={`${id}-item`} className="text-sm font-medium text-muted-foreground">
            Item
          </label>
          <label htmlFor={`${id}-qty`} className="text-sm font-medium text-muted-foreground">
            Qty
          </label>
          <label
            htmlFor={`${id}-rate`}
            className="text-right text-sm font-medium text-muted-foreground"
          >
            Rate ₹
          </label>
          <input
            id={`${id}-item`}
            value={item}
            maxLength={40}
            autoComplete="off"
            onChange={(e) => setItem(e.target.value)}
            className={cn(field, "font-sans")}
          />
          <input
            id={`${id}-qty`}
            inputMode="decimal"
            value={qty}
            maxLength={4}
            onChange={(e) => setQty(figure(e.target.value))}
            className={field}
          />
          <input
            id={`${id}-rate`}
            inputMode="decimal"
            value={rate}
            maxLength={6}
            onChange={(e) => setRate(figure(e.target.value))}
            className={cn(field, "text-right")}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span id={`${id}-gst`} className="text-sm font-medium text-muted-foreground">
            GST slab
          </span>
          <div role="radiogroup" aria-labelledby={`${id}-gst`} className="flex gap-1.5">
            {RATES.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={gst === r}
                onClick={() => setGst(r)}
                className={cn(
                  "min-h-11 min-w-12 rounded-md border px-2.5 font-mono text-sm tabular-nums transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 sm:min-h-9",
                  gst === r
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input text-foreground hover:bg-muted",
                )}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <dl aria-live="polite" className="mt-6 space-y-2 text-sm tabular-nums sm:text-base">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Taxable value</dt>
            <dd className="font-mono">
              <Money value={taxable} />
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">CGST {gst / 2}%</dt>
            <dd className="font-mono">
              <Money value={tax / 2} />
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">SGST {gst / 2}%</dt>
            <dd className="font-mono">
              <Money value={tax / 2} />
            </dd>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-x-4 border-t border-border pt-4">
            <dt className="text-sm font-medium text-foreground">Invoice total</dt>
            <dd
              className={cn(
                "ml-auto font-mono font-semibold tracking-tight text-accent",
                // Crore-scale totals step down a size so they stay on one line at 375px.
                total >= 1e7 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl",
              )}
            >
              <Money value={total} />
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">Sample data</span>
          <button
            ref={save}
            type="button"
            onClick={() => tear(true)}
            className="min-h-11 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[background-color,transform] duration-150 ease-out hover:bg-primary/90 active:scale-[0.97] motion-reduce:active:scale-100"
          >
            Save bill
          </button>
        </div>
      </div>
      {/* Carbon copy: what stays in the books once the original leaves with the customer. */}
      <div
        aria-hidden={!torn}
        inert={!torn}
        className="bb-copy relative flex flex-col rounded-sm bg-[hsl(217_84%_92%)] p-6 pt-9 text-primary [grid-area:1/1] sm:p-10 sm:pt-12"
      >
        <div className="bb-perf absolute inset-x-0 top-0 h-4" aria-hidden />
        <header className="flex flex-col-reverse gap-4 border-b-2 border-primary/40 pb-5">
          <h3 className="max-w-[18ch] text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-primary sm:text-3xl">
            The copy is already in your books.
          </h3>
          <p className="flex flex-wrap justify-between gap-x-6 font-mono text-sm">
            <span>Duplicate copy INV-000047</span>
            <span>Bill to Mehta Hardware</span>
          </p>
        </header>

        {/* Carbon impression of the original's lines, in the copy's lighter ink. */}
        <dl className="mt-5 space-y-1.5 text-sm tabular-nums text-primary/75 sm:text-base">
          {[
            [`${name} × ${q} @ ${formatCurrency(num(rate))}`, taxable],
            [`CGST ${gst / 2}%`, tax / 2],
            [`SGST ${gst / 2}%`, tax / 2],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="min-w-0 break-words">{k}</dt>
              <dd className="font-mono">{formatCurrency(v as number)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-primary/25 pt-2 font-semibold text-primary">
            <dt>Invoice total</dt>
            <dd className="font-mono">{formatCurrency(total)}</dd>
          </div>
        </dl>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
          {(
            [
              ["Stock", `${name} −${q}`],
              [
                "Mehta Hardware ledger",
                <span className="font-mono">+{formatCurrency(total)}</span>,
              ],
              ["Sales register", "INV-000047 added"],
              [
                "GST summary",
                <>
                  Output tax <span className="font-mono">+{formatCurrency(tax)}</span>
                </>,
              ],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="border-t border-primary/25 pt-3">
              <dt className="text-sm">{k}</dt>
              <dd className="mt-1 break-words text-base font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-auto pt-6 text-lg font-medium">Make the next one a real bill.</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm">Sample data</span>
          <span className="flex gap-3">
            <Link
              href="/?auth=signup"
              className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground transition-[background-color,transform] duration-150 ease-out hover:bg-accent/90 active:scale-[0.97] motion-reduce:active:scale-100"
            >
              Start free
            </Link>
            <button
              ref={newBill}
              type="button"
              onClick={() => tear(false)}
              className="min-h-11 rounded-md border border-primary px-4 text-sm font-semibold text-primary transition-[background-color,color,transform] duration-150 ease-out hover:bg-primary hover:text-primary-foreground active:scale-[0.97] motion-reduce:active:scale-100"
            >
              New bill
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
