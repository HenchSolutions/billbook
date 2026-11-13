import Link from "next/link";
import { Plus } from "lucide-react";
import { DayMark } from "@/components/landing/DayMark";
import { HelpScene } from "@/components/landing/StoryScenes";

const FAQS = [
  {
    q: "Is this built for small teams?",
    a: "Yes, it's designed for owners and small teams who need reliable invoicing and reporting without complex setup.",
  },
  {
    q: "Can I create GST invoices and see tax totals?",
    a: "Yes, invoices and reports are structured to keep taxable value and GST totals clear for review and reconciliation.",
  },
  {
    q: "Do you support credit notes and adjustments?",
    a: "Yes, issue credit notes and keep your records aligned when invoices need corrections or returns.",
  },
  {
    q: "Can multiple team members use the same business account?",
    a: "Yes, you can collaborate as a team and keep workflows consistent across users.",
  },
  {
    q: "Can I export data for my accountant?",
    a: "Yes, download report CSVs and GST / Tax HTML exports, and keep invoice documents ready to share for reconciliation.",
  },
  {
    q: "Does BillBook send WhatsApp messages?",
    a: "Yes, from a finalised invoice you can send the invoice summary and document to the party's WhatsApp number (once per day). Balance reminders can also be emailed from the same screen.",
  },
];

export function LandingFaq() {
  return (
    <section id="faq" className="scroll-mt-20">
      <div className="marketing-container grid gap-12 py-24 lg:grid-cols-12 lg:gap-16 lg:py-32">
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <DayMark hour="evening" time="7:30 pm" label="A few questions" />
          <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl">
            Questions, answered.
          </h2>
          <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
            Something missing? Write to us and we will get back to you.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-flex min-h-11 items-center text-sm font-medium text-foreground underline underline-offset-4"
          >
            Contact the team
          </Link>
          <div className="mt-10 max-w-[17rem]">
            <HelpScene />
          </div>
        </div>

        <div className="border-b border-border lg:col-span-8">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group border-t border-border">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                <span className="text-base font-medium text-foreground">{faq.q}</span>
                <Plus
                  className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="max-w-[62ch] pb-6 text-sm leading-relaxed text-muted-foreground">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
