import assert from "node:assert/strict";
import test from "node:test";
import { hasDofollowFramestackLink, verifyBacklinkOnSite } from "./backlink-verify.ts";

function htmlResponse(html: string, status = 200, headers: Record<string, string> = {}) {
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", ...headers },
  });
}

test("hasDofollowFramestackLink accepts dofollow root, path, and www links", () => {
  assert.equal(
    hasDofollowFramestackLink(
      '<footer><a href="https://framestack.tools" target="_blank" rel="noopener">Listed on FrameStack</a></footer>',
    ).verified,
    true,
  );
  assert.equal(
    hasDofollowFramestackLink(
      `<a rel='noopener noreferrer' href='https://www.framestack.tools/tools/demo-tool?ref=badge'>Badge</a>`,
    ).verified,
    true,
  );
  assert.equal(
    hasDofollowFramestackLink('<a href="https://framestack.tools/category/mcp-servers">FrameStack</a>').verified,
    true,
  );
});

test("hasDofollowFramestackLink rejects nofollow links, comments, scripts, and http links", () => {
  const nofollow = hasDofollowFramestackLink(
    '<a href="https://framestack.tools" rel="nofollow noopener">Listed on FrameStack</a>',
  );
  assert.equal(nofollow.verified, false);
  assert.equal(nofollow.foundNofollowOnly, true);

  const ugcNofollow = hasDofollowFramestackLink(
    '<a href="https://framestack.tools" rel="ugc NOFOLLOW">Listed</a>',
  );
  assert.equal(ugcNofollow.verified, false);
  assert.equal(ugcNofollow.foundNofollowOnly, true);

  assert.equal(
    hasDofollowFramestackLink('<!-- <a href="https://framestack.tools">Hidden</a> -->').verified,
    false,
  );
  assert.equal(
    hasDofollowFramestackLink('<script>const x = \'<a href="https://framestack.tools">JS</a>\';</script>').verified,
    false,
  );
  assert.equal(
    hasDofollowFramestackLink('<a href="http://framestack.tools">HTTP only</a>').verified,
    false,
  );
  assert.equal(
    hasDofollowFramestackLink('<a href="https://evil-framestack.tools">Spoofed</a>').verified,
    false,
  );
});

test("hasDofollowFramestackLink passes if a dofollow link exists alongside a nofollow one", () => {
  const res = hasDofollowFramestackLink(
    '<a href="https://framestack.tools" rel="nofollow">Old</a><a href="https://framestack.tools/badge" rel="noopener">Badge</a>',
  );
  assert.equal(res.verified, true);
  assert.equal(res.matchedHref, "https://framestack.tools/badge");
});

test("verifyBacklinkOnSite rejects SSRF/private/http URLs without fetching", async () => {
  let called = false;
  const fetchImpl = (async () => {
    called = true;
    return htmlResponse('<a href="https://framestack.tools">Hi</a>');
  }) as unknown as typeof fetch;

  for (const bad of [
    "http://example.com",
    "https://localhost/app",
    "https://127.0.0.1/",
    "https://169.254.169.254/latest/meta-data",
    "https://internal.local/",
  ]) {
    const res = await verifyBacklinkOnSite(bad, { fetchImpl });
    assert.equal(res.verified, false, bad);
  }
  assert.equal(called, false);
});

test("verifyBacklinkOnSite follows safe HTTPS redirects and rejects unsafe redirect targets", async () => {
  const safeFetch = (async (url: string) => {
    if (url === "https://vendor.example/") {
      return new Response(null, { status: 302, headers: { location: "https://www.vendor.example/en" } });
    }
    return htmlResponse('<a href="https://framestack.tools" rel="noopener">Listed on FrameStack</a>');
  }) as unknown as typeof fetch;

  const ok = await verifyBacklinkOnSite("https://vendor.example/", { fetchImpl: safeFetch });
  assert.equal(ok.verified, true);

  const unsafeRedirectFetch = (async () =>
    new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest/meta-data" } })
  ) as unknown as typeof fetch;
  const blocked = await verifyBacklinkOnSite("https://vendor.example/", { fetchImpl: unsafeRedirectFetch });
  assert.equal(blocked.verified, false);
  assert.match(blocked.reason ?? "", /non-public|non-HTTPS/i);
});

test("verifyBacklinkOnSite handles HTTP errors, missing links, nofollow, and 512KB byte cap", async () => {
  const notFound = await verifyBacklinkOnSite("https://vendor.example/", {
    fetchImpl: (async () => htmlResponse("Not found", 404)) as unknown as typeof fetch,
  });
  assert.equal(notFound.verified, false);
  assert.match(notFound.reason ?? "", /404/);

  const nofollow = await verifyBacklinkOnSite("https://vendor.example/", {
    fetchImpl: (async () =>
      htmlResponse('<a href="https://framestack.tools" rel="nofollow">FrameStack</a>')
    ) as unknown as typeof fetch,
  });
  assert.equal(nofollow.verified, false);
  assert.match(nofollow.reason ?? "", /nofollow/i);

  const hugeHtml = `${"x".repeat(600 * 1024)}<a href="https://framestack.tools">Too Late</a>`;
  const truncated = await verifyBacklinkOnSite("https://vendor.example/", {
    fetchImpl: (async () => htmlResponse(hugeHtml)) as unknown as typeof fetch,
    maxBytes: 1024,
  });
  assert.equal(truncated.verified, false);
});
