import { env } from "@/lib/core/env";

const defaultSiteUrl = "https://billbook-henchsolutions.vercel.app";

function resolvedSiteUrl(): string {
  const fromEnv = env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  return fromEnv && fromEnv.length > 0 ? fromEnv : defaultSiteUrl;
}

export const siteConfig = {
  name: "BillBook",
  shortName: "BillBook",
  title: "BillBook \u2013 Invoicing & Billing Management",
  description:
    "BillBook is invoicing and billing software for small businesses in India: GST invoices, credit notes, receipts, stock, customer and vendor balances, CSV reports, GST / Tax HTML export, and audit logs.",
  url: resolvedSiteUrl(),
  keywords: [
    "BillBook",
    "GST invoice software India",
    "billing software India",
    "invoicing software small business",
    "online invoicing India",
    "credit notes",
    "GST reports",
    "accounts receivable",
    "accounts payable",
    "invoice PDF",
    "customer accounts",
    "stock management",
    "receipts and payments",
    "invoice register CSV",
    "GST tax summary",
    "audit logs",
    "small business billing",
  ],
  authors: [{ name: "BillBook" }],
  creator: "BillBook",
  publisher: "BillBook",
  locale: "en_IN",
  ogImage: "/logo.svg",
};

/**
 * Public marketing contact (mailto on /contact). Set `NEXT_PUBLIC_CONTACT_EMAIL`
 * in production; otherwise a sensible default for the Hench Solutions org.
 */
const MARKETING_CONTACT_FALLBACK = "it@henchsolutions.com";

export function marketingContactEmail(): string {
  const v = env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  return v && v.length > 0 ? v : MARKETING_CONTACT_FALLBACK;
}

/**
 * Operator details shown on /terms and /privacy.
 * shortcut: bracketed values are placeholders; fill them in (and have the pages reviewed) before launch.
 */
export const legalConfig = {
  operator: "Hench Solutions",
  legalName: "[Registered legal name of Hench Solutions]",
  registeredAddress: "[Registered office address]",
  grievanceOfficer: "[Name of grievance officer]",
  courtsCity: "[City]",
  /** How long data is kept after an account is closed; confirm this matches real practice. */
  deletionAfterClosure: "90 days",
  lastUpdated: "13 November 2026",
};
