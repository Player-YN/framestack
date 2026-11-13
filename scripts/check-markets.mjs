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
  { path: "/ja", lang: "ja", text: "母語話者による校閲はまだです", canonicalOnly: true },
  { path: "/ja/tools/vrew", lang: "ja", text: "API / MCP", host: "vrew.ai" },
  { path: "/ja/tools/video-brain", lang: "ja", text: "個別見積", host: "video-b.com" },
  { path: "/ja/compare/vrew-vs-video-brain", lang: "ja", text: "順位表ではありません" },
  { path: "/ko", lang: "ko", text: "모국어 화자의 교정은 아직 받지 않았습니다" },
  { path: "/ko/tools/vrew", lang: "ko", text: "보이저엑스", host: "vrew.ai" },
  { path: "/ko/tools/gom-mix", lang: "ko", text: "곰앤컴퍼니", host: "gomlab.com" },
  { path: "/ko/compare/vrew-vs-gom-mix", lang: "ko", text: "순위표가 아닙니다" },
  { path: "/hi", lang: "hi", text: "हिंदी भाषी समीक्षक ने इस पाठ की जाँच अभी नहीं की है" },
  { path: "/hi/tools/invideo", lang: "hi", text: "कनेक्शन नहीं जाँचा", host: "invideo.io" },
  { path: "/hi/tools/steve-ai", lang: "hi", text: "छह भाषा", host: "steve.ai" },
  { path: "/hi/compare/invideo-vs-steve-ai", lang: "hi", text: "रैंकिंग नहीं" },
  { path: "/zh-Hant", lang: "zh-Hant", text: "尚未經過母語者校閱" },
  { path: "/zh-Hant/tools/powerdirector", lang: "zh-Hant", text: "訊連科技", host: "cyberlink.com" },
  { path: "/zh-Hant/tools/flexclip", lang: "zh-Hant", text: "不標台灣或香港", host: "flexclip.com" },
  { path: "/zh-Hant/compare/powerdirector-vs-flexclip", lang: "zh-Hant", text: "不是排行" },
  { path: "/ja/tools/nolang", lang: "ja", text: "月額100,000", host: "no-lang.com" },
  { path: "/ko/tools/vllo", lang: "ko", text: "비모소프트", host: "vllo.io" },
  { path: "/ko/tools/subanana", lang: "ko", text: "타임라인 편집기", host: "subanana.com" },
  { path: "/hi/tools/buttercut", lang: "hi", text: "हिंदी इंटरफ़ेस नहीं", host: "buttercut.ai" },
  { path: "/zh-Hant/tools/whatsub", lang: "zh-Hant", text: "不是香港產品頁", host: "whatsub.equal2.app" },
  { path: "/ko/tools/enlit", lang: "ko", text: "리터러블", host: "enlit.co.kr" },
  { path: "/ko/tools/alphacut", lang: "ko", text: "73%", host: "alphacut.video" },
  { path: "/ko/tools/bake", lang: "ko", text: "856-07-02550", host: "bake.ai.kr" },
  { path: "/zh-Hant/tools/fomofly", lang: "zh-Hant", text: "P.League+", host: "fomofly.ai" },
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

const internal = new Set();

for (const page of pages) {
  const response = await get(page.path);
  const html = await response.text();
  assert.match(html, new RegExp(`<html[^>]*lang="${page.lang}"`), page.path);
  assert.ok(html.includes(page.text), `${page.path} missing expected copy`);
  assert.equal(canonicalOf(html), `${site}${page.path}`, page.path);
  assert.deepEqual(hreflangs(html), [], `${page.path} should not advertise a translation`);
  if (page.host) assert.ok(html.includes(page.host), page.path);
  assert.ok(html.includes(provenance[page.path]), `${page.path} missing provenance ${provenance[page.path]}`);
  for (const match of html.matchAll(/href="(\/(?:ja|ko|hi|zh-Hant)[^"#?]*)"/g)) internal.add(match[1]);
  assert.equal(html.includes("₹"), false, page.path);
  assert.equal(html.includes("₩"), false, page.path);
}

for (const path of internal) {
  if (pages.some((page) => page.path === path)) continue;
  await get(path);
}

const home = await (await get("/")).text();
assert.equal(canonicalOf(home), site);
const homeLangs = hreflangs(home).sort();
assert.deepEqual(homeLangs, ["en", "x-default", "zh-CN"]);
assert.ok(home.includes("Japan guide") || home.includes("日本語"), "English shell should link to a market hub");

const zh = await (await get("/zh")).text();
assert.equal(canonicalOf(zh), `${site}/zh`);
assert.deepEqual(hreflangs(zh).sort(), ["en", "x-default", "zh-CN"]);

await get("/zh/contact");
await get("/contact");
await get("/tools/eddie");
await get("/zh/tools/eddie");
await get("/ja/tools/not-a-tool", 404);
await get("/zh-Hant/tools/vrew", 404);
await get("/hi/compare/vrew-vs-video-brain", 404);

const dirty = await get("/ja/tools/vrew&ct=ga", 308);
assert.equal(new URL(dirty.headers.get("location"), origin).pathname, "/ja/tools/vrew");
const zhDirty = await get("/zh/tools/eddie&ct=ga", 308);
assert.equal(new URL(zhDirty.headers.get("location"), origin).pathname, "/zh/tools/eddie");

const sitemap = await (await get("/sitemap.xml")).text();
for (const page of pages) {
  assert.ok(sitemap.includes(`${site}${page.path}</loc>`), `sitemap missing ${page.path}`);
}
assert.ok(sitemap.includes(`${site}/zh/contact</loc>`));
assert.equal(sitemap.includes(`${site}/ja/tools/not-a-tool</loc>`), false);

const checkout = await fetch(`${origin}/api/checkout`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ plan: "lifetime" }),
});
assert.equal(checkout.status, 503);

console.log(`PASS: ${pages.length} market pages, canonicals, empty hreflang, sitemap, en/zh routes, dirty redirects, checkout 503.`);
