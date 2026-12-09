import assert from "node:assert/strict";
import test from "node:test";
import { getActiveAffiliate, outboundLink, resolveGoDestination } from "./affiliates.ts";
import { getTool } from "./catalog.ts";

test("non-affiliate tools link directly with rel=noopener (no /go redirect)", () => {
  const remotion = getTool("remotion");
  assert.ok(remotion);
  assert.equal(getActiveAffiliate("remotion"), null);
  const site = outboundLink(remotion, "site", "tool-hero");
  assert.equal(site.isAffiliate, false);
  assert.equal(site.href, remotion.url);
  assert.equal(site.rel, "noopener");

  const pricing = outboundLink(remotion, "pricing", "tool-hero");
  assert.equal(pricing.isAffiliate, false);
  assert.equal(pricing.href, remotion.pricingUrl);
  assert.equal(pricing.rel, "noopener");
});

test("resolveGoDestination appends clean framestack UTM parameters without open redirect", () => {
  const descript = getTool("descript");
  assert.ok(descript);
  const res = resolveGoDestination(descript, "site");
  assert.equal(res.isAffiliate, false);
  const url = new URL(res.destination);
  assert.equal(url.hostname.replace(/^www\./, ""), new URL(descript.url).hostname.replace(/^www\./, ""));
  assert.equal(url.searchParams.get("utm_source"), "framestack");
  assert.equal(url.searchParams.get("utm_medium"), "directory");
});
