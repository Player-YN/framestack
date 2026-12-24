import { get, list, put } from "@vercel/blob";

let resolvedAccess = null;

function desiredAccess() {
  if (resolvedAccess) return resolvedAccess;
  return (process.env.BLOB_ACCESS || "").trim().toLowerCase() === "public" ? "public" : "private";
}

function isAccessMismatch(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return /cannot use (private|public) access on a (public|private) store/i.test(msg);
}

async function withAccessFallback(fn) {
  const primary = desiredAccess();
  try {
    const res = await fn(primary);
    resolvedAccess = primary;
    return res;
  } catch (err) {
    if (!isAccessMismatch(err)) throw err;
    const alt = primary === "private" ? "public" : "private";
    const res = await fn(alt);
    resolvedAccess = alt;
    return res;
  }
}

export function requireBlobToken() {
  const token = (process.env.BLOB_READ_WRITE_TOKEN || "").trim();
  if (!token) throw new Error("BLOB_READ_WRITE_TOKEN is not set");
  return token;
}

export async function readBlobJson(pathname) {
  const token = requireBlobToken();
  try {
    const res = await withAccessFallback((access) =>
      get(pathname, { access, useCache: false, token }),
    );
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    return JSON.parse(text);
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    const msg = err instanceof Error ? err.message : String(err);
    if (name === "BlobNotFoundError" || /not found|404/i.test(msg)) return null;
    throw err;
  }
}

export async function writeBlobJson(pathname, data, { allowOverwrite = true } = {}) {
  const token = requireBlobToken();
  const body = JSON.stringify(data, null, 2);
  await withAccessFallback((access) =>
    put(pathname, body, {
      access,
      addRandomSuffix: false,
      allowOverwrite,
      contentType: "application/json",
      token,
    }),
  );
}

export async function listBlobPaths(prefix, limit = 200) {
  const token = requireBlobToken();
  const paths = [];
  let cursor;
  do {
    const page = await list({
      prefix,
      limit: Math.min(limit - paths.length, 1000),
      cursor,
      token,
    });
    for (const blob of page.blobs) {
      paths.push(blob.pathname);
      if (paths.length >= limit) break;
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor && paths.length < limit);
  return paths;
}
