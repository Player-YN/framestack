import assert from "node:assert/strict";
import test from "node:test";
import { LOCALE_META, LOCALIZED_LOCALES, SUPPORTED_LOCALES, localizePath } from "../i18n/config.ts";
import { hasNativeToolTranslation } from "../i18n/tool-overlays.ts";
import { compareSlug, getTool, hubs, indexedComparePairs, tools } from "./catalog.ts";
import {
  allLocalizedSitePaths,
  allSitePathsForLocale,
  buildHreflangMap,
  indexableLocalesForRoute,
  isIndexable,
} from "./i18n-indexation.ts";
import { marketIndexablePaths } from "./markets.ts";
import { isStripeTestMode, isValidStripeApiKey } from "./stripe.ts";

test("all 22 locales are configured cleanly with RTL on ar and auto Stripe fallback on ar/uk", () => {
  assert.equal(SUPPORTED_LOCALES.length, 22);
  assert.equal(LOCALIZED_LOCALES.length, 21);
  assert.equal(LOCALE_META.ar.dir, "rtl");
  assert.equal(LOCALE_META.ar.stripeLocale, "auto");
  assert.equal(LOCALE_META.uk.stripeLocale, "auto");
  assert.equal(LOCALE_META["zh-Hant"].htmlLang, "zh-TW");
  assert.equal(LOCALE_META.pt.htmlLang, "pt-BR");
  assert.equal(LOCALE_META.hi.stripeLocale, "hi-IN");
  for (const loc of SUPPORTED_LOCALES) {
    if (loc !== "ar") assert.equal(LOCALE_META[loc].dir, "ltr", loc);
  }
});

test("Anti-Scaled-Content Gate: never indexes untranslated English-fallback localized tool pages", () => {
  const untranslatedZh = tools.find((t) => !hasNativeToolTranslation(t.slug, "zh"));
  assert.ok(untranslatedZh, "expected at least one tool without zh translation");
  assert.equal(isIndexable("en", "tool", untranslatedZh.slug), true);
  assert.equal(isIndexable("zh", "tool", untranslatedZh.slug), false);
  assert.equal(buildHreflangMap("zh", "tool", untranslatedZh.slug), undefined);

  const enHreflang = buildHreflangMap("en", "tool", untranslatedZh.slug);
  assert.ok(enHreflang);
  assert.equal(enHreflang["zh-CN"], undefined, "EN must NOT emit hreflang to a noindex ZH page");
  assert.equal(enHreflang["x-default"], `https://framestack.tools/tools/${untranslatedZh.slug}`);

  for (const locale of LOCALIZED_LOCALES) {
    for (const tool of tools) {
      if (!hasNativeToolTranslation(tool.slug, locale)) {
        assert.equal(isIndexable(locale, "tool", tool.slug), false, `${locale}/tools/${tool.slug} must not be indexed without native translation`);
      }
    }
  }
});

test("hreflang reciprocity holds across all routes and NEVER points to a noindex page", () => {
  // Static + hub routes: all 22 locales reciprocal
  for (const routeType of ["home", "toolsIndex", "compareIndex", "alternativesIndex", "sponsor", "submit", "data"] as const) {
    const enMap = buildHreflangMap("en", routeType);
    assert.ok(enMap);
    assert.equal(Object.keys(enMap).length, 23, `${routeType} should have 22 locales + x-default`);
    for (const loc of SUPPORTED_LOCALES) {
      const locMap = buildHreflangMap(loc, routeType);
      assert.deepEqual(locMap, enMap, `reciprocity mismatch for ${routeType} (${loc})`);
    }
  }

  for (const hub of hubs) {
    const enMap = buildHreflangMap("en", "hub", hub.slug);
    assert.ok(enMap);
    assert.equal(Object.keys(enMap).length, 23);
    assert.equal(enMap["x-default"], `https://framestack.tools/category/${hub.slug}`);
  }

  // Dynamic tool pages: every emitted hreflang target MUST be indexable and reciprocal
  for (const tool of tools) {
    const indexableLocales = indexableLocalesForRoute("tool", tool.slug);
    assert.ok(indexableLocales.includes("en"));
    const enMap = buildHreflangMap("en", "tool", tool.slug);
    assert.ok(enMap);
    assert.equal(Object.keys(enMap).length, indexableLocales.length + 1);
    for (const loc of SUPPORTED_LOCALES) {
      const targetMap = buildHreflangMap(loc, "tool", tool.slug);
      if (indexableLocales.includes(loc)) {
        assert.deepEqual(targetMap, enMap, `tool ${tool.slug} (${loc}) must be reciprocal`);
      } else {
        assert.equal(targetMap, undefined, `noindex tool ${tool.slug} (${loc}) must not emit hreflang`);
      }
    }
  }

  // Dynamic compare pages (sample first 40 indexed pairs)
  for (const pair of indexedComparePairs.slice(0, 40)) {
    const slug = compareSlug(pair.a, pair.b);
    const locales = indexableLocalesForRoute("compare", slug);
    const enMap = buildHreflangMap("en", "compare", slug);
    assert.ok(enMap);
    for (const loc of locales) {
      assert.deepEqual(buildHreflangMap(loc, "compare", slug), enMap, `compare ${slug} (${loc})`);
    }
  }

  // Tier 3 alternatives must stay noindex
  assert.equal(isIndexable("vi", "alternatives", "remotion"), false);
  assert.equal(buildHreflangMap("vi", "alternatives", "remotion"), undefined);
});

test("regional-only market URLs remain indexable with self-canonical and empty hreflang", () => {
  const regionalTools = [
    ["ja", "vrew"],
    ["ja", "video-brain"],
    ["ja", "nolang"],
    ["ko", "gom-mix"],
    ["ko", "bake"],
    ["hi", "steve-ai"],
    ["zh-Hant", "powerdirector"],
    ["zh-Hant", "fomofly"],
  ] as const;

  for (const [locale, slug] of regionalTools) {
    assert.equal(getTool(slug), undefined);
    assert.equal(isIndexable(locale, "tool", slug), true, `${locale}/${slug} must stay indexable`);
    assert.equal(buildHreflangMap(locale, "tool", slug), undefined, `${locale}/${slug} must not emit hreflang`);
  }

  for (const [locale, slug] of [
    ["ja", "vrew-vs-video-brain"],
    ["ko", "vrew-vs-gom-mix"],
    ["hi", "invideo-vs-steve-ai"],
    ["zh-Hant", "powerdirector-vs-flexclip"],
    ["ar", "kling-o1-vs-runway-aleph"],
  ] as const) {
    assert.equal(isIndexable(locale, "compare", slug), true, `${locale}/compare/${slug} must stay indexable`);
    assert.equal(buildHreflangMap(locale, "compare", slug), undefined);
  }
});

test("sharded sitemaps include all 67 legacy market URLs with zero duplicates", () => {
  const all = allLocalizedSitePaths().map((e) => e.path);
  assert.equal(new Set(all).size, all.length, "duplicate URLs found across sitemap shards");
  const set = new Set(all);
  for (const marketPath of marketIndexablePaths()) {
    assert.equal(set.has(marketPath), true, `missing legacy market path in sitemap shards: ${marketPath}`);
  }
  for (const locale of SUPPORTED_LOCALES) {
    const shard = allSitePathsForLocale(locale);
    assert.ok(shard.length >= 24, `${locale} shard unexpectedly small (${shard.length})`);
    assert.ok(shard.some((e) => e.path === localizePath("/", locale)));
  }
});

test("Stripe API key validation accepts both sk_* and Restricted Keys rk_* (#113)", () => {
  assert.equal(isValidStripeApiKey("sk_live_abc123"), true);
  assert.equal(isValidStripeApiKey("sk_test_abc123"), true);
  assert.equal(isValidStripeApiKey("rk_live_abc123"), true);
  assert.equal(isValidStripeApiKey("rk_test_abc123"), true);
  assert.equal(isValidStripeApiKey("pk_live_abc123"), false);
  assert.equal(isValidStripeApiKey(""), false);
  assert.equal(isValidStripeApiKey(undefined), false);

  const prev = process.env.STRIPE_SECRET_KEY;
  try {
    process.env.STRIPE_SECRET_KEY = "rk_test_51abc";
    assert.equal(isStripeTestMode(), true);
    process.env.STRIPE_SECRET_KEY = "rk_live_51abc";
    assert.equal(isStripeTestMode(), false);
  } finally {
    if (prev === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prev;
  }
});
