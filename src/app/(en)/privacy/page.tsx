import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How ExGrowth LLC (operator of FrameStack) handles listing submissions, newsletter signups, Stripe checkout & Resend order emails, analytics, and affiliate disclosures.",
  path: "/privacy",
  alt: { en: "/privacy", zh: "/zh/privacy" },
});

export default function PrivacyPage() {
  const { operator } = siteConfig;
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Privacy" }]} />
      <h1 className="font-heading text-4xl font-semibold">Privacy Policy</h1>
      <p>Last updated 11 December 2026.</p>
      <p>
        FrameStack (framestack.tools) is a public directory operated by{" "}
        <strong>{operator.legalName}</strong> ({operator.jurisdiction}), with its principal office at{" "}
        {operator.address.formatted} ({" "}
        <a className="underline" href={operator.url} target="_blank" rel="noopener noreferrer">
          exgrowth.tech
        </a>
        ). {operator.legalName} is the data controller for personal information collected through FrameStack. You do not need an account to browse the directory, and vendor listings are free.
      </p>
      <p>
        If you apply for a listing via <code>/submit</code>, your submission payload (tool name, website, category, pricing/demo URLs, technical capabilities, pitch, and contact email) is dispatched via{" "}
        <a className="underline" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend</a> directly to our editorial inbox (<code>{operator.email}</code>). We use these records solely to verify eligibility against public vendor pages under our{" "}
        <Link className="text-primary underline" href="/terms#review-policy">Listing &amp; Editorial Review Policy</Link>, follow up on missing documentation or status inquiries, and prevent spam submissions. If you join the newsletter, we store that email until newsletter dispatches launch. We never sell or rent submission emails to third parties.
      </p>
      <p>
        Paid checkouts (Express Dofollow &amp; Ad-Free, Launch &amp; GEO Pack, Category &amp; Featured Sponsor Slots, Launch Surge Bundle, Quarterly Pass, Agency 5-Pack, and Pro Catalog Dataset &amp; Local MCP) are processed by{" "}
        <a className="underline" href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe</a> under PCI-DSS standards. {operator.legalName} never receives or stores raw card numbers; we receive order confirmation metadata (order session ID, billing email, payment status, and selected plan) via Stripe webhooks solely to fulfill your order, issue receipts, enforce editorial eligibility checks, and handle support or refunds.
      </p>
      <p>
        Order confirmation and fulfillment emails are dispatched from <code>{operator.email}</code> via{" "}
        <a className="underline" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend</a>. We use your billing email strictly for transactional delivery, SLA coordination, and support replies — never for unsolicited marketing.
      </p>
      <p>
        The host that serves this site may keep standard request logs, such as IP address, browser, and the page requested. A theme preference, if stored, stays in your browser.
      </p>
      <p>
        We use Google AdSense (publisher ID <code>pub-1268086029305913</code>, declared in <code>/ads.txt</code>) exclusively in manual, lower-fold display slots on selected free directory, hub, comparison, alternatives, and regional guide pages (Auto Ads are disabled). Our homepage, checkout/submission/sponsor/data pages, legal pages, and paid, sponsored, or affiliate-partnered tool profiles are kept ad-free. Where enabled, Google and third-party ad partners may use cookies or local storage to serve personalized or non-personalized ads based on your prior visits. For visitors in the European Economic Area (EEA), the United Kingdom, and Switzerland, we use a Google-certified IAB Transparency &amp; Consent Framework (TCF v2.2) Consent Management Platform (CMP) so you can grant, customize, or withdraw consent before ad storage or personalized advertising runs. You can also manage ad personalization via{" "}
        <a className="underline" href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>
        {" "}or the{" "}
        <a className="underline" href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">Digital Advertising Alliance</a>.
      </p>
      <p>
        We use Vercel Web Analytics to count page views. It is cookieless: it does not set cookies or track you across sites. It records the page, referrer, country, browser, operating system, and device type, and counts visitors with a request hash that resets daily. See{" "}
        <a className="underline" href="https://vercel.com/docs/analytics/privacy-policy">Vercel&apos;s Web Analytics privacy notes</a>.
      </p>
      <p>
        Tool pages link to vendor sites, GitHub, and other public sources. Those sites have their own policies. Selected software vendors carry disclosed affiliate partner links (<code>rel=&quot;sponsored noopener&quot;</code> via <code>/go/[slug]</code>), which may use vendor referral cookies/parameters and never affect organic rankings or verified catalog attributes.
      </p>
      <h2 className="mt-2 font-heading text-2xl font-semibold">Contact &amp; Privacy Requests</h2>
      <p>
        To request access to, correction of, or deletion of your information, contact{" "}
        {operator.legalName} at{" "}
        <a className="text-primary underline" href={`mailto:${operator.email}`}>
          {operator.email}
        </a>{" "}
        or by mail at {operator.legalName}, {operator.address.formatted}.
      </p>
    </article>
  );
}
