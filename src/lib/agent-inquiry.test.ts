import assert from "node:assert/strict";
import { test } from "node:test";
import { plans } from "./plans.ts";
import { AGENT_INQUIRY_EMAIL, agentAccessInquiry } from "./agent-inquiry.ts";

test("agent access inquiry is mailto with RFC 6068 %20 encoding and never checkout", () => {
  for (const plan of plans) {
    for (const locale of ["en", "zh"] as const) {
      const cta = agentAccessInquiry(plan, locale);
      assert.equal(cta.href.includes("+"), false, "mailto must encode spaces as %20, not +");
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
  const pro = plans[0];
  assert.equal(agentAccessInquiry(pro, "en").label, "Request this pack");
  assert.equal(agentAccessInquiry(pro, "zh").label, "咨询获取此版本");
});
