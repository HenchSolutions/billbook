import { DayMark } from "@/components/landing/DayMark";
import { StatesScene } from "@/components/landing/StoryScenes";

/** A type-only band of the Indian billing details BillBook handles, set as a ruled specimen list. */
const DETAILS: { token: string[]; caption: string; mono?: boolean }[] = [
  { token: ["₹12,48,000.00"], caption: "Amounts grouped in lakh and crore", mono: true },
  { token: ["CGST", "SGST", "IGST"], caption: "Each tax worked out on the bill" },
  {
    token: ["27AAKFS2041R1ZQ"],
    caption: "GSTIN, PAN, HSN and IFSC as everyday fields",
    mono: true,
  },
  { token: ["FY 2026-27"], caption: "Invoice numbering by financial year", mono: true },
  { token: ["PDF", "WhatsApp"], caption: "Finalised invoices, shared the way customers ask" },
];

export function LandingDetails() {
  return (
    <section className="relative overflow-hidden bg-[hsl(222_47%_12%)] py-20 text-primary-foreground lg:py-28">
      <div className="marketing-container relative grid gap-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-20">
        <div>
          <DayMark onDark hour="evening" time="6:30 pm" label="Orders from other states" />
          <h2 className="max-w-[14ch] text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-primary-foreground sm:text-5xl">
            Made for the way India bills.
          </h2>
          <p className="mt-6 text-sm text-primary-foreground/60">All values shown are samples.</p>
          <div className="mt-10 max-w-[22rem]">
            <StatesScene />
          </div>
        </div>
        <dl>
          {DETAILS.map((d) => (
            <div
              key={d.caption}
              className="relative grid gap-x-10 gap-y-2 border-t border-primary-foreground/15 py-6 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:items-baseline"
            >
              {/* A blue rule that grows as the row scrolls through view (browsers that support it). */}
              <span
                aria-hidden
                className="bb-scroll-rule absolute inset-x-0 -top-px h-px bg-accent"
              />
              <dt
                className={`flex flex-wrap gap-x-3 text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-tight tracking-[-0.03em] text-primary-foreground ${d.mono ? "font-mono" : ""}`}
              >
                {d.token.map((t, i) => (
                  // Each name keeps its separator, so a line never breaks after a dot.
                  <span key={t} className="whitespace-nowrap">
                    {t}
                    {i < d.token.length - 1 && (
                      <span className="ml-3 text-primary-foreground/40" aria-hidden>
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </dt>
              <dd className="text-primary-foreground/70">{d.caption}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
