import {
  BookOpen,
  Boxes,
  FileSpreadsheet,
  FileText,
  History,
  IndianRupee,
  Percent,
  ReceiptIndianRupee,
  ScrollText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/** Real capabilities only (PRODUCT.md); this strip stands where a logo wall would, without inventing customers. */
const ITEMS: { icon: LucideIcon; label: string }[] = [
  { icon: Percent, label: "CGST · SGST · IGST" },
  { icon: FileText, label: "Sales and purchase invoices" },
  { icon: ReceiptIndianRupee, label: "Receipts across invoices" },
  { icon: Boxes, label: "Batch-wise stock" },
  { icon: BookOpen, label: "Party ledgers" },
  { icon: FileSpreadsheet, label: "Nine registers · CSV, PDF, Excel" },
  { icon: ScrollText, label: "Credit notes" },
  { icon: IndianRupee, label: "Lakh and crore grouping" },
  { icon: ShieldCheck, label: "Role groups" },
  { icon: History, label: "Audit logs" },
];

export function LandingTicker() {
  return (
    <section
      aria-label="What BillBook handles"
      className="border-b border-border bg-background py-6"
    >
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="bb-marquee flex w-max gap-3 motion-reduce:animate-none">
          {[...ITEMS, ...ITEMS].map((it, i) => (
            <li
              key={i}
              aria-hidden={i >= ITEMS.length || undefined}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm"
            >
              <it.icon className="h-4 w-4 text-accent" aria-hidden />
              {it.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
