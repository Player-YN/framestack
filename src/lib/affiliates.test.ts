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

test("active affiliate tools route via /go/[slug] with rel=sponsored and preserve partner destination", () => {
  const klap = getTool("klap");
  assert.ok(klap);
  assert.ok(getActiveAffiliate("klap"));

  const site = outboundLink(klap, "site", "tool-hero");
  assert.equal(site.isAffiliate, true);
  assert.equal(site.href, "/go/klap?src=tool-hero");
  assert.equal(site.rel, "sponsored noopener");
  assert.equal(site.promoCode, "GROWTHFRAMESTACK");

  const resolved = resolveGoDestination(klap, "site");
  assert.equal(resolved.isAffiliate, true);
  assert.equal(resolved.destination, "https://klap.app/?via=yiteng");

  const vizard = getTool("vizard");
  assert.ok(vizard);
  assert.ok(getActiveAffiliate("vizard"));

  const vizardOut = outboundLink(vizard, "site", "tool-hero");
  assert.equal(vizardOut.isAffiliate, true);
  assert.equal(vizardOut.href, "/go/vizard?src=tool-hero");
  assert.equal(vizardOut.rel, "sponsored noopener");

  const vizardPricing = resolveGoDestination(vizard, "pricing");
  assert.equal(vizardPricing.isAffiliate, true);
  assert.equal(vizardPricing.destination, "https://vizard.ai/pricing?via=framestack");

  const submagic = getTool("submagic");
  assert.ok(submagic);
  assert.ok(getActiveAffiliate("submagic"));

  const submagicOut = outboundLink(submagic, "site", "tool-hero");
  assert.equal(submagicOut.isAffiliate, true);
  assert.equal(submagicOut.href, "/go/submagic?src=tool-hero");
  assert.equal(submagicOut.rel, "sponsored noopener");

  const submagicPricing = resolveGoDestination(submagic, "pricing");
  assert.equal(submagicPricing.isAffiliate, true);
  assert.equal(submagicPricing.destination, "https://www.submagic.co/pricing?via=framestack");
});
