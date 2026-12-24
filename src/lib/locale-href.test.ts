import assert from "node:assert/strict";
import test from "node:test";
import { localeHrefFor, localeSwitchHrefs } from "./locale-href.ts";

test("the language switch keeps the tools query and hash", () => {
  const hrefs = localeSwitchHrefs("/tools", "?control=mcp", "#directory");
  assert.equal(hrefs.isZh, false);
  assert.equal(hrefs.enHref, "/tools?control=mcp#directory");
  assert.equal(hrefs.zhHref, "/zh/tools?control=mcp#directory");
});

test("switching back from Chinese keeps the same query and hash", () => {
  const hrefs = localeSwitchHrefs("/zh/tools", "control=mcp%2Ccli", "directory");
  assert.equal(hrefs.isZh, true);
  assert.equal(hrefs.enHref, "/tools?control=mcp%2Ccli#directory");
  assert.equal(hrefs.zhHref, "/zh/tools?control=mcp%2Ccli#directory");
});

test("tool and category pages keep their suffix across all 22 locales", () => {
  assert.equal(localeSwitchHrefs("/tools/opus-clip", "?ref=1", "#evidence").zhHref, "/zh/tools/opus-clip?ref=1#evidence");
  assert.equal(localeSwitchHrefs("/zh/category/mcp-servers", "", "#faq").enHref, "/category/mcp-servers#faq");
  assert.equal(localeHrefFor("/de/category/mcp-servers", "ar", "?control=mcp", "#filter"), "/ar/category/mcp-servers?control=mcp#filter");
  assert.equal(localeHrefFor("/zh-Hant/sponsor", "ja", "?tool=klap"), "/ja/sponsor?tool=klap");
  assert.equal(localeHrefFor("/uk/compare/remotion-vs-hyperframes", "en"), "/compare/remotion-vs-hyperframes");
});

test("regional-only market tools fall back cleanly to /tools when switching locales", () => {
  assert.equal(localeHrefFor("/ja/tools/vrew", "en"), "/tools");
  assert.equal(localeHrefFor("/ja/tools/vrew", "de"), "/de/tools");
  assert.equal(localeHrefFor("/ja/tools/vrew", "ja"), "/ja/tools/vrew");
  assert.equal(localeHrefFor("/ko/compare/vrew-vs-gom-mix", "fr"), "/fr/compare");
});

test("a page with no query still switches to the bare locale path", () => {
  const hrefs = localeSwitchHrefs("/sponsor");
  assert.equal(hrefs.enHref, "/sponsor");
  assert.equal(hrefs.zhHref, "/zh/sponsor");
});
