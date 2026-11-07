import assert from "node:assert/strict";
import { test } from "node:test";
import { plans } from "./plans.ts";
import { AGENT_INQUIRY_EMAIL, agentAccessInquiry } from "./agent-inquiry.ts";

test("agent access inquiry is mailto and never checkout", () => {
  for (const plan of plans) {
    for (const locale of ["en", "zh"] as const) {
      const cta = agentAccessInquiry(plan, locale);
      const url = new URL(cta.href);
      assert.equal(url.protocol, "mailto:");
      assert.equal(url.pathname, AGENT_INQUIRY_EMAIL);
      assert.equal(cta.href.includes("/api/checkout"), false);
      assert.equal(cta.href.toLowerCase().includes("stripe"), false);
      assert.equal((url.searchParams.get("body") ?? "").includes("$"), false);
      assert.match(url.searchParams.get("subject") ?? "", /FrameStack/);
      assert.match(url.searchParams.get("body") ?? "", locale === "zh" ? /不是结账/ : /not a checkout/);
    }
  }
  const monthly = plans[0];
  assert.equal(agentAccessInquiry(monthly, "en").label, "Request this plan");
  assert.equal(agentAccessInquiry(monthly, "zh").label, "咨询此方案");
});
