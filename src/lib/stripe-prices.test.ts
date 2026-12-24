import assert from "node:assert/strict";
import test from "node:test";
import {
  SUPPORTED_PLAN_IDS,
  isDatasetSku,
  isSponsorSku,
  isValidPlanId,
  normalizeStripeLocale,
  resolveStripePrice,
  returnPrefixForLocale,
} from "./stripe-prices.ts";

test("all 11 shared PlanId values are supported and reject unknown plans", () => {
  const expected = [
    "instant-skip",
    "express-dofollow",
    "launch-geo-pack",
    "fast-track-profile",
    "category-sponsor-30d",
    "featured-sponsor-30d",
    "launch-surge-bundle",
    "quarterly-pass",
    "agency-5-pack",
    "dataset-pro",
    "dataset-annual",
  ];
  assert.deepEqual([...SUPPORTED_PLAN_IDS], expected);
  for (const sku of expected) {
    assert.equal(isValidPlanId(sku), true, `Expected ${sku} to be valid`);
  }
  assert.equal(isValidPlanId("invalid-sku"), false);
  assert.equal(isValidPlanId(""), false);
  assert.equal(isValidPlanId(null), false);
});

test("instant-skip resolves STRIPE_PRICE_INSTANT_SKIP at $9 one-time", () => {
  const resolved = resolveStripePrice("instant-skip", false, {
    STRIPE_PRICE_INSTANT_SKIP: "price_skip_9",
  });
  assert.ok(resolved);
  assert.equal(resolved.priceId, "price_skip_9");
  assert.equal(resolved.envKey, "STRIPE_PRICE_INSTANT_SKIP");
  assert.equal(resolved.isOto, false);
  assert.deepEqual([...resolved.validAmounts], [900]);
  assert.equal(isDatasetSku("instant-skip"), false);
  assert.equal(isSponsorSku("instant-skip"), false);
});

test("launch-geo-pack falls back cleanly to STRIPE_PRICE_FAST_TRACK_PROFILE", () => {
  const env = {
    STRIPE_PRICE_FAST_TRACK_PROFILE: "price_fast_track_live_123",
  };
  const resolved = resolveStripePrice("launch-geo-pack", false, env);
  assert.ok(resolved);
  assert.equal(resolved.priceId, "price_fast_track_live_123");
  assert.equal(resolved.envKey, "STRIPE_PRICE_FAST_TRACK_PROFILE");
  assert.equal(resolved.isOto, false);
  assert.ok(resolved.validAmounts.includes(4900));
});

test("launch-geo-pack prefers its own env var and OTO price when configured", () => {
  const env = {
    STRIPE_PRICE_FAST_TRACK_PROFILE: "price_legacy_49",
    STRIPE_PRICE_LAUNCH_GEO_PACK: "price_launch_49",
    STRIPE_PRICE_LAUNCH_GEO_PACK_OTO: "price_launch_oto_39",
  };
  const regular = resolveStripePrice("launch-geo-pack", false, env);
  assert.equal(regular?.priceId, "price_launch_49");
  assert.equal(regular?.isOto, false);

  const oto = resolveStripePrice("launch-geo-pack", true, env);
  assert.equal(oto?.priceId, "price_launch_oto_39");
  assert.equal(oto?.envKey, "STRIPE_PRICE_LAUNCH_GEO_PACK_OTO");
  assert.equal(oto?.isOto, true);
  assert.ok(oto?.validAmounts.includes(3900));
});

test("express-dofollow OTO resolves $19 price when configured and falls back cleanly", () => {
  const withOto = resolveStripePrice("express-dofollow", true, {
    STRIPE_PRICE_EXPRESS_DOFOLLOW: "price_exp_29",
    STRIPE_PRICE_EXPRESS_DOFOLLOW_OTO: "price_exp_19",
  });
  assert.equal(withOto?.priceId, "price_exp_19");
  assert.equal(withOto?.isOto, true);
  assert.ok(withOto?.validAmounts.includes(1900));

  const fallback = resolveStripePrice("express-dofollow", true, {
    STRIPE_PRICE_EXPRESS_DOFOLLOW: "price_exp_29",
  });
  assert.equal(fallback?.priceId, "price_exp_29");
  assert.equal(fallback?.isOto, false);
});

test("SKU classifiers distinguish dataset and sponsor/bundle SKUs", () => {
  assert.equal(isDatasetSku("dataset-pro"), true);
  assert.equal(isDatasetSku("dataset-annual"), true);
  assert.equal(isDatasetSku("launch-geo-pack"), false);

  assert.equal(isSponsorSku("category-sponsor-30d"), true);
  assert.equal(isSponsorSku("featured-sponsor-30d"), true);
  assert.equal(isSponsorSku("launch-surge-bundle"), true);
  assert.equal(isSponsorSku("quarterly-pass"), true);
  assert.equal(isSponsorSku("express-dofollow"), false);
});

test("Stripe locale normalizer handles all 22 locales and maps ar/uk/unknown to auto", () => {
  assert.equal(normalizeStripeLocale("ar"), "auto");
  assert.equal(normalizeStripeLocale("uk"), "auto");
  assert.equal(normalizeStripeLocale("unknown-locale"), "auto");
  assert.equal(normalizeStripeLocale(undefined), "auto");
  assert.equal(normalizeStripeLocale("pt"), "pt-BR");
  assert.equal(normalizeStripeLocale("pt-BR"), "pt-BR");
  assert.equal(normalizeStripeLocale("hi"), "hi-IN");
  assert.equal(normalizeStripeLocale("zh-Hant"), "zh-TW");
  assert.equal(normalizeStripeLocale("zh"), "zh");
  assert.equal(normalizeStripeLocale("zh-CN"), "zh");
  assert.equal(normalizeStripeLocale("ja"), "ja");
  assert.equal(normalizeStripeLocale("ko"), "ko");
  assert.equal(normalizeStripeLocale("de"), "de");
  assert.equal(normalizeStripeLocale("fr"), "fr");
  assert.equal(normalizeStripeLocale("es"), "es");
  assert.equal(normalizeStripeLocale("it"), "it");
  assert.equal(normalizeStripeLocale("nl"), "nl");
  assert.equal(normalizeStripeLocale("pl"), "pl");
  assert.equal(normalizeStripeLocale("sv"), "sv");
  assert.equal(normalizeStripeLocale("tr"), "tr");
  assert.equal(normalizeStripeLocale("vi"), "vi");
  assert.equal(normalizeStripeLocale("id"), "id");
  assert.equal(normalizeStripeLocale("th"), "th");
  assert.equal(normalizeStripeLocale("ms"), "ms");
  assert.equal(normalizeStripeLocale("ru"), "ru");
});

test("returnPrefixForLocale maps all 22 locales cleanly to their route prefix", () => {
  assert.equal(returnPrefixForLocale("en"), "");
  assert.equal(returnPrefixForLocale("zh"), "/zh");
  assert.equal(returnPrefixForLocale("zh-CN"), "/zh");
  assert.equal(returnPrefixForLocale("zh-Hant"), "/zh-Hant");
  assert.equal(returnPrefixForLocale("zh-TW"), "/zh-Hant");
  assert.equal(returnPrefixForLocale("ja"), "/ja");
  assert.equal(returnPrefixForLocale("de"), "/de");
  assert.equal(returnPrefixForLocale("ar"), "/ar");
  assert.equal(returnPrefixForLocale("uk"), "/uk");
  assert.equal(returnPrefixForLocale("pt-BR"), "/pt");
  assert.equal(returnPrefixForLocale("hi-IN"), "/hi");
  assert.equal(returnPrefixForLocale(undefined), "");
  assert.equal(returnPrefixForLocale("xx-invalid"), "");
});
