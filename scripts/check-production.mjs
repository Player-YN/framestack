import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const origin = process.env.QA_ORIGIN || 'http://localhost:43123';
assert(['localhost', '127.0.0.1'].includes(new URL(origin).hostname), 'QA must only target the local app');
const tools = JSON.parse(readFileSync(new URL('../src/data/tools.json', import.meta.url), 'utf8'));
const imported = tools.slice(73);
assert.equal(imported.length, 29);
async function get(path, status = 200) {
  const response = await fetch(`${origin}${path}`, { redirect: 'manual' });
  assert.equal(response.status, status, path);
  return response.text();
}
const sitemap = await get('/sitemap.xml');
const hubCache = new Map();
for (const tool of imported) {
  for (const prefix of ['/tools/', '/zh/tools/', '/alternatives/']) {
    const path = `${prefix}${tool.slug}`;
    const html = await get(path);
    assert(html.includes(tool.name.replaceAll('&', '&amp;')) || html.includes(tool.name), path);
    assert(sitemap.includes(`https://framestack.tools${path}</loc>`), path);
  }
  for (const hub of tool.categories) {
    for (const prefix of ['', '/zh']) {
      const path = `${prefix}/category/${hub}`;
      if (!hubCache.has(path)) hubCache.set(path, await get(path));
      assert(hubCache.get(path).includes(`${prefix}/tools/${tool.slug}`), `${path} missing ${tool.slug}`);
    }
  }
  const compare = [...sitemap.matchAll(/<loc>https:\/\/framestack.tools(\/compare\/[^<]+)<\/loc>/g)].map(m => m[1]).find(path => path.startsWith(`/compare/${tool.slug}-vs-`) || path.endsWith(`-vs-${tool.slug}`));
  assert(compare, `${tool.slug} comparison missing`);
  assert((await get(compare)).includes(`/tools/${tool.slug}`));
}
for (const slug of ['rive', 'jitter', 'lottiefiles', 'gsap', 'spline', 'blender', 'invented-qa-slug']) {
  await get(`/tools/${slug}`, 404); await get(`/alternatives/${slug}`, 404);
}
assert((await get('/zh')).includes('/how-to-zh.webp'));
assert((await get('/')).includes('src="/how-to.webp"'));
for (const prefix of ['', '/zh']) {
  const html = await get(`${prefix}/pricing`);
  assert.match(html, /data-plan="lifetime" data-featured="true"/);
  for (const amount of ['29', '290', '599']) assert(html.includes(amount));
  assert((await get(`${prefix}/pricing/success`)).includes(prefix ? '尚未确认付款完成' : 'Payment completion has not been confirmed'));
}
for (const path of ['/', '/zh', '/submit', '/privacy', '/terms']) {
  const html = await get(path);
  assert(!/\$49|Fast.track|intent only|does not charge|not charged|Submitting does not charge|提交不扣款/i.test(html), path);
}
const response = await fetch(`${origin}/api/checkout`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ plan: 'lifetime' }) });
assert.equal(response.status, 503);
assert.equal((await response.json()).error, 'Stripe not configured');
console.log('PASS: all 29 tools and zh/alternatives pages, hub membership, comparison pages and sitemap URLs over production HTTP.');
console.log('PASS: all removed URLs return 404, locale how-to images, Lifetime default pricing, unverified success state, free listing copy and honest checkout 503.');
