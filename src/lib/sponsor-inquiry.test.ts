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

const weekly = sponsorPlans.find((plan) => plan.id === "sponsor-carousel-week");
const bundle = sponsorPlans.find((plan) => plan.id === "sponsor-bundle-month");

function parsed(href: string) {
  const url = new URL(href);
  return {
    protocol: url.protocol,
    email: url.pathname,
    subject: url.searchParams.get("subject") ?? "",
    body: url.searchParams.get("body") ?? "",
  };
}

test("every sponsor plan has an inquiry mailto, not checkout", () => {
  assert.ok(weekly);
  assert.ok(bundle);
  for (const plan of sponsorPlans) {
    for (const locale of ["en", "zh"] as const) {
      const cta = sponsorInquiryCta(plan, locale);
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
      const period = plan.interval === "week" ? (locale === "zh" ? "周" : "week") : locale === "zh" ? "月" : "month";
      assert.match(mail.body, new RegExp(tier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      assert.match(mail.body, new RegExp(locale === "zh" ? `周期：${period}` : `Period: ${period}`));
    }
  }
});

test("inquiry label is fixed and names the slot for assistive tech", () => {
  assert.ok(weekly);
  const en = sponsorInquiryCta(weekly, "en");
  const zh = sponsorInquiryCta(weekly, "zh");
  assert.equal(en.label, "Inquire about this slot");
  assert.equal(zh.label, "了解赞助（暂未开放支付）");
  assert.equal(en.accessibleName, `Inquire about this slot: ${weekly.name}`);
  assert.equal(zh.accessibleName, `了解赞助（暂未开放支付）：${weekly.nameZh}`);
  assert.notEqual(en.href, sponsorInquiryCta(bundle!, "en").href);
});

test("terms withhold guarantees, auto-renew, and pre-payment refunds", () => {
  const en = sponsorInquiryTerms.en.join(" ");
  const zh = sponsorInquiryTerms.zh.join("");
  assert.match(en, /does not guarantee traffic or ranking/i);
  assert.match(en, /does not auto-renew/i);
  assert.match(en, /does not take payment/i);
  assert.match(en, /only after a payment exists/i);
  assert.match(zh, /不保证流量或排名/);
  assert.match(zh, /不会自动续费/);
  assert.match(zh, /也不会收款/);
  assert.match(zh, /仅在实际收款之后适用/);
});

test("analytics events name the offer without a revenue figure", () => {
  assert.ok(weekly);
  assert.equal(SPONSOR_OFFER_VIEW, "sponsor_offer_view");
  assert.equal(SPONSOR_INQUIRY_CLICK, "sponsor_inquiry_click");
  const props = sponsorOfferAnalytics(weekly);
  assert.deepEqual(props, {
    site: "FrameStack",
    slot: "carousel",
    tier: "sponsor-carousel-week",
    period: "week",
  });
  assert.equal("amount" in props, false);
  assert.equal("revenue" in props, false);
});
