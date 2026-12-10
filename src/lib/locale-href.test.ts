import assert from "node:assert/strict";
import test from "node:test";
import { localeSwitchHrefs } from "./locale-href.ts";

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

test("tool and category pages keep their suffix", () => {
  assert.equal(localeSwitchHrefs("/tools/opus-clip", "?ref=1", "#evidence").zhHref, "/zh/tools/opus-clip?ref=1#evidence");
  assert.equal(localeSwitchHrefs("/zh/category/mcp-servers", "", "#faq").enHref, "/category/mcp-servers#faq");
});

test("a page with no query still switches to the bare locale path", () => {
  const hrefs = localeSwitchHrefs("/sponsor");
  assert.equal(hrefs.enHref, "/sponsor");
  assert.equal(hrefs.zhHref, "/zh/sponsor");
});
