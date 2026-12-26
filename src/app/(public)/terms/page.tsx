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
  title: "Terms of use",
  description: `${siteConfig.name} terms of use: your account, your data, acceptable use, availability, and how to reach us.`,
  path: "/terms",
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export default function TermsPage() {
  const email = marketingContactEmail();
  const name = siteConfig.name;
  const { courtsCity, lastUpdated } = legalConfig;

  return (
    <PublicMarketingShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Terms of use</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>

        <div className="mt-10 space-y-10 text-sm leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <p>
              {name} is GST billing software run by {legalOperator()}, referred to here as “we” or
              “us”. These terms apply when you or anyone in your team uses the {name} website or
              app. By creating an account or signing in, you agree to them on behalf of your
              business.
            </p>
          </section>

          <Section title="Your account">
            <p>
              The person who signs up becomes the owner of the business account and can add team
              members and set what each of them can do. You are responsible for everything done
              under your account, so keep passwords and sign-in codes private and remove access for
              people who leave.
            </p>
            <p>
              New accounts start with a 30-day trial. If we offer paid plans, we will tell you the
              price and get your agreement before charging you anything.
            </p>
          </Section>

          <Section title="Your data stays yours">
            <p>
              Invoices, customers, vendors, items, stock and other records you enter belong to your
              business. We use them only to run {name} for you, as described in our{" "}
              <Link className="font-medium text-primary hover:underline" href="/privacy">
                privacy policy
              </Link>
              . You can export your registers and reports at any time.
            </p>
          </Section>

          <Section title="Checking your bills and returns">
            <p>
              {name} calculates tax, totals and balances from what you enter. You are responsible
              for the accuracy of that information, including GST rates, HSN codes, GSTINs and
              opening balances, and for checking figures before you file returns. {name} is a
              record-keeping tool; it does not give legal, tax or accounting advice.
            </p>
          </Section>

          <Section title="Fair use">
            <p>You agree not to:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>use {name} for anything unlawful, including fake or misleading invoices;</li>
              <li>try to reach another business’s data or get around access controls;</li>
              <li>overload, probe or disrupt the service, or copy it to build a rival product.</li>
            </ul>
            <p>
              We may suspend an account that breaks these rules or puts other users at risk. Where
              we can, we will tell you first and give you a chance to fix the problem.
            </p>
          </Section>

          <Section title="Availability">
            <p>
              We work to keep {name} running and your data safe, but we cannot promise it will never
              be interrupted. Planned maintenance, problems with our hosting providers or events
              outside our control can affect access. Keep your own copies of anything you must have,
              such as exported registers at month end.
            </p>
          </Section>

          <Section title="Ending your account">
            <p>
              You can stop using {name} at any time. To close your account, write to us at{" "}
              <a className="font-medium text-primary hover:underline" href={`mailto:${email}`}>
                {email}
              </a>
              . Export your data first; once an account is closed we delete its data after the
              period described in our privacy policy, except where the law requires us to keep it.
            </p>
          </Section>

          <Section title="Liability">
            <p>
              We provide {name} with reasonable care and skill. We are not responsible for losses
              caused by incorrect data entered into your account, by people you gave access to, or
              by events outside our reasonable control. Nothing in these terms limits rights you
              have under Indian law that cannot be limited.
            </p>
          </Section>

          <Section title="Changes to these terms">
            <p>
              We may update these terms as the product changes. We will change the date at the top
              of this page, and tell account owners by email about changes that affect them in a
              significant way. If you keep using {name} after a change, the new terms apply.
            </p>
          </Section>

          <Section title="Law and disputes">
            <p>
              These terms are governed by the laws of India. If a dispute cannot be settled by
              talking to us first, the courts {courtsCity ? `at ${courtsCity}` : "in India"} have
              jurisdiction.
            </p>
          </Section>

          <Section title="Contact">
            <p>
              Questions about these terms: email{" "}
              <a className="font-medium text-primary hover:underline" href={`mailto:${email}`}>
                {email}
              </a>{" "}
              or use the{" "}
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
