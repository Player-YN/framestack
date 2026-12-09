import assert from "node:assert/strict";
import { test } from "node:test";
import { sponsorPlans } from "./plans.ts";
import {
  SPONSOR_INQUIRY_CLICK,
  SPONSOR_INQUIRY_EMAIL,
  SPONSOR_OFFER_VIEW,
  sponsorInquiryCta,
  sponsorInquiryTerms,
  sponsorOfferAnalytics,
} from "./sponsor-inquiry.ts";

const category = sponsorPlans.find((plan) => plan.id === "sponsor-category-30d");
const takeover = sponsorPlans.find((plan) => plan.id === "sponsor-takeover-30d");

function parsed(href: string) {
  const url = new URL(href);
  return {
    protocol: url.protocol,
    email: url.pathname,
    subject: url.searchParams.get("subject") ?? "",
    body: url.searchParams.get("body") ?? "",
  };
}

test("every sponsor plan has an inquiry mailto using RFC 6068 %20 encoding, not checkout", () => {
  assert.ok(category);
  assert.ok(takeover);
  for (const plan of sponsorPlans) {
    for (const locale of ["en", "zh"] as const) {
      const cta = sponsorInquiryCta(plan, locale);
      assert.equal(cta.href.includes("+"), false, "mailto must encode spaces as %20, not +");
      const mail = parsed(cta.href);
      assert.equal(mail.protocol, "mailto:");
      assert.equal(mail.email, SPONSOR_INQUIRY_EMAIL);
      assert.equal(cta.href.includes("/api/checkout"), false);
      assert.equal(cta.href.toLowerCase().includes("stripe"), false);
      assert.equal(mail.body.includes("$"), false);
      assert.match(mail.body, /FrameStack/);
      assert.match(mail.subject, /FrameStack/);
      assert.match(mail.body, locale === "zh" ? /产品 URL：\s*$/m : /Product URL:\s*$/m);
      const tier = locale === "zh" ? plan.nameZh : plan.name;
      const period = locale === "zh" ? "30 天（一次性）" : "30 days (one-time)";
      assert.match(mail.body, new RegExp(tier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.match(mail.body, new RegExp(locale === "zh" ? `周期：${period.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}` : `Period: ${period.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    }
  }
});

test("inquiry label is fixed and names the slot for assistive tech", () => {
  assert.ok(category);
  const en = sponsorInquiryCta(category, "en");
  const zh = sponsorInquiryCta(category, "zh");
  assert.equal(en.label, "Inquire about this slot");
  assert.equal(zh.label, "预约此档期 / 发邮件咨询");
  assert.equal(en.accessibleName, `Inquire about this slot: ${category.name}`);
  assert.equal(zh.accessibleName, `预约此档期 / 发邮件咨询：${category.nameZh}`);
  assert.notEqual(en.href, sponsorInquiryCta(takeover!, "en").href);
});

test("terms withhold guarantees, auto-renew, and pre-payment refunds", () => {
  const en = sponsorInquiryTerms.en.join(" ");
  const zh = sponsorInquiryTerms.zh.join("");
  assert.match(en, /does not guarantee traffic or ranking/i);
  assert.match(en, /do not auto-renew/i);
  assert.match(en, /do not take payment/i);
  assert.match(en, /only after a payment exists/i);
  assert.match(zh, /不保证流量或排名/);
  assert.match(zh, /不会自动续费/);
  assert.match(zh, /不会收款/);
  assert.match(zh, /仅在实际收款之后适用/);
});

test("analytics events name the offer without a revenue figure", () => {
  assert.ok(category);
  assert.equal(SPONSOR_OFFER_VIEW, "sponsor_offer_view");
  assert.equal(SPONSOR_INQUIRY_CLICK, "sponsor_inquiry_click");
  const props = sponsorOfferAnalytics(category);
  assert.deepEqual(props, {
    site: "FrameStack",
    slot: "category",
    tier: "sponsor-category-30d",
    period: "30-day",
  });
  assert.equal("amount" in props, false);
  assert.equal("revenue" in props, false);
});
