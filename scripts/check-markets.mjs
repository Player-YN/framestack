import assert from "node:assert/strict";

const origin = process.env.QA_ORIGIN || "http://127.0.0.1:43123";
assert(["localhost", "127.0.0.1"].includes(new URL(origin).hostname), "QA must only target the local app");
const site = "https://framestack.tools";

const provenance = {
  "/ja": "Vrew 字幕 インタビュー テキスト編集",
  "/ja/tools/vrew": "douga-edit-lab.com",
  "/ja/tools/video-brain": "solution-human-resource-development",
  "/ja/compare/vrew-vs-video-brain": "Video BRAIN 研修 動画マニュアル 見積",
  "/ko": "브루 자동 자막 텍스트 편집",
  "/ko/tools/vrew": "ncondesign.com",
  "/ko/tools/gom-mix": "곰믹스10 AI 자막 곰앤컴퍼니",
  "/ko/compare/vrew-vs-gom-mix": "힌디어 화면",
  "/hi": "इनवीडियो हिंदी डबिंग",
  "/hi/tools/invideo": "हिंदी इंटरफ़ेस नहीं",
  "/hi/tools/steve-ai": "Steve AI हिंदी वॉइसओवर",
  "/hi/compare/invideo-vs-steve-ai": "हिंदी भाषा में इस ब्रांड की खोज खाली रही",
  "/zh-Hant": "香港沒有單獨的 FrameStack 頁",
  "/zh-Hant/tools/powerdirector": "ctee.com.tw",
  "/zh-Hant/tools/flexclip": "blog.easylife.tw",
  "/zh-Hant/compare/powerdirector-vs-flexclip": "不改成香港公司",
  "/ja/tools/nolang": "日本 国産 AI動画編集 ツール VideoBrain 以外 企業向け",
  "/ko/tools/vllo": "m.blog.naver.com",
  "/ko/tools/subanana": "자막 자동 생성 프로그램 비교 2026",
  "/hi/tools/buttercut": "हिंदी वीडियो एडिटिंग AI टूल सबटाइटल डबिंग",
  "/zh-Hant/tools/whatsub": "ai.js-store.com.tw",
  "/ko/tools/enlit": "엔릿 ENLIT AI 영상 편집",
  "/ko/tools/alphacut": "알파컷 Alphacut 자막 쇼츠",
  "/ko/tools/bake": "bake.ai.kr 영상 편집",
  "/zh-Hant/tools/fomofly": "樹洞香港",
};

const pages = [
  { path: "/ja", lang: "ja", text: "母語話者による校閲はまだです", regionalOnly: false },
  { path: "/ja/tools/vrew", lang: "ja", text: "API / MCP", host: "vrew.ai", regionalOnly: true },
  { path: "/ja/tools/video-brain", lang: "ja", text: "個別見積", host: "video-b.com", regionalOnly: true },
  { path: "/ja/compare/vrew-vs-video-brain", lang: "ja", text: "順位表ではありません", regionalOnly: true },
  { path: "/ko", lang: "ko", text: "모국어 화자의 교정은 아직 받지 않았습니다", regionalOnly: false },
  { path: "/ko/tools/vrew", lang: "ko", text: "보이저엑스", host: "vrew.ai", regionalOnly: true },
  { path: "/ko/tools/gom-mix", lang: "ko", text: "곰앤컴퍼니", host: "gomlab.com", regionalOnly: true },
  { path: "/ko/compare/vrew-vs-gom-mix", lang: "ko", text: "순위표가 아닙니다", regionalOnly: true },
  { path: "/hi", lang: "hi", text: "हिंदी भाषी समीक्षक ने इस पाठ की जाँच अभी नहीं की है", regionalOnly: false },
  { path: "/hi/tools/invideo", lang: "hi", text: "कनेक्शन नहीं जाँचा", host: "invideo.io", regionalOnly: false },
  { path: "/hi/tools/steve-ai", lang: "hi", text: "छह भाषा", host: "steve.ai", regionalOnly: true },
  { path: "/hi/compare/invideo-vs-steve-ai", lang: "hi", text: "रैंकिंग नहीं", regionalOnly: true },
  { path: "/zh-Hant", lang: "zh-TW", text: "尚未經過母語者校閱", regionalOnly: false },
  { path: "/zh-Hant/tools/powerdirector", lang: "zh-TW", text: "訊連科技", host: "cyberlink.com", regionalOnly: true },
  { path: "/zh-Hant/tools/flexclip", lang: "zh-TW", text: "不標台灣或香港", host: "flexclip.com", regionalOnly: true },
  { path: "/zh-Hant/compare/powerdirector-vs-flexclip", lang: "zh-TW", text: "不是排行", regionalOnly: true },
  { path: "/ja/tools/nolang", lang: "ja", text: "月額100,000", host: "no-lang.com", regionalOnly: true },
  { path: "/ko/tools/vllo", lang: "ko", text: "비모소프트", host: "vllo.io", regionalOnly: true },
  { path: "/ko/tools/subanana", lang: "ko", text: "타임라인 편집기", host: "subanana.com", regionalOnly: true },
  { path: "/hi/tools/buttercut", lang: "hi", text: "हिंदी इंटरफ़ेस नहीं", host: "buttercut.ai", regionalOnly: true },
  { path: "/zh-Hant/tools/whatsub", lang: "zh-TW", text: "不是香港產品頁", host: "whatsub.equal2.app", regionalOnly: true },
  { path: "/ko/tools/enlit", lang: "ko", text: "리터러블", host: "enlit.co.kr", regionalOnly: true },
  { path: "/ko/tools/alphacut", lang: "ko", text: "73%", host: "alphacut.video", regionalOnly: true },
  { path: "/ko/tools/bake", lang: "ko", text: "856-07-02550", host: "bake.ai.kr", regionalOnly: true },
  { path: "/zh-Hant/tools/fomofly", lang: "zh-TW", text: "P.League+", host: "fomofly.ai", regionalOnly: true },
];

async function get(path, status = 200) {
  const response = await fetch(`${origin}${path}`, { redirect: "manual" });
  assert.equal(response.status, status, path);
  return response;
}

function canonicalOf(html) {
  const match = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert.ok(match, "canonical missing");
  return match[1];
}

function hreflangs(html) {
  return [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((match) => match[1]);
}

for (const page of pages) {
  const response = await get(page.path);
  const html = await response.text();
  assert.match(html, new RegExp(`<html[^>]*lang="${page.lang}"`), page.path);
  assert.ok(html.includes(page.text), `${page.path} missing expected copy`);
  assert.equal(canonicalOf(html), `${site}${page.path}`, page.path);
  if (page.regionalOnly) {
    assert.deepEqual(hreflangs(html), [], `${page.path} is regional-only and must not emit hreflang`);
  } else {
    assert.ok(hreflangs(html).includes("x-default"), `${page.path} should emit reciprocal hreflang`);
  }
  if (page.host) assert.ok(html.includes(page.host), page.path);
  assert.ok(html.includes(provenance[page.path]), `${page.path} missing provenance ${provenance[page.path]}`);
  assert.equal(html.includes("₹"), false, page.path);
  assert.equal(html.includes("₩"), false, page.path);
}

// Verify 22-locale homepages, RTL on /ar, and new Tier 2/3 locales
const home = await (await get("/")).text();
assert.equal(canonicalOf(home), site);
const homeLangs = hreflangs(home).sort();
assert.equal(homeLangs.length, 23, `expected 22 locales + x-default on /, got ${homeLangs.length}`);
assert.ok(homeLangs.includes("x-default") && homeLangs.includes("ar") && homeLangs.includes("uk"));

const arHtml = await (await get("/ar")).text();
assert.match(arHtml, /<html[^>]*lang="ar"[^>]*dir="rtl"/, "/ar must render dir=rtl");

for (const path of ["/zh", "/ja/sponsor", "/de/category/mcp-servers", "/fr/submit", "/nl", "/pl", "/sv", "/tr", "/vi", "/id", "/th", "/ms", "/ru", "/uk"]) {
  await get(path);
}

// Verify 404s
await get("/does-not-exist", 404);
await get("/ja/tools/not-a-tool", 404);
await get("/zh-Hant/tools/vrew", 404);
await get("/hi/compare/vrew-vs-video-brain", 404);

// Verify dirty redirects across locales
const dirty = await get("/ja/tools/vrew&ct=ga", 308);
assert.equal(new URL(dirty.headers.get("location"), origin).pathname, "/ja/tools/vrew");
const zhDirty = await get("/zh/tools/eddie&ct=ga", 308);
assert.equal(new URL(zhDirty.headers.get("location"), origin).pathname, "/zh/tools/eddie");

// Verify search API
const searchEn = await (await get("/api/search/en")).json();
assert.ok(Array.isArray(searchEn) && searchEn.length >= 200, "/api/search/en should return full compact catalog");
const searchJa = await (await get("/api/search/ja")).json();
assert.equal(searchJa.length, searchEn.length);
await get("/api/search/invalid-locale", 404);

// Verify sitemap index + locale shards
const sitemapIndex = await (await get("/sitemap.xml")).text();
assert.ok(sitemapIndex.includes("<sitemapindex"), "/sitemap.xml must be a sitemapindex");
assert.ok(sitemapIndex.includes(`${site}/sitemap/en.xml`));
assert.ok(sitemapIndex.includes(`${site}/sitemap/ja.xml`));
assert.ok(sitemapIndex.includes(`${site}/sitemap/ar.xml`));
assert.ok(sitemapIndex.includes(`${site}/sitemap/uk.xml`));

const jaSitemap = await (await get("/sitemap/ja.xml")).text();
assert.ok(jaSitemap.includes(`${site}/ja/tools/vrew</loc>`));
assert.equal(jaSitemap.includes(`${site}/ja/tools/not-a-tool</loc>`), false);

const zhSitemap = await (await get("/sitemap/zh.xml")).text();
assert.ok(zhSitemap.includes(`${site}/zh/contact</loc>`));

console.log(`PASS: ${pages.length} legacy market pages + 22-locale global routes, RTL, search API, sharded sitemaps, 404s & dirty redirects verified.`);
