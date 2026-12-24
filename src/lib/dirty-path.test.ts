import assert from "node:assert/strict";
import { test } from "node:test";
import { dirtyPathRedirect } from "./dirty-path.ts";
import { reversedCompareRedirect } from "./compare-redirect.ts";

test("percent-encoded query glue after a tool slug redirects to the clean path", () => {
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%26ct%3Dga"),
    "/tools/final-cut-pro",
  );
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%26ct=ga"),
    "/tools/final-cut-pro",
  );
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro&ct%3Dga"),
    "/tools/final-cut-pro",
  );
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%3Dtest"),
    "/tools/final-cut-pro",
  );
  assert.equal(
    dirtyPathRedirect("/zh/tools/final-cut-pro%26ct%3Dga"),
    "/zh/tools/final-cut-pro",
  );
});

test("raw ampersand and equals suffixes redirect the same way", () => {
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro&ct=ga&cd=test"),
    "/tools/final-cut-pro",
  );
  assert.equal(dirtyPathRedirect("/tools/final-cut-pro&ct=test"), "/tools/final-cut-pro");
  assert.equal(dirtyPathRedirect("/tools/final-cut-pro=test"), "/tools/final-cut-pro");
  assert.equal(
    dirtyPathRedirect("/alternatives/final-cut-pro&ct=ga"),
    "/alternatives/final-cut-pro",
  );
  assert.equal(dirtyPathRedirect("/compare/foo=1"), "/compare/foo");
  assert.equal(dirtyPathRedirect("/category/captions%3Dx"), "/category/captions");
});

test("percent-encoded question marks redirect to the clean slug", () => {
  assert.equal(dirtyPathRedirect("/tools/descript%3Futm=1"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/opus-clip%3Fref=1"), "/tools/opus-clip");
  assert.equal(
    dirtyPathRedirect("/tools/descript%3Futm%26ct%3Dga"),
    "/tools/descript",
  );
  assert.equal(dirtyPathRedirect("/tools/descript%3futm=1"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%3Futm"), "/tools/descript");
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%2Fextra%3Futm=1"),
    "/tools/final-cut-pro%2Fextra",
  );
  assert.equal(dirtyPathRedirect("/zh/tools/descript%3Futm=1"), "/zh/tools/descript");
});

test("percent-encoded hash and plus suffixes redirect to the clean slug", () => {
  assert.equal(dirtyPathRedirect("/tools/descript%23frag"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%2Butm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%2butm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%23FRAG"), "/tools/descript");
  assert.equal(
    dirtyPathRedirect("/tools/descript%23frag%2Butm"),
    "/tools/descript",
  );
  assert.equal(
    dirtyPathRedirect("/alternatives/descript%23frag"),
    "/alternatives/descript",
  );
  assert.equal(dirtyPathRedirect("/zh/tools/descript%2Butm"), "/zh/tools/descript");
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%2Fextra%23frag"),
    "/tools/final-cut-pro%2Fextra",
  );
  assert.equal(
    dirtyPathRedirect("/category/captions%2Bx"),
    "/category/captions",
  );
});

test("raw hash and plus suffixes redirect the same way", () => {
  assert.equal(dirtyPathRedirect("/tools/descript#frag"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript+utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript+utm=1"), "/tools/descript");
  assert.equal(
    dirtyPathRedirect("/alternatives/final-cut-pro+ref"),
    "/alternatives/final-cut-pro",
  );
  assert.equal(dirtyPathRedirect("/compare/foo#section"), "/compare/foo");
});

test("space, comma, colon, at, and percent glue redirect to the clean slug", () => {
  assert.equal(dirtyPathRedirect("/tools/descript%20utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%20UTM"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%2Cutm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%2cutm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%3Autm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%3autm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%40utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%40UTM"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%25utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%25UTM"), "/tools/descript");
  assert.equal(
    dirtyPathRedirect("/alternatives/descript%40utm"),
    "/alternatives/descript",
  );
  assert.equal(
    dirtyPathRedirect("/alternatives/descript%20utm"),
    "/alternatives/descript",
  );
  assert.equal(
    dirtyPathRedirect("/alternatives/descript%2Cutm"),
    "/alternatives/descript",
  );
  assert.equal(
    dirtyPathRedirect("/alternatives/descript%3Autm"),
    "/alternatives/descript",
  );
  assert.equal(
    dirtyPathRedirect("/alternatives/descript%25utm"),
    "/alternatives/descript",
  );
  assert.equal(dirtyPathRedirect("/zh/tools/descript%2Cutm"), "/zh/tools/descript");
  assert.equal(
    dirtyPathRedirect("/zh/alternatives/descript%3Autm"),
    "/zh/alternatives/descript",
  );
  assert.equal(
    dirtyPathRedirect("/tools/descript%40utm%26ct%3Dga"),
    "/tools/descript",
  );
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%2Fextra%40utm"),
    "/tools/final-cut-pro%2Fextra",
  );
  assert.equal(
    dirtyPathRedirect("/category/captions%20x"),
    "/category/captions",
  );
});

test("raw space, comma, colon, at, and percent suffixes redirect the same way", () => {
  assert.equal(dirtyPathRedirect("/tools/descript utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript,utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript:utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript@utm"), "/tools/descript");
  assert.equal(dirtyPathRedirect("/tools/descript%utm"), "/tools/descript");
  assert.equal(
    dirtyPathRedirect("/alternatives/final-cut-pro@ref"),
    "/alternatives/final-cut-pro",
  );
  assert.equal(dirtyPathRedirect("/compare/foo,1"), "/compare/foo");
  assert.equal(dirtyPathRedirect("/zh/tools/descript:utm"), "/zh/tools/descript");
});

test("clean paths and unknown tools are not rewritten", () => {
  assert.equal(dirtyPathRedirect("/tools/final-cut-pro"), null);
  assert.equal(dirtyPathRedirect("/tools/descript"), null);
  assert.equal(dirtyPathRedirect("/tools/opus-clip"), null);
  assert.equal(dirtyPathRedirect("/tools/this-is-not-a-real-tool"), null);
  assert.equal(dirtyPathRedirect("/"), null);
  assert.equal(dirtyPathRedirect("/tools/"), null);
  assert.equal(dirtyPathRedirect("/tools/%26ct=ga"), null);
  assert.equal(dirtyPathRedirect("/tools/%3Futm=1"), null);
  assert.equal(dirtyPathRedirect("/tools/%23frag"), null);
  assert.equal(dirtyPathRedirect("/tools/%2Butm"), null);
  assert.equal(dirtyPathRedirect("/tools/%20utm"), null);
  assert.equal(dirtyPathRedirect("/tools/%2Cutm"), null);
  assert.equal(dirtyPathRedirect("/tools/%3Autm"), null);
  assert.equal(dirtyPathRedirect("/tools/%40utm"), null);
  assert.equal(dirtyPathRedirect("/tools/%25utm"), null);
  assert.equal(dirtyPathRedirect("/tools/final-cut-pro%2Fextra"), null);
  assert.equal(dirtyPathRedirect("/pricing&plan=pro"), null);
  assert.equal(dirtyPathRedirect("/tools/%66inal-cut-pro"), null);
});

test("market tool and compare paths strip the same glued suffix", () => {
  assert.equal(dirtyPathRedirect("/ja/tools/vrew&ct=ga"), "/ja/tools/vrew");
  assert.equal(dirtyPathRedirect("/ko/compare/vrew-vs-gom-mix%3Futm=1"), "/ko/compare/vrew-vs-gom-mix");
  assert.equal(dirtyPathRedirect("/zh-Hant/tools/fomofly&ct=ga"), "/zh-Hant/tools/fomofly");
  assert.equal(dirtyPathRedirect("/hi/tools/buttercut%23frag"), "/hi/tools/buttercut");
  assert.equal(dirtyPathRedirect("/es/tools/klap&ct=ga"), "/es/tools/klap");
  assert.equal(dirtyPathRedirect("/ar/compare/kling-o1-vs-runway-aleph%3Futm=1"), "/ar/compare/kling-o1-vs-runway-aleph");
  assert.equal(dirtyPathRedirect("/nl/tools/remotion&utm=1"), "/nl/tools/remotion");
  assert.equal(dirtyPathRedirect("/vi/category/mcp-servers%3Fref=1"), "/vi/category/mcp-servers");
  assert.equal(dirtyPathRedirect("/uk/alternatives/klap%23frag"), "/uk/alternatives/klap");
  assert.equal(dirtyPathRedirect("/ja"), null);
  assert.equal(dirtyPathRedirect("/zh-Hant"), null);
  assert.equal(dirtyPathRedirect("/es"), null);
  assert.equal(dirtyPathRedirect("/ar"), null);
});

test("uppercase encodings and an unknown slug still strip only the glued suffix", () => {
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%26CT%3DGA"),
    "/tools/final-cut-pro",
  );
  assert.equal(
    dirtyPathRedirect("/tools/this-is-not-a-real-tool%26ct%3Dga"),
    "/tools/this-is-not-a-real-tool",
  );
  assert.equal(
    dirtyPathRedirect("/tools/final-cut-pro%2Fextra%26ct=ga"),
    "/tools/final-cut-pro%2Fextra",
  );
});

test("reversed compare pairs redirect to canonical a-vs-b slug while preserving legacy market pairs", () => {
  assert.equal(
    reversedCompareRedirect("/compare/hyperframes-vs-remotion"),
    "/compare/remotion-vs-hyperframes",
  );
  assert.equal(
    reversedCompareRedirect("/zh/compare/hyperframes-vs-remotion/"),
    "/zh/compare/remotion-vs-hyperframes",
  );
  assert.equal(
    reversedCompareRedirect("/uk/compare/hyperframes-vs-remotion"),
    "/uk/compare/remotion-vs-hyperframes",
  );
  assert.equal(reversedCompareRedirect("/ar/compare/kling-o1-vs-runway-aleph"), null);
  assert.equal(reversedCompareRedirect("/compare/remotion-vs-hyperframes"), null);
  assert.equal(reversedCompareRedirect("/compare/not-a-tool-vs-other"), null);
});
