import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PublicMarketingShell } from "@/components/landing/PublicMarketingShell";
import {
  legalConfig,
  legalOperator,
  marketingContactEmail,
  siteConfig,
} from "@/lib/site/site-config";
import { publicPageMetadata } from "@/lib/site/seo-metadata";

export const metadata: Metadata = publicPageMetadata({
  title: "Privacy policy",
  description: `${siteConfig.name} privacy policy: what we collect, why, who processes it, how long we keep it, and your rights.`,
  path: "/privacy",
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  const email = marketingContactEmail();
  const name = siteConfig.name;
  const { grievanceOfficer, deletionAfterClosure, lastUpdated } = legalConfig;
  const mail = (
    <a className="font-medium text-primary hover:underline" href={`mailto:${email}`}>
      {email}
    </a>
  );

  return (
    <PublicMarketingShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Privacy policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>

        <div className="mt-10 space-y-10 text-sm leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <p>
              This policy explains how {legalOperator()} handles personal data in {name}. It is
              written to meet India’s Digital Personal Data Protection Act, 2023 and the Information
              Technology Act, 2000.
            </p>
          </section>

          <Section title="What we collect">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="font-medium text-foreground">Your account:</span> name, email,
                phone number and business name. Passwords are stored only as a one-way hash.
              </li>
              <li>
                <span className="font-medium text-foreground">Your business profile:</span> address,
                GSTIN, bank details and logo that you add so they print on your invoices.
              </li>
              <li>
                <span className="font-medium text-foreground">Your records:</span> invoices,
                receipts, payments, credit notes, items and stock, and the customers and vendors you
                add, including their names, phone numbers, email addresses, GSTINs and addresses.
              </li>
              <li>
                <span className="font-medium text-foreground">Sign-in and activity:</span> the IP
                address and browser used to sign in, and an audit log of who changed what, so owners
                can see activity in their business.
              </li>
            </ul>
          </Section>

          <Section title="How we use it">
            <p>We use this data only to:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>run your account and keep it secure, including emailed sign-in codes;</li>
              <li>produce invoices, PDFs, registers, GST summaries and exports you ask for;</li>
              <li>send emails you trigger, such as balance reminders to your customers;</li>
              <li>answer your support requests and tell you about important service changes.</li>
            </ul>
            <p>
              We do not sell your data, show advertising in {name}, or use your business records to
              train AI models.
            </p>
          </Section>

          <Section title="Your customers’ and vendors’ details">
            <p>
              When you add a customer or vendor, you decide what is stored and why, and you are
              responsible for having a lawful reason to keep it. We process that data only on your
              instructions, to provide {name} to you.
            </p>
          </Section>

          <Section title="Who else handles it">
            <p>We use a small number of service providers, under contract, to run {name}:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Supabase, for the database and stored files such as PDFs and logos;</li>
              <li>Vercel, to host the website and app;</li>
              <li>an email delivery provider, to send sign-in codes and emails you trigger.</li>
            </ul>
            <p>Some features contact another service only when you use them:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                typing a PIN code or IFSC sends only that code to a public lookup service (India
                Post’s PIN code service, Zippopotam or Razorpay) to fill in the address or bank;
              </li>
              <li>
                sharing on WhatsApp opens WhatsApp with your customer’s number and the message you
                are about to send;
              </li>
              <li>
                if you ask us to set up your own invoice design, we may use OpenAI to convert the
                design file, so leave real customer details out of it.
              </li>
            </ul>
            <p>These providers may process data outside India, as Indian law allows.</p>
            <p>
              We may also share data when the law requires it, for example in response to a valid
              order from a court or government authority.
            </p>
          </Section>

          <Section title="Cookies and browser storage">
            <p>
              {name} stores sign-in tokens and your last-used organisation code in your browser so
              you stay signed in. We do not use advertising or analytics cookies.
            </p>
          </Section>

          <Section title="How long we keep it">
            <p>
              We keep your data while your account is open. After you close it, we delete it within{" "}
              {deletionAfterClosure}, except where the law requires us to keep something longer.
              Export your registers before closing; tax law may require your business to keep
              records for several years.
            </p>
          </Section>

          <Section title="Security">
            <p>
              Access is protected by passwords and emailed one-time codes, connections are
              encrypted, and owners control what each team member can see and do. No system is
              perfectly secure; if a breach affects your data, we will tell you and the authorities
              as the law requires.
            </p>
          </Section>

          <Section title="Your rights">
            <p>
              You can ask us to show you the personal data we hold about you, correct it, or delete
              it, and you can withdraw consent by closing your account. You can also nominate
              someone to act for you. Email {mail} and we will respond within 30 days.
            </p>
          </Section>

          <Section title="Children">
            <p>{name} is for businesses and is not meant for anyone under 18.</p>
          </Section>

          <Section title="Grievance officer">
            <p>
              If you have a complaint about how we handle your data, contact our grievance officer
              {grievanceOfficer && `, ${grievanceOfficer},`} at {mail}. We will acknowledge it
              within 24 hours and resolve it within 15 days. If you are not satisfied, you can
              complain to the Data Protection Board of India.
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>
              We will change the date at the top of this page when we update this policy, and email
              account owners about significant changes. Questions: {mail} or the{" "}
              <Link className="font-medium text-primary hover:underline" href="/contact">
                contact page
              </Link>
              .
            </p>
          </Section>
        </div>
      </div>
    </PublicMarketingShell>
  );
}
