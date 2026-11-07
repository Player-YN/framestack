import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "How FrameStack handles listing submissions, newsletter signups and Agent access test checkout.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto flex max-w-reading flex-col gap-4 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Privacy" }]} />
      <h1 className="font-heading text-4xl font-semibold">Privacy</h1>
      <p>Last updated 4 November 2026.</p>
      <p>
        FrameStack is a public directory at framestack.tools. You do not need an account to browse it, and vendor listings are free.
      </p>
      <p>
        If you apply for a listing, we store the tool name, website, category, pitch, contact email, and the free listing submission. If you join the newsletter, we store that email. We use these records to review listings. Newsletter mail is not sending yet. We do not sell this information.
      </p>
      <p>
        Agent access checkout uses Stripe Test Mode. Stripe handles test payment details. The demo entitlement record stores your checkout session, customer and subscription identifiers, email, and selected plan. API key delivery and transactional email are not implemented.
      </p>
      <p>
        The host that serves this site may keep standard request logs, such as IP address, browser, and the page requested. A theme preference, if stored, stays in your browser.
      </p>
      <p>
        We may use Google AdSense or similar advertising partners to show ads on this site. Those partners may use cookies or similar technologies to serve ads based on your prior visits to this or other websites. You can opt out of personalized advertising through{" "}
        <a className="underline" href="https://www.google.com/settings/ads">Google Ads Settings</a>
        {" "}or industry tools such as the{" "}
        <a className="underline" href="https://optout.aboutads.info/">Digital Advertising Alliance</a>. Ads are not live yet; this notice applies when they are enabled.
      </p>
      <p>
        We use Vercel Web Analytics to count page views. It is cookieless: it does not set cookies or track you across sites. It records the page, referrer, country, browser, operating system, and device type, and counts visitors with a request hash that resets daily. See{" "}
        <a className="underline" href="https://vercel.com/docs/analytics/privacy-policy">Vercel&apos;s Web Analytics privacy notes</a>.
      </p>
      <p>
        Tool pages link to vendor sites, GitHub, and other public sources. Those sites have their own policies. Affiliate flags in the catalog are off.
      </p>
    </article>
  );
}
