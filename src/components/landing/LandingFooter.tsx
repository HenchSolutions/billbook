import Link from "next/link";
import Logo from "@/components/Logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#faq", label: "FAQ" },
      { href: "/help", label: "Help centre" },
    ],
  },
  {
    title: "Company",
    links: [{ href: "/contact", label: "Contact" }],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="marketing-container grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo className="h-9 w-9" />
          <p className="mt-5 max-w-[38ch] text-sm leading-relaxed text-muted-foreground">
            GST invoicing, stock, receipts and reports for businesses in India.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-3 gap-8 lg:col-span-7">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-semibold text-foreground">{c.title}</p>
              <ul className="mt-4 space-y-1">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-9 items-center text-sm text-foreground underline-offset-4 hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="marketing-container flex items-center justify-between py-5 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} BillBook</span>
        </div>
      </div>
    </footer>
  );
}
